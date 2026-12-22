import { Link } from "react-router-dom";
import { Star, ShoppingCart, ShieldCheck } from "lucide-react";
import type { Product } from "@/lib/data";
import { formatPrice } from "@/lib/data";
import { useCart } from "@/lib/cartContext";
import { useState } from "react";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className="flex flex-col overflow-hidden transition-all duration-300 hover:brightness-110"
      style={{ background: "#141414", border: "1px solid #1f1f1f", borderRadius: 12 }}
    >
      <Link to={`/product/${product.id}`} className="relative block" style={{ height: 200 }}>
        <img
          src={imgError ? `https://picsum.photos/seed/gmarket-${product.id}/400/400` : product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover"
          style={{ borderRadius: 8 }}
          onError={() => setImgError(true)}
          loading="lazy"
        />
        {product.badge === "promo" && product.discount && (
          <span className="absolute top-2 left-2 text-xs font-bold px-2 py-0.5 rounded" style={{ background: "#FFB300", color: "#000" }}>
            -{product.discount}%
          </span>
        )}
        {product.badge === "new" && (
          <span className="absolute top-2 left-2 text-xs font-bold px-2 py-0.5 rounded" style={{ background: "#22c55e", color: "#fff" }}>
            Nouveau
          </span>
        )}
        {!product.inStock && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center" style={{ borderRadius: 8 }}>
            <span className="text-sm font-medium text-white" style={{ background: "rgba(0,0,0,0.5)", padding: "4px 12px", borderRadius: 6 }}>Rupture de stock</span>
          </div>
        )}
      </Link>

      <div className="flex flex-col flex-1" style={{ padding: 16 }}>
        <div className="flex items-center gap-1 mb-1">
          {product.seller.verified && (
            <span className="flex items-center gap-0.5 text-xs" style={{ color: "#22c55e" }}>
              <ShieldCheck size={12} /> Vérifié
            </span>
          )}
        </div>
        <Link to={`/product/${product.id}`}>
          <h3 className="font-outfit text-sm font-bold text-white line-clamp-2 leading-snug min-h-[2.5rem] hover:text-[#FFB300] transition-colors">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-center gap-1.5 mt-1.5">
          <Star size={12} className="text-[#FFB300] fill-[#FFB300]" />
          <span className="text-xs font-medium" style={{ color: "#aaa" }}>{product.rating}</span>
          <span className="text-xs" style={{ color: "#666" }}>({product.reviews})</span>
        </div>

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2 mb-2.5">
            <span className="font-outfit font-bold text-lg" style={{ color: "#FFB300" }}>
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-xs line-through" style={{ color: "#666" }}>
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          <button
            onClick={() => addToCart(product)}
            disabled={!product.inStock}
            className="w-full py-2.5 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            style={{ background: "#FFB300", color: "#000", borderRadius: 8 }}
          >
            <ShoppingCart size={16} />
            Ajouter
          </button>
        </div>
      </div>
    </div>
  );
}
