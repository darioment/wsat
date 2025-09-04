import React, { useState } from 'react';
import { Upload, FileCheck, AlertCircle, Key } from 'lucide-react';
import { satApi } from '../services/api';
import CertificateInfo from './CertificateInfo';

interface CertificateUploadProps {
  onCertificateUploaded: (certificateId: string, rfc: string) => void;
}

const CertificateUpload: React.FC<CertificateUploadProps> = ({ onCertificateUploaded }) => {
  const [certificateFile, setCertificateFile] = useState<File | null>(null);
  const [privateKeyFile, setPrivateKeyFile] = useState<File | null>(null);
  const [rfc, setRfc] = useState('');
  const [password, setPassword] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fielInfo, setFielInfo] = useState<any>(null);
  const [showInfo, setShowInfo] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!certificateFile || !privateKeyFile || !rfc || !password) {
      setError('Todos los campos son obligatorios');
      return;
    }

    setIsUploading(true);
    setError(null);

    const response = await satApi.uploadCertificates(
      certificateFile, 
      privateKeyFile, 
      rfc, 
      password
    );

    if (response.error) {
      setError(response.error);
    } else if (response.data) {
      onCertificateUploaded(response.data.certificateId, rfc, password);
      setFielInfo(response.data.fielInfo);
      setShowInfo(true);
      // Reset form
      setCertificateFile(null);
      setPrivateKeyFile(null);
      setRfc('');
      setPassword('');
    }

    setIsUploading(false);
  };

  if (showInfo && fielInfo) {
    return (
      <CertificateInfo 
        fielInfo={fielInfo}
        onClose={() => {
          setShowInfo(false);
          setFielInfo(null);
        }}
      />
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center space-x-3 mb-6">
        <div className="bg-emerald-100 p-2 rounded-lg">
          <Key className="h-5 w-5 text-emerald-600" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Certificados FIEL</h2>
          <p className="text-sm text-gray-500">Sube tu certificado y llave privada del SAT</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="rfc" className="block text-sm font-medium text-gray-700 mb-2">
            RFC
          </label>
          <input
            type="text"
            id="rfc"
            value={rfc}
            onChange={(e) => setRfc(e.target.value.toUpperCase())}
            placeholder="XAXX010101000"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
            maxLength={13}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="certificate" className="block text-sm font-medium text-gray-700 mb-2">
              Certificado (.cer)
            </label>
            <div className="relative">
              <input
                type="file"
                id="certificate"
                accept=".cer"
                onChange={(e) => setCertificateFile(e.target.files?.[0] || null)}
                className="hidden"
              />
              <label
                htmlFor="certificate"
                className={`flex items-center justify-center w-full px-4 py-3 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                  certificateFile
                    ? 'border-emerald-300 bg-emerald-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                {certificateFile ? (
                  <div className="flex items-center space-x-2 text-emerald-600">
                    <FileCheck className="h-5 w-5" />
                    <span className="text-sm font-medium">{certificateFile.name}</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-gray-500">
                    <Upload className="h-5 w-5" />
                    <span className="text-sm">Seleccionar certificado</span>
                  </div>
                )}
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="privateKey" className="block text-sm font-medium text-gray-700 mb-2">
              Llave Privada (.key)
            </label>
            <div className="relative">
              <input
                type="file"
                id="privateKey"
                accept=".key"
                onChange={(e) => setPrivateKeyFile(e.target.files?.[0] || null)}
                className="hidden"
              />
              <label
                htmlFor="privateKey"
                className={`flex items-center justify-center w-full px-4 py-3 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                  privateKeyFile
                    ? 'border-emerald-300 bg-emerald-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                {privateKeyFile ? (
                  <div className="flex items-center space-x-2 text-emerald-600">
                    <FileCheck className="h-5 w-5" />
                    <span className="text-sm font-medium">{privateKeyFile.name}</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-gray-500">
                    <Upload className="h-5 w-5" />
                    <span className="text-sm">Seleccionar llave privada</span>
                  </div>
                )}
              </label>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
            Contraseña de la Llave Privada
          </label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña de la llave privada"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
          />
        </div>

        {error && (
          <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
            <span className="text-sm text-red-700">{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isUploading || !certificateFile || !privateKeyFile || !rfc || !password}
          className="w-full bg-emerald-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {isUploading ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
              <span>Subiendo certificados...</span>
            </div>
          ) : (
            'Subir Certificados'
          )}
        </button>
      </form>
    </div>
  );
};

export default CertificateUpload;