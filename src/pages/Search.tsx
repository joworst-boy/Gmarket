import { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search as SearchIcon, SlidersHorizontal, X, ChevronDown,
  ArrowLeft, Package, Smartphone, Shirt, Apple, Sofa, Wrench, Sprout, ShoppingBag,
} from "lucide-react";
import SEO from "@/components/SEO";
import ProductCard from "@/components/ProductCard";
import { categories, sellers } from "@/lib/data";
import { useProducts } from "@/hooks/useProducts";

const PRICE_RANGES = [
  { label: "Tous les prix", min: 0, max: Infinity },
  { label: "Moins de 10 000 FCFA", min: 0, max: 10000 },
  { label: "10 000 - 50 000 FCFA", min: 10000, max: 50000 },
  { label: "50 000 - 200 000 FCFA", min: 50000, max: 200000 },
  { label: "Plus de 200 000 FCFA", min: 200000, max: Infinity },
];

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("cat") || "");
  const [priceRange, setPriceRange] = useState(0);
  const [sortBy, setSortBy] = useState("relevance");
  const [showFilters, setShowFilters] = useState(false);
  const { data: products = [] } = useProducts();

  // Synchronise les filtres quand l'URL change (ex : clic nav "Electronique"
  // alors qu'on est déjà sur /search?cat=mode...). Sans ça, l'état restait
  // bloqué sur l'ancienne catégorie.
  const qParam = searchParams.get("q") || "";
  const catParam = searchParams.get("cat") || "";
  const sellerParam = searchParams.get("seller") || "";
  const [sellerFilter, setSellerFilter] = useState(sellerParam);
  useEffect(() => {
    setQuery(qParam);
  }, [qParam]);
  useEffect(() => {
    // Normalise la casse pour que le <select> affiche la bonne valeur
    // (URL en minuscules "electronique" vs nom "Electronique").
    const match = categories.find(
      (c) => c.name.toLowerCase() === catParam.toLowerCase()
    );
    setCategory(match ? match.name : catParam);
  }, [catParam]);
  useEffect(() => {
    setSellerFilter(sellerParam);
  }, [sellerParam]);
  const sellerInfo = sellers.find(
    (s) => String(s.id) === sellerFilter || s.name.toLowerCase() === sellerFilter.toLowerCase()
  );

  const updateURL = (q: string, cat: string, seller: string = sellerFilter) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (cat) params.set("cat", cat);
    if (seller) params.set("seller", seller);
    setSearchParams(params, { replace: true });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateURL(query, category, sellerFilter);
  };

  const clearFilters = () => {
    setQuery("");
    setCategory("");
    setSellerFilter("");
    setPriceRange(0);
    setSortBy("relevance");
    setSearchParams({}, { replace: true });
  };

  const filtered = useMemo(() => {
    let result = [...products];
    const q = query.toLowerCase();
    if (q) {
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    if (category) {
      result = result.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }
    if (sellerFilter) {
      result = result.filter(
        (p) =>
          String(p.seller?.id) === sellerFilter ||
          p.seller?.name.toLowerCase() === sellerFilter.toLowerCase()
      );
    }
    const range = PRICE_RANGES[priceRange];
    if (range) {
      result = result.filter((p) => p.price >= range.min && p.price < range.max);
    }
    if (sortBy === "price-asc") result.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") result.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") result.sort((a, b) => b.rating - a.rating);
    return result;
  }, [query, category, sellerFilter, priceRange, sortBy, products]);

  const hasActiveFilters = query || category || sellerFilter || priceRange > 0;

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_rgba(255,179,0,0.02)_0%,_transparent_60%)]">
      <SEO title={sellerInfo ? `Boutique ${sellerInfo.name}` : query ? `Recherche: ${query}` : "Recherche"} />
      <div className="max-w-7xl mx-auto px-4 py-6">
        {sellerInfo && (
          <div className="card p-4 mb-5 border-gmarket-border/60 bg-gmarket-card/80 rounded-2xl flex items-center gap-3 animate-fade-in">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: "linear-gradient(135deg, rgba(255,179,0,0.2), rgba(255,179,0,0.05))" }}>
              <ShoppingBag size={20} style={{ color: "#FFB300" }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-outfit font-semibold text-sm text-white truncate">Boutique : {sellerInfo.name}</p>
              <p className="text-xs text-gray-500">{sellerInfo.location} · {sellerInfo.rating} ★</p>
            </div>
            <button onClick={() => { setSellerFilter(""); updateURL(query, category, ""); }} className="text-xs text-gmarket-gold hover:underline flex items-center gap-1 shrink-0">
              <X size={12} /> Quitter la boutique
            </button>
          </div>
        )}
        <div className="flex items-center gap-3 mb-6">
          <Link to="/" className="text-gray-500 hover:text-gmarket-gold transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <form onSubmit={handleSearch} className="flex-1">
            <div className="relative">
              <SearchIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Rechercher un produit..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-gmarket-dark/60 border-gmarket-border rounded-xl text-sm transition-all focus:border-gmarket-gold focus:shadow-[0_0_0_3px_rgba(255,179,0,0.1)]"
                autoFocus
              />
            </div>
          </form>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-dark p-3 rounded-xl transition-all ${showFilters || hasActiveFilters ? "border-gmarket-gold/50 text-gmarket-gold" : ""}`}
          >
            <SlidersHorizontal size={18} />
          </button>
        </div>

        {/* Filters */}
        {(showFilters || hasActiveFilters) && (
          <div className="card p-5 mb-6 border-gmarket-border/60 bg-gmarket-card/80 rounded-2xl animate-slide-up space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-outfit font-semibold text-sm text-white">Filtres</h3>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="text-xs text-gmarket-gold hover:underline flex items-center gap-1">
                  <X size={12} /> Effacer les filtres
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Categorie</label>
                <select value={category} onChange={(e) => { setCategory(e.target.value); updateURL(query, e.target.value); }} className="w-full text-sm bg-gmarket-dark/60 border-gmarket-border rounded-xl">
                  <option value="">Toutes les categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Prix</label>
                <select value={priceRange} onChange={(e) => setPriceRange(Number(e.target.value))} className="w-full text-sm bg-gmarket-dark/60 border-gmarket-border rounded-xl">
                  {PRICE_RANGES.map((r, i) => (
                    <option key={i} value={i}>{r.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Trier par</label>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full text-sm bg-gmarket-dark/60 border-gmarket-border rounded-xl">
                  <option value="relevance">Pertinence</option>
                  <option value="price-asc">Prix croissant</option>
                  <option value="price-desc">Prix decroissant</option>
                  <option value="rating">Meilleures notes</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-gray-400">
            {filtered.length} resultat{filtered.length > 1 ? "s" : ""}
            {query ? <span className="text-gray-500"> pour "<span className="text-white">{query}</span>"</span> : ""}
          </p>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-gmarket-card border border-gmarket-border flex items-center justify-center mx-auto mb-4">
              <Package size={32} className="text-gray-500" />
            </div>
            <p className="text-gray-400 text-sm mb-2">Aucun produit trouve</p>
            <p className="text-xs text-gray-600 mb-6">Essayez de modifier vos filtres ou votre recherche.</p>
            <button onClick={clearFilters} className="btn-gold inline-flex items-center gap-2 text-sm py-2.5 px-5 rounded-xl">
              Effacer les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
