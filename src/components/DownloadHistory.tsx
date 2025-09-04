import React, { useState, useEffect } from 'react';
import { History, Download, Clock, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { satApi } from '../services/api';
import { DownloadRequest } from '../types';

const DownloadHistory: React.FC = () => {
  const [downloads, setDownloads] = useState<DownloadRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchDownloads = async () => {
    setIsLoading(true);
    const response = await satApi.getDownloads();
    
    if (response.data) {
      setDownloads(response.data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchDownloads();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'processing':
        return <RefreshCw className="h-4 w-4 text-blue-500" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-emerald-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
    
    switch (status) {
      case 'pending':
        return `${baseClasses} bg-yellow-100 text-yellow-700`;
      case 'processing':
        return `${baseClasses} bg-blue-100 text-blue-700`;
      case 'completed':
        return `${baseClasses} bg-emerald-100 text-emerald-700`;
      case 'failed':
        return `${baseClasses} bg-red-100 text-red-700`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-700`;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="bg-purple-100 p-2 rounded-lg">
            <History className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Historial de Descargas</h2>
            <p className="text-sm text-gray-500">Últimas 50 solicitudes</p>
          </div>
        </div>
        
        <button
          onClick={fetchDownloads}
          disabled={isLoading}
          className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {downloads.length === 0 ? (
        <div className="text-center py-8">
          <History className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No hay descargas en el historial</p>
        </div>
      ) : (
        <div className="space-y-3">
          {downloads.map((download) => (
            <div
              key={download.requestId}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(download.status)}
                  <div>
                    <p className="font-medium text-gray-900">
                      {download.documentType === 'issued' ? 'CFDIs Emitidos' : 'CFDIs Recibidos'}
                    </p>
                    <p className="text-sm text-gray-500">RFC: {download.rfc}</p>
                  </div>
                </div>
                <span className={getStatusBadge(download.status)}>
                  {download.status === 'pending' && 'Pendiente'}
                  {download.status === 'processing' && 'Procesando'}
                  {download.status === 'completed' && 'Completado'}
                  {download.status === 'failed' && 'Error'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                <div>
                  <span className="font-medium">Período:</span>
                  <p>{format(new Date(download.dateFrom), 'dd/MM/yyyy', { locale: es })} - {format(new Date(download.dateTo), 'dd/MM/yyyy', { locale: es })}</p>
                </div>
                <div>
                  <span className="font-medium">Creado:</span>
                  <p>{format(new Date(download.createdAt), 'dd/MM/yyyy HH:mm', { locale: es })}</p>
                </div>
              </div>

              {download.totalDocuments && (
                <div className="text-sm text-gray-600 mb-3">
                  <span className="font-medium">Documentos:</span> {download.totalDocuments.toLocaleString()}
                </div>
              )}

              {download.status === 'completed' && download.downloadUrl && (
                <a
                  href={satApi.getDownloadUrl(download.requestId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 px-3 py-2 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  <Download className="h-3 w-3" />
                  <span>Descargar</span>
                </a>
              )}

              {download.status === 'processing' && download.progress !== undefined && (
                <div className="mt-2">
                  <div className="flex justify-between text-xs text-gray-600 mb-1">
                    <span>Progreso</span>
                    <span>{download.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div 
                      className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${download.progress}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DownloadHistory;