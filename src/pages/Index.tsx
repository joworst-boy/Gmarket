import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ShoppingBag, Star, Truck, ShieldCheck, Headphones,
  Smartphone, Shirt, Apple, Sofa, Wrench, Sprout,
  ChevronRight, Clock, ArrowRight, Sparkles,
  MessageCircle, Store,
} from "lucide-react";
import SEO from "@/components/SEO";
import ProductCard from "@/components/ProductCard";
import Footer from "@/components/Footer";
import { categories, sellers, flashDeals, formatPrice, waLink } from "@/lib/data";
import { useProducts } from "@/hooks/useProducts";
import { useCart } from "@/lib/cartContext";

const categoryIcons: Record<string, typeof Smartphone> = {
  Smartphone, Shirt, Apple, Sofa, Wrench, Sprout,
};

const heroSlides = [
  {
    title: "Bienvenue sur GMarket",
    subtitle: "Le commerce gabonais, réinventé",
    description: "Découvrez des milliers de produits et services de vendeurs locaux au Gabon. Livraison dans tout Libreville.",
    cta: "Explorer les produits",
    link: "/?category=electronique",
  },
  {
    title: "Offres Flash",
    subtitle: "Jusqu'à -30%",
    description: "Profitez des promotions limitées sur une sélection de produits de qualité. Offres valables aujourd'hui seulement.",
    cta: "Voir les offres",
    link: "/?flash=true",
  },
  {
    title: "Vendeurs Gabonais",
    subtitle: "Achetez local, soutenez l'économie",
    description: "Plus de 500 vendeurs vérifiés à travers le Gabon. Produits frais, artisanat, électronique et bien plus.",
    cta: "Découvrir les vendeurs",
    link: "/?sellers=true",
  },
];

