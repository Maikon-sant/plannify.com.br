import api from "@/lib/api";
import { Output, ExportResponse } from "@/types";

export const outputsService = {
  async get(jobId: number): Promise<Output> {
    const res = await api.get<Output>(`/outputs/${jobId}`);
    return res.data;
  },

  async export(jobId: number, format: string): Promise<ExportResponse> {
    const res = await api.post<ExportResponse>(`/outputs/${jobId}/export`, {
      format,
    });
    return res.data;
  },

  async download(filename: string): Promise<void> {
    const res = await api.get(`/outputs/download/${filename}`, {
      responseType: "blob",
      timeout: 120000,
    });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
