import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
  type User,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { saveUserProfile, getUserProfile, type UserProfile } from "@/lib/firestore";

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (phone: string, password: string, remember?: boolean) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  signup: (fullName: string, phone: string, email: string, password: string, quarter: string, accountType: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (emailOrPhone: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function phoneToEmail(phone: string): string {
  const clean = phone.replace(/[\s+()]/g, "");
  return `${clean}@gmarket.ga`;
}

function legacyProfileFromDisplayName(user: User): Partial<UserProfile> {
  try {
    const data = JSON.parse(user.displayName || "{}");
    if (typeof data === "object" && data !== null) return data;
  } catch {
    // displayName simple
  }
  return user.displayName && !user.displayName.startsWith("{")
    ? { fullName: user.displayName }
    : {};
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const p = await getUserProfile(u.uid);
        if (p) {
          setProfile(p);
        } else {
          // Compatibilité anciens comptes (profil dans displayName)
          const legacy = legacyProfileFromDisplayName(u);
          setProfile({
            uid: u.uid,
            fullName: legacy.fullName || u.displayName || u.email?.split("@")[0] || "Utilisateur",
            phone: legacy.phone || "",
            email: legacy.email || (u.email?.includes("@gmarket.ga") ? "" : u.email || ""),
            quarter: legacy.quarter || "",
            accountType: legacy.accountType || "buyer",
          });
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = async (phone: string, password: string, remember = true) => {
    await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
    await signInWithEmailAndPassword(auth, phoneToEmail(phone), password);
  };

  const loginWithGoogle = async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    const existing = await getUserProfile(cred.user.uid);
    if (!existing) {
      await saveUserProfile({
        uid: cred.user.uid,
        fullName: cred.user.displayName || "Utilisateur",
        phone: "",
        email: cred.user.email || "",
        quarter: "",
        accountType: "buyer",
      });
    }
  };

  const signup = async (
    fullName: string,
    phone: string,
    email: string,
    password: string,
    quarter: string,
    accountType: string
  ) => {
    await setPersistence(auth, browserLocalPersistence);
    // Utilise le vrai email si fourni, sinon alias téléphone (nécessite vérification rules Firestore)
    const loginEmail = email.trim() || phoneToEmail(phone);
    const cred = await createUserWithEmailAndPassword(auth, loginEmail, password);
    await updateProfile(cred.user, { displayName: fullName });
    const prof: UserProfile = { uid: cred.user.uid, fullName, phone, email: email.trim(), quarter, accountType };
    await saveUserProfile(prof);
    setProfile(prof);
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
  };

  const resetPassword = async (emailOrPhone: string) => {
    const value = emailOrPhone.trim();
    // Si c'est un email réel, reset direct. Sinon on ne peut pas envoyer d'email à un alias.
    if (value.includes("@") && !value.endsWith("@gmarket.ga")) {
      await sendPasswordResetEmail(auth, value);
      return;
    }
    throw { code: "auth/invalid-email-alias", message: "Réinitialisation par téléphone non supportée : contactez le support WhatsApp." };
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, loginWithGoogle, signup, logout, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function getUserName(user: User, profile?: UserProfile | null): string {
  if (profile?.fullName) return profile.fullName;
  if (user.displayName && !user.displayName.startsWith("{")) return user.displayName;
  try {
    const data = JSON.parse(user.displayName || "{}");
    return data.fullName || data.phone || user.email?.split("@")[0] || "Utilisateur";
  } catch {
    return user.displayName || user.email?.split("@")[0] || "Utilisateur";
  }
}

export function getUserPhone(user: User, profile?: UserProfile | null): string {
  if (profile?.phone) return profile.phone;
  try {
    const data = JSON.parse(user.displayName || "{}");
    return data.phone || "";
  } catch {
    return "";
  }
}

export function getOrderSummary(items: { product: { name: string; price: number }; quantity: number }[], total: string): string {
  const lines = items.map(
    (i) => `- ${i.product.name} x${i.quantity} = ${(i.product.price * i.quantity).toLocaleString("fr-FR")} FCFA`
  );
  return `*Nouvelle commande GMarket*\n\n${lines.join("\n")}\n\n*Total: ${total}*`;
}
