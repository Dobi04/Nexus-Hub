import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "../src/Config/JwtConfig";
import { parseId } from "../src/Middlewares/access/TeamAccess";
import { UserRole } from "../src/Domain/enums/UserRole";
import { ADMIN, MEMBER, OTHER_OWNER, OTHER_TEAM, OUTSIDER, OWNER, PROJECT, TASK, TEAM, TEST_SECRET, startServer, tokenFor } from "./fakes";

let app: Awaited<ReturnType<typeof startServer>>;
beforeEach(async () => { app = await startServer(); });
afterEach(async () => { await app.close(); });

const deadline = "2999-01-01 00:00:00";
const projectBody = { teamId: TEAM, name: "Project", description: "", deadline, status: "planning", priority: "LOW" };
const taskBody = { projectId: PROJECT, creatorId: OWNER, title: "Task", description: "", priority: "LOW", deadline, status: "TODO", estimatedHours: 1 };
const account = { username: "new-user", email: "new@example.com", password: "Password1" };

describe("registration", () => {
  test("ignores a role sent in the request", async () => {
    const res = await app.send("POST", "/auth/register", { body: { ...account, role: "ADMIN" } });
    assert.equal(res.status, 201);
    assert.equal((jwt.decode(res.body.data) as { role: string }).role, "USER");
    assert.equal([...app.users.values()].find((u) => u.username === account.username)!.role, UserRole.USER);
  });
});

describe("deactivated users", () => {
  test("cannot sign in, and their existing token stops working", async () => {
    const { body } = await app.send("POST", "/auth/register", { body: account });
    const login = { body: { username: account.username, password: account.password } };
    assert.equal((await app.send("POST", "/auth/login", login)).status, 200);
    assert.equal((await app.send("GET", "/users/me", { token: body.data })).status, 200);

    const id = (jwt.decode(body.data) as { id: number }).id;
    assert.equal((await app.send("PATCH", `/users/${id}/deactivate`, { as: ADMIN })).status, 200);

    assert.equal((await app.send("POST", "/auth/login", login)).status, 401);
    assert.equal((await app.send("GET", "/users/me", { token: body.data })).status, 401);
  });
});

describe("tokens", () => {
  test("the role comes from the database, not the token", async () => {
    assert.equal((await app.send("GET", "/users", { token: tokenFor(OUTSIDER, UserRole.ADMIN) })).status, 403);
    assert.equal((await app.send("GET", "/users", { token: tokenFor(ADMIN, UserRole.USER) })).status, 200);
  });
  test("rejects other keys, the empty key and unknown users", async () => {
    const unsigned = jwt.sign({ id: ADMIN }, "", { algorithm: "none" });
    for (const token of [tokenFor(ADMIN, UserRole.ADMIN, "x".repeat(40)), unsigned, tokenFor(999), "not-a-token"])
      assert.equal((await app.send("GET", "/users/me", { token })).status, 401);
  });
  test("returns 503 when the user cannot be checked", async () => {
    app.state.databaseDown = true;
    assert.equal((await app.send("GET", "/users/me", { as: OWNER })).status, 503);
  });
});

describe("JWT_SECRET", () => {
  test("must be set and long enough", () => {
    for (const value of ["", "   ", "short", "x".repeat(31)]) {
      process.env.JWT_SECRET = value;
      assert.throws(getJwtSecret, /JWT_SECRET/);
    }
    delete process.env.JWT_SECRET;
    assert.throws(getJwtSecret, /JWT_SECRET/);
    process.env.JWT_SECRET = TEST_SECRET;
    assert.equal(getJwtSecret(), TEST_SECRET);
  });
});

