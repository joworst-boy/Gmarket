import { Routes, Route } from "react-router-dom";
import { CartProvider } from "@/lib/cartContext";
import { AuthProvider } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";
import Index from "@/pages/Index";
import Login from "@/pages/Login";
import SignUp from "@/pages/SignUp";
import Cart from "@/pages/Cart";
import ProductDetail from "@/pages/Product/[id]";
import Profile from "@/pages/Profile";
import SearchPage from "@/pages/Search";

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <div className="min-h-screen bg-gmarket-dark text-white">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/search" element={<SearchPage />} />
            </Routes>
          </main>
        </div>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
