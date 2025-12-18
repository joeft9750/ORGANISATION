import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  FileText,
  Receipt,
  CheckSquare,
  Calendar,
  Bell,
  BarChart3,
  Upload,
  Settings,
  Target,
  Clock,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import api from '@/lib/api';
import { DashboardStats } from '@/types';

interface MenuCard {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  to: string;
  color: string;
}

export default function Dashboard() {
  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const res = await api.get('/dashboard/stats');
      return res.data;
    },
  });

  const { data: notificationsData } = useQuery({
    queryKey: ['notifications-count'],
    queryFn: async () => {
      const res = await api.get('/notifications/unread/count');
      return res.data;
    },
  });

  const menuCards: MenuCard[] = [
    {
      title: 'MES DEVIS',
      subtitle: 'MES OBJECTIFS',
      icon: <FileText className="w-16 h-16" />,
      to: '/devis',
      color: 'text-blue-600',
    },
    {
      title: 'MA TO-DO LIST',
      subtitle: 'MES TÂCHES',
      icon: <CheckSquare className="w-16 h-16" />,
      to: '/todo',
      color: 'text-green-600',
    },
    {
      title: 'MES FACTURES',
      subtitle: 'MES PAIEMENTS',
      icon: <Receipt className="w-16 h-16" />,
      to: '/factures',
      color: 'text-purple-600',
    },
    {
      title: 'MES LECTURES',
      subtitle: 'MON CALENDRIER',
      icon: <Calendar className="w-16 h-16" />,
      to: '/calendar',
      color: 'text-orange-600',
    },
    {
      title: 'MES PROJETS',
      subtitle: 'MES STATISTIQUES',
      icon: <BarChart3 className="w-16 h-16" />,
      to: '/dashboard',
      color: 'text-indigo-600',
    },
    {
      title: 'MES NOTIFICATIONS',
      subtitle: 'MES ALERTES',
      icon: <Bell className="w-16 h-16" />,
      to: '/notifications',
      color: 'text-red-600',
    },
    {
      title: 'MES IMPORTS',
      subtitle: 'EXCEL & DONNÉES',
      icon: <Upload className="w-16 h-16" />,
      to: '/import',
      color: 'text-cyan-600',
    },
    {
      title: 'MES PARAMÈTRES',
      subtitle: 'MON PROFIL',
      icon: <Settings className="w-16 h-16" />,
      to: '/settings',
      color: 'text-gray-600',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with brain emoji */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-5xl">🧠</span>
          <h1 className="text-4xl font-bold text-gray-900">2ᵉ CERVEAU</h1>
        </div>
        <p className="text-gray-600 text-sm ml-16">
          Gestion intelligente de votre activité et facturation
        </p>
      </div>

      {/* Quick Stats Banner */}
      {stats && (
        <div className="mb-8 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Devis en cours</p>
                <p className="text-2xl font-bold text-blue-600">{stats.devis_en_cours}</p>
              </div>
              <Target className="w-8 h-8 text-blue-600 opacity-50" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Factures en attente</p>
                <p className="text-2xl font-bold text-orange-600">{stats.factures_attente}</p>
              </div>
              <Clock className="w-8 h-8 text-orange-600 opacity-50" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">À encaisser</p>
                <p className="text-2xl font-bold text-green-600">
                  {new Intl.NumberFormat('fr-FR', {
                    style: 'currency',
                    currency: 'EUR',
                    maximumFractionDigits: 0,
                  }).format(stats.montant_a_encaisser || 0)}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600 opacity-50" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Notifications</p>
                <p className="text-2xl font-bold text-red-600">
                  {notificationsData?.count || 0}
                </p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-600 opacity-50" />
            </div>
          </div>
        </div>
      )}

      {/* Menu Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {menuCards.map((card, index) => (
          <Link
            key={index}
            to={card.to}
            className="group"
          >
            <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 hover:scale-105 h-full flex flex-col items-center justify-center text-center">
              {/* Icon */}
              <div className={`mb-6 ${card.color} opacity-80 group-hover:opacity-100 transition-opacity`}>
                {card.icon}
              </div>

              {/* Title */}
              <h3 className="text-sm font-semibold text-gray-900 mb-1 flex items-center gap-2">
                <span className="text-gray-400">☑</span>
                {card.title}
              </h3>

              {/* Subtitle */}
              {card.subtitle && (
                <p className="text-sm text-gray-500 flex items-center gap-2">
                  <span className="text-gray-400">🎯</span>
                  {card.subtitle}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Activity Section */}
      {stats?.activites_recentes && stats.activites_recentes.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Activité récente</h2>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-100">
            {stats.activites_recentes.slice(0, 5).map((activity, index) => (
              <div
                key={`${activity.type}-${activity.id}`}
                className="p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      activity.type === 'devis' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'
                    }`}>
                      {activity.type === 'devis' ? (
                        <FileText className="w-5 h-5" />
                      ) : (
                        <Receipt className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {activity.numero} - {activity.objet}
                      </p>
                      <p className="text-sm text-gray-500">{activity.clientNom}</p>
                    </div>
                  </div>
                  <div className="text-sm text-gray-400">
                    {new Date(activity.createdAt).toLocaleDateString('fr-FR')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
