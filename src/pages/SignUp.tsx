import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingBag, User, Phone, Lock, Mail, MapPin,
  Store, ShoppingCart, Eye, EyeOff, ChevronRight, ChevronLeft,
  AlertCircle, Loader2, CheckCircle, ArrowLeft,
} from "lucide-react";
import SEO from "@/components/SEO";
import { deliveryQuarters } from "@/lib/data";
import { useAuth } from "@/hooks/useAuth";

function validatePhone(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 9) return "Le numero doit contenir au moins 9 chiffres";
  if (!digits.startsWith("241") && !digits.startsWith("0")) return "Commencez par +241 ou 0";
  return null;
}

export default function SignUp() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    quarter: "",
    accountType: "buyer",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9+]/g, "");
    const val = raw.startsWith("+") ? raw : "+" + raw.replace(/^\+/, "");
    updateField("phone", val);
  };

  const getPasswordStrength = (pwd: string): { label: string; color: string; width: string; textColor: string } => {
    if (!pwd) return { label: "", color: "", width: "0%", textColor: "" };
    const hasUpper = /[A-Z]/.test(pwd);
    const hasLower = /[a-z]/.test(pwd);
    const hasNumber = /\d/.test(pwd);
    const hasSpecial = /[^A-Za-z0-9]/.test(pwd);
    const strength = [hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length;
    if (pwd.length < 6) return { label: "Trop court", color: "bg-red-500", width: "25%", textColor: "text-red-400" };
    if (strength <= 1) return { label: "Faible", color: "bg-red-500", width: "25%", textColor: "text-red-400" };
    if (strength === 2) return { label: "Moyen", color: "bg-yellow-500", width: "50%", textColor: "text-yellow-400" };
    if (strength === 3) return { label: "Fort", color: "bg-green-500", width: "75%", textColor: "text-green-400" };
    return { label: "Tres fort", color: "bg-gmarket-gold", width: "100%", textColor: "text-gmarket-gold" };
  };

  const strength = getPasswordStrength(formData.password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    const errors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.fullName.trim()) errors.fullName = "Nom requis";
      if (!formData.phone) errors.phone = "Telephone requis";
      else { const err = validatePhone(formData.phone); if (err) errors.phone = err; }
      if (!formData.password) errors.password = "Mot de passe requis";
      else if (formData.password.length < 6) errors.password = "Minimum 6 caracteres";
      if (!formData.confirmPassword) errors.confirmPassword = "Confirmation requise";
      else if (formData.password !== formData.confirmPassword) errors.confirmPassword = "Ne correspond pas";

      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
        setError("Veuillez corriger les erreurs ci-dessous");
        return;
      }
      setStep(2);
      return;
    }

    if (!formData.quarter) { setError("Veuillez selectionner votre quartier"); return; }

    setLoading(true);
    try {
      await signup(
        formData.fullName,
        formData.phone,
        formData.email,
        formData.password,
        formData.quarter,
        formData.accountType,
      );
      setSuccess(true);
      setTimeout(() => navigate("/"), 2000);
    } catch (err: any) {
      console.error("[signup] Echec inscription :", err?.code, err?.message, err);
      const code = err?.code || "";
      if (code === "auth/email-already-in-use") setError("Ce numero ou cet email est deja utilise. Connectez-vous ou utilisez un autre.");
      else if (code === "auth/weak-password") setError("Mot de passe trop faible (6 caracteres minimum).");
      else if (code === "auth/too-many-requests") setError("Trop de tentatives. Reessayez plus tard.");
      else if (code === "auth/operation-not-allowed") setError("Inscription email/mot de passe non activee. Activez 'Email/Mot de passe' dans Firebase Console > Authentication > Sign-in method.");
      else if (code === "auth/network-request-failed") setError("Probleme de connexion reseau. Verifiez votre connexion internet puis reessayez.");
      else if (code === "auth/invalid-email") setError("Adresse email invalide. Verifiez le format (ex : jean@gmail.com).");
      else if (code === "auth/missing-email" || code === "auth/missing-password") setError("Email/telephone ou mot de passe manquant.");
      else setError(`Erreur lors de l'inscription (${code || "inconnue"}). Verifiez votre connexion puis reessayez.`);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10 bg-[radial-gradient(ellipse_at_top,_rgba(34,197,94,0.05)_0%,_transparent_60%)]">
        <div className="text-center max-w-sm animate-scale-in">
          <div className="w-20 h-20 rounded-[2rem] bg-gradient-to-br from-gmarket-success/20 to-gmarket-success/5 border border-gmarket-success/20 flex items-center justify-center mx-auto mb-5">
            <CheckCircle size={40} className="text-gmarket-success" />
          </div>
          <h1 className="font-outfit text-2xl font-bold text-white mb-2">Compte cree !</h1>
          <p className="text-gray-400 text-sm">Bienvenue sur GMarket. Redirection en cours...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10 bg-[radial-gradient(ellipse_at_top,_rgba(255,179,0,0.03)_0%,_transparent_60%)]">
      <SEO title="Inscription" description="Creez votre compte GMarket" />
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gmarket-gold/20 to-gmarket-gold/5 border border-gmarket-gold/20 flex items-center justify-center mx-auto mb-3">
            <ShoppingBag className="text-gmarket-gold" size={28} />
          </div>
          <h1 className="font-outfit text-2xl font-bold text-white">Creer un compte</h1>
          <p className="text-gray-400 text-sm mt-1">Rejoignez la communaute GMarket</p>
        </div>

        <div className="flex items-center justify-center gap-3 mb-6">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold transition-all ${
            step > 1 ? "bg-gmarket-success text-white" : step >= 1 ? "bg-gmarket-gold text-black shadow-lg shadow-gmarket-gold/20" : "bg-gmarket-card text-gray-600"
          }`}>{step > 1 ? "✓" : "1"}</div>
          <div className={`w-20 h-0.5 rounded-full transition-all ${step >= 2 ? "bg-gmarket-gold" : "bg-gmarket-border"}`} />
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold transition-all ${
            step >= 2 ? "bg-gmarket-gold text-black shadow-lg shadow-gmarket-gold/20" : "bg-gmarket-card text-gray-600"
          }`}>2</div>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 md:p-8 space-y-4 border-gmarket-border/60 rounded-2xl bg-gmarket-card/80">
          {error && (
            <div className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/20 rounded-xl p-3.5 text-sm animate-slide-up">
              <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
              <span className="text-red-300">{error}</span>
            </div>
          )}

          {step === 1 ? (
            <>
              <div className="text-center mb-1">
                <h2 className="font-outfit text-base font-semibold text-white">Informations personnelles</h2>
                <p className="text-xs text-gray-500 mt-0.5">Etape 1 sur 2</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Nom complet <span className="text-red-400">*</span></label>
                <div className="relative group">
                  <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-gmarket-gold transition-colors" />
                  <input type="text" placeholder="Votre nom et prenom" value={formData.fullName} onChange={(e) => updateField("fullName", e.target.value)} className={`w-full pl-9 pr-4 py-2.5 bg-gmarket-dark/60 border rounded-xl text-sm transition-all focus:border-gmarket-gold focus:shadow-[0_0_0_3px_rgba(255,179,0,0.1)] ${fieldErrors.fullName ? "border-red-500/50" : "border-gmarket-border"}`} required disabled={loading} />
                </div>
                {fieldErrors.fullName && <p className="text-[10px] text-red-400 mt-1">{fieldErrors.fullName}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Numero de telephone <span className="text-red-400">*</span></label>
                <div className="relative group">
                  <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-gmarket-gold transition-colors" />
                  <input type="tel" placeholder="+241 XX XX XX XX" value={formData.phone} onChange={handlePhoneChange} className={`w-full pl-9 pr-4 py-2.5 bg-gmarket-dark/60 border rounded-xl text-sm transition-all focus:border-gmarket-gold focus:shadow-[0_0_0_3px_rgba(255,179,0,0.1)] ${fieldErrors.phone ? "border-red-500/50" : "border-gmarket-border"}`} required disabled={loading} />
                </div>
                {fieldErrors.phone ? <p className="text-[10px] text-red-400 mt-1">{fieldErrors.phone}</p> : <p className="text-[10px] text-gray-600 mt-1">Format: +241 XX XX XX XX</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Email <span className="text-gray-500">(optionnel)</span></label>
                <div className="relative group">
                  <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-gmarket-gold transition-colors" />
                  <input type="email" placeholder="votre@email.com" value={formData.email} onChange={(e) => updateField("email", e.target.value)} className="w-full pl-9 pr-4 py-2.5 bg-gmarket-dark/60 border-gmarket-border rounded-xl text-sm transition-all focus:border-gmarket-gold focus:shadow-[0_0_0_3px_rgba(255,179,0,0.1)]" disabled={loading} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Mot de passe <span className="text-red-400">*</span></label>
                <div className="relative group">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-gmarket-gold transition-colors" />
                  <input type={showPassword ? "text" : "password"} placeholder="Minimum 6 caracteres" value={formData.password} onChange={(e) => updateField("password", e.target.value)} className={`w-full pl-9 pr-10 py-2.5 bg-gmarket-dark/60 border rounded-xl text-sm transition-all focus:border-gmarket-gold focus:shadow-[0_0_0_3px_rgba(255,179,0,0.1)] ${fieldErrors.password ? "border-red-500/50" : "border-gmarket-border"}`} required minLength={6} disabled={loading} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors" tabIndex={-1}>
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {fieldErrors.password ? <p className="text-[10px] text-red-400 mt-1">{fieldErrors.password}</p> : formData.password && (
                  <div className="mt-2">
                    <div className="w-full h-1.5 bg-gmarket-border/60 rounded-full overflow-hidden">
                      <div className={`h-full ${strength.color} transition-all duration-500 rounded-full`} style={{ width: strength.width }} />
                    </div>
                    <p className={`text-[10px] mt-0.5 ${strength.textColor} font-medium`}>{strength.label}</p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Confirmer le mot de passe <span className="text-red-400">*</span></label>
                <div className="relative group">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-gmarket-gold transition-colors" />
                  <input type={showConfirm ? "text" : "password"} placeholder="Retapez votre mot de passe" value={formData.confirmPassword} onChange={(e) => updateField("confirmPassword", e.target.value)} className={`w-full pl-9 pr-10 py-2.5 bg-gmarket-dark/60 border rounded-xl text-sm transition-all focus:border-gmarket-gold focus:shadow-[0_0_0_3px_rgba(255,179,0,0.1)] ${fieldErrors.confirmPassword ? "border-red-500/50" : "border-gmarket-border"}`} required disabled={loading} />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors" tabIndex={-1}>
                    {showConfirm ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && <p className="text-[10px] text-red-400 mt-1">{fieldErrors.confirmPassword}</p>}
              </div>

              <button type="submit" className="btn-gold w-full py-3 rounded-xl flex items-center justify-center gap-2 mt-2 text-sm font-outfit font-semibold">
                Suivant <ChevronRight size={16} />
              </button>
            </>
          ) : (
            <>
              <div className="text-center mb-1">
                <h2 className="font-outfit text-base font-semibold text-white">Quartier et type de compte</h2>
                <p className="text-xs text-gray-500 mt-0.5">Etape 2 sur 2</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">Votre quartier a Libreville <span className="text-red-400">*</span></label>
                <div className="relative group">
                  <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 z-10 group-focus-within:text-gmarket-gold transition-colors" />
                  <select value={formData.quarter} onChange={(e) => updateField("quarter", e.target.value)} className="w-full pl-9 pr-4 py-2.5 bg-gmarket-dark/60 border-gmarket-border rounded-xl text-sm transition-all focus:border-gmarket-gold focus:shadow-[0_0_0_3px_rgba(255,179,0,0.1)] appearance-none" required disabled={loading}>
                    <option value="">Selectionnez votre quartier</option>
                    {deliveryQuarters.map((q) => (
                      <option key={q} value={q}>{q}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-2">Type de compte</label>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => updateField("accountType", "buyer")} disabled={loading}
                    className={`card p-5 text-center transition-all rounded-xl cursor-pointer flex flex-col items-center ${
                      formData.accountType === "buyer" ? "border-gmarket-gold bg-gmarket-gold/5 shadow-[0_0_15px_rgba(255,179,0,0.05)]" : "border-gmarket-border/60 hover:border-gmarket-light"
                    }`}>
                    <ShoppingCart size={24} className={`block transition-colors ${formData.accountType === "buyer" ? "text-gmarket-gold" : "text-gray-500"}`} />
                    <p className={`text-sm font-medium mt-2 transition-colors ${formData.accountType === "buyer" ? "text-gmarket-gold" : "text-gray-300"}`}>Acheteur</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">Je veux acheter</p>
                  </button>
                  <button type="button" onClick={() => updateField("accountType", "seller")} disabled={loading}
                    className={`card p-5 text-center transition-all rounded-xl cursor-pointer flex flex-col items-center ${
                      formData.accountType === "seller" ? "border-gmarket-gold bg-gmarket-gold/5 shadow-[0_0_15px_rgba(255,179,0,0.05)]" : "border-gmarket-border/60 hover:border-gmarket-light"
                    }`}>
                    <Store size={24} className={`block transition-colors ${formData.accountType === "seller" ? "text-gmarket-gold" : "text-gray-500"}`} />
                    <p className={`text-sm font-medium mt-2 transition-colors ${formData.accountType === "seller" ? "text-gmarket-gold" : "text-gray-300"}`}>Vendeur</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">Je veux vendre</p>
                  </button>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setStep(1)} disabled={loading}
                  className="btn-dark flex-1 py-3 rounded-xl flex items-center justify-center gap-2 text-sm">
                  <ChevronLeft size={16} /> Retour
                </button>
                <button type="submit" disabled={!formData.quarter || loading}
                  className="btn-gold flex-1 py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-outfit font-semibold">
                  {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                  {loading ? "Creation..." : "Creer mon compte"}
                </button>
              </div>
            </>
          )}

          <p className={`text-center text-sm text-gray-500 ${step === 1 ? "pt-2" : ""}`}>
            Deja un compte ?{" "}
            <Link to="/login" className="text-gmarket-gold hover:text-gmarket-gold-light font-medium transition-colors">
              Se connecter
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
