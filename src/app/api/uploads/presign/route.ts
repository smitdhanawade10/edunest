import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { createPresignedUploadUrl } from "@/lib/s3";
import { handleApiError, readJsonBody } from "@/lib/http";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/types";

const presignSchema = z.object({
  contentType: z.enum(ALLOWED_IMAGE_TYPES, {
    errorMap: () => ({ message: "Only JPG, PNG, and WebP images are allowed." }),
  }),
  fileSize: z
    .number()
    .int()
    .min(1, "File cannot be empty.")
    .max(MAX_IMAGE_BYTES, "Image must be 2 MB or smaller."),
});

export async function POST(req: Request) {
  try {
    const user = await requireAuth(["TEACHER"]);
    const body = await readJsonBody(req);
    const parsed = presignSchema.parse(body);

    const presigned = await createPresignedUploadUrl({
      teacherId: user.id,
      contentType: parsed.contentType,
      fileSize: parsed.fileSize,
    });

    return NextResponse.json(presigned);
  } catch (err) {
    return handleApiError(err);
  }
}
