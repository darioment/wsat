import React from 'react';
import { FileText, Download, Clock, TrendingUp } from 'lucide-react';

interface DashboardProps {
  stats: {
    totalDownloads: number;
    pendingDownloads: number;
    completedDownloads: number;
    totalDocuments: number;
  };
}

const Dashboard: React.FC<DashboardProps> = ({ stats }) => {
  const cards = [
    {
      title: 'Total de Descargas',
      value: stats.totalDownloads.toLocaleString(),
      icon: Download,
      color: 'bg-emerald-500',
      textColor: 'text-emerald-600'
    },
    {
      title: 'Pendientes',
      value: stats.pendingDownloads.toLocaleString(),
      icon: Clock,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600'
    },
    {
      title: 'Completadas',
      value: stats.completedDownloads.toLocaleString(),
      icon: TrendingUp,
      color: 'bg-blue-500',
      textColor: 'text-blue-600'
    },
    {
      title: 'Documentos Descargados',
      value: stats.totalDocuments.toLocaleString(),
      icon: FileText,
      color: 'bg-purple-500',
      textColor: 'text-purple-600'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={index}
            className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              </div>
              <div className={`${card.color} p-3 rounded-lg`}>
                <Icon className="h-6 w-6 text-white" />
              </div>
            </div>
            
            <div className="mt-4 flex items-center">
              <TrendingUp className={`h-4 w-4 ${card.textColor} mr-1`} />
              <span className={`text-sm ${card.textColor} font-medium`}>
                {index === 0 && '+12% este mes'}
                {index === 1 && '3 en cola'}
                {index === 2 && '+8% este mes'}
                {index === 3 && '+24% este mes'}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Dashboard;