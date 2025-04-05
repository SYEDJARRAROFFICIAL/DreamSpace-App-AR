import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "https://192.168.100.7:5000",
  timeout: 10000,
});

export default axiosInstance;
