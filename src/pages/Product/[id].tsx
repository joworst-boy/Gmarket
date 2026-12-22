import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Star, ShoppingCart, MessageCircle, ShieldCheck,
  ChevronLeft, Plus, Minus, Store, MapPin, Phone,
  Package, Truck, RotateCcw, CheckCircle,
} from "lucide-react";
import SEO from "@/components/SEO";
import { formatPrice, waLink } from "@/lib/data";
import { fetchProductById, fetchProducts } from "@/lib/firestore";
import { useQuery } from "@tanstack/react-query";
import { useCart } from "@/lib/cartContext";
import ProductCard from "@/components/ProductCard";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [imgError, setImgError] = useState<Record<number, boolean>>({});
  const [added, setAdded] = useState(false);

  const productId = Number(id);
  const { data: product, isLoading } = useQuery({
    queryKey: ["product", productId],
    queryFn: () => fetchProductById(productId),
  });
  const { data: allProducts = [] } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
        <p className="text-sm text-gray-400 animate-pulse">Chargement du produit...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 bg-[radial-gradient(ellipse_at_center,_rgba(255,179,0,0.03)_0%,_transparent_60%)]">
        <div className="text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-gmarket-card border border-gmarket-border flex items-center justify-center mx-auto mb-4">
            <Package size={32} className="text-gray-500" />
          </div>
          <h1 className="font-outfit text-xl font-bold text-white mb-2">Produit non trouve</h1>
          <p className="text-gray-400 text-sm mb-6">Le produit que vous cherchez n'existe pas.</p>
          <Link to="/" className="btn-gold inline-flex items-center gap-2">
            <ChevronLeft size={16} /> Retour a l'accueil
          </Link>
        </div>
      </div>
    );
  }

  const similarProducts = (allProducts || []).filter(
    (p) => product && p.category === product.category && p.id !== product.id
  ).slice(0, 4);

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const whatsappMessage = encodeURIComponent(
    `Bonjour ${product.seller.name} ! Je suis interesse(e) par ${product.name} sur GMarket. Prix : ${formatPrice(product.price)}.`
  );

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_rgba(255,179,0,0.03)_0%,_transparent_60%)]">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <SEO title={product.name} description={product.description} />

        <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gmarket-gold transition-colors mb-4 group">
          <ChevronLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" /> Retour aux produits
        </Link>

        <div className="grid md:grid-cols-2 gap-8 mb-12 animate-fade-in">
          {/* Images */}
          <div>
            <div className="aspect-square rounded-2xl overflow-hidden bg-gmarket-card/80 border border-gmarket-border/40 mb-3">
              <img
                src={imgError[selectedImage] ? `https://picsum.photos/seed/gmarket-${product.id}-${selectedImage}/600/600` : product.images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={() => setImgError((prev) => ({ ...prev, [selectedImage]: true }))}
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      selectedImage === i ? "border-gmarket-gold shadow-lg shadow-gmarket-gold/10" : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgError[i] ? `https://picsum.photos/seed/gmarket-${product.id}-thumb-${i}/100/100` : img}
                      alt=""
                      className="w-full h-full object-cover"
                      onError={() => setImgError((prev) => ({ ...prev, [i]: true }))}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <div className="flex items-start gap-2 mb-3">
              {product.badge === "promo" && <span className="badge-promo">-{product.discount}%</span>}
              {product.badge === "new" && <span className="badge-new">Nouveau</span>}
              {product.badge === "top" && <span className="badge-top">Top vente</span>}
            </div>

            <h1 className="font-outfit text-2xl md:text-3xl font-bold text-white mb-3 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mb-5">
              <div className="flex items-center gap-1.5">
                <Star size={14} className="text-gmarket-gold fill-gmarket-gold" />
                <span className="text-sm text-white font-medium">{product.rating}</span>
              </div>
              <span className="text-xs text-gray-500">{product.reviews} avis</span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                product.inStock ? "bg-green-500/10 text-green-400 border border-green-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"
              }`}>
                {product.inStock ? "En stock" : "Rupture de stock"}
              </span>
            </div>

            <div className="flex items-baseline gap-3 mb-6">
              <span className="font-outfit text-3xl font-bold text-gmarket-gold">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <>
                  <span className="text-sm text-gray-500 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="text-xs text-red-400 font-medium bg-red-500/10 px-2 py-0.5 rounded-full">-{discount}%</span>
                </>
              )}
            </div>

            <p className="text-sm text-gray-400 leading-relaxed mb-6 border-l-2 border-gmarket-border pl-4">
              {product.description}
            </p>

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm font-medium text-gray-300">Quantite</span>
              <div className="flex items-center gap-3 bg-gmarket-card/80 border border-gmarket-border/60 rounded-xl p-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-9 h-9 rounded-lg bg-gmarket-card border border-gmarket-border flex items-center justify-center hover:border-gmarket-gold hover:bg-gmarket-gold/5 transition-all"
                >
                  <Minus size={14} />
                </button>
                <span className="text-lg font-medium text-white w-8 text-center tabular-nums">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-9 h-9 rounded-lg bg-gmarket-card border border-gmarket-border flex items-center justify-center hover:border-gmarket-gold hover:bg-gmarket-gold/5 transition-all"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <button
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className={`flex-1 py-3.5 rounded-xl flex items-center justify-center gap-2 font-outfit font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  added
                    ? "bg-gmarket-success text-white shadow-lg shadow-gmarket-success/20"
                    : "btn-gold"
                }`}
              >
                {added ? <CheckCircle size={18} /> : <ShoppingCart size={18} />}
                {added ? "Ajoute !" : "Ajouter au panier"}
              </button>
              <a
                href={waLink(product.seller.whatsapp, whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-dark py-3.5 rounded-xl flex items-center justify-center gap-2.5 hover:border-gmarket-whatsapp/30 hover:bg-gmarket-whatsapp/5 transition-all"
              >
                <MessageCircle size={18} className="text-gmarket-whatsapp" />
                WhatsApp
              </a>
            </div>

            {/* Seller */}
            <div className="card p-5 space-y-3 border-gmarket-border/60 bg-gmarket-card/80 rounded-xl">
              <h3 className="font-outfit font-semibold text-sm text-white flex items-center gap-2">
                <Store size={16} className="text-gmarket-gold" />
                Vendeur
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm text-white font-medium">{product.seller.name}</span>
                    {product.seller.verified && <ShieldCheck size={14} className="text-gmarket-success" />}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                    <MapPin size={11} /> {product.seller.location}
                  </div>
                </div>
                <div className="text-right text-xs">
                  <div className="flex items-center gap-1 justify-end">
                    <Star size={10} className="text-gmarket-gold fill-gmarket-gold" />
                    <span className="text-white font-medium">{product.seller.rating}</span>
                  </div>
                  <span className="text-gray-500">{product.seller.products} produits</span>
                </div>
              </div>
              <a href={`tel:${product.seller.phone}`} className="flex items-center gap-2 text-xs text-gmarket-gold hover:text-gmarket-gold-light transition-colors">
                <Phone size={12} /> {product.seller.phone}
              </a>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-2 mt-4">
              {[
                { icon: Truck, text: "Livraison a Libreville" },
                { icon: RotateCcw, text: "Retour sous 7 jours" },
              ].map((f, i) => (
                <div key={i} className="card p-3.5 flex items-center gap-2.5 border-gmarket-border/40 bg-gmarket-card/60 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-gmarket-gold/10 flex items-center justify-center">
                    <f.icon size={14} className="text-gmarket-gold" />
                  </div>
                  <span className="text-[11px] text-gray-400 font-medium">{f.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Similar Products */}
        {similarProducts.length > 0 && (
          <section className="mb-10 animate-slide-up">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-1 h-6 rounded-full bg-gmarket-gold" />
              <h2 className="font-outfit text-xl font-bold text-white">Produits similaires</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {similarProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
