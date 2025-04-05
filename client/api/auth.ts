import axios from "./axios"; // Axios instance
import { saveToken } from "../utils/secureStore";

interface LoginResponse {
  token: string;
}

export const login = async (
  email: string,
  password: string
): Promise<LoginResponse> => {
  try {
    const response = await axios.post("/auth/login", {
      email,
      password,
    });

    const { token } = response.data;
    await saveToken(token);
    return { token };
  } catch (error: any) {
    console.error("Login Error:1 ", error.response?.data || error.message);

    throw new Error(
      "Login failed: " + error.response?.data?.message || error.message
    );
  }
};
