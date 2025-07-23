import api from "./apiClient";

export const contactUSApi = async (
  name: string,
    email: string,
    subject: string,
    message: string
) => {
    try {
        const response = await api.post("/contact", {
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