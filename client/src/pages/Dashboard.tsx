import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { DashboardStats } from '@/types';
import { formatCurrency, formatDate } from '@/utils';
import { FileText, Receipt, Euro, Calendar } from 'lucide-react';

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const res = await api.get('/dashboard/stats');
      return res.data;
    },
  });

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={<FileText className="h-8 w-8 text-blue-500" />}
          label="Devis en cours"
          value={stats?.devis_en_cours || 0}
        />
        <StatCard
          icon={<Receipt className="h-8 w-8 text-orange-500" />}
          label="Factures en attente"
          value={stats?.factures_attente || 0}
        />
        <StatCard
          icon={<Euro className="h-8 w-8 text-green-500" />}
          label="À encaisser"
          value={formatCurrency(stats?.montant_a_encaisser || 0)}
        />
        <StatCard
          icon={<Calendar className="h-8 w-8 text-purple-500" />}
          label="Prochaine échéance"
          value={stats?.prochaine_echeance ? formatDate(stats.prochaine_echeance.date) : 'Aucune'}
        />
      </div>

      {/* Recent Activity */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Activité récente</h2>
        {stats?.activites_recentes && stats.activites_recentes.length > 0 ? (
          <div className="space-y-3">
            {stats.activites_recentes.map((activity) => (
              <div
                key={`${activity.type}-${activity.id}`}
                className="flex items-center justify-between py-3 border-b last:border-b-0"
              >
                <div>
                  <div className="font-medium">
                    {activity.type === 'devis' ? '📄' : '💰'} {activity.numero} - {activity.objet}
                  </div>
                  <div className="text-sm text-gray-500">{activity.clientNom}</div>
                </div>
                <div className="text-sm text-gray-500">{formatDate(activity.createdAt)}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">Aucune activité récente</p>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div>{icon}</div>
      </div>
    </div>
  );
}
