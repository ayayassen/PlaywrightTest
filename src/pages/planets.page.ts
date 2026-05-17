import { APIRequestContext, APIResponse } from '@playwright/test';
import { Planet, PaginatedResponse } from '../types';

const BASE = 'https://swapi.dev/api';

export class PlanetsPage {
  constructor(private readonly ctx: APIRequestContext) {}

  async list(params?: {
    page?: number;
    search?: string;
  }): Promise<{ response: APIResponse; body: PaginatedResponse<Planet> }> {
    return this.get<PaginatedResponse<Planet>>('/planets/', { page: params?.page?.toString(), search: params?.search });
  }

  async getById(id: number): Promise<{ response: APIResponse; body: Planet }> {
    return this.get<Planet>(`/planets/${id}/`);
  }

  async getByRawId(id: string): Promise<APIResponse> {
    return this.ctx.get(this.buildUrl(`/planets/${id}/`));
  }

  async resolveUrl<T>(url: string): Promise<{ response: APIResponse; body: T }> {
    const response = await this.ctx.get(url);
    const body = (await response.json()) as T;
    return { response, body };
  }

  async submitPost(data?: unknown): Promise<APIResponse>   { return this.ctx.post(`${BASE}/planets/1/`, { data }); }
  async submitPut(data?: unknown): Promise<APIResponse>    { return this.ctx.put(`${BASE}/planets/1/`, { data }); }
  async submitPatch(data?: unknown): Promise<APIResponse>  { return this.ctx.patch(`${BASE}/planets/1/`, { data }); }
  async submitDelete(): Promise<APIResponse>               { return this.ctx.delete(`${BASE}/planets/1/`); }

  private async get<T>(
    path: string,
    params?: Record<string, string | undefined>,
  ): Promise<{ response: APIResponse; body: T }> {
    const response = await this.ctx.get(this.buildUrl(path, params));
    const body = (await response.json()) as T;
    return { response, body };
  }

  private buildUrl(path: string, params?: Record<string, string | undefined>): string {
    const url = new URL(`${BASE}${path}`);
    if (params) for (const [k, v] of Object.entries(params)) if (v !== undefined) url.searchParams.set(k, v);
    return url.toString();
  }
}
