// resources/js/Layouts/AdminLayout.jsx
import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import clsx from 'clsx';
import { Menu, X } from 'lucide-react';

// shadcn/ui primitives
import { Card, CardContent } from '@/components/ui/card';
import { Separator }         from '@/components/ui/separator';
import { Button }            from '@/components/ui/button';

export default function AdminLayout({ children, title = 'Admin' }) {
  const [open, setOpen]   = useState(false);     // sidebar
  const { post }          = useForm();

  const logout = () => post(route('logout'));

  const nav = [
    { name: 'Dashboard',      href: '/admin' },
    { name: 'Board Members',  href: '/admin/members' },
    { name: 'About',          href: '/admin/about' },
    { name: 'Events',         href: '/admin/events' },
    { name: 'Resources',      href: '/admin/resources' },
    { name: 'Programs',       href: '/admin/programs' },
    { name: 'Join Requests',  href: '/admin/join-requests' },
    { name: 'Footer Links',   href: '/admin/footer-links' },
    { name: 'policies',       href: '/admin/policies' },
    { name: 'FAQs',           href: '/admin/faqs' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-muted/40 text-foreground">
      <Head title={title} />

      {/* ───────── Top-bar ───────── */}
      <Card as="header" className="sticky top-0 z-40 rounded-none shadow">
        <CardContent className="h-14 flex items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* left: burger + heading */}
          <div className="flex items-center gap-4">
            <Button
              size="icon"
              variant="ghost"
              className="md:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
            <h1 className="font-semibold text-lg">{title}</h1>
          </div>

          {/* right: logout */}
          <Button variant="outline" size="sm" onClick={logout}>
            Logout
          </Button>
        </CardContent>
      </Card>

      <div className="flex flex-1">
        {/* ───────── Sidebar ───────── */}
        <Card
          as="aside"
          className={clsx(
            'md:block md:relative w-64 shrink-0 rounded-none border-r shadow-md bg-background',
            open
              ? 'fixed top-14 inset-x-0 h-[calc(100vh-3.5rem)] z-30 overflow-y-auto'
              : 'hidden'
          )}
        >
          <CardContent className="p-6 space-y-6">
            <h2 className="text-2xl font-bold text-blue-600">Admin Panel</h2>
            <Separator />
            <nav className="flex flex-col gap-4">
              {nav.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="text-sm font-medium hover:text-blue-600"
                >
                  {l.name}
                </Link>
              ))}
            </nav>
          </CardContent>
        </Card>

        {/* ───────── Main content ───────── */}
        <main className="flex-1 py-8 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
