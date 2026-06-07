import { Request, Response, Router } from "express";
import { IUserService } from "../../Domain/services/users/IUserService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";

export class UserController {
  private readonly router = Router();

  public constructor(private readonly userService: IUserService) {
    this.router.get("/users",          authenticate, authorize(UserRole.ADMIN), this.getAll.bind(this));
    this.router.get("/users/me", authenticate, this.getMe.bind(this));
    this.router.patch("/users/me", authenticate, this.update.bind(this));
    this.router.get("/users/:id",      authenticate, authorize(UserRole.ADMIN), this.getById.bind(this));
    this.router.patch("/users/:id/deactivate", authenticate, authorize(UserRole.ADMIN), this.deactivate.bind(this));
    this.router.post("/users/:id/promote", authenticate, authorize(UserRole.ADMIN), this.promote.bind(this));
  }

  private async getAll(req: Request, res: Response): Promise<void> {
    try {
      const users = await this.userService.getAll();
      res.status(200).json({ success: true, data: users });
    } catch (err) {
      console.error("Get all error: ", err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  private async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
      const user = await this.userService.getById(id);
      if (!user) { res.status(404).json({ success: false, message: "User not found" }); return; }
      res.status(200).json({ success: true, data: user });
    } catch (err) {
      console.error("Get by id error: ", err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  private async deactivate(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
      const ok = await this.userService.deactivate(id);
      res.status(ok ? 200 : 500).json({ success: ok, message: ok ? "User deactivated" : "Failed to deactivate user" });
    } catch (err) {
      console.error("Deactivate error: ", err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  private async promote(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
      const ok = await this.userService.promote(id);
      res.status(ok ? 200 : 500).json({ success: ok, message: ok ? "User promoted" : "Failed to promote user" });
    } catch (err) {
      console.error("Deactivate error: ", err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  private async getMe(req: Request, res: Response): Promise<void> {
    try {
      const id = (req as any).user.id;
      const user = await this.userService.getById(id);
      if (!user) { res.status(404).json({ success: false, message: "User not found" }); return; }
      res.status(200).json({ success: true, data: user });
    } catch (err) {
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  private async update(req: Request, res: Response): Promise<void> {
    try {
      console.log("UPDATE")
      const id = (req as any).user.id;
      const { name, surname, username, email } = req.body;
      const image = req.body.image ? Buffer.from(req.body.image, "base64") : null;
      const ok = await this.userService.update(id, name, surname, username, email, image);
      res.status(ok ? 200 : 500).json({ success: ok, message: ok ? "Profile updated" : "Failed to update profile" });
    } catch (err) {
      console.error("Update me error: ", err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  public getRouter(): Router { return this.router; }
}
