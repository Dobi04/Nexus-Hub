import { ValidationResult } from "../../../Domain/types/ValidationResult";
import { ProjectStatus } from "../../../Domain/enums/ProjectStatus";


export const validateProject = (name: string, deadline: Date, status: ProjectStatus): ValidationResult => {
    
    if (name.trim() === "" || name.length < 2 || name.length > 120 ) 
    {
        return { valid: false, message: "Project name is required and must be between 2 and 120 characters" };
    }

    if(deadline < new Date()) 
    {
        return { valid: false, message: "Deadline must be in the future" };
    }

    if(!Object.values(ProjectStatus).includes(status)) 
    {
        return { valid: false, message: "Invalid project status" };
    }

    return { valid: true };
}