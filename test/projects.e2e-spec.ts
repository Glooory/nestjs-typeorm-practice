import request from "supertest";
import { UserRole } from "../src/users/user-role.enum";
import {
  bootstrapTestApp,
  clearDatabase,
  closeTestApp,
  type E2eTestContext,
} from "./helpers/e2e-app.helper";
import { authenticateUser, createUser } from "./helpers/auth.helper";

describe("Projects flows (e2e)", () => {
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

  it("POST /api/v1/projects allows admins to create a project", async () => {
    const admin = await authenticateUser(context, {
      email: "project-admin@example.com",
      username: "project-admin",
      password: "Password1!",
      role: UserRole.ADMIN,
    });

    const response = await request(context.httpServer)
      .post("/api/v1/projects")
      .set(admin.headers)
      .send({
        name: "Alpha",
      })
      .expect(201);

    expect(response.body).toEqual({
      success: true,
      data: expect.objectContaining({
        id: expect.any(Number),
        name: "Alpha",
      }),
    });
  });

  it("POST /api/v1/projects forbids normal users", async () => {
    const user = await authenticateUser(context, {
      email: "project-user@example.com",
      username: "project-user",
      password: "Password1!",
    });

    const response = await request(context.httpServer)
      .post("/api/v1/projects")
      .set(user.headers)
      .send({
        name: "Forbidden",
      })
      .expect(403);

    expect(response.body.success).toBe(false);
    expect(response.body.error.message).toBeDefined();
  });

  it("GET /api/v1/projects lists projects", async () => {
    const admin = await authenticateUser(context, {
      email: "project-list-admin@example.com",
      username: "project-list-admin",
      password: "Password1!",
      role: UserRole.ADMIN,
    });

    await request(context.httpServer)
      .post("/api/v1/projects")
      .set(admin.headers)
      .send({
        name: "Beta",
      })
      .expect(201);

    const response = await request(context.httpServer)
      .get("/api/v1/projects")
      .set(admin.headers)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.total).toBe(1);
    expect(response.body.data.items).toEqual(
      expect.arrayContaining([expect.objectContaining({ name: "Beta" })]),
    );
  });

  it("PATCH /api/v1/projects/:id updates a project", async () => {
    const admin = await authenticateUser(context, {
      email: "project-update-admin@example.com",
      username: "project-update-admin",
      password: "Password1!",
      role: UserRole.ADMIN,
    });

    const created = await request(context.httpServer)
      .post("/api/v1/projects")
      .set(admin.headers)
      .send({
        name: "Gamma",
      })
      .expect(201);

    const response = await request(context.httpServer)
      .patch(`/api/v1/projects/${created.body.data.id}`)
      .set(admin.headers)
      .send({
        name: "Gamma Updated",
      })
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      data: expect.objectContaining({
        id: created.body.data.id,
        name: "Gamma Updated",
      }),
    });
  });

  it("DELETE /api/v1/projects/:id deletes a project", async () => {
    const admin = await authenticateUser(context, {
      email: "project-delete-admin@example.com",
      username: "project-delete-admin",
      password: "Password1!",
      role: UserRole.ADMIN,
    });

    const created = await request(context.httpServer)
      .post("/api/v1/projects")
      .set(admin.headers)
      .send({
        name: "Delta",
      })
      .expect(201);

    const response = await request(context.httpServer)
      .delete(`/api/v1/projects/${created.body.data.id}`)
      .set(admin.headers)
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      data: {
        ids: [created.body.data.id],
        deleted: true,
      },
    });
  });

  it("POST /api/v1/projects/:id/members adds project members", async () => {
    const admin = await authenticateUser(context, {
      email: "project-member-admin@example.com",
      username: "project-member-admin",
      password: "Password1!",
      role: UserRole.ADMIN,
    });
    const member = await createUser(context, {
      email: "project-member@example.com",
      username: "project-member",
      password: "Password1!",
    });

    const created = await request(context.httpServer)
      .post("/api/v1/projects")
      .set(admin.headers)
      .send({
        name: "Members Project",
      })
      .expect(201);

    await request(context.httpServer)
      .post(`/api/v1/projects/${created.body.data.id}/members`)
      .set(admin.headers)
      .send({
        ids: [member.id],
      })
      .expect(201);

    const membersResponse = await request(context.httpServer)
      .get(`/api/v1/projects/${created.body.data.id}/members`)
      .set(admin.headers)
      .expect(200);

    expect(membersResponse.body.success).toBe(true);
    expect(membersResponse.body.data.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: member.id,
          email: "project-member@example.com",
        }),
      ]),
    );
  });

  it("DELETE /api/v1/projects/:id/users removes project members", async () => {
    const admin = await authenticateUser(context, {
      email: "project-remove-admin@example.com",
      username: "project-remove-admin",
      password: "Password1!",
      role: UserRole.ADMIN,
    });
    const member = await createUser(context, {
      email: "project-remove-member@example.com",
      username: "project-remove-member",
      password: "Password1!",
    });

    const created = await request(context.httpServer)
      .post("/api/v1/projects")
      .set(admin.headers)
      .send({
        name: "Remove Members Project",
      })
      .expect(201);

    await request(context.httpServer)
      .post(`/api/v1/projects/${created.body.data.id}/members`)
      .set(admin.headers)
      .send({
        ids: [member.id],
      })
      .expect(201);

    const response = await request(context.httpServer)
      .delete(`/api/v1/projects/${created.body.data.id}/users`)
      .set(admin.headers)
      .send({
        ids: [member.id],
      })
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      data: {
        ids: [member.id],
        deleted: true,
      },
    });

    const membersResponse = await request(context.httpServer)
      .get(`/api/v1/projects/${created.body.data.id}/members`)
      .set(admin.headers)
      .expect(200);

    expect(membersResponse.body.data.total).toBe(0);
  });

  it("POST /api/v1/projects/:id/teams adds project teams", async () => {
    const admin = await authenticateUser(context, {
      email: "project-team-admin@example.com",
      username: "project-team-admin",
      password: "Password1!",
      role: UserRole.ADMIN,
    });

    const teamResponse = await request(context.httpServer)
      .post("/api/v1/teams")
      .set(admin.headers)
      .send({
        name: "Project Team",
      })
      .expect(201);

    const createdProject = await request(context.httpServer)
      .post("/api/v1/projects")
      .set(admin.headers)
      .send({
        name: "Teams Project",
      })
      .expect(201);

    await request(context.httpServer)
      .post(`/api/v1/projects/${createdProject.body.data.id}/teams`)
      .set(admin.headers)
      .send({
        ids: [teamResponse.body.data.id],
      })
      .expect(201);

    const teamsResponse = await request(context.httpServer)
      .get(`/api/v1/projects/${createdProject.body.data.id}/teams`)
      .set(admin.headers)
      .expect(200);

    expect(teamsResponse.body.success).toBe(true);
    expect(teamsResponse.body.data.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: teamResponse.body.data.id,
          name: "Project Team",
        }),
      ]),
    );
  });

  it("DELETE /api/v1/projects/:id/teams removes project teams", async () => {
    const admin = await authenticateUser(context, {
      email: "project-team-remove-admin@example.com",
      username: "project-team-remove-admin",
      password: "Password1!",
      role: UserRole.ADMIN,
    });

    const teamResponse = await request(context.httpServer)
      .post("/api/v1/teams")
      .set(admin.headers)
      .send({
        name: "Removable Team",
      })
      .expect(201);

    const createdProject = await request(context.httpServer)
      .post("/api/v1/projects")
      .set(admin.headers)
      .send({
        name: "Remove Teams Project",
      })
      .expect(201);

    await request(context.httpServer)
      .post(`/api/v1/projects/${createdProject.body.data.id}/teams`)
      .set(admin.headers)
      .send({
        ids: [teamResponse.body.data.id],
      })
      .expect(201);

    const response = await request(context.httpServer)
      .delete(`/api/v1/projects/${createdProject.body.data.id}/teams`)
      .set(admin.headers)
      .send({
        ids: [teamResponse.body.data.id],
      })
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      data: {
        ids: [teamResponse.body.data.id],
        deleted: true,
      },
    });

    const teamsResponse = await request(context.httpServer)
      .get(`/api/v1/projects/${createdProject.body.data.id}/teams`)
      .set(admin.headers)
      .expect(200);

    expect(teamsResponse.body.data.total).toBe(0);
  });
});
