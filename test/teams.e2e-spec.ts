import request from "supertest";
import { UserRole } from "../src/users/user-role.enum";
import {
  bootstrapTestApp,
  clearDatabase,
  closeTestApp,
  type E2eTestContext,
} from "./helpers/e2e-app.helper";
import { authenticateUser, createUser } from "./helpers/auth.helper";

describe("Teams flows (e2e)", () => {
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

  it("POST /api/v1/teams allows admins to create a team", async () => {
    const admin = await authenticateUser(context, {
      email: "team-admin@example.com",
      username: "team-admin",
      password: "Password1!",
      role: UserRole.ADMIN,
    });

    const response = await request(context.httpServer)
      .post("/api/v1/teams")
      .set(admin.headers)
      .send({
        name: "Platform",
      })
      .expect(201);

    expect(response.body).toEqual({
      success: true,
      data: expect.objectContaining({
        id: expect.any(Number),
        name: "Platform",
      }),
    });
  });

  it("POST /api/v1/teams forbids normal users", async () => {
    const user = await authenticateUser(context, {
      email: "team-user@example.com",
      username: "team-user",
      password: "Password1!",
    });

    const response = await request(context.httpServer)
      .post("/api/v1/teams")
      .set(user.headers)
      .send({
        name: "Forbidden Team",
      })
      .expect(403);

    expect(response.body.success).toBe(false);
    expect(response.body.error.message).toBeDefined();
  });

  it("GET /api/v1/teams lists teams", async () => {
    const admin = await authenticateUser(context, {
      email: "team-list-admin@example.com",
      username: "team-list-admin",
      password: "Password1!",
      role: UserRole.ADMIN,
    });

    await request(context.httpServer)
      .post("/api/v1/teams")
      .set(admin.headers)
      .send({ name: "Backend" })
      .expect(201);

    await request(context.httpServer)
      .post("/api/v1/teams")
      .set(admin.headers)
      .send({ name: "Frontend" })
      .expect(201);

    const response = await request(context.httpServer)
      .get("/api/v1/teams")
      .set(admin.headers)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.total).toBe(2);
    expect(response.body.data.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: "Backend" }),
        expect.objectContaining({ name: "Frontend" }),
      ]),
    );
  });

  it("GET /api/v1/teams/:id returns a team by id", async () => {
    const admin = await authenticateUser(context, {
      email: "team-get-admin@example.com",
      username: "team-get-admin",
      password: "Password1!",
      role: UserRole.ADMIN,
    });

    const created = await request(context.httpServer)
      .post("/api/v1/teams")
      .set(admin.headers)
      .send({ name: "QA" })
      .expect(201);

    const response = await request(context.httpServer)
      .get(`/api/v1/teams/${created.body.data.id}`)
      .set(admin.headers)
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      data: expect.objectContaining({
        id: created.body.data.id,
        name: "QA",
      }),
    });
  });

  it("POST /api/v1/teams/:id/users adds users to a team", async () => {
    const admin = await authenticateUser(context, {
      email: "team-member-admin@example.com",
      username: "team-member-admin",
      password: "Password1!",
      role: UserRole.ADMIN,
    });
    const member = await createUser(context, {
      email: "team-member@example.com",
      username: "team-member",
      password: "Password1!",
    });

    const createdTeam = await request(context.httpServer)
      .post("/api/v1/teams")
      .set(admin.headers)
      .send({ name: "Ops" })
      .expect(201);

    await request(context.httpServer)
      .post(`/api/v1/teams/${createdTeam.body.data.id}/users`)
      .set(admin.headers)
      .send({
        userIds: [member.id],
      })
      .expect(201);

    const usersResponse = await request(context.httpServer)
      .get(`/api/v1/teams/${createdTeam.body.data.id}/users`)
      .set(admin.headers)
      .expect(200);

    expect(usersResponse.body.success).toBe(true);
    expect(usersResponse.body.data.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: member.id,
          email: "team-member@example.com",
        }),
      ]),
    );
  });

  it("DELETE /api/v1/teams/:id/users removes users from a team", async () => {
    const admin = await authenticateUser(context, {
      email: "team-remove-admin@example.com",
      username: "team-remove-admin",
      password: "Password1!",
      role: UserRole.ADMIN,
    });
    const member = await createUser(context, {
      email: "team-remove-member@example.com",
      username: "team-remove-member",
      password: "Password1!",
    });

    const createdTeam = await request(context.httpServer)
      .post("/api/v1/teams")
      .set(admin.headers)
      .send({ name: "Support" })
      .expect(201);

    await request(context.httpServer)
      .post(`/api/v1/teams/${createdTeam.body.data.id}/users`)
      .set(admin.headers)
      .send({
        userIds: [member.id],
      })
      .expect(201);

    const response = await request(context.httpServer)
      .delete(`/api/v1/teams/${createdTeam.body.data.id}/users`)
      .set(admin.headers)
      .send({
        userIds: [member.id],
      })
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      data: {
        ids: [createdTeam.body.data.id],
        deleted: true,
      },
    });

    const usersResponse = await request(context.httpServer)
      .get(`/api/v1/teams/${createdTeam.body.data.id}/users`)
      .set(admin.headers)
      .expect(200);

    expect(usersResponse.body.data.total).toBe(0);
    expect(usersResponse.body.data.items).toEqual([]);
  });
});
