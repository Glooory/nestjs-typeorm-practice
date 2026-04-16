import request from "supertest";
import { UserRole } from "../../src/users/user-role.enum";
import { User } from "../../src/users/user.entity";
import { E2eTestContext } from "./e2e-app.helper";

interface UserSeedInput {
  email?: string;
  username?: string;
  password?: string;
  role?: UserRole;
}

interface AuthenticatedUser {
  user: User;
  accessToken: string;
  headers: Record<string, string>;
  credentials: {
    email: string;
    username: string;
    password: string;
  };
}

let userSequence = 0;

function buildUserSeed(overrides: UserSeedInput = {}) {
  userSequence += 1;
  const sequence = userSequence;

  return {
    email: overrides.email ?? `user-${sequence}@example.com`,
    username: overrides.username ?? `user-${sequence}`,
    password: overrides.password ?? "Password1!",
    role: overrides.role ?? UserRole.USER,
  };
}

export async function createUser(
  context: E2eTestContext,
  overrides: UserSeedInput = {},
): Promise<User> {
  const seed = buildUserSeed(overrides);
  const user = context.userRepository.create(seed);

  return context.userRepository.save(user);
}

export async function signIn(
  context: E2eTestContext,
  credentials: { email: string; password: string },
): Promise<string> {
  const response = await request(context.httpServer)
    .post("/api/v1/auth/signin")
    .send(credentials)
    .expect(201);

  return response.body.data.accessToken;
}

export function createAuthHeaders(accessToken: string): Record<string, string> {
  return {
    Authorization: `Bearer ${accessToken}`,
  };
}

export async function authenticateUser(
  context: E2eTestContext,
  overrides: UserSeedInput = {},
): Promise<AuthenticatedUser> {
  const seed = buildUserSeed(overrides);
  const user = await createUser(context, seed);
  const accessToken = await signIn(context, {
    email: seed.email,
    password: seed.password,
  });

  return {
    user,
    accessToken,
    headers: createAuthHeaders(accessToken),
    credentials: seed,
  };
}