type Level = "view" | "member" | "owner";
const routes: [Level, string, string, unknown?][] = [
  ["view", "GET", `/teams/${TEAM}`],
  ["view", "GET", `/projects/team/${TEAM}`],
  ["view", "GET", `/projects/${PROJECT}`],
  ["view", "GET", `/tasks/project/${PROJECT}`],
  ["view", "GET", `/tasks/${TASK}`],
  ["member", "POST", `/projects/${PROJECT}/watch`, { username: "member" }],
  ["member", "DELETE", `/projects/${PROJECT}/watch?username=owner`],
  ["member", "POST", `/projects/${PROJECT}/tags`, { name: "tag" }],
  ["member", "DELETE", `/projects/${PROJECT}/tags/1`],
  ["member", "POST", "/tasks", taskBody],
  ["member", "PUT", `/tasks/${TASK}`, taskBody],
  ["member", "PATCH", `/tasks/${TASK}/status`, { status: "DONE" }],
  ["member", "DELETE", `/tasks/${TASK}`],
  ["member", "POST", `/tasks/${TASK}/assignees`, { username: "member" }],
  ["member", "DELETE", `/tasks/${TASK}/assignees/${MEMBER}`],
  ["member", "POST", `/tasks/${TASK}/comments`, { content: "Hi" }],
  ["owner", "PUT", `/teams/${TEAM}`, { name: "Renamed", description: "" }],
  ["owner", "DELETE", `/teams/${TEAM}`],
  ["owner", "POST", `/teams/${TEAM}/members`, { username: "outsider" }],
  ["owner", "PATCH", `/teams/${TEAM}/members/${MEMBER}/role`, { role: "MEMBER" }],
  ["owner", "DELETE", `/teams/${TEAM}/members/${MEMBER}`],
  ["owner", "POST", "/projects", projectBody],
  ["owner", "PUT", `/projects/${PROJECT}`, projectBody],
  ["owner", "DELETE", `/projects/${PROJECT}`],
];

describe("permissions", () => {
  for (const [level, method, path, body] of routes) {
    test(`${method} ${path} requires ${level}`, async () => {
      assert.equal((await app.send(method, path, { body })).status, 401, "signed out");
      assert.equal((await app.send(method, path, { body, as: OUTSIDER })).status, 403, "outsider");
      assert.equal((await app.send(method, path, { body, as: OTHER_OWNER })).status, 403, "owner of another team");
      if (level !== "view") assert.equal((await app.send(method, path, { body, as: ADMIN })).status, 403, "administrator");
      // A member may remove themselves, which has its own test.
      if (level === "owner" && path !== `/teams/${TEAM}/members/${MEMBER}`)
        assert.equal((await app.send(method, path, { body, as: MEMBER })).status, 403, "member");
      assert.deepEqual(app.writes, [], "refused requests must not change anything");

      const allowed = level === "view" ? [ADMIN, MEMBER, OWNER] : level === "member" ? [MEMBER, OWNER] : [OWNER];
      for (const as of allowed) {
        const res = await app.send(method, path, { body, as });
        assert.ok(res.status < 300, `user ${as} got ${res.status}: ${res.body.message}`);
      }
    });
  }

  test("a project cannot be changed by naming your own team in the request", async () => {
    const res = await app.send("PUT", `/projects/${PROJECT}`, { as: OTHER_OWNER, body: { ...projectBody, teamId: OTHER_TEAM } });
    assert.equal(res.status, 403);
    assert.deepEqual(app.writes, []);
  });
  test("a member can leave but cannot remove someone else", async () => {
    assert.equal((await app.send("DELETE", `/teams/${TEAM}/members/${OWNER}`, { as: MEMBER })).status, 403);
    assert.equal((await app.send("DELETE", `/teams/${TEAM}/members/${MEMBER}`, { as: MEMBER })).status, 200);
  });
  test("a task is always created in the caller's name", async () => {
    await app.send("POST", "/tasks", { as: MEMBER, body: taskBody });
    assert.equal((app.writes[0].args[0] as { creatorId: number }).creatorId, MEMBER);
  });
  test("missing records return 404 and malformed ids 400", async () => {
    assert.equal((await app.send("GET", "/projects/999", { as: OWNER })).status, 404);
    assert.equal((await app.send("GET", `/projects/${PROJECT}abc`, { as: OWNER })).status, 400);
    for (const id of ["0", "-1", "1.5", "0x10", "", [PROJECT], null, undefined]) assert.equal(parseId(id), null);
  });
});
