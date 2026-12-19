import { useState } from "react";
import { Sparkles, RefreshCw } from "lucide-react";
import { profileAPI } from "../api/index.js";
import { toast } from "react-hot-toast";

export default function TrustScore({ username, initialScore = null }) {
  const [score, setScore] = useState(initialScore);
  const [summary, setSummary] = useState(null);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    setLoading(true);
    try {
      const res = await profileAPI.getTrustScore(username);
      setScore(res.data.score);
      setSummary(res.data.summary);
      setTags(res.data.tags || []);
    } catch {
      toast.error("Trust score unavailable");
    } finally {
      setLoading(false);
    }
  };

  const scoreColor =
    score === null ? "text-slate-400" :
    score >= 80 ? "text-emerald-400" :
    score >= 60 ? "text-brand-400" :
    score >= 40 ? "text-amber-400" : "text-red-400";

  const ringColor =
    score === null ? "stroke-slate-700" :
    score >= 80 ? "stroke-emerald-400" :
    score >= 60 ? "stroke-brand-400" :
    score >= 40 ? "stroke-amber-400" : "stroke-red-400";

  return (
    <div className="card flex items-center gap-5">
      {/* Score ring */}
      <div className="relative w-20 h-20 flex-shrink-0">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="34" fill="none" stroke="#1e293b" strokeWidth="8" />
          <circle
            cx="40" cy="40" r="34" fill="none"
            className={ringColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 34}`}
            strokeDashoffset={`${2 * Math.PI * 34 * (1 - (score || 0) / 100)}`}
            style={{ transition: "stroke-dashoffset 0.6s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-xl font-extrabold ${scoreColor}`}>{score ?? "—"}</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <h3 className="font-semibold">AI Trust Score</h3>
          <button onClick={refresh} disabled={loading} className="ml-auto text-slate-400 hover:text-white">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
        {summary ? (
          <p className="text-slate-400 text-sm">{summary}</p>
        ) : (
          <p className="text-slate-500 text-sm">Optional Gemini summary of profile activity. It cannot confirm identity or issuer approval.</p>
        )}
        {tags.length > 0 && (
          <div className="flex gap-1.5 mt-2">
            {tags.map((t) => (
              <span key={t} className="bg-purple-500/10 text-purple-300 text-xs px-2 py-0.5 rounded-full border border-purple-500/20">{t}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
