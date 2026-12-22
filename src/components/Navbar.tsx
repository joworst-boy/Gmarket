import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Menu, X, User, ShoppingCart, MapPin, ChevronDown, LogOut, UserCircle } from "lucide-react";
import { useCart } from "@/lib/cartContext";
import { categories } from "@/lib/data";
import { useMobile } from "@/hooks/use-mobile";
import { useAuth, getUserName } from "@/hooks/useAuth";

const navCats = ["Tout", ...categories.map((c) => c.name), "Offres Flash", "Vendeurs vérifiés"];

export default function Navbar() {
  const [searchQuery, setSearchQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { totalItems } = useCart();
  const { user, profile, logout } = useAuth();
  const isMobile = useMobile();
  const navigate = useNavigate();

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUserMenuOpen(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50" style={{ background: "#080808" }}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            {isMobile && (
              <button onClick={() => setMenuOpen(!menuOpen)} className="text-white p-1 hover:text-[#FFB300] transition-colors">
                {menuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            )}
            <Link to="/" className="flex items-center gap-2.5 group">
              <span className="font-outfit text-xl font-bold text-white tracking-tight">
                G<span style={{ color: "#FFB300" }}>Market</span>
              </span>
            </Link>
          </div>

          {!isMobile && (
            <form onSubmit={handleSearch} className="flex-1 max-w-2xl mx-8">
              <div className="flex">
                <input
                  type="text"
                  placeholder="Rechercher un produit, une catégorie..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 px-4 py-2.5 text-sm text-white outline-none"
                  style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "8px 0 0 8px" }}
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 flex items-center justify-center"
                  style={{ background: "#FFB300", color: "#000", borderRadius: "0 8px 8px 0" }}
                >
                  <Search size={18} />
                </button>
              </div>
            </form>
          )}

          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-1 text-xs text-gray-400">
              <MapPin size={14} style={{ color: "#FFB300" }} />
              <span>Livrer à Libreville</span>
              <ChevronDown size={12} />
            </div>

            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors"
                >
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="" className="w-7 h-7 rounded-full object-cover" style={{ border: "2px solid rgba(255,179,0,0.3)" }} />
                  ) : (
                    <UserCircle size={22} style={{ color: "#FFB300" }} />
                  )}
                  {!isMobile && <span className="max-w-[100px] truncate">{getUserName(user, profile)}</span>}
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-xl shadow-2xl shadow-black/40 z-50 py-2 animate-fade-in" style={{ background: "#141414", border: "1px solid #1f1f1f" }}>
                    <div className="px-4 py-3 flex items-center gap-3" style={{ borderBottom: "1px solid #1f1f1f" }}>
                      {user.photoURL ? (
                        <img src={user.photoURL} alt="" className="w-10 h-10 rounded-full object-cover" style={{ border: "2px solid rgba(255,179,0,0.3)" }} />
                      ) : (
                        <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "rgba(255,179,0,0.1)" }}>
                          <User size={18} style={{ color: "#FFB300" }} />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{getUserName(user, profile)}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email?.split("@")[0] || ""}</p>
                      </div>
                    </div>
                    <Link to="/profile" className="flex items-center gap-2.5 px-4 py-3 text-sm text-gray-400 hover:text-[#FFB300] transition-colors" onClick={() => setUserMenuOpen(false)}>
                      <UserCircle size={16} /> Mon profil
                    </Link>
                    <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-gray-400 hover:text-red-400 transition-colors">
                      <LogOut size={16} /> Déconnexion
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="text-sm text-gray-300 hover:text-white transition-colors">
                Connexion
              </Link>
            )}

            <Link to="/cart" className="relative">
              <ShoppingCart size={20} className="text-gray-300 hover:text-white transition-colors" />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center" style={{ background: "#FFB300", color: "#000" }}>
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </Link>

            {isMobile && (
              <button onClick={() => setSearchOpen(!searchOpen)} className="text-white p-1 hover:text-[#FFB300] transition-colors">
                <Search size={20} />
              </button>
            )}
          </div>
        </div>

        {searchOpen && isMobile && (
          <form onSubmit={handleSearch} className="pb-3 animate-slide-up">
            <div className="flex">
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-4 py-2.5 text-sm text-white outline-none"
                style={{ background: "#141414", border: "1px solid #2a2a2a", borderRadius: "8px 0 0 8px" }}
                autoFocus
              />
              <button type="submit" className="px-4 py-2.5 text-sm font-semibold" style={{ background: "#FFB300", color: "#000", borderRadius: "0 8px 8px 0" }}>
                OK
              </button>
            </div>
          </form>
        )}

        <nav className="hidden md:flex items-center gap-0.5 overflow-x-auto scrollbar-none" style={{ background: "#0f0f0f", margin: "0 -16px", padding: "0 16px" }}>
          <div className="flex items-center h-10 gap-0.5 max-w-7xl mx-auto w-full">
            {navCats.map((name) => {
              const linkTo = name === "Tout" ? "/" :
                name === "Offres Flash" ? "/?flash=true" :
                name === "Vendeurs vérifiés" ? "/?sellers=true" :
                `/search?cat=${encodeURIComponent(name.toLowerCase())}`;
              return (
                <Link
                  key={name}
                  to={linkTo}
                  className="text-sm whitespace-nowrap px-3.5 py-1.5 transition-colors hover:text-[#FFB300]"
                  style={{ color: "#ccc" }}
                >
                  {name}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      {menuOpen && isMobile && (
        <div className="px-4 py-4 space-y-2 animate-slide-up" style={{ background: "#141414", borderTop: "1px solid #1f1f1f" }}>
          {navCats.map((name) => {
            const linkTo = name === "Tout" ? "/" :
              name === "Offres Flash" ? "/?flash=true" :
              name === "Vendeurs vérifiés" ? "/?sellers=true" :
              `/search?cat=${encodeURIComponent(name.toLowerCase())}`;
            return (
              <Link
                key={name}
                to={linkTo}
                onClick={() => setMenuOpen(false)}
                className="block text-sm text-gray-300 hover:text-[#FFB300] py-2 px-2 rounded-lg transition-colors"
              >
                {name}
              </Link>
            );
          })}
          <hr style={{ borderColor: "#1f1f1f" }} className="my-3" />
          {user ? (
            <>
              <div className="flex items-center gap-3 px-2 py-2">
                {user.photoURL ? (
                  <img src={user.photoURL} alt="" className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  <UserCircle size={24} style={{ color: "#FFB300" }} />
                )}
                <span className="text-sm text-white font-medium">{getUserName(user, profile)}</span>
              </div>
              <button onClick={handleLogout} className="block text-sm text-red-400 hover:text-red-300 py-2 px-2 w-full text-left rounded-lg transition-colors">
                Déconnexion
              </button>
            </>
          ) : (
            <Link to="/login" onClick={() => setMenuOpen(false)} className="block text-sm text-gray-300 hover:text-white py-2 px-2 rounded-lg transition-colors">
              Connexion / Inscription
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
