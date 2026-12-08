import crypto from "node:crypto";

const globalForSecret = globalThis as unknown as {
  __erudianUnsubscribeFallbackSecret?: Buffer;
};

function getSigningSecret(): Buffer {
  const configured =
    process.env.UNSUBSCRIBE_SIGNING_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (configured) {
    return crypto.createHash("sha256").update(configured, "utf8").digest();
  }

  if (!globalForSecret.__erudianUnsubscribeFallbackSecret) {
    globalForSecret.__erudianUnsubscribeFallbackSecret = crypto.randomBytes(32);
  }
  return globalForSecret.__erudianUnsubscribeFallbackSecret;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function createUnsubscribeToken(userId: string, ttlDays = 90): string {
  if (!UUID_REGEX.test(userId)) {
    throw new Error("Invalid userId for unsubscribe token");
  }

  const payload = JSON.stringify({
    uid: userId,
    exp: Date.now() + ttlDays * 24 * 60 * 60 * 1000,
  });
  const encodedPayload = Buffer.from(payload, "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encodedPayload, "utf8")
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

export function verifyUnsubscribeToken(
  token: string
): { valid: true; userId: string } | { valid: false; reason: string } {
  const raw = String(token || "").trim();
  const dotIdx = raw.indexOf(".");
  if (dotIdx <= 0 || dotIdx === raw.length - 1) {
    return { valid: false, reason: "Malformed unsubscribe token." };
  }

  const encodedPayload = raw.slice(0, dotIdx);
  const providedSig = raw.slice(dotIdx + 1);

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encodedPayload, "utf8")
    .digest("base64url");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return { valid: false, reason: "Invalid unsubscribe signature." };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as { uid?: unknown; exp?: unknown };

    if (typeof parsed.uid !== "string" || !UUID_REGEX.test(parsed.uid)) {
      return { valid: false, reason: "Invalid recipient reference." };
    }
    if (typeof parsed.exp !== "number" || parsed.exp < Date.now()) {
      return { valid: false, reason: "This unsubscribe link has expired." };
    }

    return { valid: true, userId: parsed.uid };
  } catch {
    return { valid: false, reason: "Could not decode unsubscribe token." };
  }
}
