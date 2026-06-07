export const TaskPriority = 
{
    LOW: "LOW",
    MEDIUM: "MEDIUM",
    HIGH: "HIGH",
    CRITICAL: "CRITICAL"
} as const

export type TaskPriority = typeof TaskPriority[keyof typeof TaskPriority];