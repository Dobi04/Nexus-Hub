import { useState, useEffect } from 'react';
import type { TagDto } from "../../models/tags/TagType";
import { tagApi } from "../../api_services/tags/TagsApiService";
import { projectTagApi } from '../../api_services/projects/project_tag/ProjectTagApiService';

type AddTagProps ={
    onClose: (createdTag: TagDto) => void;
    idProj: number
}

export function AddTagModal({ onClose, idProj}: AddTagProps) {
  const [ tagName, setTagName ] = useState("");
  const [ endError, setError ] = useState("");
  const [ tags, setTags ] = useState<TagDto[]>([]);

  useEffect(() => {
      tagApi.getAll().then(res =>{
        setError("");
        if(!res.success) setError(res.message);
        console.log(res.data);
        setTags(res.data!);
      }).catch(()=>{setError("Failed to get available tags!")});
  },[])

  const handleAddTag = async () => {
    setError("");
    if (!tagName.trim()) {
      setError("Tag name cannot be empty.");
      return;
    }

    projectTagApi.addProjectTag(idProj, tagName
    ).then( res=>{
        if(!res.success) setError(res.message);
        else onClose(res.data!);

      }
    ).catch(()=>{setError("Failed to create project ")});
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={ () => {onClose({id:-1, name:""});} }>
      <div className="bg-[#0d0d0d] border border-white/10 rounded-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
        
        <h2 className="text-white font-semibold text-base mb-6">Add Tag</h2>

        <div className="flex flex-col gap-4">
          {endError && (
          <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
            {endError}
          </div>
      )}

          <div>
            <label className="block text-xs text-white/40 mb-2 font-medium">Tag Name</label>
            <select
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-white/30 transition-colors"
            >
              <option value="">Select tag</option>

              {tags.map((item) => (
                <option
                  key={item.id}
                  value={item.name}
                  className="bg-[#1a1a1a]"
                >
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={ () => {onClose({id:-1, name:""});} } className="flex-1 py-3 rounded-xl border border-white/10 text-white/40 text-sm hover:border-white/20 hover:text-white/60 transition-colors">
            Cancel
          </button>
          <button onClick={ handleAddTag } className="flex-1 py-3 bg-[#8B8FE8] hover:bg-[#7a7bd6] rounded-xl text-black text-sm font-semibold transition-colors">
            Add Tag
          </button>
        </div>
        
      </div>
    </div>
  );
}