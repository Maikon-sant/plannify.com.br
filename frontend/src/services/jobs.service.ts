import api from "@/lib/api";
import { Job, PaginatedResponse } from "@/types";

export const jobsService = {
  async process(fileId: number): Promise<Job> {
    const res = await api.post<Job>(
      "/jobs/process",
      { file_id: fileId },
      { timeout: 360000 }
    );
    return res.data;
  },

  async list(skip = 0, limit = 50): Promise<PaginatedResponse<Job>> {
    const res = await api.get<PaginatedResponse<Job>>("/jobs", {
      params: { skip, limit },
    });
    return res.data;
  },

  async get(jobId: number): Promise<Job> {
    const res = await api.get<Job>(`/jobs/${jobId}`);
    return res.data;
  },
};
