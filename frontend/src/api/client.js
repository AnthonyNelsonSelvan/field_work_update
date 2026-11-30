import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

export const INVOICE_APP_URL =
  import.meta.env.VITE_INVOICE_APP_URL || "http://localhost:5173";

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const method = (config.method || "get").toLowerCase();
  const safeMethods = ["get", "head", "options"];

  if (!safeMethods.includes(method)) {
    const csrfToken = document.cookie
      .split("; ")
      .find((cookie) => cookie.startsWith("csrfToken="))
      ?.split("=")[1];

    if (csrfToken) {
      config.headers["x-csrf-token"] = decodeURIComponent(csrfToken);
    }
  }

  return config;
});
