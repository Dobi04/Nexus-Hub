export class AuditLogDto {
    public constructor(
        public id: number               = 0,
        public userId: number | null    = null,
        public action: string           = "",
        public entity: string           = "",
        public entityId: number         = 0,
        public meta: string             = "",
        public ipAddress: string        = "",
        public createdAt: Date          = new Date()
    ) {}
}