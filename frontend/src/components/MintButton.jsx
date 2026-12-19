import { useState } from "react";
import { Cpu, Loader2 } from "lucide-react";
import { credentialsAPI } from "../api/index.js";
import { toast } from "react-hot-toast";

/**
 * Standalone "Mint to Blockchain" button with built-in loading + tx progress.
 * Calls onMinted(updatedCredential) when minting completes.
 */
export default function MintButton({ credentialId, onMinted, className = "" }) {
  const [status, setStatus] = useState("idle"); // idle | minting | confirmed | error

  const handleMint = async () => {
    setStatus("minting");
    toast.loading("Writing hash to Polygon...", { id: `mint-${credentialId}` });
    try {
      const res = await credentialsAPI.mint(credentialId);
      setStatus("confirmed");
      const msg = res.data.demo
        ? "Saved ✓ (demo mode — simulated TX)"
        : "Confirmed on-chain ✓";
      toast.success(msg, { id: `mint-${credentialId}` });
      onMinted?.(res.data.credential);
    } catch (err) {
      setStatus("error");
      toast.error(err.response?.data?.error || "Mint failed", { id: `mint-${credentialId}` });
    }
  };

  return (
    <button
      onClick={handleMint}
      disabled={status === "minting" || status === "confirmed"}
      className={`btn-primary flex items-center justify-center gap-2 ${className}`}
    >
      {status === "minting" ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" /> Minting...
        </>
      ) : status === "confirmed" ? (
        <>✓ Minted</>
      ) : (
        <>
          <Cpu className="w-4 h-4" /> Mint to Blockchain
        </>
      )}
    </button>
  );
}
