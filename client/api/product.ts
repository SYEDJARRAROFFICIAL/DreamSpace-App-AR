import { getToken } from "@/utils/secureStore";

export const fetchProducts = async () => {
  const token = await getToken();

  const res = await fetch("https://yourapi.com/api/products", {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch products");
  }

  return res.json();
};
