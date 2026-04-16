import request from "supertest";
import {
  bootstrapTestApp,
  clearDatabase,
  closeTestApp,
  type E2eTestContext,
} from "./helpers/e2e-app.helper";

describe("App smoke (e2e)", () => {
  let context: E2eTestContext;

  beforeAll(async () => {
    context = await bootstrapTestApp();
  });

  beforeEach(async () => {
    await clearDatabase(context.dataSource);
  });

  afterAll(async () => {
    await closeTestApp(context);
  });

  it("GET /health returns ok", async () => {
    await request(context.httpServer)
      .get("/health")
      .expect(200)
      .expect({
        success: true,
        data: {
          status: "ok",
        },
      });
  });
});
