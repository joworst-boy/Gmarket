import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer style={{ background: "#0a0a0a", borderTop: "1px solid #1a1a1a" }}>
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-3">
              <span className="font-outfit font-bold text-lg text-white">G<span style={{ color: "#FFB300" }}>Market</span></span>
            </Link>
            <p className="text-xs leading-relaxed max-w-[220px]" style={{ color: "#888" }}>
              Le commerce gabonais, réinventé. Achetez et vendez en toute confiance.
            </p>
          </div>
          <div>
            <h4 className="font-outfit font-medium text-sm text-white mb-4">Acheter</h4>
            <ul className="space-y-2.5 text-xs" style={{ color: "#888" }}>
              <li><Link to="/" className="hover:text-[#FFB300] transition-colors">Tous les produits</Link></li>
              <li><Link to="/search?cat=electronique" className="hover:text-[#FFB300] transition-colors">Électronique</Link></li>
              <li><Link to="/search?cat=alimentation" className="hover:text-[#FFB300] transition-colors">Alimentation</Link></li>
              <li><Link to="/search?cat=mode & beauté" className="hover:text-[#FFB300] transition-colors">Mode & Beauté</Link></li>
              <li><Link to="/search?cat=offres flash" className="hover:text-[#FFB300] transition-colors">Offres Flash</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-outfit font-medium text-sm text-white mb-4">Vendre</h4>
            <ul className="space-y-2.5 text-xs" style={{ color: "#888" }}>
              <li><Link to="/signup" className="hover:text-[#FFB300] transition-colors">Devenir vendeur</Link></li>
              <li><span className="cursor-default hover:text-[#FFB300] transition-colors">Guide du vendeur</span></li>
              <li><span className="cursor-default hover:text-[#FFB300] transition-colors">Tarifs</span></li>
            </ul>
          </div>
          <div>
            <h4 className="font-outfit font-medium text-sm text-white mb-4">Support</h4>
            <ul className="space-y-2.5 text-xs" style={{ color: "#888" }}>
              <li><a href="mailto:contact@gmarket.ga" className="hover:text-[#FFB300] transition-colors">Contact</a></li>
              <li><span className="cursor-default hover:text-[#FFB300] transition-colors">FAQ</span></li>
              <li><span className="cursor-default hover:text-[#FFB300] transition-colors">Livraison</span></li>
              <li><span className="cursor-default hover:text-[#FFB300] transition-colors">Paiement</span></li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col md:flex-row items-center justify-between pt-6" style={{ borderTop: "1px solid #1a1a1a" }}>
          <p className="text-xs" style={{ color: "#666" }}>
            &copy; {new Date().getFullYear()} GMarket. Tous droits réservés.
          </p>
          <div className="flex items-center gap-3 mt-3 md:mt-0">
            {["Airtel Money", "Moov Money", "Cash Livraison"].map((m) => (
              <span
                key={m}
                className="text-[10px] font-medium px-3 py-1.5 rounded"
                style={{ background: "#141414", color: "#aaa", border: "1px solid #1f1f1f" }}
              >
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
