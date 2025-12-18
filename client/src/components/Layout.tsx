import { Outlet, NavLink } from 'react-router-dom';
import { Home, FileText, Receipt, CheckSquare, Calendar, Settings, Upload, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import NotificationBell from './NotificationBell';

export default function Layout() {
  const { user, logout } = useAuthStore();

  const navigation = [
    { name: 'Dashboard', href: '/', icon: Home },
    { name: 'Devis', href: '/devis', icon: FileText },
    { name: 'Factures', href: '/factures', icon: Receipt },
    { name: 'To-Do', href: '/todo', icon: CheckSquare },
    { name: 'Calendrier', href: '/calendar', icon: Calendar },
    { name: 'Import', href: '/import', icon: Upload },
    { name: 'Paramètres', href: '/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-primary shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <h1 className="text-xl font-bold text-white">Gestion Facturation</h1>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-4">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.name}
                      to={item.href}
                      end={item.href === '/'}
                      className={({ isActive }) =>
                        `inline-flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                          isActive
                            ? 'bg-primary-dark text-white'
                            : 'text-gray-200 hover:bg-primary-dark hover:text-white'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      {item.name}
                    </NavLink>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <NotificationBell />
              <div className="text-sm text-white">
                {user?.prenom} {user?.nom}
              </div>
              <button
                onClick={logout}
                className="text-gray-200 hover:text-white p-2 rounded-md hover:bg-primary-dark transition-colors"
                title="Déconnexion"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}
