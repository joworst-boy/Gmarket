import { collection, doc, getDocs, getDoc, addDoc, query, setDoc, Timestamp, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { products as localProducts, sellers } from "@/lib/data";
import type { Product } from "@/lib/data";

export interface Order {
  id?: string;
  userId: string;
  userPhone: string;
  userName: string;
  items: { productId: number; name: string; price: number; quantity: number; sellerId?: number; sellerName?: string; sellerWhatsapp?: string }[];
  total: number;
  deliveryFee: number;
  quarter: string;
  address: string;
  paymentMethod: string;
  paymentPhone?: string;
  paymentRef?: string;
  status: "pending" | "confirmed" | "shipped" | "delivered";
  createdAt: Date;
  whatsappMessage: string;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  phone: string;
  email?: string;
  quarter: string;
  accountType: string;
  createdAt?: Date;
}

function mapDocToProduct(id: string, data: Record<string, unknown>): Product {
  const sellerId = Number(data.sellerId ?? (data.seller as { id?: number } | undefined)?.id ?? 1);
  const seller = sellers.find((s) => s.id === sellerId) || sellers[0];
  return {
    id: Number(id),
    name: String(data.name || ""),
    description: String(data.description || ""),
    price: Number(data.price || 0),
    originalPrice: (data.originalPrice as number | null) ?? undefined,
    images: (data.images as string[]) || [],
    category: String(data.category || "Divers"),
    rating: Number(data.rating || 4.5),
    reviews: Number(data.reviews || 0),
    seller,
    badge: (data.badge as Product["badge"]) ?? undefined,
    discount: (data.discount as number | null) ?? undefined,
    inStock: data.inStock !== false,
    featured: Boolean(data.featured),
  };
}

export async function fetchProducts(): Promise<Product[]> {
  try {
    const snapshot = await getDocs(collection(db, "products"));
    if (snapshot.empty) return localProducts;
    return snapshot.docs.map((d) => mapDocToProduct(d.id, d.data()));
  } catch {
    return localProducts;
  }
}

export async function fetchProductById(id: number): Promise<Product | null> {
  try {
    const snap = await getDoc(doc(db, "products", String(id)));
    if (snap.exists()) return mapDocToProduct(snap.id, snap.data());
  } catch {
    // fallback local ci-dessous
  }
  return localProducts.find((p) => p.id === id) || null;
}

export async function saveOrder(order: Omit<Order, "id" | "createdAt">): Promise<string | null> {
  try {
    const ref = await addDoc(collection(db, "orders"), {
      ...order,
      createdAt: Timestamp.now(),
    });
    return ref.id;
  } catch (e) {
    console.error("[firestore] saveOrder failed", e);
    return null;
  }
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  try {
    // Pas de orderBy ici : where + orderBy exigerait un index composite
    // Firestore, l'erreur etait avalee et "Mes commandes" restait vide.
    // Tri fait cote client.
    const q = query(collection(db, "orders"), where("userId", "==", userId));
    const snapshot = await getDocs(q);
    const rows = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toDate?.() || new Date(),
      } as Order;
    });
    return rows.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch (e) {
    console.error("[firestore] getUserOrders failed", e);
    return [];
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<boolean> {
  try {
    await setDoc(
      doc(db, "users", profile.uid),
      { ...profile, createdAt: profile.createdAt || new Date() },
      { merge: true }
    );
    return true;
  } catch {
    return false;
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const snap = await getDoc(doc(db, "users", uid));
    if (!snap.exists()) return null;
    return { uid, ...(snap.data() as Omit<UserProfile, "uid">) };
  } catch {
    return null;
  }
}

export async function seedProducts(): Promise<boolean> {
  try {
    const existing = await getDocs(collection(db, "products"));
    if (!existing.empty) return true;
    for (const p of localProducts) {
      await setDoc(doc(db, "products", String(p.id)), {
        name: p.name,
        description: p.description,
        price: p.price,
        originalPrice: p.originalPrice || null,
        images: p.images,
        category: p.category,
        rating: p.rating,
        reviews: p.reviews,
        sellerId: p.seller.id,
        badge: p.badge || null,
        discount: p.discount || null,
        inStock: p.inStock,
        featured: p.featured || false,
      });
    }
    for (const s of sellers) {
      await setDoc(doc(db, "sellers", String(s.id)), { ...s });
    }
    return true;
  } catch {
    return false;
  }
}