export default function Index() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const { addToCart } = useCart();
  const { data: products = [] } = useProducts();

  const categoryFilter = searchParams.get("category");
  const searchQuery = searchParams.get("search");
  const showSellers = searchParams.get("sellers") === "true";
  const showFlash = searchParams.get("flash") === "true";

  useEffect(() => {
    const interval = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (categoryFilter) {
      const found = categories.find(
        (c) => c.name.toLowerCase() === categoryFilter.toLowerCase()
      );
      if (found) setActiveCategory(found.name);
    }
  }, [categoryFilter]);

  const filteredProducts = products.filter((p) => {
    if (categoryFilter && !p.category.toLowerCase().includes(categoryFilter.toLowerCase())) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const setFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (params.get(key) === value) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    setSearchParams(params);
  };

  const slide = heroSlides[heroIndex];

  return (
    <div style={{ background: "#080808" }}>
      <SEO title="Accueil" description="GMarket - Le commerce gabonais, réinventé. Achetez et vendez au Gabon." />

      {/* Hero */}
      <section
        className="relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #0a0a0a 0%, #1a1200 100%)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-24">
          <div className="relative z-10 max-w-2xl animate-fade-in" key={heroIndex}>
            <span
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-1.5 rounded-full mb-4"
              style={{ color: "#FFB300", background: "rgba(255,179,0,0.1)" }}
            >
              <Sparkles size={14} />
              {slide.subtitle}
            </span>
            <h1 className="font-outfit text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-4">
              {slide.title}
            </h1>
            <p className="text-sm md:text-base leading-relaxed mb-8 max-w-lg" style={{ color: "#aaa" }}>
              {slide.description}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to={slide.link}
                className="py-3.5 px-6 inline-flex items-center gap-2 text-sm font-semibold"
                style={{ background: "#FFB300", color: "#000", borderRadius: 8 }}
              >
                {slide.cta}
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/signup"
                className="py-3.5 px-6 inline-flex items-center gap-2 text-sm font-semibold"
                style={{ border: "1px solid #FFB300", color: "#FFB300", borderRadius: 8 }}
              >
                Créer un compte
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-6 right-6 flex gap-2.5">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setHeroIndex(i)}
              className="rounded-full transition-all duration-300"
              style={{
                width: i === heroIndex ? 32 : 8,
                height: 8,
                background: i === heroIndex ? "#FFB300" : "#444",
              }}
            />
          ))}
        </div>
      </section>

      {/* Trust Bar */}
      <section style={{ background: "#0f0f0f", borderTop: "1px solid #1a1a1a", borderBottom: "1px solid #1a1a1a" }}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0">
            {[
              { icon: Truck, text: "Livraison à Libreville" },
              { icon: ShieldCheck, text: "Paiement sécurisé" },
              { icon: Headphones, text: "Support WhatsApp" },
              { icon: Store, text: "Vendeurs vérifiés" },
            ].map((f, i) => (
              <div
                key={i}
                className="flex items-center justify-center gap-3 py-4 md:py-5 px-3"
                style={{ borderRight: i < 3 ? "1px solid #1a1a1a" : "none" }}
              >
                <f.icon size={20} style={{ color: "#FFB300" }} />
                <span className="text-sm font-semibold text-white">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 mt-12">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-1 h-6 rounded-full" style={{ background: "#FFB300" }} />
            <h2 className="font-outfit text-xl font-bold text-white">Catégories</h2>
          </div>
          <Link to="/search" className="text-xs flex items-center gap-1 transition-colors font-medium" style={{ color: "#FFB300" }}>
            Tout voir <ChevronRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {categories.map((cat) => {
            const IconComponent = categoryIcons[cat.icon] || ShoppingBag;
            const isActive = activeCategory === cat.name;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setFilter("category", cat.name.toLowerCase());
                  setActiveCategory(isActive ? null : cat.name);
                }}
                className="flex flex-col items-center justify-center p-4 md:p-6 transition-all"
                style={{
                  background: isActive ? "rgba(255,179,0,0.05)" : "#141414",
                  border: isActive ? "1px solid #FFB300" : "1px solid #1f1f1f",
                  borderRadius: 12,
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: isActive ? "rgba(255,179,0,0.1)" : "#0f0f0f" }}
                >
                  <IconComponent size={22} style={{ color: isActive ? "#FFB300" : "#888" }} />
                </div>
                <span
                  className="text-xs mt-2.5 text-center font-medium"
                  style={{ color: isActive ? "#FFB300" : "#888" }}
                >
                  {cat.name}
                </span>
                <span className="text-[10px] mt-0.5" style={{ color: "#555" }}>{cat.count} produits</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Flash Deals */}
      {!categoryFilter && !searchQuery && (
        <section className="max-w-7xl mx-auto px-4 mt-12">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-1 h-6 rounded-full" style={{ background: "#ef4444" }} />
              <h2 className="font-outfit text-xl font-bold text-white">Offres Flash</h2>
              <span
                className="flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full"
                style={{ color: "#f87171", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}
              >
                <Clock size={12} /> Fin dans 12h
              </span>
            </div>
            <Link to="/search?cat=offres flash" className="text-xs flex items-center gap-1 transition-colors font-medium" style={{ color: "#FFB300" }}>
              Voir tout <ChevronRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {flashDeals.map((fd) => {
              const product = products.find((p) => p.id === fd.productId);
              if (!product) return null;
              return (
                <div
                  key={fd.id}
                  className="overflow-hidden transition-all group"
                  style={{ background: "#141414", border: "1px solid #1f1f1f", borderRadius: 12 }}
                >
                  <Link to={`/product/${product.id}`} className="relative block" style={{ height: 200 }}>
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                      onError={(e) => { (e.target as HTMLImageElement).src = `https://picsum.photos/seed/gmarket-${product.id}/400/400`; }}
                    />
                    <span
                      className="absolute top-2.5 left-2.5 text-xs font-bold px-2.5 py-1 rounded-lg"
                      style={{ background: "linear-gradient(to right, #ef4444, #dc2626)", color: "#fff" }}
                    >
                      -{fd.discount}%
                    </span>
                    <span
                      className="absolute bottom-2.5 right-2.5 text-[10px] px-2 py-1 rounded-lg"
                      style={{ background: "rgba(0,0,0,0.6)", color: "#fff", backdropFilter: "blur(4px)" }}
                    >
                      <Clock size={10} className="inline mr-1" />{fd.endsIn}
                    </span>
                  </Link>
                  <div style={{ padding: 14 }}>
                    <Link to={`/product/${product.id}`} className="text-sm font-medium text-white line-clamp-1 hover:text-[#FFB300] transition-colors">
                      {product.name}
                    </Link>
                    <div className="flex items-baseline gap-2 mt-1.5">
                      <span className="font-outfit font-bold text-sm" style={{ color: "#FFB300" }}>{formatPrice(product.price)}</span>
                      {product.originalPrice && (
                        <span className="text-xs line-through" style={{ color: "#666" }}>{formatPrice(product.originalPrice)}</span>
                      )}
                    </div>
                    <button
                      onClick={() => addToCart(product)}
                      className="w-full mt-2.5 text-xs py-2.5 font-semibold"
                      style={{ background: "#FFB300", color: "#000", borderRadius: 8 }}
                    >
                      Ajouter au panier
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Products Grid */}
      <section className="max-w-7xl mx-auto px-4 mt-12">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-1 h-6 rounded-full" style={{ background: "#FFB300" }} />
            <h2 className="font-outfit text-xl font-bold text-white">
              {searchQuery ? `Résultats pour "${searchQuery}"` : categoryFilter ? `Produits ${activeCategory || ""}` : showFlash ? "Offres Flash" : "Produits Recommandés"}
            </h2>
          </div>
          <span className="text-xs px-3 py-1.5 rounded-full" style={{ color: "#888", background: "#141414" }}>{filteredProducts.length} produits</span>
        </div>
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "#141414", border: "1px solid #1f1f1f" }}>
              <ShoppingBag size={32} className="text-gray-500" />
            </div>
            <p className="text-sm mb-6" style={{ color: "#888" }}>Aucun produit trouvé pour cette recherche.</p>
            <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold py-3 px-5" style={{ background: "#FFB300", color: "#000", borderRadius: 8 }}>
              Voir tous les produits
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Verified Sellers */}
      {!categoryFilter && !searchQuery && (
        <section className="max-w-7xl mx-auto px-4 mt-12">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-1 h-6 rounded-full" style={{ background: "#22c55e" }} />
              <div className="flex items-center gap-2">
                <Store size={20} style={{ color: "#FFB300" }} />
                <h2 className="font-outfit text-xl font-bold text-white">Vendeurs Vérifiés</h2>
              </div>
            </div>
            <span className="text-xs px-3 py-1.5 rounded-full" style={{ color: "#888", background: "#141414" }}>Contactez directement par WhatsApp</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {sellers.map((seller) => (
              <div
                key={seller.id}
                className="flex items-center gap-4 p-4 transition-all"
                style={{ background: "#141414", border: "1px solid #1f1f1f", borderRadius: 12 }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: "linear-gradient(135deg, rgba(255,179,0,0.2), rgba(255,179,0,0.05))", border: "1px solid rgba(255,179,0,0.1)" }}
                >
                  <Store size={20} style={{ color: "#FFB300" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Link to={`/search?seller=${seller.id}`} className="font-outfit font-medium text-sm text-white truncate hover:text-[#FFB300] transition-colors">
                      {seller.name}
                    </Link>
                    {seller.verified && <ShieldCheck size={14} style={{ color: "#22c55e" }} />}
                  </div>
                  <p className="text-xs" style={{ color: "#888" }}>{seller.location}</p>
                  <div className="flex items-center gap-1 mt-1.5">
                    <Star size={10} className="text-[#FFB300] fill-[#FFB300]" />
                    <span className="text-xs font-medium" style={{ color: "#aaa" }}>{seller.rating}</span>
                    <Link to={`/search?seller=${seller.id}`} className="text-xs ml-2 hover:text-[#FFB300] transition-colors" style={{ color: "#666" }}>
                      {seller.products} produits · Voir la boutique
                    </Link>
                  </div>
                </div>
                <a
                  href={waLink(seller.whatsapp, "Bonjour%21%20Je%20suis%20int%C3%A9ress%C3%A9%28e%29%20par%20vos%20produits%20sur%20GMarket.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl shrink-0 transition-all"
                  style={{ border: "1px solid #1f1f1f" }}
                  title="Contacter sur WhatsApp"
                >
                  <MessageCircle size={18} style={{ color: "#25D366" }} />
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 mt-12 mb-12">
        <div
          className="p-8 md:p-12 text-center relative overflow-hidden rounded-2xl"
          style={{
            background: "linear-gradient(135deg, rgba(255,179,0,0.08), #141414)",
            border: "1px solid rgba(255,179,0,0.15)",
          }}
        >
          <div className="relative z-10">
            <h2 className="font-outfit text-2xl md:text-3xl font-bold text-white mb-3">
              Vous vendez au Gabon ?
            </h2>
            <p className="text-sm max-w-md mx-auto mb-6 leading-relaxed" style={{ color: "#aaa" }}>
              Rejoignez GMarket et touchez des milliers de clients à Libreville et dans tout le Gabon.
            </p>
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 font-semibold py-3.5 px-7"
              style={{ background: "#FFB300", color: "#000", borderRadius: 8 }}
            >
              Devenir vendeur
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
