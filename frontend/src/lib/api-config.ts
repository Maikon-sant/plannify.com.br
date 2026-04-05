/**
 * URL base da API Plannify (FastAPI).
 *
 * - Sem NEXT_PUBLIC_API_URL: usa "/api/v1" e o Next.js encaminha para BACKEND_URL (rewrite).
 * - Com NEXT_PUBLIC_API_URL: o browser chama o FastAPI direto (CORS precisa incluir a origem do front).
 */
export function getApiBaseURL(): string {
  const direct = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, "");
  if (direct) {
    return `${direct}/api/v1`;
  }
  return "/api/v1";
}
