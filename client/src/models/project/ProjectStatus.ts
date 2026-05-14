export const ProjectStatus =
{
    PLANNING: "PLANNING",
    ACTIVE: "ACTIVE",
    ON_HOLD: "ON_HOLD",
    COMPLETED: "COMPLETED",
} as const

export type ProjectStatus = typeof ProjectStatus[keyof typeof ProjectStatus];