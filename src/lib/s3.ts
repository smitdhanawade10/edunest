import crypto from "node:crypto";
import {
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "./types";
import { HttpError } from "./http";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

let cachedS3: S3Client | null = null;
let cachedRegion: string | null = null;

function getS3Client(region: string): S3Client {
  if (!cachedS3 || cachedRegion !== region) {
    // No access keys are hardcoded — on EC2, the attached IAM Role provides credentials automatically.
    // WHEN_REQUIRED prevents AWS SDK v3.729+ from injecting CRC32 checksum headers into browser presigned PUT URLs.
    cachedS3 = new S3Client({
      region,
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    });
    cachedRegion = region;
  }
  return cachedS3;
}

function getS3Config() {
  const region = process.env.AWS_REGION || "ap-south-1";
  const bucket = process.env.S3_BUCKET_NAME;
  if (!bucket) {
    throw new HttpError(503, "S3 bucket is not configured on the server yet (S3_BUCKET_NAME).");
  }
  return { region, bucket };
}

export async function createPresignedUploadUrl(input: {
  teacherId: string;
  contentType: string;
  fileSize: number;
}) {
  if (!ALLOWED_IMAGE_TYPES.includes(input.contentType as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    throw new HttpError(400, "Only JPG, PNG, and WebP images are allowed.");
  }
  if (!Number.isInteger(input.fileSize) || input.fileSize <= 0 || input.fileSize > MAX_IMAGE_BYTES) {
    throw new HttpError(400, "Image size must be between 1 byte and 2 MB.");
  }

  const { region, bucket } = getS3Config();
  const s3 = getS3Client(region);
  const ext = MIME_TO_EXT[input.contentType] ?? "jpg";
  const key = `courses/${input.teacherId}/${crypto.randomUUID()}.${ext}`;

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: input.contentType,
    ContentLength: input.fileSize,
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 120 });
  return { uploadUrl, key, expiresIn: 120 };
}

export async function createPresignedDownloadUrl(
  key: string | null | undefined
): Promise<string | null> {
  if (!key) return null;
  const bucket = process.env.S3_BUCKET_NAME;
  if (!bucket) return null;

  try {
    const region = process.env.AWS_REGION || "ap-south-1";
    const s3 = getS3Client(region);
    const command = new GetObjectCommand({ Bucket: bucket, Key: key });
    return await getSignedUrl(s3, command, { expiresIn: 900 }); // 15 minutes
  } catch {
    return null;
  }
}

export async function validateCoverKeyOwnership(key: string, teacherId: string) {
  const expectedPrefix = `courses/${teacherId}/`;
  if (!key.startsWith(expectedPrefix) || key.includes("..")) {
    throw new HttpError(400, "Invalid cover image key.");
  }

  // Defense in depth: verify uploaded object actually exists, is an image, and <= 2 MB
  const bucket = process.env.S3_BUCKET_NAME;
  if (!bucket) return;

  const region = process.env.AWS_REGION || "ap-south-1";
  const s3 = getS3Client(region);
  try {
    const head = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    if (head.ContentLength && head.ContentLength > MAX_IMAGE_BYTES) {
      throw new HttpError(400, "Uploaded cover image exceeds the 2 MB limit.");
    }
    if (
      head.ContentType &&
      !ALLOWED_IMAGE_TYPES.includes(head.ContentType as (typeof ALLOWED_IMAGE_TYPES)[number])
    ) {
      throw new HttpError(400, "Uploaded cover file is not a supported image type.");
    }
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(400, "Cover image was not found in S3. Please upload it again.");
  }
}
