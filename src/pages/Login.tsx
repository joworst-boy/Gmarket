import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, Phone, Lock, Eye, EyeOff, MessageCircle, AlertCircle, Loader2, Mail, ArrowLeft, CheckCircle } from "lucide-react";
import SEO from "@/components/SEO";
import { useAuth } from "@/hooks/useAuth";

export default function Login() {
  const { login, loginWithGoogle, resetPassword } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [resetPhone, setResetPhone] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9+]/g, "");
    setPhone(raw.startsWith("+") ? raw : "+" + raw.replace(/^\+/, ""));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 8) { setError("Numero invalide (ex: +241 66 00 01 01)"); return; }
    if (!password || password.length < 6) { setError("Mot de passe trop court"); return; }
    setLoading(true);
    try {
      await login(phone, password, remember);
      navigate("/");
    } catch (err: any) {
      const code = err?.code || "";
      if (code === "auth/user-not-found" || code === "auth/invalid-credential") setError("Numero ou mot de passe incorrect");
      else if (code === "auth/too-many-requests") setError("Trop de tentatives. Reessayez plus tard.");
      else setError("Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      navigate("/");
    } catch (err: any) {
      if (err?.code === "auth/popup-closed-by-user") { setGoogleLoading(false); return; }
      setError("Erreur de connexion Google");
      setGoogleLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = resetPhone.replace(/\D/g, "");
    if (digits.length < 8) { setError("Veuillez entrer votre numero de telephone"); return; }
    setResetLoading(true);
    setError("");
    try {
      await resetPassword(resetPhone);
      setResetSent(true);
    } catch (err: any) {
      if (err?.code === "auth/user-not-found") setError("Aucun compte trouve avec ce numero");
      else if (err?.code === "auth/invalid-email-alias") setError("Réinitialisation par téléphone indisponible. Utilisez votre email ou contactez le support WhatsApp.");
      else setError("Erreur lors de l'envoi. Veuillez reessayer.");
    } finally {
      setResetLoading(false);
    }
  };

  if (showReset) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10" style={{ background: "#0a0a0a" }}>
        <SEO title="Mot de passe oublie" />
        <div className="w-full max-w-md animate-fade-in">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "#2a1a00", borderRadius: 16 }}>
              <Lock color="#FFB300" size={32} />
            </div>
            <h1 className="font-outfit text-3xl font-bold text-white">Mot de passe oublie</h1>
            <p className="text-sm mt-1.5" style={{ color: "#888" }}>Entrez votre numero pour recevoir un email de reinitialisation</p>
          </div>

          {resetSent ? (
            <div style={{ background: "#1a1a1a", borderRadius: 20, padding: 32 }} className="text-center space-y-4">
              <CheckCircle size={48} className="mx-auto" style={{ color: "#22c55e" }} />
              <h2 className="font-outfit text-lg font-semibold text-white">Email envoye !</h2>
              <p className="text-sm" style={{ color: "#888" }}>Verifiez votre boite de reception et suivez les instructions pour reinitialiser votre mot de passe.</p>
              <button onClick={() => { setShowReset(false); setResetSent(false); setResetPhone(""); }} className="font-semibold py-3 px-6 inline-flex items-center gap-2 mx-auto" style={{ background: "#FFB300", color: "#000", borderRadius: 50 }}>
                Retour a la connexion
              </button>
            </div>
          ) : (
            <form onSubmit={handleResetPassword} style={{ background: "#1a1a1a", borderRadius: 20, padding: "32px 28px" }} className="space-y-5">
              {error && (
                <div className="flex items-start gap-2.5 p-3.5 text-sm animate-slide-up" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 12 }}>
                  <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
                  <span className="text-red-300">{error}</span>
                </div>
              )}
              <div>
                <label className="block text-sm font-bold text-white mb-1.5">Numero de telephone</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "#888" }} />
                  <input type="tel" placeholder="+241 XX XX XX XX" value={resetPhone} onChange={(e) => setResetPhone(e.target.value.startsWith("+") ? e.target.value : "+" + e.target.value.replace(/[^0-9+]/g, ""))} style={{ background: "#2a2a2a", borderRadius: 50, padding: "14px 16px 14px 44px", border: "none", width: "100%", fontSize: 14, color: "#fff" }} required disabled={resetLoading} />
                </div>
                <p className="text-xs mt-1 ml-1" style={{ color: "#666" }}>Un email sera envoye a l'adresse associee a ce compte</p>
              </div>
              <button type="submit" disabled={resetLoading} className="w-full font-bold flex items-center justify-center gap-2 disabled:opacity-60" style={{ background: "#FFB300", color: "#000", borderRadius: 50, padding: 16, fontSize: 16 }}>
                {resetLoading ? <Loader2 size={18} className="animate-spin" /> : <Mail size={18} />}
                {resetLoading ? "Envoi..." : "Envoyer l'email"}
              </button>
              <button type="button" onClick={() => { setShowReset(false); setError(""); }} className="text-xs flex items-center justify-center gap-1 mx-auto" style={{ color: "#888" }}>
                <ArrowLeft size={12} /> Retour a la connexion
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10" style={{ background: "#0a0a0a" }}>
      <SEO title="Connexion" description="Connectez-vous a votre compte GMarket" />
      <div className="w-full animate-fade-in" style={{ maxWidth: 480 }}>
        <div style={{ background: "#1a1a1a", borderRadius: 20, padding: "48px 40px" }}>
          <div className="flex flex-col items-center mb-8">
            <div className="flex items-center justify-center mb-4" style={{ background: "#2a1a00", borderRadius: 16, width: 64, height: 64 }}>
              <ShoppingBag color="#FFB300" size={32} />
            </div>
            <h1 className="font-outfit font-bold text-center" style={{ fontSize: 32, color: "#fff" }}>Bienvenue</h1>
            <p className="text-center mt-1" style={{ fontSize: 14, color: "#888", marginBottom: 32 }}>
              Connectez-vous a votre compte GMarket
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 text-sm animate-slide-up" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 12 }}>
                <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
                <span className="text-red-300">{error}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-white mb-1.5">Numero de telephone</label>
              <div className="flex items-center" style={{ background: "#2a2a2a", borderRadius: 50, padding: "0 20px", height: 52 }}>
                <Phone size={16} style={{ color: "#888" }} />
                <input
                  type="tel"
                  placeholder="+241 XX XX XX XX"
                  value={phone}
                  onChange={handlePhoneChange}
                  style={{ background: "transparent", border: "none", outline: "none", flex: 1, paddingLeft: 12, fontSize: 14, color: "#fff" }}
                  required
                  disabled={loading}
                  autoComplete="tel"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-white mb-1.5">Mot de passe</label>
              <div className="flex items-center" style={{ background: "#2a2a2a", borderRadius: 50, padding: "0 20px", height: 52 }}>
                <Lock size={16} style={{ color: "#888" }} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Entrez votre mot de passe"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ background: "transparent", border: "none", outline: "none", flex: 1, paddingLeft: 12, fontSize: 14, color: "#fff" }}
                  required
                  disabled={loading}
                  autoComplete="current-password"
                  minLength={6}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ background: "none", border: "none", color: "#888", cursor: "pointer" }} tabIndex={-1}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between mt-4">
              <label className="flex items-center gap-2 text-xs cursor-pointer select-none" style={{ color: "#888" }}>
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} style={{ width: 16, height: 16, accentColor: "#FFB300" }} />
                Se souvenir de moi
              </label>
              <button type="button" onClick={() => setShowReset(true)} className="text-xs font-medium" style={{ color: "#FFB300", background: "none", border: "none", cursor: "pointer" }}>
                Mot de passe oublie ?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full font-bold flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ background: "#FFB300", color: "#000", borderRadius: 50, padding: 18, fontSize: 16, border: "none", cursor: "pointer" }}
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : null}
              {loading ? "Connexion..." : "Se connecter"}
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div style={{ width: "100%", borderTop: "1px solid #333" }} />
              </div>
              <div className="relative flex justify-center">
                <span style={{ background: "#1a1a1a", padding: "0 16px", fontSize: 12, color: "#888" }}>ou continuer avec</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading || googleLoading}
                style={{ background: "#2a2a2a", borderRadius: 50, padding: "14px 20px", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 14, color: "#fff" }}
              >
                {googleLoading ? (
                  <Loader2 size={18} className="animate-spin" style={{ color: "#888" }} />
                ) : (
                  <svg viewBox="0 0 24 24" width="18" height="18" className="shrink-0">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                )}
                Google
              </button>
              <a
                href="https://wa.me/24166000101?text=Bonjour%20GMarket%2C%20je%20souhaite%20me%20connecter%20%C3%A0%20mon%20compte."
                target="_blank"
                rel="noopener noreferrer"
                style={{ background: "#2a2a2a", borderRadius: 50, padding: "14px 20px", border: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 14, color: "#fff", textDecoration: "none" }}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="#25D366">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                <span>WhatsApp</span>
              </a>
            </div>

            <p className="text-center text-sm mt-6" style={{ color: "#888" }}>
              Pas encore de compte ?{" "}
              <Link to="/signup" style={{ color: "#FFB300", fontWeight: 500, textDecoration: "none" }}>
                Creer un compte
              </Link>
            </p>
          </form>
        </div>

        <div className="flex items-center justify-center gap-3 mt-6">
          {["Airtel Money", "Moov Money", "Cash Livraison"].map((m) => (
            <span
              key={m}
              style={{ background: "#1a1a1a", borderRadius: 20, padding: "8px 16px", fontSize: 12, color: "#888" }}
            >
              {m}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
