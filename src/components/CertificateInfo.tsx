import React from 'react';
import { Shield, Calendar, User, Hash, CheckCircle, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface FielInfo {
  isValid: boolean;
  rfc: string;
  legalName: string;
  validFrom: string;
  validTo: string;
  serialNumber: string;
}

interface CertificateInfoProps {
  fielInfo: FielInfo;
  onClose: () => void;
}

const CertificateInfo: React.FC<CertificateInfoProps> = ({ fielInfo, onClose }) => {
  const isExpired = new Date(fielInfo.validTo) < new Date();
  const isExpiringSoon = new Date(fielInfo.validTo) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${fielInfo.isValid ? 'bg-emerald-100' : 'bg-red-100'}`}>
            <Shield className={`h-5 w-5 ${fielInfo.isValid ? 'text-emerald-600' : 'text-red-600'}`} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Información del Certificado FIEL</h3>
            <p className="text-sm text-gray-500">Detalles del certificado cargado</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Estado del certificado */}
      <div className={`flex items-center space-x-3 p-4 rounded-lg border mb-6 ${
        fielInfo.isValid 
          ? 'bg-emerald-50 border-emerald-200' 
          : 'bg-red-50 border-red-200'
      }`}>
        {fielInfo.isValid ? (
          <CheckCircle className="h-6 w-6 text-emerald-500" />
        ) : (
          <AlertTriangle className="h-6 w-6 text-red-500" />
        )}
        <div>
          <p className={`font-medium ${fielInfo.isValid ? 'text-emerald-700' : 'text-red-700'}`}>
            {fielInfo.isValid ? 'Certificado Válido' : 'Certificado Inválido'}
          </p>
          <p className={`text-sm ${fielInfo.isValid ? 'text-emerald-600' : 'text-red-600'}`}>
            {fielInfo.isValid 
              ? 'El certificado FIEL es válido y está listo para usar'
              : 'Hay un problema con el certificado o la contraseña'
            }
          </p>
        </div>
      </div>

      {/* Información detallada */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start space-x-3">
            <User className="h-5 w-5 text-gray-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-700">RFC</p>
              <p className="text-lg font-mono font-bold text-gray-900">{fielInfo.rfc}</p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Hash className="h-5 w-5 text-gray-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-700">Número de Serie</p>
              <p className="text-sm font-mono text-gray-900">{fielInfo.serialNumber}</p>
            </div>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <User className="h-5 w-5 text-gray-400 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-gray-700">Razón Social</p>
            <p className="text-gray-900">{fielInfo.legalName}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start space-x-3">
            <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-700">Válido Desde</p>
              <p className="text-gray-900">
                {format(new Date(fielInfo.validFrom), 'dd/MM/yyyy HH:mm', { locale: es })}
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-700">Válido Hasta</p>
              <p className={`${isExpired ? 'text-red-600' : isExpiringSoon ? 'text-yellow-600' : 'text-gray-900'}`}>
                {format(new Date(fielInfo.validTo), 'dd/MM/yyyy HH:mm', { locale: es })}
              </p>
              {isExpired && (
                <p className="text-xs text-red-500 mt-1">⚠️ Certificado expirado</p>
              )}
              {!isExpired && isExpiringSoon && (
                <p className="text-xs text-yellow-600 mt-1">⚠️ Expira pronto</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Advertencias */}
      {(isExpired || isExpiringSoon) && (
        <div className={`mt-6 p-4 rounded-lg border ${
          isExpired 
            ? 'bg-red-50 border-red-200' 
            : 'bg-yellow-50 border-yellow-200'
        }`}>
          <div className="flex items-start space-x-2">
            <AlertTriangle className={`h-5 w-5 mt-0.5 ${
              isExpired ? 'text-red-500' : 'text-yellow-500'
            }`} />
            <div className={`text-sm ${isExpired ? 'text-red-700' : 'text-yellow-700'}`}>
              <p className="font-medium">
                {isExpired ? 'Certificado Expirado' : 'Certificado por Expirar'}
              </p>
              <p>
                {isExpired 
                  ? 'Este certificado ha expirado y no se puede usar para descargas del SAT.'
                  : 'Este certificado expirará pronto. Considera renovarlo para evitar interrupciones.'
                }
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CertificateInfo;