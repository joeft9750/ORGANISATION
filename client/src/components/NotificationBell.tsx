import { Bell } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export default function NotificationBell() {
  const { data } = useQuery({
    queryKey: ['notifications-count'],
    queryFn: async () => {
      const res = await api.get('/notifications/unread/count');
      return res.data;
    },
    refetchInterval: 30000, // Refresh every 30s
  });

  const count = data?.count || 0;

  return (
    <div className="relative">
      <button className="text-gray-200 hover:text-white p-2 rounded-md hover:bg-primary-dark transition-colors">
        <Bell className="h-5 w-5" />
        {count > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-500 rounded-full">
            {count}
          </span>
        )}
      </button>
    </div>
  );
}
