import axios, { AxiosInstance, AxiosError } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

class APIClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_BASE_URL}/api`,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          if (typeof window !== 'undefined') {
            window.location.href = '/auth/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth
  async register(data: any) {
    const response = await this.client.post('/auth/register', data);
    return response.data;
  }

  async login(email: string, password: string) {
    const response = await this.client.post('/auth/login', { email, password });
    return response.data;
  }

  async getMe() {
    const response = await this.client.get('/auth/me');
    return response.data;
  }

  async logout() {
    const response = await this.client.post('/auth/logout');
    return response.data;
  }

  // Doctors
  async searchDoctors(params?: any) {
    const response = await this.client.get('/doctors', { params });
    return response.data;
  }

  async getDoctor(id: string) {
    const response = await this.client.get(`/doctors/${id}`);
    return response.data;
  }

  async getDoctorAvailability(id: string, date: string) {
    const response = await this.client.get(`/doctors/${id}/availability`, {
      params: { date },
    });
    return response.data;
  }

  // Appointments
  async bookAppointment(data: any) {
    const response = await this.client.post('/appointments/book', data);
    return response.data;
  }

  async getAppointments(params?: any) {
    const response = await this.client.get('/appointments', { params });
    return response.data;
  }

  async updateAppointmentStatus(id: string, status: string) {
    const response = await this.client.patch(`/appointments/${id}/status`, { status });
    return response.data;
  }

  async getAppointmentSlots(doctorId: string, date: string) {
    const response = await this.client.get('/appointments/slots', {
      params: { doctorId, date },
    });
    return response.data;
  }

  // Emergencies
  async reportEmergency(data: any) {
    const response = await this.client.post('/emergencies/report', data);
    return response.data;
  }

  async getEmergencies(params?: any) {
    const response = await this.client.get('/emergencies', { params });
    return response.data;
  }

  async getEmergency(id: string) {
    const response = await this.client.get(`/emergencies/${id}`);
    return response.data;
  }

  async assignDriver(emergencyId: string, driverId: string) {
    const response = await this.client.patch(`/emergencies/${emergencyId}/assign`, {
      driverId,
    });
    return response.data;
  }

  async updateEmergencyStatus(id: string, status: string) {
    const response = await this.client.patch(`/emergencies/${id}/status`, { status });
    return response.data;
  }

  // Drivers
  async createDriver(data: any) {
    const response = await this.client.post('/drivers', data);
    return response.data;
  }

  async getAvailableDrivers(params?: any) {
    const response = await this.client.get('/drivers/available', { params });
    return response.data;
  }

  async updateDriverLocation(id: string, lat: number, lng: number) {
    const response = await this.client.patch(`/drivers/${id}/location`, { lat, lng });
    return response.data;
  }

  async updateDriverAvailability(id: string, available: boolean) {
    const response = await this.client.patch(`/drivers/${id}/availability`, { available });
    return response.data;
  }

  // Chat
  async sendMessage(data: any) {
    const response = await this.client.post('/chat/send', data);
    return response.data;
  }

  async getConversation(userA: string, userB: string, limit = 50, cursor?: string) {
    const response = await this.client.get('/chat/conversation', {
      params: { userA, userB, limit, cursor },
    });
    return response.data;
  }

  async markAsRead(messageIds: string[]) {
    const response = await this.client.patch('/chat/read', { messageIds });
    return response.data;
  }

  async getUnreadCount() {
    const response = await this.client.get('/chat/unread');
    return response.data;
  }

  // Admin
  async getStats() {
    const response = await this.client.get('/admin/stats');
    return response.data;
  }

  async getAuditLogs(params?: any) {
    const response = await this.client.get('/admin/audit-logs', { params });
    return response.data;
  }

  async createStaffUser(data: any) {
    const response = await this.client.post('/admin/staff', data);
    return response.data;
  }

  // Users
  async getUsers(params?: any) {
    const response = await this.client.get('/users', { params });
    return response.data;
  }

  async updateUser(id: string, data: any) {
    const response = await this.client.put(`/users/${id}`, data);
    return response.data;
  }

  async updateOnlineStatus(status: string) {
    const response = await this.client.patch('/users/status', { status });
    return response.data;
  }

  // Files
  async getUploadUrl(fileName: string, fileType: string, folder?: string) {
    const response = await this.client.post('/files/signed-url', {
      fileName,
      fileType,
      folder,
    });
    return response.data;
  }

  async getDownloadUrl(key: string) {
    const response = await this.client.get('/files/download-url', { params: { key } });
    return response.data;
  }

  // Health
  async healthCheck() {
    const response = await this.client.get('/health');
    return response.data;
  }
}

export const api = new APIClient();
