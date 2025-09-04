import React, { useState } from 'react';
import { Filter, ChevronDown, ChevronUp, Search, X } from 'lucide-react';

interface AdvancedFiltersProps {
  onFiltersChange: (filters: any) => void;
  initialFilters?: any;
}

const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({ onFiltersChange, initialFilters = {} }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [filters, setFilters] = useState({
    rfcIssuer: '',
    rfcReceiver: '',
    rfcMatch: 'exact',
    documentStatus: '',
    complement: '',
    uuid: '',
    ...initialFilters
  });

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const clearFilters = () => {
    const clearedFilters = {
      rfcIssuer: '',
      rfcReceiver: '',
      rfcMatch: 'exact',
      documentStatus: '',
      complement: '',
      uuid: ''
    };
    setFilters(clearedFilters);
    onFiltersChange(clearedFilters);
  };

  const hasActiveFilters = Object.values(filters).some(value => value && value !== 'exact');

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-100 p-2 rounded-lg">
            <Filter className="h-5 w-5 text-indigo-600" />
          </div>
          <div className="text-left">
            <h3 className="text-lg font-semibold text-gray-900">Filtros Avanzados</h3>
            <p className="text-sm text-gray-500">
              {hasActiveFilters ? 'Filtros aplicados' : 'Configuración adicional de búsqueda'}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {hasActiveFilters && (
            <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full text-xs font-medium">
              Activos
            </span>
          )}
          {isExpanded ? (
            <ChevronUp className="h-5 w-5 text-gray-400" />
          ) : (
            <ChevronDown className="h-5 w-5 text-gray-400" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="px-6 pb-6 border-t border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* RFC Emisor */}
            <div>
              <label htmlFor="rfcIssuer" className="block text-sm font-medium text-gray-700 mb-2">
                RFC Emisor
              </label>
              <input
                type="text"
                id="rfcIssuer"
                value={filters.rfcIssuer}
                onChange={(e) => handleFilterChange('rfcIssuer', e.target.value.toUpperCase())}
                placeholder="RFC del emisor (opcional)"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                maxLength={13}
              />
            </div>

            {/* RFC Receptor */}
            <div>
              <label htmlFor="rfcReceiver" className="block text-sm font-medium text-gray-700 mb-2">
                RFC Receptor
              </label>
              <input
                type="text"
                id="rfcReceiver"
                value={filters.rfcReceiver}
                onChange={(e) => handleFilterChange('rfcReceiver', e.target.value.toUpperCase())}
                placeholder="RFC del receptor (opcional)"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                maxLength={13}
              />
            </div>

            {/* Tipo de coincidencia RFC */}
            <div>
              <label htmlFor="rfcMatch" className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Búsqueda RFC
              </label>
              <select
                id="rfcMatch"
                value={filters.rfcMatch}
                onChange={(e) => handleFilterChange('rfcMatch', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              >
                <option value="exact">Coincidencia exacta</option>
                <option value="like">Coincidencia parcial</option>
              </select>
            </div>

            {/* Estado del documento */}
            <div>
              <label htmlFor="documentStatus" className="block text-sm font-medium text-gray-700 mb-2">
                Estado del Documento
              </label>
              <select
                id="documentStatus"
                value={filters.documentStatus}
                onChange={(e) => handleFilterChange('documentStatus', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              >
                <option value="">Todos los estados</option>
                <option value="active">Vigentes</option>
                <option value="cancelled">Cancelados</option>
              </select>
            </div>

            {/* Complemento */}
            <div>
              <label htmlFor="complement" className="block text-sm font-medium text-gray-700 mb-2">
                Complemento
              </label>
              <input
                type="text"
                id="complement"
                value={filters.complement}
                onChange={(e) => handleFilterChange('complement', e.target.value)}
                placeholder="Tipo de complemento (opcional)"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* UUID específico */}
            <div>
              <label htmlFor="uuid" className="block text-sm font-medium text-gray-700 mb-2">
                UUID Específico
              </label>
              <input
                type="text"
                id="uuid"
                value={filters.uuid}
                onChange={(e) => handleFilterChange('uuid', e.target.value)}
                placeholder="UUID del comprobante (opcional)"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          {/* Información de ayuda */}
          <div className="mt-6 bg-indigo-50 border border-indigo-200 rounded-lg p-4">
            <div className="flex items-start space-x-2">
              <Search className="h-5 w-5 text-indigo-500 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-indigo-700">
                <p className="font-medium mb-1">Consejos para filtros avanzados:</p>
                <ul className="space-y-1 text-indigo-600">
                  <li>• Usa RFC Emisor/Receptor para filtrar por contribuyentes específicos</li>
                  <li>• La búsqueda parcial permite usar comodines en los RFC</li>
                  <li>• El filtro de estado te permite buscar solo documentos vigentes o cancelados</li>
                  <li>• El UUID te permite buscar un comprobante específico</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Botón para limpiar filtros */}
          {hasActiveFilters && (
            <div className="mt-4 flex justify-end">
              <button
                onClick={clearFilters}
                className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-4 w-4" />
                <span>Limpiar filtros</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdvancedFilters;