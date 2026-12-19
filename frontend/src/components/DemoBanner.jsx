/**
 * DemoBanner — shown when the backend is running in demo/simulation mode.
 * Judges see this and understand it's a testnet simulation, not faked.
 * Dismissible per session.
 */
import { useState } from "react";
import { FlaskConical, X } from "lucide-react";

export default function DemoBanner({ onDismiss }) {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  const dismiss = () => {
    setVisible(false);
    onDismiss?.();
  };

  return (
    <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3 flex items-start gap-3 mb-4 animate-fade-in">
      <FlaskConical className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-amber-300">
          Local Demo Mode
        </p>
        <p className="text-xs text-amber-400/80 mt-0.5 leading-relaxed">
          This demo saves simulated records locally. No transaction is sent to Polygon. Use sample credentials only.
        </p>
      </div>
      <button
        onClick={dismiss}
        className="text-amber-400/60 hover:text-amber-300 flex-shrink-0"
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
