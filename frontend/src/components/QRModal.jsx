import { X, Download } from "lucide-react";

export default function QRModal({ qrCode, title, onClose }) {
  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = qrCode;
    link.download = `verifid-${title.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-qr.png`;
    link.click();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-sm w-full text-center animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-left truncate pr-4">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white flex-shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-white rounded-xl p-4 inline-block">
          <img src={qrCode} alt="QR Code" className="w-56 h-56" />
        </div>

        <p className="text-slate-400 text-sm mt-4 mb-4">Scan to view and verify this credential</p>

        <button onClick={handleDownload} className="btn-primary w-full flex items-center justify-center gap-2">
          <Download className="w-4 h-4" /> Download QR Code
        </button>
      </div>
    </div>
  );
}
