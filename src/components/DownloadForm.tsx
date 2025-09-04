import React, { useState } from 'react';
import { Download, Calendar, FileText, AlertCircle } from 'lucide-react';
import { format, subDays } from 'date-fns';
import { satApi } from '../services/api';
import { DownloadFilters } from '../types';
import AdvancedFilters from './AdvancedFilters';

interface DownloadFormProps {
  rfc: string;
  certificateId: string;
  password: string;
  onDownloadRequested: (requestId: string) => void;
}

const DownloadForm: React.FC<DownloadFormProps> = ({ 
  rfc, 
  certificateId, 
  password, 
  onDownloadRequested 
}) => {
  const today = new Date();
  const defaultDateFrom = format(subDays(today, 30), 'yyyy-MM-dd');
  const defaultDateTo = format(today, 'yyyy-MM-dd');

  const [filters, setFilters] = useState<DownloadFilters>({
    dateFrom: defaultDateFrom,
    dateTo: defaultDateTo,
    documentType: 'issued',
    requestType: 'cfdi',
  });

  const [advancedFilters, setAdvancedFilters] = useState({});
  const [isRequesting, setIsRequesting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRequesting(true);
    setError(null);

    // Validaciones
    const dateFrom = new Date(filters.dateFrom);
    const dateTo = new Date(filters.dateTo);
    const diffDays = (dateTo.getTime() - dateFrom.getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays > 31) {
      setError('El rango de fechas no puede ser mayor a 31 días');
      setIsRequesting(false);
      return;
    }

    if (dateFrom > dateTo) {
      setError('La fecha inicial no puede ser mayor a la fecha final');
      setIsRequesting(false);
      return;
    }

    const response = await satApi.requestDownload(rfc, certificateId, password, filters);
    const response = await satApi.requestDownload(rfc, certificateId, password, {
      ...filters,
      ...advancedFilters
    });

    if (response.error) {
      setError(response.error);
    } else if (response.data) {
      onDownloadRequested(response.data.requestId);
    }

    setIsRequesting(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center space-x-3 mb-6">
        <div className="bg-blue-100 p-2 rounded-lg">
          <Download className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Nueva Descarga</h2>
          <p className="text-sm text-gray-500">Configura los filtros para la descarga masiva</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="dateFrom" className="block text-sm font-medium text-gray-700 mb-2">
              Fecha Inicial
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="date"
                id="dateFrom"
                value={filters.dateFrom}
                onChange={(e) => setFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label htmlFor="dateTo" className="block text-sm font-medium text-gray-700 mb-2">
              Fecha Final
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="date"
                id="dateTo"
                value={filters.dateTo}
                onChange={(e) => setFilters(prev => ({ ...prev, dateTo: e.target.value }))}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="documentType" className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de Documento
            </label>
            <select
              id="documentType"
              value={filters.documentType}
              onChange={(e) => setFilters(prev => ({ 
                ...prev, 
                documentType: e.target.value as 'issued' | 'received' 
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
            >
              <option value="issued">CFDIs Emitidos</option>
              <option value="received">CFDIs Recibidos</option>
            </select>
          </div>

          <div>
            <label htmlFor="requestType" className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de Solicitud
            </label>
            <select
              id="requestType"
              value={filters.requestType}
              onChange={(e) => setFilters(prev => ({ 
                ...prev, 
                requestType: e.target.value as 'cfdi' | 'metadata' 
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
            >
              <option value="cfdi">CFDI (XMLs completos)</option>
              <option value="metadata">Metadatos únicamente</option>
            </select>
          </div>
        </div>

        {/* Filtros Avanzados */}
        <AdvancedFilters 
          onFiltersChange={setAdvancedFilters}
          initialFilters={advancedFilters}
        />

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-2">
            <FileText className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-700">
              <p className="font-medium">Información importante:</p>
              <ul className="mt-1 space-y-1 text-blue-600">
                <li>• El rango máximo de fechas es de 31 días</li>
                <li>• La descarga puede tardar varios minutos dependiendo del volumen</li>
                <li>• Los archivos se almacenan temporalmente por 48 horas</li>
              </ul>
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
            <span className="text-sm text-red-700">{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isRequesting}
          className="w-full bg-emerald-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {isRequesting ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
              <span>Solicitando descarga...</span>
            </div>
          ) : (
            <div className="flex items-center justify-center space-x-2">
              <Download className="h-4 w-4" />
              <span>Solicitar Descarga</span>
            </div>
          )}
        </button>
      </form>
    </div>
  );
};

export default DownloadForm;