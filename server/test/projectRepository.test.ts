import assert from "node:assert/strict";
import { test } from "node:test";
import { DbManager } from "../src/Database/connection/DbConnectionPool";
import { ProjectRepository } from "../src/Database/repositories/projects/ProjectRepository";
import { Project } from "../src/Domain/models/Project";
import { ILoggerService } from "../src/Domain/services/logger/ILoggerService";

test("project update puts only known column names into the SQL", async () => {
  const calls: [string, unknown[]][] = [];
  const conn = { execute: async (sql: string, values: unknown[]) => { calls.push([sql, values]); return [{ affectedRows: 1 }]; }, release() {} };
  const db = { getWriteConnection: async () => ({ success: true, conn, nodeName: "master" }) } as unknown as DbManager;
  const repo = new ProjectRepository(db, {} as ILoggerService);

  const fields = { name: "New", teamId: 9, "TEAM_ID = 9, name": "x" } as Partial<Project>;
  assert.equal((await repo.update(1, fields)).isOk, true);
  assert.deepEqual(calls, [["UPDATE projects SET name = ? WHERE id = ?", ["New", 1]]]);
});
