import { Request, Response, Router } from "express";
import { IProjectService } from "../../Domain/services/project/IProjectService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { CreateProjectDto } from "../../Domain/DTOs/projects/CreateProjectDto";
import { ProjectStatus } from "../../Domain/enums/ProjectStatus";

export class ProjectController {
  private readonly router = Router();

  public constructor(private readonly projectService: IProjectService) {
    this.router.get("/team/:teamId", authenticate, this.getByTeamId.bind(this));
    this.router.post("/", authenticate, this.createProject.bind(this));
    this.router.put("/:id", authenticate, this.updateProject.bind(this));
    this.router.delete("/:id", authenticate, this.deleteProject.bind(this))
    //NEDOVRSENO:
    //this.router.get("/:id", authenticate, this.getProjectDetails.bind(this));         <= fale tagovi i taskovi
    //this.router.post("/:id/tags", authenticate, this.addTag.bind(this));              <= fale tagovi
    //this.router.delete("/:id/tags/:tagId", authenticate, this.removeTag.bind(this));  <= fale tagovi
    //this.router.post("/:id/watch", authenticate, this.startWatching.bind(this))       <= fale posmatraci projekta
    //this.router.delete("/:id/watch", authenticate, this.stopWatching.bind(this))      <= fale posmatraci projekta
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
    const ok = await this.projectService.update(id, req.body);
    res.status(ok ? 200 : 500).json({ success: ok });
  }

  private async deleteProject(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
    const ok = await this.projectService.delete(id);
    res.status(ok ? 200 : 500).json({ success: ok });
  }

  public getRouter(): Router { return this.router; }
}
