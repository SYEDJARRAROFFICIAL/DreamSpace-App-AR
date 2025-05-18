import {create} from "zustand";
import {persist} from "zustand/middleware";
import axios from "axios";
import {Product} from "@/types"; // Adjust path if needed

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
        set({isLoading: true, error: null});
        try {
          const res = await axios.get(
<<<<<<< HEAD
            `http://192.168.10.2:3000/api/v1/products${queryParams}`
=======
            `http://192.168.1.12:3000/api/v1/products${queryParams}`
>>>>>>> bef8663fd377c94159de802292d741b722bed093
          );
          const {products, total, page, pages} = res.data;

          set({
            products,
            total,
            page,
            pages,
            isLoading: false,
          });

          return {success: true};
        } catch (error: any) {
          console.error("Fetch products failed:", error);
          set({
            isLoading: false,
            error: error.response?.data?.message || "Failed to fetch products",
          });
          return {success: false, error: error.message};
        }
      },
    }),
    {
      name: "product-store",
      partialize: (state) => ({
        products: state.products,
        total: state.total,
        page: state.page,
        pages: state.pages,
      }),
    }
  )
);
