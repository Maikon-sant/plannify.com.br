import axios, { AxiosError } from "axios";
import { getApiBaseURL } from "@/lib/api-config";

/** Timeout padrão — upload/process/download sobrescrevem onde necessário. */
const api = axios.create({
  baseURL: getApiBaseURL(),
  headers: { "Content-Type": "application/json" },
  timeout: 45000,
  withCredentials: false,
});

api.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("plannify_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = String(error.config?.url ?? "");
    const isAuthAttempt =
      url.includes("/auth/login") || url.includes("/auth/register");
    if (error.response?.status === 401 && !isAuthAttempt) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("plannify_token");
        localStorage.removeItem("plannify_user");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

/** Mensagem legível para toasts (login, registro, etc.). */
export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (!axios.isAxiosError(err)) {
    return fallback;
  }
  const ax = err as AxiosError<{ detail?: unknown }>;
  const detail = ax.response?.data?.detail;
  if (typeof detail === "string") {
    return detail;
  }
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: string };
    if (typeof first?.msg === "string") {
      return first.msg;
    }
  }
  if (!ax.response) {
    const hint = process.env.NEXT_PUBLIC_API_URL
      ? `Confirme se o backend está em ${process.env.NEXT_PUBLIC_API_URL} e se o CORS inclui http://localhost:3000.`
      : "Confirme se o backend Plannify está rodando (ex.: http://127.0.0.1:8001) e o Next em http://localhost:3000.";
    return `Não foi possível conectar à API. ${hint}`;
  }
  if (ax.response.status >= 500) {
    return (
      ax.response.data &&
      typeof (ax.response.data as { detail?: string }).detail === "string"
        ? (ax.response.data as { detail: string }).detail
        : "Erro no servidor. Verifique o backend e o MySQL."
    );
  }
  return fallback;
}

export default api;
