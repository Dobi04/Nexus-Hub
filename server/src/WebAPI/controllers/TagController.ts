import { Router, Request, Response } from "express";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { ITagService } from "../../Domain/services/tags/ITagService";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";
import { CreateTagDto } from "../../Domain/DTOs/tags/CreateTagDto";

export class TagController {
    private readonly router = Router();

    public constructor(private readonly tagService: ITagService) {
        this.router.get("/tags/", authenticate, this.getAllTags.bind(this));
        this.router.post("/tags/", authenticate, authorize(UserRole.ADMIN), this.addTag.bind(this))
        this.router.delete("/tags/:id", authenticate, authorize(UserRole.ADMIN), this.deleteTag.bind(this));
    }

    private async getAllTags(req: Request, res: Response): Promise<void> {
      try {
        const tags = await this.tagService.getAll();
        if(tags.isErr) {
          res.status(400).json({ success: false, message: "Failed to get all tags" });
          return;
        }
        res.status(200).json({ success: true, data: tags.getValue()! });
      } catch (err) {
        console.error("Get all tags error: ", err);
        res.status(500).json({ success: false, message: "Internal server error" });
      }
    }

    private async addTag(req: Request, res: Response): Promise<void> {
      try {
        const tag: CreateTagDto = req.body;
        if(tag.name.trim() === "") { res.status(400).json({success: false, message:"Tag must have a name"}); return; }

        const result = await this.tagService.addTag(tag);
        if(result.isErr) { 
          switch (result.getError()!.message) {
            case "FAILOVER":
              res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
              return;
            case "DB_ERROR":
              res.status(400).json({ success: false, message: "Failed to add tag" });
              return;
            case "DUPLICATE":
              res.status(409).json({ success: false, message: "Tag already exists" });
              return;
            default:
              res.status(500).json({ success: false, message: "Internal server error" });
              return;
          }
        }
        res.status(201).json({ success: true, message: "Tag added", data: result.getValue()! });
      } catch (err) {
        console.error("Add tag error: ", err);
        res.status(500).json({ success: false, message: "Internal server error" });
      }
    }

    private async deleteTag(req: Request, res: Response): Promise<void> {
      try {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return; }

        const ok = await this.tagService.deleteTag(id);
        if(ok.isErr) { 
          switch (ok.getError()!.message) {
            case "FAILOVER":
              res.status(503).json({ success: false, message: "Master failover in progress, please wait"})
              return;
            case "DB_ERROR":
              res.status(400).json({ success: false, message: "Failed to delete tag" });
              return;
            case "NOT_FOUND":
              res.status(404).json({ success: false, message: "Tag not found" });
              return;
            default:
              res.status(500).json({ success: false, message: "Internal server error" });
              return;
          }
        }
        res.status(200).json({ success: true, message: "Tag deleted" });
      } catch (err) {
        console.error("Delete tag error: ", err);
        res.status(500).json({ success: false, message: "Internal server error" });
      }
    }

    public getRouter(): Router { return this.router; }
}