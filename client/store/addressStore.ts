import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  getAddressesApi,
  addAddressApi,
  updateAddressApi,
  deleteAddressApi,
  setDefaultAddressApi,
} from "@/api/auth";

export type Address = {
  id: string;
  type: "home" | "work" | "other";
  label: string;
  fullName: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
};

type AddressState = {
  isLoading: boolean;
  addresses: Address[];
  error: string | null;

  fetchAddresses: () => Promise<{ success: boolean; error?: string }>;
  createAddress: (address: Omit<Address, "id" | "isDefault">) => Promise<{ success: boolean; error?: string }>;
  editAddress: (id: string, updatedData: Partial<Address>) => Promise<{ success: boolean; error?: string }>;
  removeAddress: (id: string) => Promise<{ success: boolean; error?: string }>;
  makeDefault: (id: string) => Promise<{ success: boolean; error?: string }>;
  clearAddresses: () => void;
};

export const useAddressStore = create<AddressState>()(
  persist(
    (set, get) => ({
      isLoading: false,
      addresses: [],
      error: null,

      fetchAddresses: async () => {
        set({ isLoading: true, error: null });
        try {
          const raw = await getAddressesApi(); // raw is array of objects with _id
          const addresses = raw.map((a: any) => ({ ...a, id: a._id }));
          set({ addresses, isLoading: false });
          return { success: true };
        } catch (error: any) {
          set({ isLoading: false, error: error.message });
          return { success: false, error: error.message };
        }
      },

      createAddress: async (address) => {
        set({ isLoading: true });
        try {
          const raw = await addAddressApi(address); // raw = updated array
          const addresses = raw.map((a: any) => ({ ...a, id: a._id }));
          set({ addresses, isLoading: false });
          return { success: true };
        } catch (error: any) {
          set({ isLoading: false, error: error.message });
          return { success: false, error: error.message };
        }
      },

      editAddress: async (id, updatedData) => {
        set({ isLoading: true });
        try {
          const raw = await updateAddressApi(id, updatedData); // raw = updated array
          const addresses = raw.map((a: any) => ({ ...a, id: a._id }));
          set({ addresses, isLoading: false });
          return { success: true };
        } catch (error: any) {
          set({ isLoading: false, error: error.message });
          return { success: false, error: error.message };
        }
      },

      removeAddress: async (id) => {
        set({ isLoading: true });
        try {
          const raw = await deleteAddressApi(id); // raw = updated array
          const addresses = raw.map((a: any) => ({ ...a, id: a._id }));
          set({ addresses, isLoading: false });
          return { success: true };
        } catch (error: any) {
          set({ isLoading: false, error: error.message });
          return { success: false, error: error.message };
        }
      },

      makeDefault: async (id) => {
        set({ isLoading: true });
        try {
          const raw = await setDefaultAddressApi(id); // raw = updated array
          const addresses = raw.map((a: any) => ({ ...a, id: a._id }));
          set({ addresses, isLoading: false });
          return { success: true };
        } catch (error: any) {
          set({ isLoading: false, error: error.message });
          return { success: false, error: error.message };
        }
      },
      clearAddresses: () => set({ addresses: [], isLoading: false, error: null}),
    }),
    {
      name: "address-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ addresses: state.addresses }),
    }
  )
);

