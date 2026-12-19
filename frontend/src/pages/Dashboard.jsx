import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Plus, Copy, ExternalLink } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { credentialsAPI } from "../api/index.js";
import Navbar from "../components/Navbar.jsx";
import CredentialCard from "../components/CredentialCard.jsx";
import DemoBanner from "../components/DemoBanner.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);

  const fetchCredentials = async () => {
    try {
      const res = await credentialsAPI.getAll();
      setCredentials(res.data.credentials);
      setDemoMode(!!res.data.demoMode);
    } catch {
      toast.error("Failed to load credentials");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCredentials();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Delete this credential? The on-chain hash (if minted) will remain permanently.")) return;
    try {
      await credentialsAPI.delete(id);
      setCredentials((prev) => prev.filter((c) => c._id !== id));
      toast.success("Credential deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  const handleMint = async (id) => {
    const toastId = "mint-" + id;
    toast.loading("Minting to blockchain...", { id: toastId });
    try {
      const res = await credentialsAPI.mint(id);
      setCredentials((prev) => prev.map((c) => (c._id === id ? res.data.credential : c)));
      const msg = res.data.demo
        ? "Saved to demo mode ✓ (simulated TX)"
        : "Minted! ⛓️ Transaction confirmed on Polygon";
      toast.success(msg, { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.error || "Mint failed", { id: toastId });
    }
  };

  const copyProfileLink = () => {
    const url = `${window.location.origin}/u/${user.username}`;
    navigator.clipboard.writeText(url).catch(() => {});
    toast.success("Profile link copied!");
  };

  const mintedCount = credentials.filter((c) => c.status === "minted").length;
  const draftCount = credentials.filter((c) => c.status === "draft").length;

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Demo banner */}
        {demoMode && <DemoBanner />}

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold">My Credentials</h1>
            <p className="text-slate-400 text-sm mt-1">
              {mintedCount} of {credentials.length} minted 
              {demoMode && (
                <span className="ml-2 text-amber-400/80 text-xs">(demo mode)</span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={copyProfileLink}
              className="btn-secondary text-sm flex items-center gap-2"
            >
              <Copy className="w-4 h-4" /> Copy Profile Link
            </button>
            <Link
              to={`/u/${user?.username}`}
              target="_blank"
              className="btn-secondary text-sm flex items-center gap-2"
            >
              <ExternalLink className="w-4 h-4" /> View Public Profile
            </Link>
            <Link
              to="/add-credential"
              className="btn-primary text-sm flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Credential
            </Link>
          </div>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Total Credentials", value: credentials.length, color: "text-brand-400" },
            { label: demoMode ? "Simulated Mints" : "Anchored On-Chain", value: mintedCount, color: "text-emerald-400" },
            { label: "Awaiting Mint", value: draftCount, color: "text-amber-400" },
          ].map((s) => (
            <div key={s.label} className="card text-center">
              <div className={`text-3xl font-extrabold ${s.color}`}>{s.value}</div>
              <div className="text-slate-400 text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Credentials grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="card animate-pulse h-48">
                <div className="h-4 bg-slate-800 rounded w-3/4 mb-3" />
                <div className="h-3 bg-slate-800 rounded w-1/2 mb-2" />
                <div className="h-3 bg-slate-800 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : credentials.length === 0 ? (
          <div className="card text-center py-16">
            <div className="text-5xl mb-4">🏆</div>
            <h3 className="text-xl font-semibold mb-2">No credentials yet</h3>
            <p className="text-slate-400 mb-6">
              Add your first achievement and anchor it to the blockchain
            </p>
            <Link
              to="/add-credential"
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Your First Credential
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {credentials.map((cred) => (
              <CredentialCard
                key={cred._id}
                credential={cred}
                onMint={() => handleMint(cred._id)}
                onDelete={() => handleDelete(cred._id)}
                showActions
                demoMode={demoMode}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
