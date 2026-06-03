export type AuditLogDto = {
    id: number;
    userId: number;
    action: string;
    entity: string;
    entityId: number;
    ipAddress: string;
    createdAt: Date;
};

export function createAuditLogDto(data: Partial<AuditLogDto> = {}): AuditLogDto {
    return {
        id: 0,
        userId: 0,
        action: "",
        entity: "",
        entityId: 0,
        ipAddress: "",
        createdAt: new Date(),
        ...data
    };
}

export type PaginatedAuditDto = {
    items: AuditLogDto[];
    total: number;
    page: number;
    pageSize: number;
};
