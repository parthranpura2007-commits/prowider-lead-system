import crypto from "crypto";

export function signatureFor(payload: string) {
  return crypto.createHmac("sha256", process.env.PAYMENT_WEBHOOK_SECRET || "dev-secret").update(payload).digest("hex");
}
export function safeEqual(a: string, b: string) {
  const aa = Buffer.from(a);
  const bb = Buffer.from(b);
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}
export function testAuthorized(request: Request) {
  const expected = process.env.TEST_TOOLS_KEY;
  return !!expected && request.headers.get("x-test-tools-key") === expected;
}
