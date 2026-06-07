export const TaskStatus =
{
    TO_DO: "TODO",
    IN_PROGRESS: "INPROGRESS",
    DONE: "DONE",
} as const

export type TaskStatus = typeof TaskStatus[keyof typeof TaskStatus];