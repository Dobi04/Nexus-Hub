import { useEffect, useRef, useState } from "react";
import { ErrorBox, PageHeader, Spinner } from "../../components/ui/UI";
import { usersApi } from "../../api_services/users/UsersAPIService";
import type { UserDto } from "../../models/user/UserTypes";

export default function ProfilePage() {
  const [user, setUser]       = useState<UserDto>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState(false);

  const [name, setName]         = useState("");
  const [surname, setSurname]   = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail]       = useState("");
  const [image, setImage]   = useState<string>("");

  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    usersApi.getMe()
      .then(res => {
        if (!res.success || !res.data) { setError(res.message); return; }
        const u = res.data;
        setUser(u);
        setName(u.name ?? "");
        setSurname(u.surname ?? "");
        setUsername(u.username ?? "");
        setEmail(u.email ?? "");
        setImage(u.image ?? "");
      })
      .catch(() => setError("Failed to load profile"))
      .finally(() => setLoading(false));
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImage((reader.result as string).split(",")[1]);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess(false);

    const vali = validate(username, email);

    if(!vali.valid) {
      setError(vali.message);
      setSaving(false);
      return;
    }

    const res = await usersApi.updateMe({ name, surname, username, email, image });
    if (res.success) setSuccess(true);
    else setError(res.message);
    setSaving(false);
  };

  const handleCancel = () => {
    if (!user) return;
    setName(user.name);
    setSurname(user.surname);
    setUsername(user.username);
    setEmail(user.email);
    setImage(user.image);
    setError("");
    setSuccess(false);
  };

  const validate = (u: string, e: string): {valid: boolean, message: string} => {
  if (!u || u.trim().length < 3 || u.length > 40 || !/^[a-zA-Z0-9-]+$/.test(u))
    return { valid: false, message: "Username must be 3-40 alphanumeric characters" };
  if (!e || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))
    return { valid: false, message: "Invalid email address" };
  return { valid: true , message: ""};
};

  if (loading) return <div className="flex justify-center items-center"><Spinner size={24} /></div>;

  return (
    <div>
      <PageHeader eyebrow="Account" title="My Profile" />
      {error && <ErrorBox message={error} />}
      {success && <p className="text-sm text-emerald-400/70 mb-4">Profile updated successfully.</p>}

      <div className="flex gap-8 items-start">

        {/* Leva strana */}
        <div className="flex flex-col items-center gap-4 w-48 shrink-0">
          <div className="w-32 h-32 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
            {image
              ? <img src={`data:image/png;base64,${image}`} alt="avatar" className="w-full h-full object-cover" />
              : <span className="text-white/20 text-xs text-center px-2">No image</span>
            }
          </div>

          <span className="px-3 py-1 rounded-lg text-xs font-semibold"
            style={{ background: "#8B8FE8", color: "#251c2e" }}>
            {user?.role}
          </span>

          <button
            onClick={() => fileRef.current?.click()}
            className="w-full py-2 rounded-xl border border-white/10 text-white/40 text-xs hover:border-white/20 hover:text-white/60 transition-colors"
          >
            Upload image
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
        </div>

        {/* Desna strana */}
        <div className="flex-1 bg-white/2 border border-white/8 rounded-2xl p-6 flex flex-col gap-4">

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-white/40 mb-1.5">Name</label>
              <input value={name} onChange={e => setName(e.target.value)}
                className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors" />
            </div>
            <div>
              <label className="block text-xs text-white/40 mb-1.5">Surname</label>
              <input value={surname} onChange={e => setSurname(e.target.value)}
                className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors" />
            </div>
          </div>

          <div>
            <label className="block text-xs text-white/40 mb-1.5">Username</label>
            <input value={username} onChange={e => setUsername(e.target.value)}
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors" />
          </div>

          <div>
            <label className="block text-xs text-white/40 mb-1.5">Email</label>
            <input value={email} onChange={e => setEmail(e.target.value)} type="email"
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors" />
          </div>

          <div className="flex gap-3 pt-2 border-t border-white/5">
            <button onClick={handleCancel}
              className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/40 text-sm hover:border-white/20 hover:text-white/60 transition-colors">
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ background: "#8B8FE8", color: "#251c2e" }}>
              {saving ? <Spinner size={16} /> : "Save changes"}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}