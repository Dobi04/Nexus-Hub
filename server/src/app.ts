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

import { AuthService }   from "./Services/auth/AuthService";
import { UserService }   from "./Services/users/UserService";
import { TeamService } from "./Services/teams/TeamService";
import { TeamMemberService } from "./Services/teams/TeamMemberService";
import { ProjectService } from './Services/projects/ProjectService';
import { ProjectWatcherService } from "./Services/projects/ProjectWatcherService";

import { AuthController }   from "./WebAPI/controllers/AuthController";
import { UserController }   from "./WebAPI/controllers/UserController";
import { TeamController } from "./WebAPI/controllers/TeamController";
import { ProjectController } from "./WebAPI/controllers/ProjectController";

export const logger = new ConsoleLoggerService();
export const db     = new DbManager(logger);

// Repositories
const userRepo       = new UserRepository(db, logger);
const teamRepo       = new TeamRepository(db, logger);
const teamMemberRepo = new TeamMemberRepository(db, logger);
const projectRepo    = new ProjectRepository(db, logger);
const projectWatcherRepo = new ProjectWatcherRepository(db, logger);

// Services
const authService       = new AuthService(userRepo);
const userService       = new UserService(userRepo);
const teamService       = new TeamService(teamRepo, teamMemberRepo);
const teamMemberService = new TeamMemberService(teamMemberRepo);
const projectService    = new ProjectService(projectRepo, teamMemberRepo);
const projectWatcherService = new ProjectWatcherService(projectWatcherRepo);

// Express
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL ?? "*" }));
app.use(express.json({ limit: "10mb" }));

app.use("/api/v1", new AuthController(authService).getRouter());
app.use("/api/v1", new UserController(userService).getRouter());
app.use("/api/v1/teams", new TeamController(teamService, teamMemberService).getRouter());
app.use("/api/v1", new ProjectController(projectService, projectWatcherService).getRouter());

export default app;
