// resources/js/Pages/Admin/Dashboard.jsx
import AdminLayout       from '@/Layouts/AdminLayout';
import { Link }          from '@inertiajs/react';
import { Card, CardContent } from '@/components/ui/card';
import { Separator }         from '@/components/ui/separator';
import { User, Calendar, BookOpen, Inbox } from 'lucide-react';

export default function Dashboard({ counts = {} }) {
  const features = [
    {
      title: 'Board Members',
      icon:  <User className="w-5 h-5 text-blue-600" />,
      href:  '/admin/members',
      count: counts.members ?? 0,
      desc:  'Manage official board profiles and bios.',
    },
    {
      title: 'Events',
      icon:  <Calendar className="w-5 h-5 text-blue-600" />,
      href:  '/admin/events',
      count: counts.events ?? 0,
      desc:  'Schedule, update, or cancel public events.',
    },
    {
      title: 'Resources',
      icon:  <BookOpen className="w-5 h-5 text-blue-600" />,
      href:  '/admin/resources',
      count: counts.resources ?? 0,
      desc:  'Share useful links and reference materials.',
    },
    {
      title: 'Join Requests',
      icon:  <Inbox className="w-5 h-5 text-blue-600" />,
      href:  '/admin/join-requests',
      count: counts.requests ?? 0,
      desc:  'Review and respond to membership applications.',
    },
  ];

  return (
    <AdminLayout title="Dashboard">
      <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-blue-700 mb-6">
          Welcome, Admin&nbsp;👋
        </h1>
        <p className="text-gray-700 mb-10 text-lg max-w-2xl">
          Use the dashboard to access and manage the association’s administrative
          functions.
        </p>

        {/* feature cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <Card key={f.title} className="hover:shadow-md transition-shadow">
              <Link href={f.href}>
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    {f.icon}
                    <h2 className="text-lg font-semibold text-gray-900">
                      {f.title}&nbsp;
                      <span className="text-blue-600">({f.count})</span>
                    </h2>
                  </div>
                  <Separator />
                  <p className="text-sm text-gray-600">{f.desc}</p>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
