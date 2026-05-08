import { Router, Request, Response } from "express";
import { ITeamService } from "../../Domain/services/teams/ITeamService";
import { UserRole } from "../../Domain/enums/UserRole";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { CreateTeamDto } from "../../Domain/DTOs/teams/CreateTeamDto";

export class TeamController {
    private readonly router = Router();

    public constructor(private readonly teamService: ITeamService) {
        this.router.get("/", authenticate, this.getUserTeams.bind(this));
        this.router.get("/all", authenticate, authorize(UserRole.ADMIN), this.getAllTeams.bind(this));
        this.router.post("/", authenticate, this.createTeam.bind(this));
        this.router.get("/:id", authenticate, this.getTeamById.bind(this));
    }

    private async getUserTeams(req: Request, res: Response): Promise<void> {
        const teams = await this.teamService.getByUserId(req.user!.id);
        res.status(200).json({ success: true, data: teams });
    }

    private async getAllTeams(req: Request, res: Response): Promise<void> {
        const page  = parseInt(req.query.page  as string ?? "1",  10);
        const limit = parseInt(req.query.limit as string ?? "20", 10);
        const teams = await this.teamService.getAll(page, limit);
        res.status(200).json({ success: true, data: teams});
    }

    private async createTeam(req: Request, res: Response): Promise<void> {
        const dto: CreateTeamDto = req.body;

        if (!dto.name || dto.name.length < 2 || dto.name.length > 80) {
            res.status(400).json({ success: false, message:"Naziv tima je obavezan (2-80 karaktera)"});
        } else {
            await this.teamService.create(dto, req.user!.id);
            res.status(201).json({success: true});
        }
    }

    private async getTeamById(req: Request, res: Response): Promise<void> {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return;}

        const result = await this.teamService.getById(id);

        if(!result) { res.status(404).json({success: false, message: "Team not found"}); return;}
        res.status(200).json({success: true, data: result});
    }
}