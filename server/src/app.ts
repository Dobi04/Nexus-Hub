import "dotenv/config";
import { ConsoleLoggerService } from "./Services/logger/ConsoleLoggerService";
import { DbManager } from "./Database/connection/DbConnectionPool";
import { UserRepository }   from "./Database/repositories/users/UserRepository";
import { TeamRepository } from "./Database/repositories/teams/TeamRepository";
import { TeamMemberRepository } from "./Database/repositories/teams/TeamMemberRepository";
import { ProjectRepository } from "./Database/repositories/projects/ProjectRepository";
import { ProjectWatcherRepository } from "./Database/repositories/projects/ProjectWatcherRepository";
import { AuditRepository } from "./Database/repositories/audits/AuditRepository";
import { ProjectTagRepository } from "./Database/repositories/projects/ProjectTagRepository";
import { TagRepository } from './Database/repositories/tags/TagRepository';
import { TaskRepository } from "./Database/repositories/tasks/TaskRepository";
import { CommentRepository } from "./Database/repositories/comments/CommentRepository";
import { TaskAsigneeRepository } from './Database/repositories/tasks/TaskAsigneeRepository';
import { HealthService } from './Services/health/HealthService';
import { createApp } from "./createApp";

export const logger = new ConsoleLoggerService();
export const db     = new DbManager(logger);

// Repositories
const userRepo       = new UserRepository(db, logger);
const teamRepo       = new TeamRepository(db, logger);
const teamMemberRepo = new TeamMemberRepository(db, logger);
const projectRepo    = new ProjectRepository(db, logger);
const projectWatcherRepo = new ProjectWatcherRepository(db, logger);
const projectTagRepo = new ProjectTagRepository(db, logger);
const tagRepo        = new TagRepository(db, logger);
const taskRepo       = new TaskRepository(db, logger);
const commentRepo   = new CommentRepository(db, logger);
const taskAsigneeRepo = new TaskAsigneeRepository(db, logger);
const auditRepo      = new AuditRepository(db,logger);

const app = createApp(
  { userRepo, teamRepo, teamMemberRepo, projectRepo, projectWatcherRepo, projectTagRepo, tagRepo, taskRepo, commentRepo, taskAsigneeRepo, auditRepo },
  new HealthService(db),
);

export default app;
