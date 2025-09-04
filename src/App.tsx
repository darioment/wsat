import React, { useState } from 'react';
import Header from './components/Header';
import CertificateUpload from './components/CertificateUpload';
import DownloadForm from './components/DownloadForm';
import DownloadStatus from './components/DownloadStatus';
import DownloadHistory from './components/DownloadHistory';
import Dashboard from './components/Dashboard';

function App() {
  const [certificateId, setCertificateId] = useState<string | null>(null);
  const [rfc, setRfc] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [currentRequestId, setCurrentRequestId] = useState<string | null>(null);

  // Datos simulados para el dashboard
  const dashboardStats = {
    totalDownloads: 156,
    pendingDownloads: 3,
    completedDownloads: 142,
    totalDocuments: 15420
  };

  const handleCertificateUploaded = (certId: string, userRfc: string, userPassword: string) => {
    setCertificateId(certId);
    setRfc(userRfc);
    setPassword(userPassword);
  };

  const handleDownloadRequested = (requestId: string) => {
    setCurrentRequestId(requestId);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Portal de Descarga Masiva
          </h1>
          <p className="text-lg text-gray-600">
            Descarga masiva de comprobantes fiscales digitales del SAT
          </p>
        </div>

        {/* Dashboard */}
        <Dashboard stats={dashboardStats} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            {/* Subida de Certificados */}
            <CertificateUpload onCertificateUploaded={handleCertificateUploaded} />
            
            {/* Formulario de Descarga */}
            {certificateId && (
              <DownloadForm
                rfc={rfc}
                certificateId={certificateId}
                password={password}
                onDownloadRequested={handleDownloadRequested}
              />
            )}
          </div>

          <div className="space-y-6">
            {/* Estado de Descarga Actual */}
            {currentRequestId && (
              <DownloadStatus requestId={currentRequestId} />
            )}
            
            {/* Historial de Descargas */}
            <DownloadHistory />
          </div>
        </div>

        {/* Información adicional */}
        <div className="mt-12 bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Información Importante</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-600">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Requisitos</h4>
              <ul className="space-y-1">
                <li>• Certificado FIEL vigente (.cer)</li>
                <li>• Llave privada FIEL (.key)</li>
                <li>• Contraseña de la llave privada</li>
                <li>• RFC activo ante el SAT</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Límites</h4>
              <ul className="space-y-1">
                <li>• Máximo 31 días por solicitud</li>
                <li>• Archivos disponibles por 48 horas</li>
                <li>• Máximo 10 solicitudes simultáneas</li>
                <li>• Horario de servicio: 6:00 - 22:00 hrs</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;