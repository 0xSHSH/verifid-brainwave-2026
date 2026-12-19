const mongoose = require("mongoose");
const request = require("supertest");
const { randomUUID } = require("crypto");

const suite = process.env.TEST_MONGODB_URI ? describe : describe.skip;
suite("credential lifecycle on MongoDB", () => {
  let api, auth, id;
  const dbName = "verifid_test_" + randomUUID().replaceAll("-", "");
  beforeAll(async () => {
    for (const key of ["CONTRACT_ADDRESS", "PRIVATE_KEY", "GEMINI_API_KEY", "CLOUDINARY_CLOUD_NAME"]) {
      process.env[key] = "";
    }
    process.env.JWT_SECRET = randomUUID();
    await mongoose.connect(process.env.TEST_MONGODB_URI, { dbName });
    api = request(require("../server"));
    const res = await api.post("/api/auth/register").send({
      name: "Demo Student", username: "demo", email: "demo@example.org", password: randomUUID()
    }).expect(201);
    auth = { Authorization: "Bearer " + res.body.token };
    const created = await api.post("/api/credentials").set(auth).send({
      title: "Design Lab", issuer: "Example College", date: "2026-01-12"
    }).expect(201);
    id = created.body.credential._id;
  }, 20000);

  afterAll(async () => {
    if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  const verify = () => api.get("/api/profile/verify/" + id);
  const batch = () => api.get("/api/profile/demo/verify-all");
  const edit = data => api.patch("/api/credentials/" + id).set(auth).send(data);

  test("drafts, QR and public fields", async () => {
    expect((await verify()).body.verified).toBe(false);
    const profile = await api.get("/api/profile/demo").expect(200);
    expect(profile.body.user).not.toHaveProperty("email");
    expect(profile.body.credentials[0]).not.toHaveProperty("filePublicId");
    const qr = await api.get("/api/credentials/" + id + "/qr").set(auth).expect(200);
    expect(qr.body.qrCode).toMatch(/^data:image/);
  });

  test("edited draft can mint only once and both verification routes agree", async () => {
    await edit({ description: "Finished workshop" }).expect(200);
    const mint = () => api.post("/api/credentials/" + id + "/mint").set(auth);
    const responses = await Promise.all([mint(), mint()]);
    expect(responses.map(r => r.status).sort()).toEqual([200, 409]);
    expect((await verify()).body).toMatchObject({ verified: true, demo: true });
    expect((await batch()).body).toMatchObject({ verifiedCount: 1, allVerified: true });
    await edit({ description: "Changed" }).expect(400);
  }, 10000);

  test("changed metadata fails single and batch verification", async () => {
    await mongoose.model("Credential").updateOne({ _id: id }, { title: "Different title" });
    expect((await verify()).body.verified).toBe(false);
    expect((await batch()).body).toMatchObject({ verifiedCount: 0, allVerified: false });
  });

  test("private credentials and profiles cannot be verified publicly", async () => {
    await edit({ isPublic: false }).expect(200);
    await verify().expect(404);
    await edit({ isPublic: true }).expect(200);
    await api.patch("/api/auth/me").set(auth).send({ isPublic: false }).expect(200);
    await verify().expect(404);
    await batch().expect(404);
    await api.post("/api/profile/demo/trust-score").expect(404);
  });
});
