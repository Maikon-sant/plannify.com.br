export interface User {
  id: number;
  name: string;
  email: string;
  plan: string;
  created_at: string;
  updated_at: string;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
  user: User;
}

export interface FileItem {
  id: number;
  user_id: number;
  original_name: string;
  stored_name: string;
  mime_type: string;
  extension: string;
  size_bytes: number;
  storage_path: string;
  checksum: string | null;
  category: "pdf" | "image" | "audio" | "spreadsheet" | "text";
  created_at: string;
}

export interface Job {
  id: number;
  user_id: number;
  file_id: number;
  pipeline_type: string;
  status: "pending" | "processing" | "completed" | "failed";
  started_at: string | null;
  finished_at: string | null;
  error_message: string | null;
  confidence_score: number | null;
  created_at: string;
}

export interface Output {
  id: number;
  job_id: number;
  normalized_text: string | null;
  structured_json: string | null;
  exported_formats_json: string | null;
  created_at: string;
}

export interface Template {
  id: number;
  name: string;
  description: string | null;
  input_types_json: string | null;
  output_schema_json: string | null;
  extraction_rules_json: string | null;
  is_system: boolean;
  created_at: string;
}

export interface DashboardStats {
  total_files: number;
  total_jobs: number;
  completed_jobs: number;
  failed_jobs: number;
  pending_jobs: number;
  recent_files: FileItem[];
  recent_jobs: Job[];
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
}

export interface ExportResponse {
  format: string;
  filename: string;
  download_url: string;
}

export interface ApiError {
  detail: string;
}
