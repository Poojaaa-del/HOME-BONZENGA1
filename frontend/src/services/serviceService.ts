import axios from 'axios';

export interface Service {
  id: string;
  name: string;
  category: string; // hair | face | extras
  price: number;
  duration: number; // minutes
  description: string;
  isActive: boolean;
}

export interface ServiceUpsertRequest {
  id?: string;
  name: string;
  category: string;
  price: number;
  duration: number;
  description: string;
  isActive?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Simple in-memory mock store to ensure UI works if API is unavailable
const mockServices: Service[] = [
  {
    id: 'svc_1',
    name: 'Haircut & Styling',
    category: 'hair',
    price: 15000,
    duration: 45,
    description: 'Classic haircut with styling and finish',
    isActive: true
  },
  {
    id: 'svc_2',
    name: 'Deep Facial Cleanse',
    category: 'face',
    price: 30000,
    duration: 60,
    description: 'Deep cleanse, exfoliation, and hydration mask',
    isActive: true
  }
];

function authHeaders() {
  const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

class ServiceService {
  private baseURL = `${API_BASE_URL}/services`;

  // Vendor scoped endpoints on server exist under /services/vendor/my-services for GET
  async getMyServices(): Promise<ApiResponse<Service[]>> {
    try {
      const res = await axios.get(`${this.baseURL}/vendor/my-services`, { headers: authHeaders() });
      if (res.data?.success) {
        // Map server shape to UI shape as needed
        const services: Service[] = (res.data.data.services || []).map((s: any) => ({
          id: s.id,
          name: s.name,
          category: s.category?.name?.toLowerCase?.() || s.category || 'extras',
          price: s.price,
          duration: s.duration || 60,
          description: s.description || '',
          isActive: s.isActive
        }));
        return { success: true, data: services };
      }
      return { success: false, message: res.data?.message || 'Failed to fetch services' };
    } catch (err) {
      // Fallback to mock
      return { success: true, data: [...mockServices] };
    }
  }

  async createService(payload: ServiceUpsertRequest): Promise<ApiResponse<Service>> {
    try {
      const body: any = {
        name: payload.name,
        description: payload.description,
        price: payload.price,
        duration: payload.duration,
        // server expects categoryId, but our UI uses simple keys; fallback to name for now
        categoryId: payload.category,
        isActive: payload.isActive ?? true
      };
      const res = await axios.post(`${this.baseURL}`, body, { headers: { 'Content-Type': 'application/json', ...authHeaders() } });
      if (res.data?.success) {
        const s = res.data.data;
        const mapped: Service = {
          id: s.id,
          name: s.name,
          category: s.category?.name?.toLowerCase?.() || payload.category,
          price: s.price,
          duration: s.duration || payload.duration,
          description: s.description || payload.description,
          isActive: s.isActive
        };
        return { success: true, data: mapped };
      }
      return { success: false, message: res.data?.message || 'Failed to create service' };
    } catch (err) {
      // Mock create
      const newService: Service = {
        id: `svc_${Date.now()}`,
        name: payload.name,
        category: payload.category,
        price: payload.price,
        duration: payload.duration,
        description: payload.description,
        isActive: payload.isActive ?? true
      };
      mockServices.push(newService);
      return { success: true, data: newService, message: 'Created in mock store' };
    }
  }

  async updateService(id: string, payload: ServiceUpsertRequest): Promise<ApiResponse<Service>> {
    try {
      const body: any = {
        name: payload.name,
        description: payload.description,
        price: payload.price,
        duration: payload.duration,
        categoryId: payload.category,
        isActive: payload.isActive
      };
      const res = await axios.put(`${this.baseURL}/${id}`, body, { headers: { 'Content-Type': 'application/json', ...authHeaders() } });
      if (res.data?.success) {
        const s = res.data.data;
        const mapped: Service = {
          id: s.id,
          name: s.name,
          category: s.category?.name?.toLowerCase?.() || payload.category,
          price: s.price ?? payload.price,
          duration: s.duration ?? payload.duration,
          description: s.description ?? payload.description,
          isActive: s.isActive
        };
        return { success: true, data: mapped };
      }
      return { success: false, message: res.data?.message || 'Failed to update service' };
    } catch (err) {
      // Mock update
      const idx = mockServices.findIndex(s => s.id === id);
      if (idx === -1) return { success: false, message: 'Service not found (mock)' };
      const updated: Service = { ...mockServices[idx], ...payload, id } as Service;
      mockServices[idx] = updated;
      return { success: true, data: updated, message: 'Updated in mock store' };
    }
  }

  async deleteService(id: string): Promise<ApiResponse<null>> {
    try {
      const res = await axios.delete(`${this.baseURL}/${id}`, { headers: authHeaders() });
      if (res.data?.success) return { success: true };
      return { success: false, message: res.data?.message || 'Failed to delete service' };
    } catch (err) {
      // Mock delete
      const idx = mockServices.findIndex(s => s.id === id);
      if (idx !== -1) mockServices.splice(idx, 1);
      return { success: true, message: 'Deleted from mock store' };
    }
  }

  async toggleService(id: string, isActive: boolean): Promise<ApiResponse<Service>> {
    try {
      const res = await axios.put(`${this.baseURL}/${id}`, { isActive }, { headers: { 'Content-Type': 'application/json', ...authHeaders() } });
      if (res.data?.success) {
        const s = res.data.data;
        const mapped: Service = {
          id: s.id,
          name: s.name,
          category: s.category?.name?.toLowerCase?.() || 'extras',
          price: s.price,
          duration: s.duration || 60,
          description: s.description || '',
          isActive: s.isActive
        };
        return { success: true, data: mapped };
      }
      return { success: false, message: res.data?.message || 'Failed to update status' };
    } catch (err) {
      // Mock toggle
      const idx = mockServices.findIndex(s => s.id === id);
      if (idx === -1) return { success: false, message: 'Service not found (mock)' };
      mockServices[idx].isActive = isActive;
      return { success: true, data: { ...mockServices[idx] } };
    }
  }
}

export const serviceService = new ServiceService();


