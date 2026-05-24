export const ProjectPriority = 
{
    LOW: "LOW",
    MEDIUM: "MEDIUM",
    HIGH: "HIGH",
    CRITICAL: "CRITICAL"
} as const

export type ProjectPriority = typeof ProjectPriority[keyof typeof ProjectPriority];