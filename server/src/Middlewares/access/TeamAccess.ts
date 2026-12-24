import { Request, RequestHandler, Response } from "express";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";
import { UserRole } from "../../Domain/enums/UserRole";
import { IProjectRepository } from "../../Domain/repositories/projects/IProjectRepository";
import { ITaskRepository } from "../../Domain/repositories/tasks/ITaskRepository";
import { ITeamMemberRepository } from "../../Domain/repositories/teams/ITeamMemberRepository";
import { ITeamRepository } from "../../Domain/repositories/teams/ITeamRepository";
import { Result } from "../../Domain/types/Result";
import { ResultError } from "../../Domain/types/ResultError";
import { mapError } from "../../WebAPI/helpers/ResponseErrorMapper";

/** view: members and administrators. member: team members. owner: the team owner. */
export type AccessLevel = "view" | "member" | "owner";

type IdSource = (req: Request) => unknown;
type TeamIdResult = Result<number, ResultError>;

export const fromParam = (name: string): IdSource => (req) => req.params[name];
export const fromBody = (name: string): IdSource => (req) => req.body?.[name];

export function parseId(value: unknown): number | null {
  if (typeof value !== "number" && typeof value !== "string") return null;
  if (!/^[1-9]\d*$/.test(String(value))) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

/**
 * Checks the caller's place in the team that owns a team, project or task.
 * The team is always read from the database, never taken from the request.
 */
export class TeamAccess {
  public constructor(
    private readonly teamRepo: ITeamRepository,
    private readonly teamMemberRepo: ITeamMemberRepository,
    private readonly projectRepo: IProjectRepository,
    private readonly taskRepo: ITaskRepository,
  ) {}

  public team(level: AccessLevel, source: IdSource): RequestHandler {
    return this.guard(level, source, (id) => this.teamOfTeam(id));
  }

  public project(level: AccessLevel, source: IdSource): RequestHandler {
    return this.guard(level, source, (id) => this.teamOfProject(id));
  }

  public task(level: AccessLevel, source: IdSource): RequestHandler {
    return this.guard(level, source, (id) => this.teamOfTask(id));
  }

  /** Members may remove themselves; anyone else can be removed only by the owner. */
  public removeMember(teamParam: string, userParam: string): RequestHandler {
    const asOwner = this.team("owner", fromParam(teamParam));
    const asMember = this.team("member", fromParam(teamParam));
    return (req, res, next) => {
      const leaving = req.user !== undefined && parseId(req.params[userParam]) === req.user.id;
      return (leaving ? asMember : asOwner)(req, res, next);
    };
  }

  private guard(level: AccessLevel, source: IdSource, findTeam: (id: number) => Promise<TeamIdResult>): RequestHandler {
    return async (req, res, next) => {
      const user = req.user;
      if (!user) { this.refuse(res, 401, "Invalid token"); return; }

      const id = parseId(source(req));
      if (id === null) { this.refuse(res, 400, "Invalid id"); return; }

      const teamId = await findTeam(id);
      if (teamId.isErr) { this.refuse(res, mapError(teamId.getError()), teamId.getErrorMessage() || "Could not check access"); return; }

      if (level === "view" && user.role === UserRole.ADMIN) { next(); return; }

      const members = await this.teamMemberRepo.findByTeamId(teamId.getValue());
      if (members.isErr) { this.refuse(res, mapError(members.getError()), "Could not check access"); return; }

      const membership = members.getValue().find((m) => m.userId === user.id);
      const allowed = level === "owner" ? membership?.role === TeamMemberRole.OWNER : membership !== undefined;
      if (!allowed) {
        this.refuse(res, 403, level === "owner" ? "Only the team owner can do this" : "You are not a member of this team");
        return;
      }
      next();
    };
  }

  private async teamOfTeam(id: number): Promise<TeamIdResult> {
    const team = await this.teamRepo.findById(id);
    return team.isErr ? Result.err(team.getError(), team.getErrorMessage()) : Result.ok(id);
  }

  private async teamOfProject(id: number): Promise<TeamIdResult> {
    const project = await this.projectRepo.findById(id);
    return project.isErr ? Result.err(project.getError(), project.getErrorMessage()) : Result.ok(project.getValue().teamId);
  }

  private async teamOfTask(id: number): Promise<TeamIdResult> {
    const task = await this.taskRepo.getById(id);
    return task.isErr ? Result.err(task.getError(), task.getErrorMessage()) : this.teamOfProject(task.getValue().projectId);
  }

  private refuse(res: Response, status: number, message: string): void {
    res.status(status).json({ success: false, message });
  }
}
