import request from "supertest";
import { UserRole } from "../src/users/user-role.enum";
import {
  bootstrapTestApp,
  clearDatabase,
  closeTestApp,
  type E2eTestContext,
} from "./helpers/e2e-app.helper";
import { authenticateUser } from "./helpers/auth.helper";

describe("Tasks CRUD (e2e)", () => {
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

  it("POST /api/v1/tasks creates a task", async () => {
    const auth = await authenticateUser(context, {
      email: "task-create@example.com",
      username: "task-create-user",
      password: "Password1!",
      role: UserRole.USER,
    });

    const response = await request(context.httpServer)
      .post("/api/v1/tasks")
      .set(auth.headers)
      .send({
        title: "Write tests",
        content: "Add e2e coverage",
      })
      .expect(201);

    expect(response.body).toEqual({
      success: true,
      data: expect.objectContaining({
        id: expect.any(Number),
        title: "Write tests",
        content: "Add e2e coverage",
        status: 1,
      }),
    });
  });

  it("POST /api/v1/tasks rejects invalid payloads", async () => {
    const auth = await authenticateUser(context, {
      email: "task-invalid@example.com",
      username: "task-invalid-user",
      password: "Password1!",
    });

    const response = await request(context.httpServer)
      .post("/api/v1/tasks")
      .set(auth.headers)
      .send({
        title: "",
        content: "x".repeat(101),
      })
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.error.message).toEqual(
      expect.arrayContaining([
        "title must be longer than or equal to 1 characters",
        "content must be shorter than or equal to 100 characters",
      ]),
    );
  });

  it("GET /api/v1/tasks lists only the authenticated user's tasks", async () => {
    const auth = await authenticateUser(context, {
      email: "task-list@example.com",
      username: "task-list-user",
      password: "Password1!",
    });
    const other = await authenticateUser(context, {
      email: "task-other@example.com",
      username: "task-other-user",
      password: "Password1!",
    });

    await request(context.httpServer)
      .post("/api/v1/tasks")
      .set(auth.headers)
      .send({
        title: "Visible task",
        content: "Owned by auth user",
      })
      .expect(201);

    await request(context.httpServer)
      .post("/api/v1/tasks")
      .set(other.headers)
      .send({
        title: "Hidden task",
        content: "Owned by another user",
      })
      .expect(201);

    const response = await request(context.httpServer)
      .get("/api/v1/tasks")
      .set(auth.headers)
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      data: {
        page: 1,
        pageSize: 10,
        total: 1,
        items: [
          expect.objectContaining({
            title: "Visible task",
            content: "Owned by auth user",
          }),
        ],
      },
    });
  });

  it("GET /api/v1/tasks/:id returns the owned task", async () => {
    const auth = await authenticateUser(context, {
      email: "task-get@example.com",
      username: "task-get-user",
      password: "Password1!",
    });

    const created = await request(context.httpServer)
      .post("/api/v1/tasks")
      .set(auth.headers)
      .send({
        title: "Fetch me",
        content: "Owned task",
      })
      .expect(201);

    const response = await request(context.httpServer)
      .get(`/api/v1/tasks/${created.body.data.id}`)
      .set(auth.headers)
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      data: expect.objectContaining({
        id: created.body.data.id,
        title: "Fetch me",
      }),
    });
  });

  it("GET /api/v1/tasks/:id returns 404 for an inaccessible task", async () => {
    const auth = await authenticateUser(context, {
      email: "task-owner@example.com",
      username: "task-owner-user",
      password: "Password1!",
    });
    const other = await authenticateUser(context, {
      email: "task-reader@example.com",
      username: "task-reader-user",
      password: "Password1!",
    });

    const created = await request(context.httpServer)
      .post("/api/v1/tasks")
      .set(auth.headers)
      .send({
        title: "Private task",
        content: "Should not be visible",
      })
      .expect(201);

    const response = await request(context.httpServer)
      .get(`/api/v1/tasks/${created.body.data.id}`)
      .set(other.headers)
      .expect(404);

    expect(response.body.success).toBe(false);
    expect(response.body.error.message).toEqual(
      `Task with id: ${created.body.data.id} not found.`,
    );
  });

  it("PATCH /api/v1/tasks/:id updates a task", async () => {
    const auth = await authenticateUser(context, {
      email: "task-update@example.com",
      username: "task-update-user",
      password: "Password1!",
    });

    const created = await request(context.httpServer)
      .post("/api/v1/tasks")
      .set(auth.headers)
      .send({
        title: "Old title",
        content: "Old content",
      })
      .expect(201);

    const response = await request(context.httpServer)
      .patch(`/api/v1/tasks/${created.body.data.id}`)
      .set(auth.headers)
      .send({
        title: "New title",
      })
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      data: expect.objectContaining({
        id: created.body.data.id,
        title: "New title",
        content: "Old content",
      }),
    });
  });

  it("PATCH /api/v1/tasks/:id rejects an empty update payload", async () => {
    const auth = await authenticateUser(context, {
      email: "task-empty-update@example.com",
      username: "task-empty-update-user",
      password: "Password1!",
    });

    const created = await request(context.httpServer)
      .post("/api/v1/tasks")
      .set(auth.headers)
      .send({
        title: "Needs update",
        content: "But body is empty",
      })
      .expect(201);

    const response = await request(context.httpServer)
      .patch(`/api/v1/tasks/${created.body.data.id}`)
      .set(auth.headers)
      .send({})
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.error.message).toBe("Request body cannot be empty");
  });

  it("DELETE /api/v1/tasks/:id deletes a task", async () => {
    const auth = await authenticateUser(context, {
      email: "task-delete@example.com",
      username: "task-delete-user",
      password: "Password1!",
    });

    const created = await request(context.httpServer)
      .post("/api/v1/tasks")
      .set(auth.headers)
      .send({
        title: "Delete me",
        content: "Cleanup target",
      })
      .expect(201);

    const response = await request(context.httpServer)
      .delete(`/api/v1/tasks/${created.body.data.id}`)
      .set(auth.headers)
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      data: {
        ids: [created.body.data.id],
        deleted: true,
      },
    });
  });
});
