import { Request, Response, Router } from "express";
import { IProjectService } from "../../Domain/services/project/IProjectService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { CreateProjectDto } from "../../Domain/DTOs/projects/CreateProjectDto";
import { ProjectStatus } from "../../Domain/enums/ProjectStatus";
import { ProjectWatcherDto } from "../../Domain/DTOs/projects/ProjectWatchersDto";
import { IProjectWatcherService } from "../../Domain/services/project/IProjectWatcherService";
import { ProjectTagDto } from "../../Domain/DTOs/projects/ProjectTagDto";
import { IProjectTagService } from "../../Domain/services/project/IProjectTagService";

export class ProjectController {
  private readonly router = Router();

  public constructor(
    private readonly projectService: IProjectService,
    private readonly projectWatcherService: IProjectWatcherService,
    private readonly projectTagService: IProjectTagService
  ) {
    this.router.get("/projects/team/:teamId", authenticate, this.getByTeamId.bind(this));
    this.router.post("/projects/", authenticate, this.createProject.bind(this));
    this.router.put("/projects/:id", authenticate, this.updateProject.bind(this));
    this.router.delete("/projects/:id", authenticate, this.deleteProject.bind(this))
    this.router.get("/:id", authenticate, this.getProjectDetails.bind(this));

    //Project Watchers
    this.router.post("/:id/watch", authenticate, this.startWatching.bind(this));
    this.router.delete("/:id/watch", authenticate, this.stopWatching.bind(this));
    
    //Project Tags
    this.router.post("/:id/tags", authenticate, this.addTag.bind(this));
    this.router.delete("/:id/tags/:tagId", authenticate, this.removeTag.bind(this));
  }

  private async getByTeamId(req: Request, res: Response): Promise<void> {
    const teamId = parseInt(req.params.teamId as string);
    if (isNaN(teamId)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
    const result = await this.projectService.getByTeamId(teamId);
    res.status(200).json({ success: true, data: result });
  }

  private async createProject(req: Request, res: Response): Promise<void> {
    const newProject: CreateProjectDto = req.body;
    if(newProject.name.trim() === "" || newProject.name.length < 2 || newProject.name.length > 120 ) {
      res.status(400).json({ success: false, message:"Naziv projekta je obavezan"} );
      return;
    }
    if(newProject.deadline < new Date()) {
      res.status(400).json({ success: false, message:"Rok mora biti u budućnosti"});
      return;
    }
    if(!Object.values(ProjectStatus).includes(newProject.status)) {
      res.status(400).json({ success: false, message:"Izaberite validan status"});
      return;
    }
    const result = await this.projectService.createProject(newProject);
    if(result.id === 0) { res.status(500).json({success: false}); return; }
    res.status(200).json({ success: true });
  }

  private async updateProject(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
    const ok = await this.projectService.update(id, req.body, req.user!.id);
    res.status(ok ? 200 : 500).json({ success: ok });
  }

  private async deleteProject(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
    const ok = await this.projectService.delete(id);
    res.status(ok ? 200 : 500).json({ success: ok });
  }

  private async getProjectDetails(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
    const result = await this.projectService.getById(id);
    if(result[0].id === 0) { res.status(404).json({success: false, message: "Project not found"}); return; }
    res.status(200).json({success: true, data: result});
  }

  private async startWatching(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string);
    if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return; }
    const dto: ProjectWatcherDto = req.body;
    const result = await this.projectWatcherService.addWatcher(dto);
    if(result.projectId === 0 || result.userId === 0) { res.status(500).json({success: false, message:"Failed to start watching project"}); return; }
    res.status(200).json({ success: true });
  }

  private async stopWatching(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string);
    if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return; }
    const dto: ProjectWatcherDto = req.body;
    const result = await this.projectWatcherService.removeMember(dto);
    res.status(result ? 200 : 500).json({success: result});
  }

  private async addTag(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string);
    if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return; }
    const dto: ProjectTagDto = req.body;
    const result = await this.projectTagService.addTag(dto);
    if(result.projectId === 0 || result.tagId === 0) { res.status(500).json({ success: false, message: "Failed to add tag to project" }); return; }
    res.status(201).json({ success: true, data: result });
  }

  private async removeTag(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string);
    const tagId = parseInt(req.params.tagId as string);
    if(isNaN(id) || isNaN(tagId)) { res.status(400).json({ success: false, message: "Invalid ID" }); return; }
    const ok = await this.projectTagService.removeTag(id, tagId);
    res.status(ok ? 200 : 500).json({success: ok});
  }

  public getRouter(): Router { return this.router; }
}
