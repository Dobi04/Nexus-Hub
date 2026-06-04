import { Request, Response, Router } from "express";
import { IProjectService } from "../../Domain/services/project/IProjectService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { CreateProjectDto } from "../../Domain/DTOs/projects/CreateProjectDto";
import { ProjectStatus } from "../../Domain/enums/ProjectStatus";
import { ProjectWatcherDto } from "../../Domain/DTOs/projects/ProjectWatchersDto";
import { IProjectWatcherService } from "../../Domain/services/project/IProjectWatcherService";
import { ProjectTagDto } from "../../Domain/DTOs/projects/ProjectTagDto";
import { IProjectTagService } from "../../Domain/services/project/IProjectTagService";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";

export class ProjectController {
  private readonly router = Router();

  public constructor(
    private readonly projectService: IProjectService,
    private readonly projectWatcherService: IProjectWatcherService,
    private readonly projectTagService: IProjectTagService
  ) {
    this.router.get("/projects/team/:teamId", authenticate, this.getByTeamId.bind(this));
    this.router.get("/projects/all", authenticate, authorize(UserRole.ADMIN), this.getAllProjects.bind(this));
    this.router.post("/projects/", authenticate, this.createProject.bind(this));
    this.router.put("/projects/:id", authenticate, this.updateProject.bind(this));
    this.router.delete("/projects/:id", authenticate, this.deleteProject.bind(this))
    this.router.get("/projects/:id", this.getProjectDetails.bind(this));

    //Project Watchers
    this.router.post("/projects/:id/watch", authenticate, this.startWatching.bind(this));
    this.router.delete("/projects/:id/watch", authenticate, this.stopWatching.bind(this));
    
    //Project Tags
    this.router.post("/projects/:id/tags", authenticate, this.addTag.bind(this));
    this.router.delete("/projects/:id/tags/:tagId", authenticate, this.removeTag.bind(this));
  }

  // PROJECTS
  private async getByTeamId(req: Request, res: Response): Promise<void> {
    try {
      const teamId = parseInt(req.params.teamId as string);
      if (isNaN(teamId)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
      const result = await this.projectService.getByTeamId(teamId);
      if(result.isErr) { 
          res.status(400).json({success: false, message: "Failed to get projects by team id"}); 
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
      if(result.isErr) { 
        switch (result.getError()!.message) {
          case "FAILOVER":
            res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
            return;
          case "DB_ERROR":
            res.status(400).json({ success: false, message: "Project creation failed" });
            return;
          default:
            res.status(500).json({ success: false, message: "Internal server error" });
            return;
        } 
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
      res.status(400).json({ success: false, message: "Failed to retrieve projects" }); 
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
        switch(ok.getError()!.message) {
          case "FAILOVER":
            res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
            return;
          case "DB_ERROR":
            res.status(400).json({ success: false, message: "Failed to update project" });
            return;
          case "NOTHING_CHANGED":
            res.status(200).json({ success: true, message: "No fields were changed" });
            return;
          case "FORBIDDEN":
            res.status(403).json({ success: false, message: "You do not have permission to update this project" });
            return;
          case "NOT_FOUND":
            res.status(404).json({ success: false, message: "Project not found" });
            return;
          default:
            res.status(500).json({ success: false, message: "Internal server error" });
            return;
        }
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
        switch (ok.getError()!.message) {
          case "FAILOVER":
            res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
            return;
          case "DB_ERROR":
            res.status(400).json({ success: false, message: "Project deletion failed"})
            return;
          case "NOTHING_CHANGED":
            res.status(200).json({ success: false, message: "No fields were changed"})
            return;
          case "FORBIDDEN":
            res.status(403).json({ success: false, message: "You do not have permission to delete this project"})
            return;
          case "NOT_FOUND":
            res.status(404).json({ success: false, message: "Project not found"})
            return;
          default:
            res.status(500).json({ success: false, message: "Internal server error" });
            return;
        }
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
      if(result.isErr) { res.status(404).json({success: false, message: "Project not found"}); return; }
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
        switch (result.getError()!.message) {
          case "FAILOVER":
            res.status(503).json({ success: false, message: "Master failover in progress, please wait"});
            return;
          case "DUPLICATE":
            res.status(409).json({ success: false, message: "User is already watching project" });
            return;
          case "DB_ERROR":
            res.status(400).json({ success: false, message: "Failed to start watching project"});
            return;
          default:
            res.status(500).json({ success: false, message: "Internal server error" });
            return;
        } 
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
        switch(result.getError()!.message) {
          case "FAILOVER":
            res.status(503).json({ success: false, message: "Master failover in progress, please wait"});
            return;
          case "DB_ERROR":
            res.status(400).json({ success: false, message: "Failed to stop watching project"});
            return;
          case "NOT_FOUND":
            res.status(404).json({ success: false, message: "Project watcher not found"})
            return;
          default:
            res.status(500).json({ success: false, message: "Internal server error" });
            return;
        }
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
      console.log(result);
      if(result.isErr) { 
        switch(result.getError()!.message) {
          case "FAILOVER":
            res.status(503).json({ success: false, message: "Master failover in progress, please wait"});
            return;
          case "DB_ERROR":
            res.status(400).json({ success: false, message: "Failed to add tag"});
            return;
          case "DUPLICATE":
            res.status(409).json({ success: false, message: "Tag already added" });
            return;
          default:
            res.status(500).json({ success: false, message: "Internal server error" });
            return;
        }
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
        switch(ok.getError()!.message) {
          case "FAILOVER":
            res.status(503).json({ success: false, message: "Master failover in progress, please wait"});
            return;
          case "DB_ERROR":
            res.status(400).json({ success: false, message: "Failed to remove tag"});
            return;
          case "NOT_FOUND":
            res.status(404).json({ success: false, message: "Project tag not found"});
            return;
          default:
            res.status(500).json({ success: false, message: "Internal server error" });
            return;
        }
      }

      res.status(200).json({success: true, message: "Tag removed"});
    } catch (err) {
      console.error("Remove tag: ", err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  public getRouter(): Router { return this.router; }
}
