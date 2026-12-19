import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Upload, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { credentialsAPI, uploadAPI } from "../api/index.js";
import Navbar from "../components/Navbar.jsx";

const STEPS = ["Info", "Upload", "Preview", "Mint"];

export default function AddCredential() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    title: "", issuer: "", date: "", description: "",
    fileUrl: null, filePublicId: null,
  });
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedCredential, setSavedCredential] = useState(null);
  const [minting, setMinting] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await uploadAPI.uploadFile(fd, setUploadProgress);
      setForm((prev) => ({
        ...prev,
        fileUrl: res.data.fileUrl,
        filePublicId: res.data.filePublicId,
      }));
      toast.success("File uploaded!");
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const saveCredential = async () => {
    setSaving(true);
    try {
      const res = await credentialsAPI.create(form);
      setSavedCredential(res.data.credential);
      setStep(3);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const mintCredential = async () => {
    if (!savedCredential) return;
    setMinting(true);
    try {
      const res = await credentialsAPI.mint(savedCredential._id);
      const msg = res.data.demo
        ? "Saved ✓ (demo mode — simulated blockchain TX)"
        : "Minted! ⛓️ Credential is now on the blockchain";
      toast.success(msg);
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.error || "Mint failed");
    } finally {
      setMinting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate("/dashboard")} className="text-slate-400 hover:text-white">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Add Credential</h1>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                i < step ? "bg-emerald-500 text-white" : i === step ? "bg-brand-600 text-white" : "bg-slate-800 text-slate-400"
              }`}>
                {i < step ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-sm hidden sm:block ${i === step ? "text-white font-medium" : "text-slate-400"}`}>{s}</span>
              {i < STEPS.length - 1 && <div className={`h-px w-8 ${i < step ? "bg-emerald-500" : "bg-slate-700"}`} />}
            </div>
          ))}
        </div>

        {/* Step 0: Info */}
        {step === 0 && (
          <div className="card space-y-5 animate-fade-in">
            <h2 className="font-semibold text-lg">Credential Information</h2>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Title *</label>
              <input className="input" placeholder="Brainwave 2026 — 1st Place" value={form.title} onChange={set("title")} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Issuer *</label>
                <input className="input" placeholder="Devpost / Coursera / Google" value={form.issuer} onChange={set("issuer")} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Date *</label>
                <input type="date" className="input" value={form.date} onChange={set("date")} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
              <textarea className="input resize-none h-24" placeholder="What did you achieve? What skills did this involve?" value={form.description} onChange={set("description")} />
            </div>
            <button
              onClick={() => setStep(1)}
              disabled={!form.title || !form.issuer || !form.date}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              Next: Upload Certificate <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 1: Upload */}
        {step === 1 && (
          <div className="card space-y-5 animate-fade-in">
            <h2 className="font-semibold text-lg">Upload Certificate</h2>
            <p className="text-slate-400 text-sm">Optional public attachment. Anyone with the URL can read it, even on a private profile. Use sample files only. PDF, JPG, PNG or WebP up to 5 MB.</p>
            <label className="border-2 border-dashed border-slate-700 hover:border-brand-500 rounded-xl p-8 flex flex-col items-center cursor-pointer transition-colors">
              <Upload className="w-8 h-8 text-slate-400 mb-3" />
              <span className="text-slate-300 font-medium">Click to upload</span>
              <span className="text-slate-500 text-sm mt-1">PDF, JPG, PNG (max 5MB)</span>
              <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={handleFileUpload} />
            </label>
            {uploading && (
              <div>
                <div className="flex justify-between text-sm text-slate-400 mb-1">
                  <span>Uploading...</span><span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full"><div className="h-2 bg-brand-500 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} /></div>
              </div>
            )}
            {form.fileUrl && <p className="text-emerald-400 text-sm flex items-center gap-2"><Check className="w-4 h-4" /> File uploaded successfully</p>}
            <div className="flex gap-3">
              <button onClick={() => setStep(0)} className="btn-secondary flex-1">Back</button>
              <button onClick={() => setStep(2)} className="btn-primary flex-1 flex items-center justify-center gap-2">
                Next: Preview <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Preview */}
        {step === 2 && (
          <div className="card space-y-5 animate-fade-in">
            <h2 className="font-semibold text-lg">Preview</h2>
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
              <div className="badge-draft mb-3">Draft</div>
              <h3 className="font-bold text-lg">{form.title}</h3>
              <p className="text-slate-400 text-sm mt-1">{form.issuer} · {form.date}</p>
              {form.description && <p className="text-slate-300 text-sm mt-3">{form.description}</p>}
              {form.fileUrl && <p className="text-emerald-400 text-xs mt-3 flex items-center gap-1"><Check className="w-3 h-3" /> Certificate file attached</p>}
            </div>
            <div className="bg-brand-600/10 border border-brand-500/20 rounded-xl p-4 text-sm">
              <p className="text-brand-300 font-medium mb-1">🔐 What happens next</p>
              <p className="text-slate-400">A SHA-256 hash of this credential's metadata will be saved. Minting saves a simulated record locally unless Polygon Amoy is configured.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="btn-secondary flex-1">Back</button>
              <button onClick={saveCredential} disabled={saving} className="btn-primary flex-1">
                {saving ? "Saving..." : "Save & Continue"}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Mint */}
        {step === 3 && (
          <div className="card space-y-5 text-center animate-fade-in">
            <div className="text-5xl">⛓️</div>
            <h2 className="font-bold text-xl">Ready to Mint</h2>
            <p className="text-slate-400 text-sm">
              Your credential hash <code className="font-mono text-xs bg-slate-800 px-2 py-0.5 rounded text-brand-300">{savedCredential?.credentialHash?.slice(0, 20)}...</code> is ready to record.
            </p>
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-sm text-amber-300 text-left">
              ⚠️ Once minted, the credential metadata cannot be edited. If a Polygon wallet isn't configured on the server, this runs in demo mode (simulated transaction) — still safe to try.
            </div>
            <button onClick={mintCredential} disabled={minting} className="btn-primary w-full text-base py-3">
              {minting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Recording...
                </span>
              ) : "Mint credential"}
            </button>
            <button onClick={() => navigate("/dashboard")} className="btn-ghost w-full text-sm">
              Skip for now (can mint later from dashboard)
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
