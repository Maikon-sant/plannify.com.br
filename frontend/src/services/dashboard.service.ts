import api from "@/lib/api";
import { DashboardStats } from "@/types";

export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    const res = await api.get<DashboardStats>("/dashboard");
    return res.data;
  },
};
