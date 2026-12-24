import { AddressInfo } from "node:net";
import jwt from "jsonwebtoken";
import { createApp, Repositories } from "../src/createApp";
import { RepositoryError } from "../src/Domain/enums/RepositoryError";
import { TeamMemberRole } from "../src/Domain/enums/TeamMemberRole";
import { UserRole } from "../src/Domain/enums/UserRole";
import { User } from "../src/Domain/models/User";
import { IHealthService } from "../src/Domain/services/health/IHealthService";
import { Result } from "../src/Domain/types/Result";

export const TEST_SECRET = "test-only-secret-that-is-long-enough-1234";

export const OWNER = 1, MEMBER = 2, OUTSIDER = 3, ADMIN = 4, OTHER_OWNER = 5;
export const TEAM = 10, OTHER_TEAM = 11, PROJECT = 20, TASK = 30;

/** Repositories kept in memory. Every write is recorded so tests can prove that refused requests change nothing. */
export function createFakes() {
  const users = new Map<number, User>();
  const addUser = (id: number, username: string, role = UserRole.USER) =>
    users.set(id, new User(id, username, `${username}@example.com`, role));
  addUser(OWNER, "owner"); addUser(MEMBER, "member"); addUser(OUTSIDER, "outsider");
  addUser(ADMIN, "admin", UserRole.ADMIN); addUser(OTHER_OWNER, "other-owner");

  const writes: { name: string; args: unknown[] }[] = [];
  const write = <T>(name: string, value: T) => async (...args: unknown[]) => { writes.push({ name, args }); return Result.ok(value); };
  const notFound = () => Result.err(RepositoryError.NOT_FOUND, "Not found");
  const member = (teamId: number, userId: number, role: TeamMemberRole) =>
    ({ teamId, userId, role, username: users.get(userId)!.username, email: "", joinedAt: new Date() });
  const state = { databaseDown: false };

  const project = { id: PROJECT, teamId: TEAM, name: "Project", description: "", deadline: new Date(), status: "planning", priority: "LOW" };
  const task = { id: TASK, creatorId: OWNER, projectId: PROJECT, title: "Task", description: "", priority: "LOW", deadline: new Date(), status: "TODO", estimatedHours: 1 };
  const find = (match: (u: User) => boolean) => [...users.values()].find(match) ?? new User();

  const repositories = {
    userRepo: {
      findById: async (id: number) => users.get(id) ?? new User(),
      findAuthInfo: async (id: number) => {
        if (state.databaseDown) return Result.err(RepositoryError.DB_ERROR);
        const u = users.get(id);
        return u ? Result.ok({ id: u.id, username: u.username, role: u.role, isActive: Boolean(u.isActive) }) : notFound();
      },
      findByUsername: async (name: string) => find((u) => u.username === name),
      findByEmail: async (email: string) => find((u) => u.email === email),
      findAll: async () => [...users.values()],
      create: async (u: User) => { const created = new User(100 + users.size, u.username, u.email, u.role, u.passwordHash); users.set(created.id, created); return created; },
      update: async () => true,
      deactivate: async (id: number) => { users.get(id)!.isActive = 0; return true; },
      promote: async (id: number) => { users.get(id)!.role = UserRole.ADMIN; return true; },
    },
    teamRepo: {
      findById: async (id: number) => [TEAM, OTHER_TEAM].includes(id) ? Result.ok({ id, name: "Team", description: "", image: null, createdAt: new Date() }) : notFound(),
      update: write("team.update", true), delete: write("team.delete", true),
    },
    teamMemberRepo: {
      findByTeamId: async (id: number) => Result.ok(id === TEAM
        ? [member(TEAM, OWNER, TeamMemberRole.OWNER), member(TEAM, MEMBER, TeamMemberRole.MEMBER)]
        : [member(OTHER_TEAM, OTHER_OWNER, TeamMemberRole.OWNER)]),
      addMember: write("member.add", member(TEAM, OUTSIDER, TeamMemberRole.MEMBER)),
      updateMemberRole: write("member.role", true), transferOwnership: write("member.transfer", true), deleteMember: write("member.delete", true),
    },
    projectRepo: {
      findById: async (id: number) => id === PROJECT ? Result.ok(project) : notFound(),
      findByTeamId: async () => Result.ok([project]), findAllProjects: async () => Result.ok([project]),
      create: write("project.create", project), update: write("project.update", true), delete: write("project.delete", true),
    },
    projectWatcherRepo: { findByProjectId: async () => Result.ok([{ projectId: PROJECT, userId: OWNER, username: "owner" }]),
      addWatcher: write("watcher.add", { projectId: PROJECT, userId: MEMBER, username: "member" }), removeWatcher: write("watcher.delete", true) },
    projectTagRepo: { findByProjectId: async () => Result.ok([{ projectId: PROJECT, tagId: 1, name: "tag" }]),
      addTag: write("tag.add", { projectId: PROJECT, tagId: 1, name: "tag" }), removeTag: write("tag.delete", true) },
    tagRepo: { getAll: async () => Result.ok([{ id: 1, name: "tag", createdAt: new Date() }]) },
    taskRepo: {
      getById: async (id: number) => id === TASK ? Result.ok(task) : notFound(), getAll: async () => Result.ok([task]),
      create: write("task.create", task), update: write("task.update", true), updateStatus: write("task.status", true), delete: write("task.delete", true),
    },
    commentRepo: { getByTaskId: async () => Result.ok([]), getById: async () => Result.ok({ id: 1, taskId: TASK, userId: MEMBER }),
      create: write("comment.create", { id: 1, taskId: TASK, userId: MEMBER, content: "Hi" }), delete: write("comment.delete", true) },
    taskAsigneeRepo: { getByTaskId: async () => Result.ok([]),
      create: write("assignee.create", { taskId: TASK, userId: MEMBER, assignedAt: new Date(), assignedBy: OWNER }), delete: write("assignee.delete", true) },
    auditRepo: { create: async () => Result.ok(true), log: async () => Result.ok(true), getAllLogs: async () => Result.ok([]) },
  };
  return { users, writes, state, repositories: repositories as unknown as Repositories };
}

export const tokenFor = (id: number, role = UserRole.USER, secret = TEST_SECRET) => jwt.sign({ id, username: "from-token", role }, secret, { expiresIn: "1h" });

export async function startServer() {
  process.env.JWT_SECRET = TEST_SECRET;
  process.env.SALT_ROUNDS = "4";
  const fakes = createFakes();
  const server = createApp(fakes.repositories, {} as IHealthService).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/v1`;

  const send = async (method: string, path: string, options: { as?: number; token?: string; body?: unknown } = {}) => {
    const token = options.token ?? (options.as === undefined ? undefined : tokenFor(options.as));
    const res = await fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
    return { status: res.status, body: await res.json() as { success: boolean; message?: string; data?: any } };
  };
  const close = () => new Promise<void>((resolve) => { server.close(() => resolve()); server.closeAllConnections(); });
  return { ...fakes, send, close };
}
