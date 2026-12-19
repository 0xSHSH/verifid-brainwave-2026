import { useState } from "react";
import { CheckCircle, XCircle, Loader2, ShieldQuestion } from "lucide-react";
import { credentialsAPI } from "../api/index.js";

/**
 * Green/red badge that queries the blockchain on click and shows the result.
 * Used on dashboard credential cards and verification pages.
 */
export default function VerifyBadge({ credentialId, isPublicCheck = false, onResult }) {
  const [state, setState] = useState("idle"); // idle | loading | verified | tampered | error

  const handleVerify = async () => {
    setState("loading");
    try {
      const res = await credentialsAPI.verify(credentialId);
      const verified = res.data.overallVerified;
      setState(verified ? "verified" : "tampered");
      onResult?.(res.data);
    } catch {
      setState("error");
    }
  };

  if (state === "idle") {
    return (
      <button onClick={handleVerify} className="badge-draft hover:bg-slate-700/50 transition-colors cursor-pointer">
        <ShieldQuestion className="w-3 h-3" /> Click to Verify
      </button>
    );
  }

  if (state === "loading") {
    return (
      <span className="badge-pending">
        <Loader2 className="w-3 h-3 animate-spin" /> Checking blockchain...
      </span>
    );
  }

  if (state === "verified") {
    return (
      <span className="badge-verified">
        <CheckCircle className="w-3 h-3" /> Metadata matches
      </span>
    );
  }

  if (state === "tampered") {
    return (
      <span className="badge-failed">
        <XCircle className="w-3 h-3" /> No match
      </span>
    );
  }

  // error
  return (
    <span className="badge-failed">
      <XCircle className="w-3 h-3" /> Verification Error
    </span>
  );
}
