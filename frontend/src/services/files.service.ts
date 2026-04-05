import api from "@/lib/api";
import { FileItem, PaginatedResponse } from "@/types";

export const filesService = {
  async upload(file: File): Promise<FileItem> {
    const formData = new FormData();
    formData.append("file", file);
    // Não definir Content-Type manualmente — o browser precisa enviar o boundary do multipart
    const res = await api.post<FileItem>("/files/upload", formData, {
      timeout: 300000,
    });
    return res.data;
  },

  async list(skip = 0, limit = 50): Promise<PaginatedResponse<FileItem>> {
    const res = await api.get<PaginatedResponse<FileItem>>("/files", {
      params: { skip, limit },
    });
    return res.data;
  },

  async get(fileId: number): Promise<FileItem> {
    const res = await api.get<FileItem>(`/files/${fileId}`);
    return res.data;
  },
};
