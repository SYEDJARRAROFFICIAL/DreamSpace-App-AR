import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { Product } from "@/types";
import api from "@/api/apiClient";
import { API_ENDPOINTS, buildURL } from "@/config/api";

type ProductState = {
  isLoading: boolean;
  products: Product[];
  total: number;
  page: number;
  pages: number;
  error: string | null;

  fetchProducts: (queryParams?: string) => Promise<{
    success: boolean;
    error?: string;
  }>;
};

export const useProductStore = create<ProductState>()(
  persist(
    (set) => ({
      isLoading: false,
      products: [],
      total: 0,
      page: 1,
      pages: 1,
      error: null,

      fetchProducts: async (queryParams = "") => {
        set({ isLoading: true, error: null });
        try {
          const res = await api.get(
            `${API_ENDPOINTS.PRODUCTS.BASE}${queryParams}`
          );
          const { products, total, page, pages } = res.data;

          set({
            products,
            total,
            page,
            pages,
            isLoading: false,
          });

          return { success: true };
        } catch (error: any) {
          console.error("Fetch products failed:", error);
          set({
            isLoading: false,
            error: error.response?.data?.message || "Failed to fetch products",
          });
          return { success: false, error: error.message };
        }
      },
    }),
    {
      name: "product-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        products: state.products,
        total: state.total,
        page: state.page,
        pages: state.pages,
      }),
    }
  )
);
