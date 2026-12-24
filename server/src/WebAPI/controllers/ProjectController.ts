import { TeamAccess, fromBody, fromParam } from "../../Middlewares/access/TeamAccess";
import { Request, Response, Router } from "express";
import { IProjectService } from "../../Domain/services/project/IProjectService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { CreateProjectDto } from "../../Domain/DTOs/projects/CreateProjectDto";
import { ProjectStatus } from "../../Domain/enums/ProjectStatus";
import { ProjectWatcherDto } from "../../Domain/DTOs/projects/ProjectWatchersDto";
import { IProjectWatcherService } from "../../Domain/services/project/IProjectWatcherService";
import { ProjectTagDto } from "../../Domain/DTOs/projects/ProjectTagDto";
import { IProjectTagService } from "../../Domain/services/project/IProjectTagService";
import { RepositoryError } from "../../Domain/enums/RepositoryError";
import { ServiceError } from "../../Domain/enums/ServiseError";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";
import { mapError } from "../helpers/ResponseErrorMapper";
import { validateProject } from "../validators/auth/validateProject";

export class ProjectController {
  private readonly router = Router();

  public constructor(
    private readonly projectService: IProjectService,
    private readonly projectWatcherService: IProjectWatcherService,
    private readonly projectTagService: IProjectTagService,
    private readonly access: TeamAccess
  ) {
    this.router.get("/projects/team/:teamId", authenticate, this.access.team("view", fromParam("teamId")), this.getByTeamId.bind(this));
    this.router.get("/projects/all", authenticate, authorize(UserRole.ADMIN), this.getAllProjects.bind(this));
    this.router.post("/projects/", authenticate, this.access.team("owner", fromBody("teamId")), this.createProject.bind(this));
    this.router.put("/projects/:id", authenticate, this.access.project("owner", fromParam("id")), this.updateProject.bind(this));
    this.router.delete("/projects/:id", authenticate, this.access.project("owner", fromParam("id")), this.deleteProject.bind(this))
    this.router.get("/projects/:id", authenticate, this.access.project("view", fromParam("id")), this.getProjectDetails.bind(this));

    //Project Watchers
    this.router.post("/projects/:id/watch", authenticate, this.access.project("member", fromParam("id")), this.startWatching.bind(this));
    this.router.delete("/projects/:id/watch", authenticate, this.access.project("member", fromParam("id")), this.stopWatching.bind(this));
    
    //Project Tags
    this.router.post("/projects/:id/tags", authenticate, this.access.project("member", fromParam("id")), this.addTag.bind(this));
    this.router.delete("/projects/:id/tags/:tagId", authenticate, this.access.project("member", fromParam("id")), this.removeTag.bind(this));
  }

  // PROJECTS
  private async getByTeamId(req: Request, res: Response): Promise<void> {
    try {
      const teamId = parseInt(req.params.teamId as string);
      if (isNaN(teamId)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
      const result = await this.projectService.getByTeamId(teamId);
      if(result.isErr) { 
          res.status(mapError(result.getError()!)).json({ success: false, message: result.getErrorMessage() }); 
          return;
      }
      res.status(200).json({ success: true, data: result.getValue()! });
    } catch (err) {
      console.error("Get by team id error: ", err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  private async createProject(req: Request, res: Response): Promise<void> {
    try {
      const newProject: CreateProjectDto = req.body;
      const validation = validateProject(newProject.name, newProject.deadline, newProject.status);

      if (!validation.valid) 
      {
        res.status(400).json({ success: false, message: validation.message });
        return;
      }

      const result = await this.projectService.createProject(newProject, req.user!.id);
      if(result.isErr) { 
        res.status(mapError(result.getError()!)).json({ success: false, message: result.getErrorMessage() });
      }
      res.status(201).json({ success: true, message: "Project created", data: result.getValue()! });
    } catch (err) {
      console.error("Create project error: ", err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  private async getAllProjects(req: Request, res: Response): Promise<void> {
  try {
    const result = await this.projectService.getAllProjects();
    
    if (result.isErr) { 
      res.status(mapError(result.getError()!)).json({ success: false, message: result.getErrorMessage() });
      return; 
    }

    res.status(200).json({ success: true, data: result.getValue()! });
  } catch (err) {
    console.error("Get all projects error: ", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
}

  private async updateProject(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

      const ok = await this.projectService.update(id, req.body, req.user!.id);
      if(ok.isErr) { 
        res.status(mapError(ok.getError()!)).json({ success: false, message: ok.getErrorMessage() });
      }
      res.status(200).json({ success: true, message: "Project updated" });
    } catch (err) {
      console.error("Update project error: ", err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  private async deleteProject(req: Request, res: Response): Promise<void> {
    try{
      const id = parseInt(req.params.id as string, 10);
      if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

      const ok = await this.projectService.delete(id, req.user!.id);
      if(ok.isErr) { 
        res.status(mapError(ok.getError()!)).json({ success: false, message: ok.getErrorMessage() });
      }
      res.status(200).json({ success: true, message: "Project deleted" });
    } catch (err) {
      console.error("Delete project error: ", err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  private async getProjectDetails(req: Request, res: Response): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
      const result = await this.projectService.getById(id);
      if(result.isErr) res.status(mapError(result.getError()!)).json({ success: false, message: result.getErrorMessage() });
      res.status(200).json({success: true, data: result.getValue()!});
    } catch (err) {
      console.error("Get project details error: ", err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  // PROJECT WATCHERS
  private async startWatching(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return; }

      const dto: ProjectWatcherDto = req.body;
      dto.projectId = id;
      const result = await this.projectWatcherService.addWatcher(dto, req.user!.username);
      if(result.isErr) { 
        res.status(mapError(result.getError()!)).json({ success: false, message: result.getErrorMessage() });
      }
      res.status(201).json({ success: true, message: "Project watcher added", data: result.getValue()! });
    } catch (err) {
      console.error("Start watching error: ", err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  private async stopWatching(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return; }
      
      const dto: ProjectWatcherDto = { projectId: id, userId: 0, username: req.query.username as string }
      
      const result = await this.projectWatcherService.removeMember(dto);
      if(result.isErr) { 
        res.status(mapError(result.getError()!)).json({ success: false, message: result.getErrorMessage() });
      }
      res.status(200).json({ success: true, message: "Project watcher removed" });
    } catch (err) {
      console.error("Stop watching error: ", err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  // PROJECT TAGS
  private async addTag(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return; }

      var dto: ProjectTagDto = req.body;
      dto.projectId = id;
      const result = await this.projectTagService.addTag(dto);
      if(result.isErr) { 
        res.status(mapError(result.getError()!)).json({ success: false, message: result.getErrorMessage() });
      }

      res.status(201).json({ success: true, message: "Tag added", data: result.getValue()! });
    } catch (err) {
      console.error("Add tag: ", err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  private async removeTag(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      const tagId = parseInt(req.params.tagId as string);
      if(isNaN(id) || isNaN(tagId)) { res.status(400).json({ success: false, message: "Invalid ID" }); return; }

      const ok = await this.projectTagService.removeTag(id, tagId);
      if(ok.isErr) { 
        res.status(mapError(ok.getError()!)).json({ success: false, message: ok.getErrorMessage() });
      }

      res.status(200).json({success: true, message: "Tag removed"});
    } catch (err) {
      console.error("Remove tag: ", err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  public getRouter(): Router { return this.router; }
}
