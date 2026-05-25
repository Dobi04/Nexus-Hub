import { useEffect, useState } from "react";
import type { TagDto } from "../../models/tags/TagType";
import { AddTagModal } from "./AddTagModal";

type TagsProps ={
    projectId: number;
    tags: TagDto[];
}


export function TagsCard({projectId, tags}: TagsProps) {
    const [addTagForm, setAddTagForm] = useState(false);
    const [localTags, setLocalTags] = useState<TagDto[]>(tags);

    useEffect(() =>{
        
    }, [projectId, tags])

    const handleTagClose = async (added: TagDto) => {
            if (added.id !== -1) {
                setLocalTags(prev=> [...prev, added])
            } 
    }; 

  return (
    <div className="rounded-2xl border border-white/8 bg-white/2 p-3 pl-6 mt-2 overflow-x-auto flex flex-nowrap">
        <p className="text-white/70 text-md font-medium mb-2 mr-2">Project Tags:</p>

        <div className="flex flex-nowrap gap-2 w-max">
            {localTags.length===0?
                <p className="whitespace-nowrap px-3 py-1 rounded-lg  text-white/60 text-sm">No current tags available </p>
            :
                <div className="flex flex-nowrap gap-2 w-max">
                    {localTags.map(res=>(
                        <p className="whitespace-nowrap px-3 py-1 rounded-lg bg-white/5 text-white/60 text-sm">
                            {res.name}
                        </p>
                    ))}
                </div>
            }
            
        </div>
        <button
            onClick={() => setAddTagForm(true)}
                className="px-3 py-1 rounded-xl bg-[#8B8FE8] hover:bg-[#7a7bd6] text-black text-sm font-semibold transition-colors ml-auto" style={ {color: "#251c2e", fontSize: 20} }>
                +
        </button>
        { addTagForm && <AddTagModal onClose={(add: TagDto) => {handleTagClose(add!); setAddTagForm(false);}} idProj={projectId}/> }
    </div>
  );
}