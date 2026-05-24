export const TaskStatus =
{
    TO_DO: "TO_DO",
    IN_PROGRESS: "IN_PROGRESS",
    DONE: "DONE",
} as const

export type TaskStatus = typeof TaskStatus[keyof typeof TaskStatus];