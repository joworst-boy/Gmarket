export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  images: string[];
  category: string;
  rating: number;
  reviews: number;
  seller: Seller;
  badge?: "promo" | "new" | "top";
  discount?: number;
  inStock: boolean;
  featured?: boolean;
}

export function genProductImage(name: string, seed?: number): string {
  return `https://picsum.photos/seed/gmarket-${encodeURIComponent(seed ?? name)}/600/600`;
}

export function genProductImages(name: string, count = 2): string[] {
  return Array.from({ length: count }, (_, i) =>
    `https://picsum.photos/seed/gmarket-${encodeURIComponent(name)}-${i}/600/600`
  );
}

/** Numéro WhatsApp au format wa.me (chiffres uniquement, sans "+"). */
export function waNumber(num: string): string {
  return (num || "").replace(/\D/g, "");
}

export function waLink(num: string, text: string): string {
  return `https://wa.me/${waNumber(num)}?text=${text}`;
}

export interface Seller {
  id: number;
  name: string;
  phone: string;
  whatsapp: string;
  verified: boolean;
  rating: number;
  products: number;
  location: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  count: number;
}

export interface FlashDeal {
  id: number;
  productId: number;
  discount: number;
  endsIn: string;
}

export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat("fr-FR", {
    style: "decimal",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price) + " FCFA";
};

export const categories: Category[] = [
  { id: 1, name: "Electronique", icon: "Smartphone", count: 245 },
  { id: 2, name: "Mode & Beaute", icon: "Shirt", count: 189 },
  { id: 3, name: "Alimentation", icon: "Apple", count: 312 },
  { id: 4, name: "Maison", icon: "Sofa", count: 167 },
  { id: 5, name: "Services", icon: "Wrench", count: 98 },
  { id: 6, name: "Agriculture", icon: "Sprout", count: 76 },
];

export const sellers: Seller[] = [
  { id: 1, name: "TechGabon SARL", phone: "+241 66 00 01 01", whatsapp: "+24166000101", verified: true, rating: 4.8, products: 34, location: "Montagne Sainte, Libreville" },
  { id: 2, name: "ModeAfric Store", phone: "+241 77 00 02 02", whatsapp: "+24177000202", verified: true, rating: 4.6, products: 52, location: "Akanda, Libreville" },
  { id: 3, name: "FreshMarket Gabon", phone: "+241 66 00 03 03", whatsapp: "+24166000303", verified: true, rating: 4.9, products: 28, location: "PK8, Libreville" },
  { id: 4, name: "Artisanat Local", phone: "+241 77 00 04 04", whatsapp: "+24177000404", verified: false, rating: 4.3, products: 15, location: "Owendo, Libreville" },
  { id: 5, name: "Electro Depot", phone: "+241 66 00 05 05", whatsapp: "+24166000505", verified: true, rating: 4.7, products: 41, location: "PK12, Libreville" },
];

