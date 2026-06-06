import { ValidationResult } from "../../../Domain/types/ValidationResult";
import { TaskPriority } from "../../../Domain/enums/TaskPriority";

export const validateTask = (title: string, priority: TaskPriority, estimatedHours: number, deadline: Date): ValidationResult => {
    if (title.trim() === "" || title.length < 2 || title.length > 200) 
    {
        return { valid: false, message: "Title is required and must be between 2 and 200 characters" };
    }
    
    console.log(TaskPriority.LOW +" "+priority);
    if (!Object.values(TaskPriority).includes(priority))
    {
        return { valid: false, message: "Invalid task priority" };
    }

    if (estimatedHours < 0.5 || estimatedHours > 500)
    {
        return { valid: false, message: "Invalid estimated hours, must be between 0.5 and 500" };
    }

    if (deadline < new Date())
    {
        return { valid: false, message: "Deadline must be in the future" };
    }

    return { valid: true };
}
