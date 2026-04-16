import request from "supertest";
import { UserRole } from "../src/users/user-role.enum";
import {
  bootstrapTestApp,
  clearDatabase,
  closeTestApp,
  type E2eTestContext,
} from "./helpers/e2e-app.helper";
import { authenticateUser } from "./helpers/auth.helper";

describe("Role checks (e2e)", () => {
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

  it("allows an admin to create a project", async () => {
    const admin = await authenticateUser(context, {
      email: "admin@example.com",
      username: "admin-user",
      password: "Password1!",
      role: UserRole.ADMIN,
    });

    const response = await request(context.httpServer)
      .post("/api/v1/projects")
      .set(admin.headers)
      .send({
        name: "Admin Project",
      })
      .expect(201);

    expect(response.body).toEqual({
      success: true,
      data: expect.objectContaining({
        id: expect.any(Number),
        name: "Admin Project",
      }),
    });
  });

  it("forbids a normal user from creating a project", async () => {
    const user = await authenticateUser(context, {
      email: "user@example.com",
      username: "normal-user",
      password: "Password1!",
    });

    const response = await request(context.httpServer)
      .post("/api/v1/projects")
      .set(user.headers)
      .send({
        name: "Forbidden Project",
      })
      .expect(403);

    expect(response.body.success).toBe(false);
    expect(response.body.error.message).toBeDefined();
  });

  it("rejects an unauthenticated project creation request", async () => {
    const response = await request(context.httpServer)
      .post("/api/v1/projects")
      .send({
        name: "No Auth Project",
      })
      .expect(401);

    expect(response.body.success).toBe(false);
    expect(response.body.error.message).toBeDefined();
  });
});
