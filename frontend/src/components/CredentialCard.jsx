import { useState } from "react";
import {
  CheckCircle, Clock, XCircle, FileText,
  ExternalLink, Trash2, Cpu, QrCode, FlaskConical,
} from "lucide-react";
import { formatDate } from "../utils/formatters.js";
import QRModal from "./QRModal.jsx";
import VerifyBadge from "./VerifyBadge.jsx";

const STATUS_CONFIG = {
  minted:  { badge: "badge-verified", Icon: CheckCircle, label: "Minted"  },
  pending: { badge: "badge-pending",  Icon: Clock,       label: "Pending…"     },
  failed:  { badge: "badge-failed",   Icon: XCircle,     label: "Failed ✗"     },
  draft:   { badge: "badge-draft",    Icon: FileText,     label: "Draft"        },
};

export default function CredentialCard({
  credential,
  onMint,
  onDelete,
  showActions = false,
  demoMode = false,
}) {
  const [showQR, setShowQR] = useState(false);
  const cfg = STATUS_CONFIG[credential.status] || STATUS_CONFIG.draft;
  const { Icon } = cfg;

  // Only show explorer link if there's a real (non-demo) TX hash
  const isDemo = demoMode || credential.tags?.includes("Demo");
  const explorerUrl =
    credential.txHash && !isDemo
      ? `https://amoy.polygonscan.com/tx/${credential.txHash}`
      : null;

  return (
    <>
      <div className="card hover:border-slate-700 transition-colors animate-fade-in">
        {/* Header row */}
        <div className="flex items-start justify-between mb-3">
          <span className={cfg.badge}>
            <Icon className="w-3 h-3" /> {cfg.label}
          </span>
          <div className="flex items-center gap-2">
            {isDemo && credential.status === "minted" && (
              <span className="inline-flex items-center gap-1 text-amber-400/70 text-xs">
                <FlaskConical className="w-3 h-3" /> demo
              </span>
            )}
            {explorerUrl && (
              <a
                href={explorerUrl}
                target="_blank"
                rel="noreferrer"
                className="text-slate-500 hover:text-brand-400 transition-colors"
                title="View on Polygonscan"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        {/* Content */}
        <h3 className="font-semibold text-slate-100 mb-1 leading-snug">
          {credential.title}
        </h3>
        <p className="text-sm text-slate-400">{credential.issuer}</p>
        <p className="text-xs text-slate-500 mt-1">{formatDate(credential.date)}</p>

        {credential.description && (
          <p className="text-sm text-slate-400 mt-3 line-clamp-2">
            {credential.description}
          </p>
        )}

        {/* Tags */}
        {credential.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {credential.tags.map((t) => (
              <span
                key={t}
                className="bg-slate-800 text-slate-400 text-xs px-2 py-0.5 rounded-full"
              >
                {t}
              </span>
            ))}
          </div>
        )}

        {/* TX hash */}
        {credential.txHash && (
          <div className="mt-3 font-mono text-xs text-brand-400/70 truncate">
            TX: {credential.txHash.slice(0, 18)}…{credential.txHash.slice(-6)}
          </div>
        )}

        {/* Actions */}
        {!showActions && credential.status === "minted" && (
          <a className="inline-block mt-4 text-sm text-brand-300 hover:underline" href={`/verify/${credential._id}`}>Check this record →</a>
        )}
        {showActions && (
          <div className="flex gap-2 mt-4 pt-4 border-t border-slate-800 items-center">
            {(credential.status === "draft" || credential.status === "failed") && (
              <button
                onClick={onMint}
                className="btn-primary text-xs flex items-center gap-1.5 flex-1 justify-center py-2"
              >
                <Cpu className="w-3.5 h-3.5" />
                {credential.status === "failed" ? "Retry Mint" : isDemo ? "Simulate Mint" : "Mint to Blockchain"}
              </button>
            )}
            {credential.status === "minted" && (
              <VerifyBadge credentialId={credential._id} />
            )}
            {credential.qrCode && (
              <button
                onClick={() => setShowQR(true)}
                className="btn-ghost text-xs p-2"
                title="Show QR Code"
              >
                <QrCode className="w-4 h-4" />
              </button>
            )}
            {credential.status !== "minted" && (
              <button
                onClick={onDelete}
                className="btn-ghost text-xs p-2 text-red-400 hover:text-red-300"
                title="Delete credential"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {showQR && credential.qrCode && (
        <QRModal
          qrCode={credential.qrCode}
          title={credential.title}
          onClose={() => setShowQR(false)}
        />
      )}
    </>
  );
}
