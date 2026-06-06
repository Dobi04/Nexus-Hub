import { useEffect, useState } from "react";
import { PageHeader, Table, TableHead, RoleBadge, Empty, ErrorBox } from "../../components/ui/UI";
import { usersApi } from "../../api_services/users/UsersAPIService";
import type { UserDto } from "../../models/user/UserTypes";

export default function UsersPage() {
  const [promote, setPromote] = useState<number>();

  const [users, setUsers] = useState<UserDto[]>([]);
  const [error, setError] = useState("");

  const handlePromotion = async (id: number) => {
    setPromote(id);
    const res = await usersApi.promote(id);
    if(res.success){
      setUsers(prev => prev.map(u => u.id === id ? { ...u, role: "ADMIN" } : u));
    } else {
      setError(res.message);
    }
  }

  useEffect(() => {
    usersApi.getAll()
      .then(res => { if (res.success) setUsers(res.data ?? []); else setError(res.message); })
      .catch(() => setError("Failed to load users"));
  }, []);

  return (
    <div>
      <PageHeader eyebrow="Admin" title="Users" />
      {error && <ErrorBox message={error} />}
      {users.length === 0 && !error ? <Empty message="No users found" /> : (
        <Table>
          <TableHead columns={["ID", "Username", "Email", "Role", "Status", "Promote"]} />
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-t border-white/4 hover:bg-white/2 transition-colors">
                <td className="px-5 py-3.5 text-white/30 font-mono text-xs">{u.id}</td>
                <td className="px-5 py-3.5 text-white/80 text-sm">{u.username}</td>
                <td className="px-5 py-3.5 text-white/40 text-sm">{u.email}</td>
                <td className="px-5 py-3.5"><RoleBadge role={u.role} /></td>
                <td className="px-5 py-3.5 text-white/30 text-xs">{u.isActive ? "Active" : "Inactive"}</td>
                <td className="px-5 py-3.5">
                  {u.role !== "ADMIN" && (
                      <button
                          onClick={() => handlePromotion(u.id)}
                          disabled={promote === u.id}
                          className="px-3 py-1.5 text-xs bg-[#8B8FE8]/10 hover:bg-[#8B8FE8]/20 text-[#8B8FE8] rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                          {promote === u.id ? "" : "Promote"}
                      </button>
                  )}
              </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
