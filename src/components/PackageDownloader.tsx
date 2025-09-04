import React, { useState } from 'react';
import { Package, Download, CheckCircle, AlertCircle, Clock } from 'lucide-react';

interface PackageInfo {
  packageId: string;
  status: 'pending' | 'downloading' | 'completed' | 'failed';
  progress?: number;
  size?: string;
  downloadUrl?: string;
}

interface PackageDownloaderProps {
  requestId: string;
  packageIds: string[];
  onAllPackagesDownloaded?: () => void;
}

const PackageDownloader: React.FC<PackageDownloaderProps> = ({ 
  requestId, 
  packageIds, 
  onAllPackagesDownloaded 
}) => {
  const [packages, setPackages] = useState<PackageInfo[]>(
    packageIds.map(id => ({ packageId: id, status: 'pending' }))
  );
  const [isDownloadingAll, setIsDownloadingAll] = useState(false);

  const downloadPackage = async (packageId: string) => {
    setPackages(prev => prev.map(pkg => 
      pkg.packageId === packageId 
        ? { ...pkg, status: 'downloading', progress: 0 }
        : pkg
    ));

    try {
      // Simular progreso de descarga
      for (let progress = 0; progress <= 100; progress += 10) {
        await new Promise(resolve => setTimeout(resolve, 200));
        setPackages(prev => prev.map(pkg => 
          pkg.packageId === packageId 
            ? { ...pkg, progress }
            : pkg
        ));
      }

      // Marcar como completado
      setPackages(prev => prev.map(pkg => 
        pkg.packageId === packageId 
          ? { 
              ...pkg, 
              status: 'completed', 
              progress: 100,
              downloadUrl: `/api/download-package/${packageId}`,
              size: '2.3 MB'
            }
          : pkg
      ));

    } catch (error) {
      setPackages(prev => prev.map(pkg => 
        pkg.packageId === packageId 
          ? { ...pkg, status: 'failed' }
          : pkg
      ));
    }
  };

  const downloadAllPackages = async () => {
    setIsDownloadingAll(true);
    
    for (const packageId of packageIds) {
      await downloadPackage(packageId);
    }
    
    setIsDownloadingAll(false);
    onAllPackagesDownloaded?.();
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-gray-400" />;
      case 'downloading':
        return <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-emerald-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'text-gray-600 bg-gray-50';
      case 'downloading':
        return 'text-blue-600 bg-blue-50';
      case 'completed':
        return 'text-emerald-600 bg-emerald-50';
      case 'failed':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const completedPackages = packages.filter(pkg => pkg.status === 'completed').length;
  const totalPackages = packages.length;

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="bg-purple-100 p-2 rounded-lg">
            <Package className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Paquetes de Descarga</h3>
            <p className="text-sm text-gray-500">
              {completedPackages} de {totalPackages} paquetes descargados
            </p>
          </div>
        </div>

        <button
          onClick={downloadAllPackages}
          disabled={isDownloadingAll || completedPackages === totalPackages}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {isDownloadingAll ? 'Descargando...' : 'Descargar Todos'}
        </button>
      </div>

      {/* Barra de progreso general */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Progreso General</span>
          <span>{Math.round((completedPackages / totalPackages) * 100)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-purple-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(completedPackages / totalPackages) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Lista de paquetes */}
      <div className="space-y-3">
        {packages.map((pkg) => (
          <div
            key={pkg.packageId}
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {getStatusIcon(pkg.status)}
                <div>
                  <p className="font-medium text-gray-900">
                    Paquete {pkg.packageId.slice(-8)}
                  </p>
                  <p className="text-sm text-gray-500">
                    {pkg.size && `Tamaño: ${pkg.size}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(pkg.status)}`}>
                  {pkg.status === 'pending' && 'Pendiente'}
                  {pkg.status === 'downloading' && 'Descargando'}
                  {pkg.status === 'completed' && 'Completado'}
                  {pkg.status === 'failed' && 'Error'}
                </span>

                {pkg.status === 'completed' && pkg.downloadUrl && (
                  <a
                    href={pkg.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-600 text-white px-3 py-1 rounded text-sm hover:bg-emerald-700 transition-colors"
                  >
                    Descargar
                  </a>
                )}

                {pkg.status === 'pending' && (
                  <button
                    onClick={() => downloadPackage(pkg.packageId)}
                    className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                  >
                    Descargar
                  </button>
                )}
              </div>
            </div>

            {/* Barra de progreso individual */}
            {pkg.status === 'downloading' && pkg.progress !== undefined && (
              <div className="mt-3">
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div 
                    className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${pkg.progress}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Información adicional */}
      <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
        <p className="text-sm text-gray-600">
          <strong>Nota:</strong> Cada paquete contiene un archivo ZIP con los XMLs correspondientes. 
          Los archivos están organizados por fecha y tipo de comprobante.
        </p>
      </div>
    </div>
  );
};

export default PackageDownloader;