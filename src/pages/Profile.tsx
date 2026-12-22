import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  User, ShoppingBag, Package, Phone, Mail, MapPin,
  Store, ShoppingCart, Calendar, ChevronRight, Clock,
  CheckCircle, Truck, Loader2, LogOut, ArrowLeft, CreditCard,
} from "lucide-react";
import SEO from "@/components/SEO";
import { useAuth, getUserName, getUserPhone } from "@/hooks/useAuth";
import { getUserOrders, type Order } from "@/lib/firestore";
import { formatPrice } from "@/lib/data";

const statusConfig: Record<string, { label: string; color: string; icon: typeof Package }> = {
  pending: { label: "En attente", color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20", icon: Clock },
  confirmed: { label: "Confirmee", color: "text-blue-400 bg-blue-500/10 border-blue-500/20", icon: CheckCircle },
  shipped: { label: "En livraison", color: "text-gmarket-gold bg-gmarket-gold/10 border-gmarket-gold/20", icon: Truck },
  delivered: { label: "Livree", color: "text-gmarket-success bg-green-500/10 border-green-500/20", icon: CheckCircle },
};

export default function Profile() {
  const { user, profile, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    if (user) {
      getUserOrders(user.uid).then((data) => {
        setOrders(data);
        setOrdersLoading(false);
      });
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 bg-[radial-gradient(ellipse_at_center,_rgba(255,179,0,0.03)_0%,_transparent_60%)]">
        <div className="text-center max-w-sm animate-fade-in">
          <div className="w-20 h-20 rounded-[2rem] bg-gmarket-card border border-gmarket-border/60 flex items-center justify-center mx-auto mb-5">
            <User size={40} className="text-gray-500" />
          </div>
          <h1 className="font-outfit text-xl font-bold text-white mb-2">Connectez-vous</h1>
          <p className="text-gray-400 text-sm mb-8">Connectez-vous pour voir votre profil et vos commandes.</p>
          <Link to="/login" className="btn-gold py-3.5 px-6 rounded-xl inline-flex items-center gap-2">
            Se connecter
          </Link>
        </div>
      </div>
    );
  }

  const userName = getUserName(user, profile);
  const userPhone = getUserPhone(user, profile);

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_rgba(255,179,0,0.02)_0%,_transparent_60%)]">
      <SEO title="Mon profil" />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gmarket-gold transition-colors mb-6 group">
          <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" /> Retour a l'accueil
        </Link>

        {/* Profile Card */}
        <div className="card p-6 md:p-8 border-gmarket-border/60 bg-gmarket-card/80 rounded-2xl mb-8">
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-gmarket-gold/20 to-gmarket-gold/5 border border-gmarket-gold/20 flex items-center justify-center shrink-0">
              {user.photoURL ? (
                <img src={user.photoURL} alt="" className="w-full h-full rounded-2xl object-cover" />
              ) : (
                <User size={36} className="text-gmarket-gold" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="font-outfit text-2xl font-bold text-white">{userName}</h1>
              <div className="flex flex-wrap gap-x-6 gap-y-1.5 mt-3 text-sm">
                {userPhone && (
                  <span className="flex items-center gap-1.5 text-gray-400">
                    <Phone size={13} className="text-gmarket-gold" /> {userPhone}
                  </span>
                )}
                {user.email && (
                  <span className="flex items-center gap-1.5 text-gray-400">
                    <Mail size={13} className="text-gmarket-gold" /> {user.email}
                  </span>
                )}
              </div>
              <div className="flex gap-3 mt-4">
                <button onClick={logout} className="btn-dark text-xs py-2 px-4 rounded-xl flex items-center gap-1.5 hover:border-red-500/30 hover:text-red-400 transition-all">
                  <LogOut size={14} /> Deconnexion
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Orders */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-1 h-6 rounded-full bg-gmarket-gold" />
          <h2 className="font-outfit text-xl font-bold text-white">Mes commandes</h2>
        </div>

        {ordersLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={24} className="animate-spin text-gmarket-gold" />
          </div>
        ) : orders.length === 0 ? (
          <div className="card p-8 text-center border-gmarket-border/60 bg-gmarket-card/80 rounded-2xl">
            <Package size={36} className="mx-auto text-gray-600 mb-3" />
            <p className="text-gray-400 text-sm">Aucune commande pour le moment.</p>
            <Link to="/" className="btn-gold inline-flex items-center gap-2 mt-4 text-sm py-2.5 px-5 rounded-xl">
              Decouvrir les produits
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const st = statusConfig[order.status] || statusConfig.pending;
              const StatusIcon = st.icon;
              return (
                <div key={order.id} className="card p-5 border-gmarket-border/60 bg-gmarket-card/80 rounded-2xl hover:bg-gmarket-card transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border ${st.color}`}>
                        <StatusIcon size={12} /> {st.label}
                      </span>
                      <p className="text-xs text-gray-500 mt-1.5">
                        <Calendar size={11} className="inline mr-1" />
                        {new Date(order.createdAt).toLocaleDateString("fr-FR", {
                          day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <span className="font-outfit font-bold text-gmarket-gold text-sm">{formatPrice(order.total)}</span>
                  </div>
                  <div className="space-y-1.5 text-xs text-gray-400 border-t border-gmarket-border/40 pt-3 mt-3">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex justify-between">
                        <span className="truncate mr-2">{item.name} x{item.quantity}</span>
                        <span className="shrink-0">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-gray-500 border-t border-gmarket-border/40 pt-3 mt-3">
                    <span className="flex items-center gap-1"><MapPin size={11} /> {order.quarter}, Libreville</span>
                    <span className="flex items-center gap-1">
                      <CreditCard size={11} />
                      {order.paymentMethod === "cash" ? "Cash" : order.paymentMethod === "airtel" ? "Airtel Money" : "Moov Money"}
                    </span>
                    {order.paymentRef && (
                      <span className="flex items-center gap-1">Ref : {order.paymentRef}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
