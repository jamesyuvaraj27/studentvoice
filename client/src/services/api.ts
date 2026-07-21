import { useAuthStore } from '../store/authStore';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

export interface ApiError {
  code: string;
  message: string;
  details?: Array<{ field: string; message: string }>;
}

// Global API Fetch helper
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = useAuthStore.getState().token;
  
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: 'same-origin',
  });

  // Handle file downloads directly (Blob responses for exports)
  const contentType = response.headers.get('Content-Type');
  if (contentType && contentType.includes('spreadsheetml')) {
    if (!response.ok) {
      throw new Error('Export failed');
    }
    return (await response.blob()) as unknown as T;
  }

  let result: any = {};
  try {
    result = await response.json();
  } catch (err) {
    // Empty body
  }

  if (!response.ok) {
    // Handle unauthorized logout
    if (response.status === 401) {
      useAuthStore.getState().logout();
    }
    
    const errorData: ApiError = result?.error || {
      code: 'API_ERROR',
      message: 'A network error occurred. Please try again.',
    };
    throw errorData;
  }

  return result.data as T;
}

export const api = {
  // Authentication
  auth: {
    login: async (credentials: any) => {
      return request<any>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
    },
    getMe: async () => {
      return request<any>('/auth/me');
    },
    logout: async () => {
      return request<any>('/auth/logout', {
        method: 'POST',
      });
    },
    changePassword: async (data: any) => {
      return request<any>('/auth/change-password', {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
    },
  },

  // CAPTCHA
  captcha: {
    generate: async () => {
      return request<any>('/captcha');
    },
  },

  // Departments
  departments: {
    getAll: async () => {
      return request<any[]>('/departments');
    },
    getAllAdmin: async () => {
      return request<any[]>('/departments/admin');
    },
    create: async (data: any) => {
      return request<any>('/departments/admin', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    update: async (id: string, data: any) => {
      return request<any>(`/departments/admin/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
    },
    delete: async (id: string) => {
      return request<any>(`/departments/admin/${id}`, {
        method: 'DELETE',
      });
    },
  },

  // Complaints
  complaints: {
    submit: async (data: any) => {
      return request<any>('/complaints', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    getAdmin: async (queryParams: Record<string, any> = {}) => {
      const qs = new URLSearchParams(queryParams as any).toString();
      return request<any>(`/complaints/admin?${qs}`);
    },
    getHod: async (queryParams: Record<string, any> = {}) => {
      const qs = new URLSearchParams(queryParams as any).toString();
      return request<any>(`/complaints/hod?${qs}`);
    },
    updateStatus: async (id: string, status: string) => {
      return request<any>(`/complaints/hod/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    },
    archive: async (id: string) => {
      return request<any>(`/complaints/hod/${id}/archive`, {
        method: 'PATCH',
      });
    },
    delete: async (id: string) => {
      return request<any>(`/complaints/admin/${id}`, {
        method: 'DELETE',
      });
    },
    bulkDelete: async (ids: string[]) => {
      return request<any>('/complaints/admin', {
        method: 'DELETE',
        body: JSON.stringify({ ids }),
      });
    },
    getStatsAdmin: async () => {
      return request<any>('/complaints/admin/stats');
    },
    getStatsHod: async () => {
      return request<any>('/complaints/hod/stats');
    },
    exportAdmin: async (queryParams: Record<string, any> = {}) => {
      const qs = new URLSearchParams(queryParams as any).toString();
      const blob = await request<Blob>(`/complaints/admin/export?${qs}`);
      triggerDownload(blob, 'all_complaints.xlsx');
    },
    exportHod: async (queryParams: Record<string, any> = {}) => {
      const qs = new URLSearchParams(queryParams as any).toString();
      const blob = await request<Blob>(`/complaints/hod/export?${qs}`);
      triggerDownload(blob, 'department_complaints.xlsx');
    },
  },

  // Announcements
  announcements: {
    getActive: async () => {
      return request<any[]>('/announcements/active');
    },
    getAll: async () => {
      return request<any[]>('/announcements');
    },
    create: async (data: any) => {
      return request<any>('/announcements', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    update: async (id: string, data: any) => {
      return request<any>(`/announcements/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
    },
    delete: async (id: string) => {
      return request<any>(`/announcements/${id}`, {
        method: 'DELETE',
      });
    },
  },

  // Users (HOD Accounts - Admin Only)
  users: {
    getAll: async () => {
      return request<any[]>('/users');
    },
    create: async (data: any) => {
      return request<any>('/users', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    resetPassword: async (id: string, data: any) => {
      return request<any>(`/users/${id}/reset-password`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
    },
  },
};

// Helper to trigger browser downloads of files
function triggerDownload(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

export default api;