export const products: Product[] = [
  {
    id: 1, name: "iPhone 15 Pro Max 256Go", description: "iPhone 15 Pro Max avec puce A17 Pro, ecran Super Retina XDR 6.7 pouces, appareil photo principal 48MP. Version physique double SIM.", price: 950000, originalPrice: 1100000, images: ["https://picsum.photos/seed/gmarket-img-1/600/600", "https://picsum.photos/seed/gmarket-img-2/600/600"], category: "Electronique", rating: 4.8, reviews: 124, seller: sellers[0], badge: "promo", discount: 14, inStock: true, featured: true,
  },
  {
    id: 2, name: "Tissu Pagne African Wax HD", description: "Tissu pagne africain de haute qualite, motifs wax traditionnels. Ideal pour vetements, accessoires et deco.", price: 8500, originalPrice: 12000, images: ["https://picsum.photos/seed/gmarket-img-3/600/600", "https://picsum.photos/seed/gmarket-img-4/600/600"], category: "Mode & Beaute", rating: 4.5, reviews: 89, seller: sellers[1], badge: "promo", discount: 29, inStock: true, featured: true,
  },
  {
    id: 3, name: "Panier de Fruits Exotiques", description: "Selection de fruits frais du Gabon: mangues, avocats, ananas, papayes et bananes plantain. Livraison le jour meme.", price: 15000, originalPrice: 18000, images: ["https://picsum.photos/seed/gmarket-img-5/600/600", "https://picsum.photos/seed/gmarket-img-6/600/600"], category: "Alimentation", rating: 4.9, reviews: 256, seller: sellers[2], badge: "top", discount: 17, inStock: true, featured: true,
  },
  {
    id: 4, name: "Table en Bois sculpte", description: "Table basse en bois massif sculptee a la main par des artisans gabonais. Piece unique.", price: 185000, images: ["https://picsum.photos/seed/gmarket-img-7/600/600", "https://picsum.photos/seed/gmarket-img-8/600/600"], category: "Maison", rating: 4.7, reviews: 43, seller: sellers[3], badge: "new", inStock: true, featured: true,
  },
  {
    id: 5, name: "MacBook Air M3 15\" 16Go RAM", description: "MacBook Air avec puce M3, ecran 15 pouces Liquid Retina, 16Go de memoire unifiee, 256Go SSD.", price: 1250000, originalPrice: 1450000, images: ["https://picsum.photos/seed/gmarket-img-9/600/600", "https://picsum.photos/seed/gmarket-img-10/600/600"], category: "Electronique", rating: 4.9, reviews: 67, seller: sellers[4], badge: "promo", discount: 14, inStock: true, featured: true,
  },
  {
    id: 6, name: "Parfum Oud Royal Premium", description: "Parfum Oud de luxe, senteur boisee et epissee. Tenue longue duree 12h+. Format 100ml.", price: 45000, originalPrice: 55000, images: ["https://picsum.photos/seed/gmarket-img-11/600/600", "https://picsum.photos/seed/gmarket-img-12/600/600"], category: "Mode & Beaute", rating: 4.6, reviews: 78, seller: sellers[0], badge: "promo", discount: 18, inStock: true,
  },
  {
    id: 7, name: "Sac a main en cuir", description: "Sac a main en cuir veritable, fabrication artisanale. Disponible en plusieurs couleurs.", price: 65000, originalPrice: 80000, images: ["https://picsum.photos/seed/gmarket-img-13/600/600", "https://picsum.photos/seed/gmarket-img-14/600/600"], category: "Mode & Beaute", rating: 4.4, reviews: 56, seller: sellers[1], badge: "promo", discount: 19, inStock: true,
  },
  {
    id: 8, name: "Pack Legumes Frais", description: "Legumes frais de saison: tomates, oignons, aubergines, gombos, piments et legumes feuilles.", price: 8500, images: ["https://picsum.photos/seed/gmarket-img-15/600/600", "https://picsum.photos/seed/gmarket-img-16/600/600"], category: "Alimentation", rating: 4.8, reviews: 189, seller: sellers[2], badge: "top", inStock: true,
  },
  {
    id: 9, name: "Canape 3 places en velours", description: "Canape 3 places en velours de haute qualite, structure en bois massif. Choix de couleur disponible.", price: 350000, originalPrice: 420000, images: ["https://picsum.photos/seed/gmarket-img-17/600/600", "https://picsum.photos/seed/gmarket-img-18/600/600"], category: "Maison", rating: 4.5, reviews: 34, seller: sellers[3], discount: 17, inStock: true,
  },
  {
    id: 10, name: "Service de Photographie", description: "Photographie professionnelle pour evenements (mariage, anniversaire, remise de diplome). Devis personnalise.", price: 150000, images: ["https://picsum.photos/seed/gmarket-img-19/600/600", "https://picsum.photos/seed/gmarket-img-20/600/600"], category: "Services", rating: 4.7, reviews: 29, seller: sellers[0], badge: "top", inStock: true,
  },
  {
    id: 11, name: "Semences Agricole Bio", description: "Pack de semences bio pour culture maraichere: tomate, piment, aubergine, gombo, morelle.", price: 5000, images: ["https://picsum.photos/seed/gmarket-img-21/600/600"], category: "Agriculture", rating: 4.3, reviews: 67, seller: sellers[2], badge: "new", inStock: true,
  },
  {
    id: 12, name: "AirPods Pro 2 USB-C", description: "AirPods Pro 2 avec boitier USB-C, suppression active du bruit, audio spatial personnalise.", price: 185000, images: ["https://picsum.photos/seed/gmarket-img-22/600/600", "https://picsum.photos/seed/gmarket-img-23/600/600"], category: "Electronique", rating: 4.7, reviews: 98, seller: sellers[4], inStock: true,
  },
  {
    id: 13, name: "Huile de Palmiste Artisanale", description: "Huile de palmiste pure, pressee a froid, production artisanale gabonaise. 1 litre.", price: 3500, images: ["https://picsum.photos/seed/gmarket-img-24/600/600"], category: "Alimentation", rating: 4.6, reviews: 145, seller: sellers[2], badge: "top", inStock: true,
  },
  {
    id: 14, name: "Mannequin de Couture reglable", description: "Mannequin de couture reglable pour creation et retouche de vetements. Hauteur et tour de poitrine ajustables.", price: 45000, images: ["https://picsum.photos/seed/gmarket-img-25/600/600"], category: "Mode & Beaute", rating: 4.2, reviews: 23, seller: sellers[1], inStock: true,
  },
  {
    id: 15, name: "Ventilateur sur Pied 3 vitesses", description: "Ventilateur sur pied 16 pouces, 3 vitesses, oscillation automatique, silencieux.", price: 25000, originalPrice: 32000, images: ["https://picsum.photos/seed/gmarket-img-26/600/600"], category: "Maison", rating: 4.4, reviews: 112, seller: sellers[4], badge: "promo", discount: 22, inStock: true,
  },
];

export const flashDeals: FlashDeal[] = [
  { id: 1, productId: 1, discount: 14, endsIn: "12h" },
  { id: 2, productId: 5, discount: 14, endsIn: "8h" },
  { id: 3, productId: 3, discount: 17, endsIn: "6h" },
  { id: 4, productId: 6, discount: 18, endsIn: "10h" },
];

export const deliveryQuarters = [
  "Akanda", "Alenakiri", "Awendje", "Batterie IV", "Belle Vue",
  "Charbonnages", "Derriere la Prison", "Gros Bouquet", "Gué-Gué",
  "Kinguélé", "Lalala", "Likouala", "Louis", "Lowé I",
  "Lowé II", "Melen", "Menez", "Miangha", "Midjour", "Montagne Sainte",
  "Nombakélé", "Nord Akanda", "N'toum", "Okala", "Oloumi",
  "Owendo", "PK5", "PK8", "PK12", "Plaine d'Owendo",
  "Plateau", "Rio", "Sable", "Sainte Marie", "Sotega",
  "Tropic", "Venezuela", "Verret",
];
