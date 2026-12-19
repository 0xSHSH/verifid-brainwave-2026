import { ExternalLink, CheckCircle, Loader2 } from "lucide-react";

/**
 * Custom toast content showing blockchain transaction progress.
 * Usage: toast.custom(<TransactionToast status="pending|confirmed" txHash="0x..." />)
 */
export default function TransactionToast({ status, txHash }) {
  const explorerUrl = txHash ? `https://amoy.polygonscan.com/tx/${txHash}` : null;

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 flex items-center gap-3 shadow-lg min-w-[280px]">
      {status === "pending" ? (
        <Loader2 className="w-5 h-5 text-brand-400 animate-spin flex-shrink-0" />
      ) : (
        <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-100">
          {status === "pending" ? "Writing to Polygon..." : "Confirmed on-chain"}
        </p>
        {txHash && (
          <p className="font-mono text-xs text-slate-400 truncate">{txHash}</p>
        )}
      </div>
      {explorerUrl && status === "confirmed" && (
        <a href={explorerUrl} target="_blank" rel="noreferrer" className="text-brand-400 hover:text-brand-300 flex-shrink-0">
          <ExternalLink className="w-4 h-4" />
        </a>
      )}
    </div>
  );
}
