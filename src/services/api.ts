import axios from 'axios';
import { DownloadRequest, DownloadFilters, ApiResponse } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export const satApi = {
  async uploadCertificates(
    certificateFile: File, 
    privateKeyFile: File, 
    rfc: string, 
    password: string
  ): Promise<ApiResponse<{ certificateId: string }>> {
    const formData = new FormData();
    formData.append('certificate', certificateFile);
    formData.append('privateKey', privateKeyFile);
    formData.append('rfc', rfc);
    formData.append('password', password);

    try {
      const response = await api.post('/upload-certificates', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.error || 'Error subiendo certificados' };
    }
  },

  async requestDownload(
    rfc: string,
    certificateId: string,
    password: string,
    filters: DownloadFilters & any
  ): Promise<ApiResponse<{ requestId: string }>> {
    try {
      const response = await api.post('/request-download', {
        rfc,
        certificateId,
        password,
        ...filters,
      });
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.error || 'Error solicitando descarga' };
    }
  },

  async getDownloadStatus(requestId: string): Promise<ApiResponse<DownloadRequest>> {
    try {
      const response = await api.get(`/download-status/${requestId}`);
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.error || 'Error obteniendo estado' };
    }
  },

  async getDownloads(): Promise<ApiResponse<DownloadRequest[]>> {
    try {
      const response = await api.get('/downloads');
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.error || 'Error obteniendo historial' };
    }
  },

  getDownloadUrl(requestId: string): string {
    return `${API_BASE_URL}/download/${requestId}`;
  },
};