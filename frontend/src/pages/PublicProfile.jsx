import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { CheckCircle, XCircle, Shield, ExternalLink, QrCode, FlaskConical } from "lucide-react";
import { profileAPI } from "../api/index.js";
import CredentialCard from "../components/CredentialCard.jsx";
import ProfileHeader from "../components/ProfileHeader.jsx";
import TrustScore from "../components/TrustScore.jsx";
import QRModal from "../components/QRModal.jsx";

export default function PublicProfile() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    profileAPI
      .getProfile(username)
      .then((res) => setProfile(res.data))
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [username]);

  const verifyAll = async () => {
    setVerifying(true);
    try {
      const res = await profileAPI.verifyAll(username);
      setVerifyResult(res.data);
      const msg = res.data.allVerified
        ? `All ${res.data.verifiedCount} credentials verified ✓`
        : `${res.data.verifiedCount}/${res.data.totalChecked} verified`;
      toast.success(msg);
    } catch {
      toast.error("Verification failed");
    } finally {
      setVerifying(false);
    }
  };

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // ── Not found ───────────────────────────────────────────────────────────────
  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-center p-4">
        <div>
          <div className="text-5xl mb-4">🔍</div>
          <h2 className="text-xl font-bold mb-2">Profile not found</h2>
          <p className="text-slate-400 mb-6">
            This profile doesn't exist or is set to private.
          </p>
          <Link to="/" className="btn-primary">
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  const { user, credentials, mintedCredentials, totalCredentials, profileQR, demoMode } = profile;

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Navbar */}
      <nav className="border-b border-slate-800 px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold">
          <span>🔐</span>
          <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">
            VerifID
          </span>
        </Link>
        <Link to="/signup" className="btn-primary text-sm">
          Create Your VerifID
        </Link>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Demo banner */}
        {demoMode && (
          <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-2.5 mb-6 text-sm">
            <FlaskConical className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span className="text-amber-300">
              Viewing in <strong>demo mode</strong> — blockchain records are simulated
            </span>
          </div>
        )}

        <ProfileHeader
          user={user}
          mintedCount={mintedCredentials}
          totalCount={totalCredentials}
        />

        {/* AI Trust Score — always shown; component handles the "not yet generated" state */}
        <div className="mt-6">
          <TrustScore username={username} initialScore={user.trustScore} />
        </div>

        {/* Actions row */}
        <div className="flex flex-wrap gap-3 mt-6 mb-8">
          <button
            onClick={verifyAll}
            disabled={verifying || mintedCredentials === 0}
            className="btn-primary flex items-center gap-2"
          >
            <Shield className="w-4 h-4" />
            {verifying
              ? "Verifying…"
              : `Verify All Credentials (${mintedCredentials})`}
          </button>
          {profileQR && (
            <button
              onClick={() => setShowQR(true)}
              className="btn-secondary flex items-center gap-2"
            >
              <QrCode className="w-4 h-4" /> Profile QR Code
            </button>
          )}
        </div>

        {/* Verification results */}
        {verifyResult && (
          <div
            className={`mb-6 p-4 rounded-xl border ${
              verifyResult.allVerified
                ? "bg-emerald-500/10 border-emerald-500/20"
                : "bg-red-500/10 border-red-500/20"
            }`}
          >
            <div className="flex items-center gap-2 font-semibold mb-3">
              {verifyResult.allVerified ? (
                <CheckCircle className="w-5 h-5 text-emerald-400" />
              ) : (
                <XCircle className="w-5 h-5 text-red-400" />
              )}
              <span>
                {verifyResult.allVerified
                  ? `All ${verifyResult.verifiedCount} credentials verified ✓`
                  : `${verifyResult.verifiedCount}/${verifyResult.totalChecked} credentials verified`}
              </span>
              {verifyResult.demoMode && (
                <span className="ml-auto text-xs text-amber-400/70 font-normal">
                  (demo mode)
                </span>
              )}
            </div>
            <div className="space-y-1.5">
              {verifyResult.results?.map((r) => (
                <div
                  key={r.credentialId}
                  className="text-sm flex items-center gap-2"
                >
                  {r.verified ? (
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
                  )}
                  <span className={r.verified ? "text-slate-300" : "text-red-300"}>
                    {r.title}
                  </span>
                  {r.txHash && !verifyResult.demoMode && (
                    <a
                      href={`https://amoy.polygonscan.com/tx/${r.txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand-400 hover:text-brand-300 ml-auto"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Credentials grid */}
        {credentials.length === 0 ? (
          <div className="card text-center py-12 text-slate-400">
            No public credentials yet.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {credentials.map((cred) => (
              <CredentialCard
                key={cred._id}
                credential={cred}
                showActions={false}
                demoMode={demoMode}
              />
            ))}
          </div>
        )}
      </main>

      {showQR && profileQR && (
        <QRModal
          qrCode={profileQR}
          title={`${user.name}'s VerifID Profile`}
          onClose={() => setShowQR(false)}
        />
      )}
    </div>
  );
}
