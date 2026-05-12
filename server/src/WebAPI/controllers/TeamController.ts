import { Router, Request, Response } from "express";
import { ITeamService } from "../../Domain/services/teams/ITeamService";
import { UserRole } from "../../Domain/enums/UserRole";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { CreateTeamDto } from "../../Domain/DTOs/teams/CreateTeamDto";
import { TeamBaseDto } from '../../Domain/DTOs/teams/TeamBaseDto';

export class TeamController {
    private readonly router = Router();

    public constructor(private readonly teamService: ITeamService) {
        this.router.get("/", authenticate, this.getUserTeams.bind(this));
        this.router.get("/all", authenticate, authorize(UserRole.ADMIN), this.getAllTeams.bind(this));
        this.router.post("/", authenticate, this.createTeam.bind(this));
        this.router.get("/:id", authenticate, this.getTeamById.bind(this));
        this.router.put("/:id", authenticate, this.updateTeamDetails.bind(this));
        this.router.delete("/:id", authenticate, this.deleteTeam.bind(this));
    }

    private async getUserTeams(req: Request, res: Response): Promise<void> {
        const teams = await this.teamService.getByUserId(req.user!.id);

        const safeTeams: TeamBaseDto[] = teams.map(team => ({
            id: team.id,
            name: team.name,
            description: team.description,
            image: team.image? team.image!.toString("base64"): null,
            createdAt: team.createdAt
        }));

        res.status(200).json({ success: true, data: safeTeams });
    }

    private async getAllTeams(req: Request, res: Response): Promise<void> {
        const teams = await this.teamService.getAll();

        const safeTeams:TeamBaseDto[] = teams.map(team => ({
            id: team.id,
            name: team.name,
            description: team.description,
            image: team.image? team.image!.toString("base64"): null,
            createdAt: team.createdAt
        }));

        res.status(200).json({ success: true, data: safeTeams});
    }

    private async createTeam(req: Request, res: Response): Promise<void> {
        const dto: CreateTeamDto = req.body;

        if (!dto.name || dto.name.length < 2 || dto.name.length > 80) {
            res.status(400).json({success: false,message: "Invalid name"});
            return;
        }

        const result = await this.teamService.create(dto, req.user!.id);

        res.status(201).json({ success: true });
    }

    private async getTeamById(req: Request, res: Response): Promise<void> {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({ success: false, message: "Invalid ID" }); return;}

        const result = await this.teamService.getById(id);

        const [team, users] = result!;
        
        var img: string | null;

        if(team.image == null) img = null;
        else img  = team.image.toString("base64");

        const safeTeam:TeamBaseDto = {
            id: team.id,
            name: team.name,
            description: team.description,
            image: img,
            createdAt: team.createdAt
        };

        if(!result) { res.status(404).json({success: false, message: "Team not found"}); return;}
        res.status(200).json({success: true, data: [safeTeam, users]});
    }

    private async updateTeamDetails(req: Request, res: Response): Promise<void> {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({success: false, message: "Invalid ID"}); return; }
        const dto: CreateTeamDto = req.body;
        const ok = await this.teamService.update(id, dto, req.user!.id);
        if(!ok) { res.status(404).json({ success: false, message: "Team not Found" }); return; }
        res.status(200).json({ success: true, message: "Team updated"});
    }

    private async deleteTeam(req: Request, res: Response): Promise<void> {
        const id = parseInt(req.params.id as string);
        if(isNaN(id)) { res.status(400).json({success: false, message: "Invalid ID"}); return; }
        const ok = await this.teamService.delete(id);
        res.status(ok ? 200 : 500).json({success: ok});
    }
    
    public getRouter(): Router { return this.router; }
}