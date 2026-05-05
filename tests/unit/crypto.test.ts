import { describe, it, expect, beforeAll } from "vitest";

beforeAll(() => {
  // 32-byte key, base64-encoded
  const key = Buffer.alloc(32, 7).toString("base64");
  process.env.TOKEN_ENCRYPTION_KEY = key;
});

describe("crypto.encrypt / decrypt", () => {
  it("round-trips a refresh token", async () => {
    const { encrypt, decrypt } = await import("@/lib/crypto");
    const plaintext = "1//06abcdef...refresh_token...example";
    const ciphertext = await encrypt(plaintext);
    expect(ciphertext).not.toContain(plaintext);
    expect(await decrypt(ciphertext)).toBe(plaintext);
  });

  it("produces different ciphertexts for the same input (random IV)", async () => {
    const { encrypt } = await import("@/lib/crypto");
    const a = await encrypt("same input");
    const b = await encrypt("same input");
    expect(a).not.toBe(b);
  });
});
