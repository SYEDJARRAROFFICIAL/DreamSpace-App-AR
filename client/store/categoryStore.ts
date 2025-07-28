import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

export interface Category {
  id: string;
  name: string;
  image: string;
  slug?: string;
  count?: number;
}

type CategoryState = {
  isLoading: boolean;
  categories: Category[];
  error: string | null;
  fetchCategories: () => Promise<{ success: boolean; error?: string }>;
};

export const useCategoryStore = create<CategoryState>()(
  persist(
    (set) => ({
      isLoading: false,
      categories: [],
      error: null,

      fetchCategories: async () => {
        set({ isLoading: true, error: null });
        try {
          const res = await axios.get<{
            categories: Array<{
              _id: string;
              name: string;
              image: string;
              slug?: string;
              count?: number;
            }>;
          }>(
            "https://dreamspaceadminpanel-production.up.railway.app/api/categories"
          );

          // console.log("Raw backend response:", res.data);

          const normalized: Category[] = res.data.categories.map((cat) => ({
            id: cat._id,
            name: cat.name,
            image: cat.image,
            slug: cat.slug,
            count: cat.count,
          }));

          set({
            categories: normalized,
            isLoading: false,
          });
          return { success: true };
        } catch (err: any) {
          const msg =
            err.response?.data?.message ||
            err.message ||
            "Failed to fetch categories";
          console.error("Fetch categories failed:", err);
          set({
            isLoading: false,
            error: msg,
          });
          return { success: false, error: msg };
        }
      },
    }),
    {
      name: "category-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        categories: state.categories,
      }),
    }
  )
);
