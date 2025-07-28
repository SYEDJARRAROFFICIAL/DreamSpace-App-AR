import api from "./apiClient";
import { API_ENDPOINTS } from "../config/api";

export const contactUSApi = async (
  name: string,
    email: string,
    subject: string,
    message: string
) => {
    try {
        const response = await api.post(API_ENDPOINTS.CONTACT, {
        name,
        email,
        subject,
        message,
        });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || "Contact US error");
    }
    }