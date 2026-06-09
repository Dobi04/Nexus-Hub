import "dotenv/config";
import express from "express";
import cors from "cors";

import { ConsoleLoggerService } from "./Services/logger/ConsoleLoggerService";
import { DbManager } from "./Database/connection/DbConnectionPool";

import { UserRepository }   from "./Database/repositories/users/UserRepository";
import { TeamRepository } from "./Database/repositories/teams/TeamRepository";
import { TeamMemberRepository } from "./Database/repositories/teams/TeamMemberRepository";
import { ProjectRepository } from "./Database/repositories/projects/ProjectRepository";
import { ProjectWatcherRepository } from "./Database/repositories/projects/ProjectWatcherRepository";
import { AuditRepository } from "./Database/repositories/audits/AuditRepository";

import { AuthService }   from "./Services/auth/AuthService";
import { UserService }   from "./Services/users/UserService";
import { TeamService } from "./Services/teams/TeamService";
import { TeamMemberService } from "./Services/teams/TeamMemberService";
import { ProjectService } from './Services/projects/ProjectService';
import { ProjectWatcherService } from "./Services/projects/ProjectWatcherService";
import { AuditService } from "./Services/audits/AuditService";

import { AuthController }   from "./WebAPI/controllers/AuthController";
import { UserController }   from "./WebAPI/controllers/UserController";
import { TeamController } from "./WebAPI/controllers/TeamController";
import { ProjectController } from "./WebAPI/controllers/ProjectController";
import { ProjectTagRepository } from "./Database/repositories/projects/ProjectTagRepository";
import { ProjectTagService } from "./Services/projects/ProjectTagService";
import { TagRepository } from './Database/repositories/tags/TagRepository';
import { TagService } from "./Services/tags/TagService";
import { TagController } from "./WebAPI/controllers/TagController";
import { TaskRepository } from "./Database/repositories/tasks/TaskRepository";
import { TaskService } from './Services/tasks/TaskService';
import { CommentRepository } from "./Database/repositories/comments/CommentRepository";
import { TaskAsigneeRepository } from './Database/repositories/tasks/TaskAsigneeRepository';
import { TaskAsigneeService } from "./Services/tasks/TaskAsigneeService";
import { TaskCommentService } from "./Services/tasks/TaskCommentService";
import { TaskController } from "./WebAPI/controllers/TaskController";
import { AuditController } from "./WebAPI/controllers/AuditController";
import { HealthController } from "./WebAPI/controllers/HealthController";
import { HealthService } from './Services/health/HealthService';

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

// Services
const authService       = new AuthService(userRepo);
const userService       = new UserService(userRepo);
const auditService      = new AuditService(auditRepo);
const teamService       = new TeamService(teamRepo, teamMemberRepo, userRepo, auditService);
const teamMemberService = new TeamMemberService(teamMemberRepo, userRepo, auditService);
const projectService    = new ProjectService(projectRepo, teamMemberRepo, taskRepo, projectTagRepo, projectWatcherRepo, auditService);
const projectWatcherService = new ProjectWatcherService(projectWatcherRepo, userRepo, auditService,teamMemberRepo,projectRepo);
const projectTagService = new ProjectTagService(tagRepo, projectTagRepo, auditService)
const tagService        = new TagService(tagRepo, auditService);
const taskService       = new TaskService(taskRepo, commentRepo, taskAsigneeRepo, userRepo);
const taskAsigneeService = new TaskAsigneeService(taskAsigneeRepo, userRepo,taskRepo,projectRepo,teamMemberRepo);
const taskCommentService = new TaskCommentService(commentRepo, userRepo);
const healthService     = new HealthService(db);

// Express
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL ?? "*" }));
app.use(express.json({ limit: "10mb" }));

app.use("/api/v1", new AuthController(authService).getRouter());
app.use("/api/v1", new UserController(userService).getRouter());
app.use("/api/v1", new TeamController(teamService, teamMemberService).getRouter());
app.use("/api/v1", new ProjectController(projectService, projectWatcherService, projectTagService).getRouter());
app.use("/api/v1", new TagController(tagService).getRouter());
app.use("/api/v1", new TaskController(taskService, taskAsigneeService, taskCommentService).getRouter());
app.use("/api/v1", new AuditController(auditService).getRouter());
app.use("/api/v1", new HealthController(healthService).getRouter());

export default app;
