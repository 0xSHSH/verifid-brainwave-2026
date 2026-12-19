import { Building, CheckCircle2 } from "lucide-react";

export default function ProfileHeader({ user, mintedCount, totalCount }) {
  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="card flex flex-col sm:flex-row items-start sm:items-center gap-5">
      {/* Avatar */}
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-2xl font-bold flex-shrink-0">
        {user.avatarUrl ? (
          <img src={user.avatarUrl} alt={user.name} className="w-full h-full rounded-2xl object-cover" />
        ) : (
          initials
        )}
      </div>

      {/* Info */}
      <div className="flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <h1 className="text-2xl font-bold">{user.name}</h1>
          {mintedCount > 0 && (
            <span className="badge-verified">
              <CheckCircle2 className="w-3 h-3" /> {mintedCount} Minted
            </span>
          )}
        </div>
        <p className="text-slate-400">@{user.username}</p>
        {user.institution && (
          <p className="text-slate-400 text-sm flex items-center gap-1.5 mt-1">
            <Building className="w-3.5 h-3.5" /> {user.institution}
          </p>
        )}
        {user.bio && <p className="text-slate-300 text-sm mt-3">{user.bio}</p>}
      </div>

      {/* Stats */}
      <div className="text-right flex-shrink-0">
        <div className="text-3xl font-extrabold bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">
          {totalCount}
        </div>
        <div className="text-slate-400 text-sm">Credentials</div>
      </div>
    </div>
  );
}
