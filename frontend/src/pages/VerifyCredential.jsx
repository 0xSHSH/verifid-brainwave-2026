import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  CheckCircle, XCircle, ExternalLink, Calendar,
  Building, Clock, FlaskConical, ShieldAlert,
} from "lucide-react";
import { profileAPI } from "../api/index.js";
import { formatDate } from "../utils/formatters.js";

export default function VerifyCredential() {
  const { credentialId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    profileAPI
      .verifyCredential(credentialId)
      .then((res) => setResult(res.data))
      .catch(() => setResult({ error: true }))
      .finally(() => setLoading(false));
  }, [credentialId]);

  // ── Loading state ───────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400 text-sm">Querying blockchain…</p>
        </div>
      </div>
    );
  }

  // ── Error / not found ───────────────────────────────────────────────────────
  if (result?.error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <div className="card text-center max-w-sm w-full">
          <ShieldAlert className="w-14 h-14 text-slate-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Credential not found</h2>
          <p className="text-slate-400 text-sm mb-6">
            This link may be invalid or the credential has been removed.
          </p>
          <Link to="/" className="btn-primary w-full block text-center">
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  // ── Unminted state ──────────────────────────────────────────────────────────
  const isUnminted = result?.credential?.status === "draft" || result?.reason === "Not yet minted — no blockchain record exists";

  if (isUnminted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <div className="w-full max-w-lg">
          <Logo />
          <div className="card text-center border-amber-500/30">
            <Clock className="w-14 h-14 text-amber-400 mx-auto mb-4" />
            <h1 className="text-2xl font-extrabold text-amber-400 mb-2">
              Not Yet Minted
            </h1>
            <p className="text-slate-400 text-sm mb-6">
              This credential exists but hasn't been anchored to the blockchain yet.
              The student needs to mint it from their dashboard.
            </p>
            {result.credential && <CredentialDetails credential={result.credential} />}
            {result.student && (
              <Link
                to={`/u/${result.student.username}`}
                className="btn-secondary w-full block text-center mt-4"
              >
                View {result.student.name}'s Full Profile
              </Link>
            )}
          </div>
          <Footer />
        </div>
      </div>
    );
  }

  const isVerified = result?.verified === true;
  const isDemo = result?.demo === true;

  // ── Main verify result ──────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <Logo />

        {/* Demo mode notice */}
        {isDemo && (
          <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-2.5 mb-4 text-sm">
            <FlaskConical className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span className="text-amber-300">
              <strong>Demo mode</strong> — simulated blockchain record
            </span>
          </div>
        )}

        {/* Main result card */}
        <div
          className={`card text-center ${
            isVerified ? "border-emerald-500/30" : "border-red-500/30"
          }`}
        >
          <div className="mb-4">
            {isVerified ? (
              <CheckCircle className="w-16 h-16 text-emerald-400 mx-auto" />
            ) : (
              <XCircle className="w-16 h-16 text-red-400 mx-auto" />
            )}
          </div>

          <h1
            className={`text-2xl font-extrabold mb-2 ${
              isVerified ? "text-emerald-400" : "text-red-400"
            }`}
          >
            {isVerified ? "Metadata matches" : "Not Verified ✗"}
          </h1>

          <p className="text-slate-400 text-sm mb-6">
            {isVerified
              ? "The recorded hash matches these details. This check does not authenticate the issuer or attachment."
              : "The recorded hash matches these details. This check does not authenticate the issuer or attachment."}
          </p>

          {result?.credential && (
            <CredentialDetails credential={result.credential} />
          )}

          {/* On-chain data */}
          {isVerified && result?.chainData && (
            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 text-left text-sm space-y-2 mt-4 mb-4">
              <p className="text-emerald-400 font-semibold">
                {isDemo ? "Demo Blockchain Record" : "On-Chain Record"}
              </p>
              {result.chainData.timestampISO && (
                <p className="text-slate-400">
                  Recorded:{" "}
                  <span className="text-slate-200">
                    {new Date(result.chainData.timestampISO).toLocaleString()}
                  </span>
                </p>
              )}
              {result.credential?.txHash && (
                <p className="text-slate-400 flex items-center gap-2 flex-wrap">
                  <span>TX Hash:</span>
                  <code className="font-mono text-xs text-brand-300 break-all">
                    {result.credential.txHash.slice(0, 24)}…
                  </code>
                  {!isDemo && (
                    <a
                      href={`https://amoy.polygonscan.com/tx/${result.credential.txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand-400 hover:text-brand-300 flex items-center gap-1 text-xs"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Polygonscan
                    </a>
                  )}
                </p>
              )}
            </div>
          )}

          {result?.student && (
            <Link
              to={`/u/${result.student.username}`}
              className="btn-secondary w-full block text-center"
            >
              View {result.student.name}'s Full Profile
            </Link>
          )}
        </div>

        <Footer isDemo={isDemo} />
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────
function Logo() {
  return (
    <div className="text-center mb-6">
      <Link
        to="/"
        className="inline-flex items-center gap-2 font-bold text-xl"
      >
        <span>🔐</span>
        <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">
          VerifID
        </span>
      </Link>
    </div>
  );
}

function CredentialDetails({ credential }) {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 text-left space-y-3 mb-2">
      <h2 className="font-bold text-lg leading-snug">{credential.title}</h2>
      {credential.issuer && (
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Building className="w-4 h-4 flex-shrink-0" />
          {credential.issuer}
        </div>
      )}
      {credential.date && (
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Calendar className="w-4 h-4 flex-shrink-0" />
          {formatDate(credential.date)}
        </div>
      )}
      {credential.description && (
        <p className="text-slate-300 text-sm">{credential.description}</p>
      )}
      {credential.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {credential.tags.map((t) => (
            <span
              key={t}
              className="bg-slate-700 text-slate-300 text-xs px-2 py-0.5 rounded-full"
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function Footer({ isDemo }) {
  return (
    <p className="text-center text-slate-500 text-xs mt-6">
      Powered by{" "}
      <a href="/" className="text-brand-400 hover:text-brand-300">
        VerifID
      </a>{" "}
      ·{" "}
      {isDemo
        ? "Demo Mode (Simulated Polygon)"
        : "Polygon Amoy Testnet"}
    </p>
  );
}
