import { HttpClient } from '@angular/common/http';
import { inject, Injectable, InjectionToken } from '@angular/core';
import { Observable, map } from 'rxjs';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL');

export type ResourceKind = 'shows' | 'sounds' | 'products' | 'trucks';
export type ApiRecord = Record<string, unknown>;

const collectionPaths: Record<ResourceKind, string> = {
  shows: '/shows/table?Page=1&PageSize=100',
  sounds: '/sounds',
  products: '/products',
  trucks: '/trucks',
};

@Injectable({ providedIn: 'root' })
export class PyroApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  collection(kind: ResourceKind): Observable<ApiRecord[]> {
    return this.http.get<unknown>(`${this.baseUrl}${collectionPaths[kind]}`).pipe(map(asRecords));
  }

  get<T>(path: string): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}${path}`);
  }

  post<T>(path: string, body: unknown): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}${path}`, body);
  }
}

export function asRecords(value: unknown): ApiRecord[] {
  if (Array.isArray(value)) return value.filter(isRecord);
  if (!isRecord(value)) return [];

  for (const key of ['items', 'data', 'results', 'shows', 'sounds', 'products', 'trucks']) {
    const records = value[key];
    if (Array.isArray(records)) return records.filter(isRecord);
  }

  return [];
}

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function firstValue(record: ApiRecord, keys: string[]): unknown {
  for (const key of keys) {
    const match = Object.keys(record).find(candidate => candidate.toLowerCase() === key.toLowerCase());
    if (match && record[match] !== null && record[match] !== undefined && record[match] !== '') {
      return record[match];
    }
  }
  return undefined;
}

export function asText(value: unknown, fallback = '—'): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return value ? 'Oui' : 'Non';
  if (isRecord(value)) {
    const label = firstValue(value, ['name', 'label', 'title', 'status']);
    if (label !== undefined) return asText(label, fallback);
  }
  return fallback;
}

export function errorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'error' in error) {
    const body = (error as { error?: unknown }).error;
    if (typeof body === 'string' && body.trim()) return body;
    if (typeof body === 'object' && body !== null && 'message' in body) {
      const message = (body as { message?: unknown }).message;
      if (typeof message === 'string' && message.trim()) return message;
    }
  }
  return 'La requête a échoué. Vérifiez que l’API est démarrée et que votre session est valide.';
}