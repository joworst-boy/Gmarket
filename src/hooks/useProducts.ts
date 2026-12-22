import { useQuery } from "@tanstack/react-query";
import { fetchProducts } from "@/lib/firestore";
import { products as localProducts } from "@/lib/data";

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
    initialData: localProducts,
    staleTime: 5 * 60 * 1000,
  });
}
