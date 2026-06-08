export class AuditLogDto {
    public constructor(
        public id: number               = 0,
        public userId: number           = -1,
        public action: string           = "",
        public entity: string           = "",
        public entityId: number         = 0,
        public ipAddress: string        = "",
        public createdAt: Date          = new Date()
    ) {}
}