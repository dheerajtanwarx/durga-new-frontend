import { apiFetch } from "@/lib/api";

/** Error carrying the HTTP status + parsed API message. */
export class AdminApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body?: unknown,
  ) {
    super(message);
    this.name = "AdminApiError";
  }
}

async function parse<T>(res: Response): Promise<T> {
  const text = await res.text();
  const body = text ? JSON.parse(text) : {};
  if (!res.ok) {
    const message = (body as { error?: string })?.error ?? `Request failed (${res.status})`;
    throw new AdminApiError(res.status, message, body);
  }
  return body as T;
}

export async function adminGet<T>(path: string): Promise<T> {
  return parse<T>(await apiFetch(path));
}

export async function adminSend<T>(
  path: string,
  method: "POST" | "PATCH" | "PUT" | "DELETE",
  body?: unknown,
): Promise<T> {
  return parse<T>(
    await apiFetch(path, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  );
}

/** Multipart upload (image → Cloudinary). Browser sets the multipart boundary. */
export async function adminUpload<T>(path: string, file: File): Promise<T> {
  const form = new FormData();
  form.append("file", file);
  return parse<T>(await apiFetch(path, { method: "POST", body: form }));
}
