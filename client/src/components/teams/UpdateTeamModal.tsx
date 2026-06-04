import { useState } from "react";
import { createTeamDto, type TeamDto } from "../../models/team/TeamType";
import { teamApi } from "../../api_services/teams/TeamApiService"; 
import { MAX_SIZE_BYTES, MAX_SIZE_MB } from "../../models/constants/FileSize";
import { fileToBase64 } from "../../api_services/teams/TeamApiService";


type UpdateTeamProps ={
    onClose: (updatedTeam: TeamDto) => void;
    team: TeamDto
}

export function UpdateTeamModal({ onClose, team}: UpdateTeamProps) {
  const [ teamName, setName ] = useState(team.name);
  const [ description, setDescription ] = useState(team.description);
  const [image, setImage] = useState<File>();
  const [ endError, setError ] = useState("");
  const [ imgURL, setImgURL] = useState(team.image? `data:image/png;base64,${team.image}`: "");

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setImage(file);

    fileToBase64(file)
        .then((res) => {
        setImgURL(`data:image/png;base64,${res.substring(23)}`);
        })
        .catch((e) => {
        setError("error " + e);
        });
    };

  const handleUpdateTeam = async () => {
    setError("");
    if (!teamName.trim()) {
      setError("Team name cannot be empty.");
      return;
    }
    if (image != null && image!.size >= MAX_SIZE_BYTES) {
        setError("Image too large! Max allowed size is: "+MAX_SIZE_MB+"MB");
        return;
    }
    teamApi.updateTeam({id: team.id, name: teamName, description: description, image: imgURL}
    ).then( res=>{
        if(!res.success) setError(res.message);
        else onClose({id: team.id, name: teamName, description: description, image: imgURL});

      }
    ).catch(()=>{setError("Failed to update team ")});
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={ () => {onClose(createTeamDto({id: -1}));} }>
      <div className="bg-[#0d0d0d] border border-white/10 rounded-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
        
        <h2 className="text-white font-semibold text-base mb-6">Update Project</h2>

        <div className="flex flex-col gap-4">
          {endError && (
          <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
            {endError}
          </div>
          )}

          <div>
            <label className="block text-xs text-white/40 mb-2 font-medium">Team Name</label>
            <input
              value={teamName}
              onChange={e => setName(e.target.value)}
              type="text"
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors"
              placeholder="Enter project name"
            />
          </div>

           {/* Description */}
          <div>
            <label className="block text-xs text-white/40 mb-2 font-medium">
              Description
            </label>

            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={4}
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors resize-none"
              placeholder="Enter project description"
            />
          </div>
            <div>
                <label className="block text-xs text-white/40 mb-2 font-medium">
                    Choose image file
                </label>

                <label
                    htmlFor="image-upload"
                    className={`
                    relative
                    w-full
                    h-52
                    rounded-xl
                    border
                    border-white/10
                    overflow-hidden
                    cursor-pointer
                    flex
                    items-center
                    justify-center
                    transition-all
                    hover:border-white/30
                    bg-white/5
                    `}
                >
                    {imgURL.trim().length > 0 ? (
                    <>
                        <img
                        src={imgURL}
                        alt="preview"
                        className="absolute inset-0 w-full h-full object-cover"
                        />

                        {/* dark overlay */}
                        <div className="absolute inset-0 bg-black/30" />

                        {/* text */}
                        <span className="relative z-10 text-white text-sm font-medium">
                        Change image
                        </span>
                    </>
                    ) : (
                    <div className="flex flex-col items-center justify-center text-white/30">
                        <span className="text-sm">No image selected</span>
                        <span className="text-xs mt-1">
                        Click to upload
                        </span>
                    </div>
                    )}
                </label>

                <input
                    id="image-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleChange}
                    className="hidden"
                />
            </div>
        <div className="flex gap-3 mt-6">
          <button onClick={ () => {onClose(createTeamDto({id: -1}))} } className="flex-1 py-3 rounded-xl border border-white/10 text-white/40 text-sm hover:border-white/20 hover:text-white/60 transition-colors">
            Cancel
          </button>
          <button onClick={ handleUpdateTeam } className="flex-1 py-3 bg-[#8B8FE8] hover:bg-[#7a7bd6] rounded-xl text-black text-sm font-semibold transition-colors">
            Update Team
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}