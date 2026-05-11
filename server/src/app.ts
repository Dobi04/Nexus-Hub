import "dotenv/config";
import express from "express";
import cors from "cors";

import { ConsoleLoggerService } from "./Services/logger/ConsoleLoggerService";
import { DbManager } from "./Database/connection/DbConnectionPool";

import { UserRepository }   from "./Database/repositories/users/UserRepository";
import { NexusRepository } from "./Database/repositories/nexus/NexusRepository";
import { TeamRepository } from './Database/repositories/teams/TeamRepository';
import { TeamMemberRepository } from "./Database/repositories/teammembers/TeamMemberRepository";

import { AuthService }   from "./Services/auth/AuthService";
import { UserService }   from "./Services/users/UserService";
import { NexusService } from "./Services/nexus/NexusService";
import { TeamService } from "./Services/teams/TeamService";
import { TeamMemberService } from "./Services/teammembers/TeamMemberService";

import { AuthController }   from "./WebAPI/controllers/AuthController";
import { UserController }   from "./WebAPI/controllers/UserController";
import { NexusController } from "./WebAPI/controllers/NexusController";
import { TeamController } from './WebAPI/controllers/TeamController';
import { TeamMemberController } from "./WebAPI/controllers/TeamMemberController";

export const logger = new ConsoleLoggerService();
export const db     = new DbManager(logger);

// Repositories
const userRepo   = new UserRepository(db, logger);
const entityRepo = new NexusRepository(db, logger);
const teamReop = new TeamRepository(db, logger);
const teamMemberRepo = new TeamMemberRepository(db, logger);

// Services
const authService           = new AuthService(userRepo);
const userService           = new UserService(userRepo);
const entityService         = new NexusService(entityRepo);
const teamService           = new TeamService(teamReop, teamMemberRepo);
const teamMemberService     = new TeamMemberService(teamMemberRepo);

// Express
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL ?? "*" }));
app.use(express.json({ limit: "10mb" }));

app.use("/api/v1", new AuthController(authService).getRouter());
app.use("/api/v1", new UserController(userService).getRouter());
app.use("/api/v1", new NexusController(entityService).getRouter());
app.use("/api/v1/teams", new TeamController(teamService).getRouter());
app.use("/api/v1/team_members", new TeamMemberController(teamMemberService).getRouter());


export default app;
