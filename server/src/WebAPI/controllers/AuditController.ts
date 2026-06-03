import { Request, Response, Router } from "express";
import { IAuditService } from "../../Domain/services/audits/IAuditService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";

export class AuditController {
    private readonly router = Router();

    constructor(private readonly auditService: IAuditService) {
        this.router.get("/audits/logs", authenticate, authorize(UserRole.ADMIN), this.getAllLogs.bind(this));
    }

    private async getAllLogs(req: Request, res: Response): Promise<void> {
        try {
            const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
            const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
            const logs = await this.auditService.getAllLogs(offset, limit);
            if(logs.isErr) {
                res.status(400).json({ success: false, message: "Failed to get all logs" });
                return;
            }
            res.status(200).json({ success: true, data: logs.getValue()! });
        } catch (err) {
            console.error('Get all logs error: ', err);
            res.status(500).json({success: false, message: 'Internal server error'});
        }
    }

    public getRouter(): Router { return this.router; }
}