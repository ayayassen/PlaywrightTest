import { APIRequestContext, APIResponse } from "@playwright/test";
import { Film, PaginatedResponse } from "../types";

const BASE = "https://swapi.dev/api";

export class FilmsPage {
  constructor(private readonly ctx: APIRequestContext) {}

  async list(params?: {
    search?: string;
  }): Promise<{ response: APIResponse; body: PaginatedResponse<Film> }> {
    return this.get<PaginatedResponse<Film>>("/films/", {
      search: params?.search,
    });
  }

  async getById(id: number): Promise<{ response: APIResponse; body: Film }> {
    return this.get<Film>(`/films/${id}/`);
  }

  async getByRawId(id: string): Promise<APIResponse> {
    return this.ctx.get(this.buildUrl(`/films/${id}/`));
  }

  async resolveUrl<T>(
    url: string,
  ): Promise<{ response: APIResponse; body: T }> {
    const response = await this.ctx.get(url);
    const body = (await response.json()) as T;
    return { response, body };
  }

  async submitPost(data?: unknown): Promise<APIResponse> {
    return this.ctx.post(`${BASE}/films/1/`, { data });
  }
  async submitPut(data?: unknown): Promise<APIResponse> {
    return this.ctx.put(`${BASE}/films/1/`, { data });
  }
  async submitPatch(data?: unknown): Promise<APIResponse> {
    return this.ctx.patch(`${BASE}/films/1/`, { data });
  }
  async submitDelete(): Promise<APIResponse> {
    return this.ctx.delete(`${BASE}/films/1/`);
  }

  private async get<T>(
    path: string,
    params?: Record<string, string | undefined>,
  ): Promise<{ response: APIResponse; body: T }> {
    const response = await this.ctx.get(this.buildUrl(path, params));
    const body = (await response.json()) as T;
    return { response, body };
  }

  private buildUrl(
    path: string,
    params?: Record<string, string | undefined>,
  ): string {
    const url = new URL(`${BASE}${path}`);
    if (params)
      for (const [k, v] of Object.entries(params))
        if (v !== undefined) url.searchParams.set(k, v);
    return url.toString();
  }
}
