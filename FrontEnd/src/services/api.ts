import axios from 'axios';
import type { AxiosInstance, AxiosResponse } from 'axios';
import type {
  StorageEntry,
  CreateEntryRequest,
  UpdateEntryRequest,
  SearchRequest,
  SearchResponse,
  EntriesResponse,
  EntryResponse,
  PaginationInfo,
} from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.api.interceptors.request.use(
      (config) => {
        // Add any auth tokens here if needed
        return config;
      },
      (error: any) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.api.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error: any) => {
        // Handle common errors
        if (error.response?.status === 401) {
          // Handle unauthorized
          console.error('Unauthorized access');
        } else if (error.response?.status === 500) {
          // Handle server errors
          console.error('Server error occurred');
        }
        return Promise.reject(error);
      }
    );
  }

  // Storage Entry APIs
  async createEntry(data: CreateEntryRequest): Promise<StorageEntry> {
    const response = await this.api.post<EntryResponse>('/storage', data);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to create entry');
    }
    return response.data.entry;
  }

  async getAllEntries(page: number = 1, limit: number = 10): Promise<{ entries: StorageEntry[]; pagination: PaginationInfo }> {
    const response = await this.api.get<EntriesResponse>('/storage', {
      params: { page, limit }
    });
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to fetch entries');
    }
    return {
      entries: response.data.entries,
      pagination: response.data.pagination
    };
  }

  async getEntryById(id: string): Promise<StorageEntry> {
    const response = await this.api.get<EntryResponse>(`/storage/${id}`);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to fetch entry');
    }
    return response.data.entry;
  }

  async updateEntry(id: string, data: UpdateEntryRequest): Promise<StorageEntry> {
    const response = await this.api.put<EntryResponse>(`/storage/${id}`, data);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to update entry');
    }
    return response.data.entry;
  }

  async deleteEntry(id: string): Promise<void> {
    const response = await this.api.delete(`/storage/${id}`);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to delete entry');
    }
  }

  async searchEntries(query: string): Promise<SearchResponse['results']> {
    const response = await this.api.post<SearchResponse>('/storage/search', { query });
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to search entries');
    }
    return response.data.results;
  }
}

export const apiService = new ApiService();
export default apiService; 