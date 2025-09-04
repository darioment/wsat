import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle, Download, RefreshCw } from 'lucide-react';
import { satApi } from '../services/api';
import { DownloadRequest } from '../types';
import PackageDownloader from './PackageDownloader';

interface DownloadStatusProps {
  requestId: string;
}

const DownloadStatus: React.FC<DownloadStatusProps> = ({ requestId }) => {
  const [request, setRequest] = useState<DownloadRequest | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchStatus = async () => {
    setIsLoading(true);
    const response = await satApi.getDownloadStatus(requestId);
    
    if (response.data) {
      setRequest(response.data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchStatus();
    
    // Polling para solicitudes en progreso
    const interval = setInterval(() => {
      if (request?.status === 'pending' || request?.status === 'processing') {
        fetchStatus();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [requestId, request?.status]);

  if (!request && !isLoading) {
    return null;
  }

  const getStatusIcon = () => {
    switch (request?.status) {
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'processing':
        return <RefreshCw className="h-5 w-5 text-blue-500 animate-spin" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-emerald-500" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusText = () => {
    switch (request?.status) {
      case 'pending':
      case 'accepted':
        return 'Pendiente';
      case 'processing':
      case 'inprogress':
        return 'Procesando';
      case 'completed':
      case 'finished':
        return 'Completado';
      case 'failed':
      case 'failure':
      case 'rejected':
        return 'Error';
      case 'expired':
        return 'Expirado';
      case 'cancelled':
        return 'Cancelado';
      default:
        return 'Desconocido';
    }
  };

  const getStatusColor = () => {
    switch (request?.status) {
      case 'pending':
      case 'accepted':
        return 'text-yellow-700 bg-yellow-50 border-yellow-200';
      case 'processing':
      case 'inprogress':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'completed':
      case 'finished':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'failed':
      case 'failure':
      case 'rejected':
        return 'text-red-700 bg-red-50 border-red-200';
      case 'expired':
      case 'cancelled':
        return 'text-gray-700 bg-gray-50 border-gray-200';
      default:
        return 'text-gray-700 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Estado de Descarga</h3>
        <button
          onClick={fetchStatus}
          disabled={isLoading}
          className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {request && (
        <div className="space-y-4">
          <div className={`flex items-center space-x-3 p-3 rounded-lg border ${getStatusColor()}`}>
            {getStatusIcon()}
            <div className="flex-1">
              <p className="font-medium">{getStatusText()}</p>
              <p className="text-sm opacity-75">ID: {request.requestId}</p>
            </div>
          </div>

          {(request.status === 'processing' || request.status === 'completed') && request.progress !== undefined && (
            <div>
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Progreso</span>
                <span>{request.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${request.progress}%` }}
                ></div>
              </div>
            </div>
          )}

          {request.totalDocuments && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Total de documentos:</span>
                <p className="font-medium">{request.totalDocuments.toLocaleString()}</p>
              </div>
              {request.processedDocuments && (
                <div>
                  <span className="text-gray-500">Procesados:</span>
                  <p className="font-medium">{request.processedDocuments.toLocaleString()}</p>
                </div>
              )}
            </div>
          )}

          <div className="text-sm text-gray-600 space-y-1">
            <p><span className="font-medium">RFC:</span> {request.rfc}</p>
            <p><span className="font-medium">Período:</span> {request.dateFrom} al {request.dateTo}</p>
            <p><span className="font-medium">Tipo:</span> {request.documentType === 'issued' ? 'Emitidos' : 'Recibidos'}</p>
            <p><span className="font-medium">Solicitud:</span> {request.requestType === 'cfdi' ? 'CFDIs completos' : 'Solo metadatos'}</p>
          </div>

          {/* Descargador de paquetes */}
          {request.status === 'finished' && request.packageIds && request.packageIds.length > 0 && (
            <PackageDownloader 
              requestId={request.requestId}
              packageIds={request.packageIds}
            />
          )}

          {request.status === 'finished' && request.downloadUrl && (
            <a
              href={satApi.getDownloadUrl(request.requestId)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-emerald-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-emerald-700 transition-colors flex items-center justify-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Descargar Archivos</span>
            </a>
          )}

          {request.status === 'failed' && request.error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">{request.error}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DownloadStatus;