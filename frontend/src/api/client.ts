import axios, { AxiosError, AxiosInstance } from 'axios';
import { ApiError } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

class ApiClient {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_URL}/api`,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Load token from localStorage on init
    this.token = localStorage.getItem('token');

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        // Always get fresh token from localStorage
        const token = this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`, {
          hasToken: !!token,
          tokenLength: token?.length,
        });
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ApiError>) => {
        console.error(`[API Error] ${error.config?.url}:`, {
          status: error.response?.status,
          message: error.response?.data?.error?.message || error.message,
        });
        if (error.response?.status === 401) {
          console.warn('[API] Unauthorized - clearing token');
          this.token = null;
          localStorage.removeItem('token');
          // Don't redirect automatically - let the caller handle 401 errors
          // This prevents unwanted redirects during file uploads
        }
        return Promise.reject(error);
      }
    );
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('token');
    }
    return this.token;
  }

  getBaseUrl(): string {
    return API_URL;
  }

  async get<T>(url: string, params?: object): Promise<T> {
    const response = await this.client.get<{ success: boolean; data: T }>(url, { params });
    return response.data.data;
  }

  async post<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.client.post<{ success: boolean; data: T }>(url, data);
    return response.data.data;
  }

  async put<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.client.put<{ success: boolean; data: T }>(url, data);
    return response.data.data;
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.client.delete<{ success: boolean; data: T }>(url);
    return response.data.data;
  }

  async upload(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const token = this.getToken();
    console.log('[Upload] Starting file upload:', file.name, 'Size:', file.size, 'Token:', !!token);

    // Use fetch for file uploads to avoid axios Content-Type issues
    const response = await fetch(`${API_URL}/api/upload`, {
      method: 'POST',
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      body: formData,
    });

    const data = await response.json();
    console.log('[Upload] Response:', data);

    if (!response.ok || !data.success) {
      const errorMsg = data.error?.message || 'Upload failed';
      console.error('[Upload] Error:', errorMsg);
      throw new Error(errorMsg);
    }

    return data.data;
  }

  async uploadMultiple(files: File[]): Promise<string[]> {
    const results = await Promise.all(files.map((file) => this.upload(file)));
    return results.map((r) => r.url);
  }
}

export const apiClient = new ApiClient();
