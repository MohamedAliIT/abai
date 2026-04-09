// resources/js/Pages/Admin/Events.jsx
import React, { useState, useRef } from 'react';
import { router, usePage } from '@inertiajs/react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogHeader, DialogTitle, DialogContent,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import AdminLayout from '@/Layouts/AdminLayout';

const PLATFORMS = [
  { key: 'zoom',  label: 'Zoom' },
  { key: 'teams', label: 'Microsoft Teams' },
  { key: 'meet',  label: 'Google Meet' },
  { key: 'webex', label: 'Webex' },
  { key: 'custom',label: 'Custom' },
];

export default function Events({ events }) {
  const { errors = {} } = usePage().props;

  const fcEvents = events.map((e) => ({
    id: String(e.id),
    title: e.title?.en || '—',
    start: e.date_time,
    extendedProps: { raw: e },
  }));

  const empty = {
    id: null,
    title_en: '',
    title_ar: '',
    agenda_en: '',
    agenda_ar: '',
    date_time: '',
    image: null,

    mode: 'online',          // online | onsite | mixed
    platform: 'zoom',        // zoom | teams | meet | webex | custom
    join_url: '',
    venue: '',
    city: '',
  };

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const fileRef = useRef();

  const openCreate = (dateStr) => {
    setForm({ ...empty, date_time: dateStr.slice(0, 16) });
    setOpen(true);
  };

  const openEdit = (raw) => {
    setForm({
      id: raw.id,
      title_en: raw.title?.en || '',
      title_ar: raw.title?.ar || '',
      agenda_en: raw.agenda?.en || '',
      agenda_ar: raw.agenda?.ar || '',
      date_time: raw.date_time?.slice(0, 16) || '',
      image: null,

      mode: raw.mode || 'online',
      platform: raw.platform || 'zoom',
      join_url: raw.join_url || '',
      venue: raw.venue || '',
      city: raw.city || '',
    });
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setForm(empty);
    fileRef.current && (fileRef.current.value = '');
  };

  const submit = (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('date_time', form.date_time);
    fd.append('title[en]', form.title_en);
    fd.append('title[ar]', form.title_ar);
    fd.append('agenda[en]', form.agenda_en);
    fd.append('agenda[ar]', form.agenda_ar);
    fd.append('mode', form.mode);
    if (form.mode !== 'onsite') {
      fd.append('platform', form.platform);
      fd.append('join_url', form.join_url);
    }
    if (form.mode !== 'online') {
      fd.append('venue', form.venue);
      fd.append('city', form.city);
    }
    if (form.image) fd.append('image', form.image);

    const url = form.id ? `/admin/events/${form.id}` : '/admin/events';
    router.post(url, fd, {
      method: 'post',
      forceFormData: true,
      onSuccess: close,
    });
  };

  const del = (id) => {
    if (confirm('Delete this event?')) router.delete(`/admin/events/${id}`);
  };

  const isOnline = form.mode === 'online' || form.mode === 'mixed';
  const isOnsite = form.mode === 'onsite' || form.mode === 'mixed';

  return (
    <AdminLayout title="Events Calendar">
      <Card>
        <CardContent className="p-6 space-y-6">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            height="auto"
            events={fcEvents}
            headerToolbar={{ start: 'prev,next today', center: 'title', end: 'dayGridMonth,timeGridWeek' }}
            dateClick={(info) => openCreate(info.dateStr)}
            eventClick={(info) => openEdit(info.event.extendedProps.raw)}
            dayMaxEvents
          />
        </CardContent>
      </Card>

      {/* modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{form.id ? 'Edit Event' : 'Create Event'}</DialogTitle>
          </DialogHeader>

          <form onSubmit={submit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Input placeholder="Title (EN)" value={form.title_en} onChange={(e) => setForm({ ...form, title_en: e.target.value })} required />
              <Input placeholder="العنوان (AR)" dir="rtl" value={form.title_ar} onChange={(e) => setForm({ ...form, title_ar: e.target.value })} required />
            </div>

            <Input type="datetime-local" value={form.date_time} onChange={(e) => setForm({ ...form, date_time: e.target.value })} required />

            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium">Mode</label>
                <select
                  className="w-full border rounded-md h-10 px-3"
                  value={form.mode}
                  onChange={(e) => setForm({ ...form, mode: e.target.value })}
                >
                  <option value="online">Online</option>
                  <option value="onsite">On-site</option>
                  <option value="mixed">Mixed</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">Platform</label>
                <select
                  className="w-full border rounded-md h-10 px-3"
                  value={form.platform}
                  onChange={(e) => setForm({ ...form, platform: e.target.value })}
                  disabled={!isOnline}
                >
                  {PLATFORMS.map(p => <option key={p.key} value={p.key}>{p.label}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">Join URL</label>
                <Input
                  type="url"
                  placeholder="https://…"
                  value={form.join_url}
                  onChange={(e) => setForm({ ...form, join_url: e.target.value })}
                  disabled={!isOnline}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium">Venue</label>
                <Input
                  placeholder="Hall / Building / Address"
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  disabled={!isOnsite}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">City</label>
                <Input
                  placeholder="Abu Dhabi, Dubai …"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  disabled={!isOnsite}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Textarea placeholder="Agenda (EN)" rows={3} value={form.agenda_en} onChange={(e) => setForm({ ...form, agenda_en: e.target.value })} />
              <Textarea placeholder="جدول الأعمال (AR)" dir="rtl" rows={3} value={form.agenda_ar} onChange={(e) => setForm({ ...form, agenda_ar: e.target.value })} />
            </div>

            <Input type="file" accept="image/*" ref={fileRef} onChange={(e) => setForm({ ...form, image: e.target.files[0] })} />

            <div className="flex justify-between items-center pt-2">
              {form.id && (
                <Button type="button" variant="destructive" onClick={() => del(form.id)}>
                  Delete
                </Button>
              )}
              <Button type="submit">{form.id ? 'Update' : 'Create'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
