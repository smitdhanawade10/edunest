/**
 * Concurrency test verifying PostgreSQL's partial unique index prevents double bookings.
 *
 * Usage:
 *   BASE_URL="http://localhost:3000" \
 *   SLOT_ID="<open-slot-id>" \
 *   COOKIE_A="mtp_access_token=<parent-A-token>" \
 *   COOKIE_B="mtp_access_token=<parent-B-token>" \
 *   npx tsx scripts/test-concurrent-booking.ts
 */

const baseUrl = process.env.BASE_URL ?? "http://localhost:3000";
const slotId = process.env.SLOT_ID;
const cookieA = process.env.COOKIE_A;
const cookieB = process.env.COOKIE_B;

if (!slotId || !cookieA || !cookieB) {
  console.error("Missing env vars: SLOT_ID, COOKIE_A, COOKIE_B");
  process.exit(1);
}

async function attempt(label: string, cookie: string) {
  const res = await fetch(`${baseUrl}/api/bookings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookie,
    },
    body: JSON.stringify({ slotId, notes: `Concurrency test (${label})` }),
  });
  const body = await res.json().catch(() => ({}));
  return { label, status: res.status, body };
}

async function main() {
  console.log(`Firing 2 simultaneous booking requests for slot ${slotId}...`);
  const results = await Promise.all([
    attempt("Parent A", cookieA!),
    attempt("Parent B", cookieB!),
  ]);

  for (const r of results) {
    console.log(`[${r.label}] HTTP ${r.status}`, r.body);
  }

  const successes = results.filter((r) => r.status === 201).length;
  const conflicts = results.filter((r) => r.status === 409).length;

  if (successes === 1 && conflicts === 1) {
    console.log("PASS: Exactly 1 booking succeeded (201) and 1 was blocked (409).");
  } else {
    console.error(`FAIL: Expected 1x201 and 1x409, got ${successes}x201 and ${conflicts}x409.`);
    process.exit(1);
  }
}

main();
