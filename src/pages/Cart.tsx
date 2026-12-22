import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingCart, Trash2, Plus, Minus, MapPin,
  CreditCard, Smartphone, Wallet, CheckCircle, ArrowLeft,
  MessageCircle, Package, Loader2,
} from "lucide-react";
import SEO from "@/components/SEO";
import { useCart } from "@/lib/cartContext";
import { formatPrice, deliveryQuarters, waLink } from "@/lib/data";
import { getOrderSummary } from "@/hooks/useAuth";
import { saveOrder } from "@/lib/firestore";
import { useAuth } from "@/hooks/useAuth";

type PaymentMethod = "airtel" | "moov" | "cash";

const FREE_DELIVERY_THRESHOLD = 50000;
const DELIVERY_FEE = 3000;

export default function Cart() {
  const { items, removeFromCart, updateQuantity, clearCart, totalPrice, totalItems } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("airtel");
  const [quarter, setQuarter] = useState("");
  const [address, setAddress] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [payPhone, setPayPhone] = useState("");
  const [payRef, setPayRef] = useState("");
  const { user, profile } = useAuth();

  const needsMobile = paymentMethod !== "cash";

  const deliveryFee = totalPrice >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = totalPrice + deliveryFee;
  const remainingForFree = FREE_DELIVERY_THRESHOLD - totalPrice;

  const ordersBySeller = () => {
    const map = new Map<string, { sellerName: string; whatsapp: string; items: typeof items }>();
    for (const item of items) {
      const key = item.product.seller?.name || "GMarket";
      const entry = map.get(key) || {
        sellerName: key,
        whatsapp: item.product.seller?.whatsapp || "24166000101",
        items: [],
      };
      entry.items = [...entry.items, item];
      map.set(key, entry);
    }
    return [...map.values()];
  };

  const buildWhatsAppMessage = (subset = items): string => {
    const summary = getOrderSummary(subset, formatPrice(total));
    const addressStr = `${quarter}, Libreville - ${address}`;
    const paymentStr = paymentMethod === "cash" ? "Cash a la livraison" : paymentMethod === "airtel" ? "Airtel Money" : "Moov Money";
    const refStr = needsMobile && payRef.trim() ? `\n*Ref transaction:* ${payRef.trim()}` : "";
    const full = `${summary}\n\n*Livraison:* ${addressStr}\n*Paiement:* ${paymentStr}${refStr}`;
    return encodeURIComponent(full);
  };

  const handleConfirm = async () => {
    setOrderError("");
    if (!user) {
      setOrderError("Connectez-vous pour valider et retrouver votre commande dans Mes commandes.");
      return;
    }
    if (!quarter || !address.trim()) {
      setOrderError("Choisissez votre quartier et precisez votre adresse de livraison.");
      return;
    }
    if (needsMobile && (!payPhone.trim() || !payRef.trim())) {
      setOrderError("Pour un paiement Mobile Money, indiquez le numero utilise et la reference de transaction recue par SMS.");
      return;
    }
    setSubmitting(true);
    try {
      const orderId = await saveOrder({
        userId: user.uid,
        userPhone: profile?.phone || user.phoneNumber || "",
        userName: profile?.fullName || user.displayName || user.email?.split("@")[0] || "Client",
        items: items.map((i) => ({
          productId: i.product.id,
          name: i.product.name,
          price: i.product.price,
          quantity: i.quantity,
          sellerId: i.product.seller?.id,
          sellerName: i.product.seller?.name,
          sellerWhatsapp: i.product.seller?.whatsapp,
        })),
        total,
        deliveryFee,
        quarter,
        address: address.trim(),
        paymentMethod,
        paymentPhone: needsMobile ? payPhone.trim() : "",
        paymentRef: needsMobile ? payRef.trim() : "",
        status: "pending",
        whatsappMessage: buildWhatsAppMessage(),
      });
      if (!orderId) throw new Error("saveOrder returned null");
      setConfirmed(true);
    } catch (e) {
      console.error("[cart] confirm failed", e);
      setOrderError("Impossible d'enregistrer la commande. Verifiez votre connexion puis reessayez.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewOrder = () => {
    clearCart();
    setConfirmed(false);
    setQuarter("");
    setAddress("");
  };

  if (confirmed) {
    const groups = ordersBySeller();
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10" style={{ background: "#080808" }}>
        <SEO title="Commande confirmee" />
        <div className="w-full max-w-md text-center animate-scale-in">
          <div className="w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-5" style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)" }}>
            <CheckCircle size={48} style={{ color: "#22c55e" }} />
          </div>
          <h1 className="font-outfit text-2xl font-bold text-white mb-2">Commande confirmee !</h1>
          <p className="text-sm mb-8 leading-relaxed" style={{ color: "#888" }}>
            Votre commande de <span className="text-white font-semibold">{formatPrice(total)}</span> a ete envoyee.
            <br />Vous allez recevoir un message de confirmation par WhatsApp.
          </p>
          <div className="text-left space-y-3 mb-8 text-sm" style={{ background: "#141414", borderRadius: 20, padding: 24 }}>
            <div className="flex justify-between">
              <span style={{ color: "#888" }}>Paiement</span>
              <span className="text-white font-medium capitalize">{paymentMethod === "cash" ? "Cash a la livraison" : paymentMethod === "airtel" ? "Airtel Money" : "Moov Money"}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: "#888" }}>Livraison</span>
              <span className="text-white font-medium">{quarter}, Libreville</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: "#888" }}>Articles</span>
              <span className="text-white font-medium">{totalItems}</span>
            </div>
            {needsMobile && payRef.trim() && (
              <div className="flex justify-between">
                <span style={{ color: "#888" }}>Ref transaction</span>
                <span className="text-white font-medium">{payRef.trim()}</span>
              </div>
            )}
            {items.length > 0 && (
              <div style={{ borderTop: "1px solid #1f1f1f" }} className="pt-2 mt-2 space-y-1">
                {items.map((item) => (
                  <div key={item.product.id} className="flex justify-between text-xs" style={{ color: "#666" }}>
                    <span className="truncate mr-2">{item.product.name} x{item.quantity}</span>
                    <span className="shrink-0">{formatPrice(item.product.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
            )}
            <hr style={{ borderColor: "#1f1f1f" }} />
            <div className="flex justify-between text-base">
              <span style={{ color: "#ccc" }}>Total</span>
              <span className="font-outfit font-bold" style={{ color: "#FFB300" }}>{formatPrice(total)}</span>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            {groups.map((g) => (
              <a
                key={g.sellerName}
                href={waLink(g.whatsapp, buildWhatsAppMessage(g.items))}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold py-3.5 flex items-center justify-center gap-2"
                style={{ background: "#FFB300", color: "#000", borderRadius: 12 }}
              >
                <MessageCircle size={18} />
                Confirmer chez {g.sellerName} sur WhatsApp
              </a>
            ))}
            <button onClick={handleNewOrder} className="font-medium py-3.5" style={{ background: "#1a1a1a", color: "#fff", borderRadius: 12, border: "none", cursor: "pointer" }}>
              Passer une nouvelle commande
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10" style={{ background: "#080808" }}>
        <SEO title="Panier" description="Votre panier GMarket" />
        <div className="text-center max-w-sm animate-fade-in">
          <div className="w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-5" style={{ background: "#141414", border: "1px solid #1f1f1f" }}>
            <ShoppingCart size={40} className="text-gray-500" />
          </div>
          <h1 className="font-outfit text-xl font-bold text-white mb-2">Votre panier est vide</h1>
          <p className="text-sm mb-8" style={{ color: "#888" }}>
            Decouvrez nos produits et ajoutez les a votre panier.
          </p>
          <Link to="/" className="font-semibold py-3.5 inline-flex items-center gap-2" style={{ background: "#FFB300", color: "#000", borderRadius: 12, padding: "14px 28px" }}>
            <ArrowLeft size={16} /> Decouvrir les produits
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "#080808" }}>
      <div className="max-w-7xl mx-auto px-4 py-6">
        <SEO title="Panier" />
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-outfit font-bold text-white" style={{ fontSize: 28 }}>
            Votre Panier <span style={{ color: "#888", fontSize: 18 }}>({totalItems})</span>
          </h1>
          <button onClick={clearCart} style={{ background: "none", border: "1px solid #1f1f1f", color: "#ef4444", borderRadius: 8, padding: "8px 16px", fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
            <Trash2 size={14} /> Vider
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left - Items */}
          <div className="flex-1 space-y-3" style={{ flexBasis: "65%" }}>
            {items.map((item, idx) => (
              <div key={item.product.id}>
                {idx > 0 && <div style={{ borderTop: "1px solid #1f1f1f" }} className="mb-3" />}
                <div className="flex gap-4" style={{ background: "#141414", borderRadius: 12, padding: 16 }}>
                  <Link to={`/product/${item.product.id}`} className="shrink-0" style={{ width: 80, height: 80, borderRadius: 8, overflow: "hidden" }}>
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => { (e.target as HTMLImageElement).src = `https://picsum.photos/seed/gmarket-${item.product.id}/200/200`; }}
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${item.product.id}`} className="font-bold text-sm text-white line-clamp-1" style={{ textDecoration: "none" }}>
                      {item.product.name}
                    </Link>
                    <p className="text-xs mt-0.5" style={{ color: "#888" }}>{item.product.seller.name}</p>
                    <p className="font-bold mt-1" style={{ color: "#FFB300", fontSize: 18 }}>{formatPrice(item.product.price)}</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          style={{ background: "none", border: "1px solid #333", color: "#888", borderRadius: 6, width: 28, height: 28, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-sm font-medium text-white" style={{ minWidth: 20, textAlign: "center" }}>{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          style={{ background: "none", border: "1px solid #333", color: "#888", borderRadius: 6, width: 28, height: 28, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 4, padding: 4 }}
                          title="Supprimer"
                        >
                          <Trash2 size={14} /> Retirer
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right - Recap */}
          <div className="w-full lg:w-[35%]">
            <div style={{ background: "#141414", borderRadius: 12, padding: 24, position: "sticky", top: 96 }}>
              <h2 className="font-outfit font-bold text-white" style={{ fontSize: 18 }}>Recapitulatif</h2>

              {remainingForFree > 0 && (
                <div className="mt-4 text-xs leading-relaxed" style={{ color: "#ccc", background: "linear-gradient(to right, rgba(255,179,0,0.08), transparent)", border: "1px solid rgba(255,179,0,0.15)", borderRadius: 8, padding: 12 }}>
                  Plus que <span style={{ color: "#FFB300", fontWeight: 600 }}>{formatPrice(remainingForFree)}</span> pour beneficier de la <span style={{ color: "#22c55e", fontWeight: 500 }}>livraison gratuite</span> !
                </div>
              )}

              <div className="space-y-3 mt-5 text-sm">
                <div className="flex justify-between">
                  <span style={{ color: "#888" }}>Sous-total</span>
                  <span className="text-white">{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "#888" }}>Livraison</span>
                  <span style={{ color: deliveryFee === 0 ? "#22c55e" : "#fff" }}>
                    {deliveryFee === 0 ? "Gratuite" : formatPrice(deliveryFee)}
                  </span>
                </div>
                <hr style={{ borderColor: "#1f1f1f" }} />
                <div className="flex justify-between">
                  <span className="text-white font-bold">Total</span>
                  <span className="font-outfit font-bold" style={{ color: "#FFB300", fontSize: 24 }}>{formatPrice(total)}</span>
                </div>
              </div>

              <div className="mt-5">
                <label className="block text-xs font-medium mb-1.5" style={{ color: "#ccc" }}>Zone de livraison</label>
                <select
                  value={quarter}
                  onChange={(e) => setQuarter(e.target.value)}
                  style={{ background: "#2a2a2a", borderRadius: 8, border: "none", color: "#fff", padding: "10px 14px", width: "100%", fontSize: 13 }}
                >
                  <option value="">Selectionnez un quartier</option>
                  {deliveryQuarters.map((q) => (
                    <option key={q} value={q}>{q}, Libreville</option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Indications (point de repere, numero...)"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  style={{ background: "#2a2a2a", borderRadius: 8, border: "none", color: "#fff", padding: "10px 14px", width: "100%", fontSize: 13, marginTop: 8 }}
                />
              </div>

              <div className="mt-5 space-y-2">
                <label className="block text-xs font-medium mb-1.5" style={{ color: "#ccc" }}>Mode de paiement</label>
                {[
                  { value: "airtel" as const, label: "Airtel Money", icon: Smartphone, desc: "Paiement mobile" },
                  { value: "moov" as const, label: "Moov Money", icon: Smartphone, desc: "Paiement mobile" },
                  { value: "cash" as const, label: "Cash a la livraison", icon: Wallet, desc: "Paiement a la reception" },
                ].map((method) => (
                  <button
                    key={method.value}
                    type="button"
                    onClick={() => { setPaymentMethod(method.value); setOrderError(""); }}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "12px 14px",
                      borderRadius: 12,
                      border: paymentMethod === method.value ? "1px solid #FFB300" : "1px solid transparent",
                      background: paymentMethod === method.value ? "rgba(255,179,0,0.05)" : "#2a2a2a",
                      cursor: "pointer",
                      fontSize: 13,
                      color: paymentMethod === method.value ? "#fff" : "#888",
                      textAlign: "left",
                    }}
                  >
                    <div style={{
                      width: 36,
                      height: 36,
                      borderRadius: 8,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: paymentMethod === method.value ? "rgba(255,179,0,0.1)" : "#1a1a1a",
                    }}>
                      <method.icon size={16} style={{ color: paymentMethod === method.value ? "#FFB300" : "#666" }} />
                    </div>
                    <div className="flex-1">
                      <p style={{ fontWeight: 500, color: paymentMethod === method.value ? "#fff" : "#ccc" }}>{method.label}</p>
                      <p style={{ fontSize: 10, color: "#666" }}>{method.desc}</p>
                    </div>
                    {paymentMethod === method.value && <CheckCircle size={14} style={{ color: "#FFB300" }} />}
                  </button>
                ))}
              </div>

              {needsMobile && (
                <div className="mt-3 text-xs leading-relaxed animate-slide-up" style={{ color: "#ccc", background: "rgba(255,179,0,0.06)", border: "1px solid rgba(255,179,0,0.2)", borderRadius: 8, padding: 12 }}>
                  <p className="font-semibold text-white mb-1">Comment payer par {paymentMethod === "airtel" ? "Airtel Money" : "Moov Money"} :</p>
                  <p>1. Envoyez <span style={{ color: "#FFB300", fontWeight: 600 }}>{formatPrice(total)}</span> au numero marchand que le vendeur vous confirmera sur WhatsApp.</p>
                  <p>2. Saisissez ci-dessous le numero utilise et la reference de transaction recue par SMS.</p>
                  <input
                    type="tel"
                    placeholder="Numero utilise pour le paiement (ex : +241 66...)"
                    value={payPhone}
                    onChange={(e) => setPayPhone(e.target.value)}
                    style={{ background: "#1a1a1a", borderRadius: 8, border: "1px solid #333", color: "#fff", padding: "10px 12px", width: "100%", fontSize: 12, marginTop: 8 }}
                  />
                  <input
                    type="text"
                    placeholder="Reference / ID de transaction (SMS recu)"
                    value={payRef}
                    onChange={(e) => setPayRef(e.target.value)}
                    style={{ background: "#1a1a1a", borderRadius: 8, border: "1px solid #333", color: "#fff", padding: "10px 12px", width: "100%", fontSize: 12, marginTop: 8 }}
                  />
                </div>
              )}

              {!user && (
                <div className="mt-4 text-xs leading-relaxed" style={{ color: "#fbbf24", background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.25)", borderRadius: 8, padding: 12 }}>
                  <Link to="/login" style={{ color: "#FFB300", fontWeight: 600 }}>Connectez-vous</Link> pour valider la commande et la retrouver dans Mes commandes.
                </div>
              )}

              {orderError && (
                <div className="mt-4 text-xs leading-relaxed animate-slide-up" style={{ color: "#fca5a5", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, padding: 12 }}>
                  {orderError}
                </div>
              )}

              <button
                onClick={handleConfirm}
                disabled={submitting}
                className="w-full font-bold flex items-center justify-center gap-2 mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: "#FFB300", color: "#000", borderRadius: 8, padding: 16, fontSize: 16, border: "none", cursor: "pointer" }}
              >
                {submitting ? <Loader2 size={18} className="animate-spin" /> : <Package size={18} />}
                {submitting ? "Traitement..." : "Confirmer la commande"}
              </button>

              <p className="text-center mt-3" style={{ color: "#888", fontSize: 12 }}>
                Paiement 100% securise
              </p>

              <div className="flex items-center justify-center gap-2 mt-4">
                {["Airtel Money", "Moov Money", "Cash Livraison"].map((m) => (
                  <span key={m} style={{ background: "#1a1a1a", borderRadius: 8, padding: "4px 10px", fontSize: 10, color: "#888" }}>
                    {m}
                  </span>
                ))}
              </div>

              <Link to="/" className="text-xs flex items-center justify-center gap-1 mt-4" style={{ color: "#888", textDecoration: "none" }}>
                <ArrowLeft size={12} /> Continuer mes achats
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
