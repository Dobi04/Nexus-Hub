import { useState } from "react";
import { tagApi } from "../../api_services/tags/TagsApiService";
import type { TagDto } from "../../models/tags/TagType";

type Props = {
    onClose: (createdTag: TagDto) => void;
}

export function AddAdminTagModal({ onClose }: Props) {
    const [tagName, setTagName] = useState("");
    const [error, setError] = useState("");

    const handleAdd = async () => {
        setError("");
        if (!tagName.trim()) { setError("Tag name cannot be empty."); return; }

        tagApi.add(tagName.trim())
            .then(res => {
                if (!res.success) setError(res.message);
                else onClose(res.data!);
            })
            .catch(() => setError("Failed to create tag."));
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => onClose({ id: -1, name: "" })}>
            <div className="bg-[#0d0d0d] border border-white/10 rounded-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>

                <h2 className="text-white font-semibold text-base mb-6">Add Tag</h2>

                {error && (
                    <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
                        {error}
                    </div>
                )}

                <div>
                    <label className="block text-xs text-white/40 mb-2 font-medium">Tag Name</label>
                    <input
                        autoFocus
                        value={tagName}
                        onChange={e => setTagName(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && handleAdd()}
                        type="text"
                        className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors"
                        placeholder="Enter tag name"
                    />
                </div>

                <div className="flex gap-3 mt-6">
                    <button onClick={() => onClose({ id: -1, name: "" })} className="flex-1 py-3 rounded-xl border border-white/10 text-white/40 text-sm hover:border-white/20 hover:text-white/60 transition-colors">
                        Cancel
                    </button>
                    <button onClick={handleAdd} className="flex-1 py-3 bg-[#8B8FE8] hover:bg-[#7a7bd6] rounded-xl text-black text-sm font-semibold transition-colors">
                        Add Tag
                    </button>
                </div>
            </div>
        </div>
    );
}