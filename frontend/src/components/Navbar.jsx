import { Link, useNavigate } from "react-router-dom";
import { LogOut, User } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2 font-bold">
          <span>🔐</span>
          <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">VerifID</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link to={`/u/${user?.username}`} target="_blank" className="btn-ghost text-sm flex items-center gap-1.5">
            <User className="w-4 h-4" /> {user?.username}
          </Link>
          <button onClick={handleLogout} className="btn-ghost text-sm flex items-center gap-1.5 text-slate-400">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </nav>
  );
}
