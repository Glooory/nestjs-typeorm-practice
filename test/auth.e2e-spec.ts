import request from "supertest";
import { UserRole } from "../src/users/user-role.enum";
import {
  bootstrapTestApp,
  clearDatabase,
  closeTestApp,
  type E2eTestContext,
} from "./helpers/e2e-app.helper";
import { authenticateUser, createUser } from "./helpers/auth.helper";

describe("Auth flows (e2e)", () => {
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

  it("POST /api/v1/auth/signup creates a user", async () => {
    const response = await request(context.httpServer)
      .post("/api/v1/auth/signup")
      .send({
        email: "signup@example.com",
        username: "signup-user",
        password: "Password1!",
      })
      .expect(201);

    expect(response.body).toEqual({
      success: true,
      data: expect.objectContaining({
        id: expect.any(Number),
        email: "signup@example.com",
        username: "signup-user",
        role: UserRole.USER,
      }),
    });
    expect(response.body.data.password).toBeUndefined();
  });

  it("POST /api/v1/auth/signup rejects invalid payloads", async () => {
    const response = await request(context.httpServer)
      .post("/api/v1/auth/signup")
      .send({
        email: "bad-email",
        username: "abc",
        password: "weak",
        extra: "blocked",
      })
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.data).toBeNull();
    expect(response.body.error.message).toEqual(
      expect.arrayContaining([
        "email must be an email",
        "username must be longer than or equal to 4 characters",
        "password is too weak",
        "property extra should not exist",
      ]),
    );
  });

  it("POST /api/v1/auth/signin succeeds with valid credentials", async () => {
    const user = await createUser(context, {
      email: "signin@example.com",
      username: "signin-user",
      password: "Password1!",
    });

    const response = await request(context.httpServer)
      .post("/api/v1/auth/signin")
      .send({
        email: user.email,
        password: "Password1!",
      })
      .expect(201);

    expect(response.body).toEqual({
      success: true,
      data: {
        accessToken: expect.any(String),
      },
    });
  });

  it("POST /api/v1/auth/signin returns 401 for a nonexistent email", async () => {
    const response = await request(context.httpServer)
      .post("/api/v1/auth/signin")
      .send({
        email: "missing@example.com",
        password: "Password1!",
      })
      .expect(401);

    expect(response.body.success).toBe(false);
    expect(response.body.error.message).toBeDefined();
  });

  it("POST /api/v1/auth/signin returns 401 for a wrong password", async () => {
    await createUser(context, {
      email: "wrong-password@example.com",
      username: "wrong-password-user",
      password: "Password1!",
    });

    const response = await request(context.httpServer)
      .post("/api/v1/auth/signin")
      .send({
        email: "wrong-password@example.com",
        password: "Password2!",
      })
      .expect(401);

    expect(response.body.success).toBe(false);
    expect(response.body.error.message).toBeDefined();
  });

  it("GET /api/v1/users/me returns the authenticated user", async () => {
    const auth = await authenticateUser(context, {
      email: "me@example.com",
      username: "me-user",
      password: "Password1!",
    });

    const response = await request(context.httpServer)
      .get("/api/v1/users/me")
      .set(auth.headers)
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      data: expect.objectContaining({
        id: auth.user.id,
        email: "me@example.com",
        username: "me-user",
        role: UserRole.USER,
      }),
    });
  });

  it("GET /api/v1/users/me rejects unauthenticated requests", async () => {
    const response = await request(context.httpServer)
      .get("/api/v1/users/me")
      .expect(401);

    expect(response.body.success).toBe(false);
    expect(response.body.error.message).toBeDefined();
  });
});
