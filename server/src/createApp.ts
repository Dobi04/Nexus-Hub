import express from "express";
import cors from "cors";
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
import { ProjectTagService } from "./Services/projects/ProjectTagService";
import { TagService } from "./Services/tags/TagService";
import { TagController } from "./WebAPI/controllers/TagController";
import { TaskService } from './Services/tasks/TaskService';
import { TaskAsigneeService } from "./Services/tasks/TaskAsigneeService";
import { TaskCommentService } from "./Services/tasks/TaskCommentService";
import { TaskController } from "./WebAPI/controllers/TaskController";
import { AuditController } from "./WebAPI/controllers/AuditController";
import { HealthController } from "./WebAPI/controllers/HealthController";
import { IHealthService } from "./Domain/services/health/IHealthService";
import { loadCurrentUser } from "./Middlewares/authentification/AuthMiddleware";
import { TeamAccess } from "./Middlewares/access/TeamAccess";
import { IUserRepository } from "./Domain/repositories/users/IUserRepository";
import { ITeamRepository } from "./Domain/repositories/teams/ITeamRepository";
import { ITeamMemberRepository } from "./Domain/repositories/teams/ITeamMemberRepository";
import { IProjectRepository } from "./Domain/repositories/projects/IProjectRepository";
import { IProjectWatcherRepository } from "./Domain/repositories/projects/IProjectWatcherRepository";
import { IProjectTagRepository } from "./Domain/repositories/projects/IProjectTagRepository";
import { ITagRepository } from "./Domain/repositories/tags/ITagRepository";
import { ITaskRepository } from "./Domain/repositories/tasks/ITaskRepository";
import { ITaskCommentRepository } from "./Domain/repositories/tasks/ICommentRepository";
import { ITaskAsigneeRepository } from "./Domain/repositories/tasks/ITaskAsigneeRepository";
import { IAuditRepository } from "./Domain/repositories/audits/IAuditRepository";

export type Repositories = {
  userRepo: IUserRepository;
  teamRepo: ITeamRepository;
  teamMemberRepo: ITeamMemberRepository;
  projectRepo: IProjectRepository;
  projectWatcherRepo: IProjectWatcherRepository;
  projectTagRepo: IProjectTagRepository;
  tagRepo: ITagRepository;
  taskRepo: ITaskRepository;
  commentRepo: ITaskCommentRepository;
  taskAsigneeRepo: ITaskAsigneeRepository;
  auditRepo: IAuditRepository;
};

export function createApp(repositories: Repositories, healthService: IHealthService): express.Express {
  const { userRepo, teamRepo, teamMemberRepo, projectRepo, projectWatcherRepo, projectTagRepo, tagRepo, taskRepo, commentRepo, taskAsigneeRepo, auditRepo } = repositories;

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

  const access = new TeamAccess(teamRepo, teamMemberRepo, projectRepo, taskRepo);

  // Express
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_URL ?? "*" }));
  app.use(express.json({ limit: "10mb" }));
  app.use("/api/v1", loadCurrentUser(userRepo));

  app.use("/api/v1", new AuthController(authService).getRouter());
  app.use("/api/v1", new UserController(userService).getRouter());
  app.use("/api/v1", new TeamController(teamService, teamMemberService, access).getRouter());
  app.use("/api/v1", new ProjectController(projectService, projectWatcherService, projectTagService, access).getRouter());
  app.use("/api/v1", new TagController(tagService).getRouter());
  app.use("/api/v1", new TaskController(taskService, taskAsigneeService, taskCommentService, access).getRouter());
  app.use("/api/v1", new AuditController(auditService).getRouter());
  app.use("/api/v1", new HealthController(healthService).getRouter());

  return app;
}
