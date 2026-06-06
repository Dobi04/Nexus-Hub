import { ErrorBox, PageHeader, Spinner, Table, TableHead } from '../../components/ui/UI';
import { TagDto } from '../../../../server/src/Domain/DTOs/tags/TagDto';
import { useEffect, useState } from 'react';
import { tagApi } from '../../api_services/tags/TagsApiService';
import { AddAdminTagModal } from '../../components/tags/AddAdminTagmodal';

export default function AdminTagsPage() {
    const [tags, setTags] = useState<TagDto[]>([]);
    const [Loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [addTagForm, setAddTagForm] = useState(false);

    const handleTagClose = async (added: TagDto) => {
        if (added.id !== -1) {
            setTags(prev=> [...prev, added])
        } 
    }; 

    const handleDelete = async(id: number ) => {
        const res = await tagApi.delete(id);
        if (res.success) {
            setTags(prev => prev.filter(t => t.id !== id));
        } else {
            setError(res.message);
        }
    };

    useEffect(()=>{
        tagApi.getAll()
        .then(res => { if (res.success) setTags(res.data ?? []); else setError(res.message); })
        .catch(() => setError("Failed to load tags"))
        .finally(() => setLoading(false));
    }, [])
    
    return (
        <div>
            <div>

            <PageHeader eyebrow="Admin" title="Tags" action = {

                <button
                onClick={() => setAddTagForm(true)}
                className="px-4 py-2 rounded-xl bg-[#8B8FE8] hover:bg-[#7a7bd6] text-black text-sm font-semibold transition-colors" style={ {color: "#251c2e"} }>
                + New Tag
            </button>
            }/>
            { addTagForm && <AddAdminTagModal onClose={(add: TagDto) => {handleTagClose(add!); setAddTagForm(false);}}/> }
            </div>
            
            {Loading && <div className="flex justify-center items-center"><Spinner size={24} /></div>}
            {error && <ErrorBox message={error} />}
            {!Loading && !error && tags.length === 0 && <p className="text-sm text-white/25">No teams found.</p>}
            
            <Table>
                <TableHead columns={["ID", "Tag Name", "Action"]} />
                <tbody>
                    {tags.map(u => (
                        <tr key={u.id} className="border-t border-white/4 hover:bg-white/2 transition-colors">
                            <td className="px-5 py-3.5 text-white/30 font-mono text-xs">{u.id}</td>
                            <td className="px-5 py-3.5 text-white/80 text-sm">{u.name}</td>
                            <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-2">
                                <button 
                                    onClick={() => handleDelete(u.id)}
                                    className="p-1.5 text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors"
                                    title="Delete tag"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                    </svg>
                                </button>
                            </div>
                        </td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    );
}