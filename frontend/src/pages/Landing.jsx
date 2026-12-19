import { Link } from "react-router-dom";
import { Shield, CheckCircle, Zap, Lock, Globe, ArrowRight, Github } from "lucide-react";

const STEPS = [
  { icon: "📤", title: "Upload", desc: "Add your achievement — hackathon win, course cert, project. Fill in title, issuer, date." },
  { icon: "⛓️", title: "Anchor on Blockchain", desc: "Record a hash in the local demo or configure Polygon Amoy." },
  { icon: "✅", title: "Verify Instantly", desc: "Share your profile link. Anyone can verify in one click — no middlemen, no emails, no waiting." },
];

const FEATURES = [
  { icon: <Lock className="w-5 h-5" />, title: "Metadata checks", desc: "Compare the current details with a recorded SHA-256 hash." },
  { icon: <Zap className="w-5 h-5" />, title: "Instant Verification", desc: "Check several records together without a recruiter account." },
  { icon: <Globe className="w-5 h-5" />, title: "Portable Profile", desc: "Share selected achievements through a single profile link." },
  { icon: <Shield className="w-5 h-5" />, title: "Privacy First", desc: "Only a hash is stored on-chain. No personal data on the blockchain. " },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-950">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2 font-bold text-xl">
          <span className="text-2xl">🔐</span>
          <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">VerifID</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-ghost text-sm">Log in</Link>
          <Link to="/signup" className="btn-primary text-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="text-center py-24 px-6 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-brand-600/10 border border-brand-500/20 rounded-full px-4 py-1.5 text-sm text-brand-300 mb-8">
          <span className="w-2 h-2 bg-brand-400 rounded-full animate-pulse" />
          Built for Brainwave 2026 · Polygon Blockchain
        </div>
        <h1 className="text-5xl sm:text-7xl font-extrabold leading-tight mb-6">
          Your Skills.
          <br />
          <span className="bg-gradient-to-r from-brand-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            One Profile.
          </span>
          <br />
          Shareable.
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10">
          Collect your achievements and the details still match the recorded hash.
          the details still match the recorded hash.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/signup" className="btn-primary text-base flex items-center gap-2 group">
            Build Your Portfolio
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <a href="#how" className="btn-secondary text-base">
            How it works
          </a>
        </div>

        {/* Credential preview cards */}
        <div className="mt-16 flex flex-wrap justify-center gap-4 opacity-80">
          {[
            { title: "Student Design Sprint", issuer: "Devpost", tx: "0x4a9f...c831" },
            { title: "Full-Stack Dev Certification", issuer: "Coursera", tx: "0x9b2e...17fa" },
            { title: "Google Cloud Associate", issuer: "Google", tx: "0x2cf1...88ea" },
          ].map((c) => (
            <div key={c.title} className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-left w-64 hover:border-brand-600/50 transition-colors">
              <div className="badge-verified mb-3">
                <CheckCircle className="w-3 h-3" /> Sample
              </div>
              <div className="font-semibold text-sm text-slate-100 mb-1">{c.title}</div>
              <div className="text-xs text-slate-500 mb-2">{c.issuer}</div>
              <div className="font-mono text-xs text-brand-400/70">TX: {c.tx}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-20 px-6 max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-4">How It Works</h2>
        <p className="text-slate-400 text-center mb-12">Three steps. Permanent trust.</p>
        <div className="grid md:grid-cols-3 gap-8">
          {STEPS.map((s, i) => (
            <div key={i} className="text-center">
              <div className="text-5xl mb-4">{s.icon}</div>
              <div className="text-xs text-brand-400 font-semibold tracking-widest mb-2">STEP {i + 1}</div>
              <h3 className="text-xl font-bold mb-3">{s.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Why VerifID?</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="card flex gap-4">
                <div className="text-brand-400 mt-0.5 flex-shrink-0">{f.icon}</div>
                <div>
                  <h3 className="font-semibold mb-1">{f.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-6 text-center">
          {[
            { value: "85%", label: "of employers caught resume lies" },
            { value: "$2.7B", label: "lost annually to bad hires" },
            { value: "~$0.001", label: "cost per credential on mainnet" },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-4xl font-extrabold bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">{s.value}</div>
              <div className="text-slate-400 text-sm mt-2">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 text-center">
        <h2 className="text-4xl font-extrabold mb-4">Your work deserves proof.</h2>
        <p className="text-slate-400 mb-8 max-w-xl mx-auto">Stop sending PDFs. Start sharing credentials the blockchain guarantees.</p>
        <Link to="/signup" className="btn-primary text-base inline-flex items-center gap-2">
          Create Your VerifID Profile <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 px-6 text-center text-slate-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="text-lg">🔐</span>
          <span className="font-semibold text-slate-300">VerifID</span>
        </div>
        Built for Brainwave 2026 · Polygon Amoy Testnet · Hackathon Prototype
      </footer>
    </div>
  );
}
