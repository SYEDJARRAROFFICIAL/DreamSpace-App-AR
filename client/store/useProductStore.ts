import { create } from "zustand";
import { fetchProducts } from "@/api/product";

export const useProductStore = create((set) => ({
  products: [],
  loading: false,
  error: null,

  fetch: async () => {
    try {
      set({ loading: true });
      const data = await fetchProducts();
      set({ products: data.products, loading: false });
    } catch (err) {
      set({ error: "Could not load products", loading: false });
    }
  },
}));
