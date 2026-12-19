const { generateCredentialHash, verifyHashLocally } = require("../services/hash");

describe("hash.js — generateCredentialHash", () => {
  const base = {
    userId: "64f1a2b3c4d5e6f7a8b9c0d1",
    title: "Brainwave 2026 — 1st Place",
    issuer: "ACT House",
    date: "2026-06-15",
    description: "Won first place for VerifID",
  };

  it("produces a 0x-prefixed 64-char hex string (bytes32)", () => {
    const hash = generateCredentialHash(base);
    expect(hash).toMatch(/^0x[a-f0-9]{64}$/);
  });

  it("is deterministic — same input always produces same hash", () => {
    const h1 = generateCredentialHash(base);
    const h2 = generateCredentialHash({ ...base });
    expect(h1).toBe(h2);
  });

  it("is case-insensitive for title, issuer, and description", () => {
    const h1 = generateCredentialHash(base);
    const h2 = generateCredentialHash({
      ...base,
      title: base.title.toUpperCase(),
      issuer: base.issuer.toLowerCase(),
      description: base.description.toUpperCase(),
    });
    expect(h1).toBe(h2);
  });

  it("ignores leading/trailing whitespace", () => {
    const h1 = generateCredentialHash(base);
    const h2 = generateCredentialHash({
      ...base,
      title: `  ${base.title}  `,
      issuer: `\t${base.issuer}\n`,
    });
    expect(h1).toBe(h2);
  });

  it("normalizes full ISO datetime strings to the same hash as date-only strings", () => {
    const h1 = generateCredentialHash({ ...base, date: "2026-06-15" });
    const h2 = generateCredentialHash({ ...base, date: "2026-06-15T00:00:00.000Z" });
    expect(h1).toBe(h2);
  });

  it("accepts a JS Date object and normalizes to the same hash as its ISO string", () => {
    const h1 = generateCredentialHash({ ...base, date: "2026-06-15" });
    const h2 = generateCredentialHash({ ...base, date: new Date("2026-06-15T00:00:00.000Z") });
    expect(h1).toBe(h2);
  });

  it("changes the hash if ANY field changes — this is the tamper-detection guarantee", () => {
    const original = generateCredentialHash(base);

    const tamperedTitle = generateCredentialHash({ ...base, title: "Brainwave 2026 — 2nd Place" });
    const tamperedIssuer = generateCredentialHash({ ...base, issuer: "Devpost" });
    const tamperedDate = generateCredentialHash({ ...base, date: "2026-06-16" });
    const tamperedDesc = generateCredentialHash({ ...base, description: "Different description" });
    const tamperedUser = generateCredentialHash({ ...base, userId: "different-user-id" });

    const allHashes = [original, tamperedTitle, tamperedIssuer, tamperedDate, tamperedDesc, tamperedUser];
    const uniqueHashes = new Set(allHashes);
    expect(uniqueHashes.size).toBe(allHashes.length); // every variant must be unique
  });

  it("treats an empty description the same as an omitted one", () => {
    const h1 = generateCredentialHash({ ...base, description: "" });
    const { description, ...withoutDesc } = base;
    const h2 = generateCredentialHash(withoutDesc);
    expect(h1).toBe(h2);
  });
});

describe("hash.js — verifyHashLocally (tamper-demo logic)", () => {
  const credential = {
    userId: "64f1a2b3c4d5e6f7a8b9c0d1",
    title: "Full-Stack Dev Certification",
    issuer: "Coursera",
    date: "2026-04-01",
    description: "Completed full-stack web development specialization",
  };

  it("returns true when metadata matches the stored hash", () => {
    const storedHash = generateCredentialHash(credential);
    expect(verifyHashLocally(credential, storedHash)).toBe(true);
  });

  it("returns false when metadata has been tampered with after hashing — THE core demo moment", () => {
    const storedHash = generateCredentialHash(credential);
    const tampered = { ...credential, title: "Full-Stack Dev MASTER Certification" };
    expect(verifyHashLocally(tampered, storedHash)).toBe(false);
  });

  it("returns false against a completely unrelated hash", () => {
    expect(verifyHashLocally(credential, "0x" + "0".repeat(64))).toBe(false);
  });
});
