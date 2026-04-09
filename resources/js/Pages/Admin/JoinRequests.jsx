// resources/js/Pages/Admin/JoinRequests.jsx
import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

/* shadcn/ui primitives */
import { Button }                       from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator }         from '@/components/ui/separator';
import { Textarea }                     from '@/components/ui/textarea';
import {
  Dialog, DialogHeader, DialogTitle, DialogContent,
} from '@/components/ui/dialog';
import {
  Mail, User, FileText, CheckCircle, XCircle, Trash2, Plus,
} from 'lucide-react';

/* helpers */
const docs = [
  'passport', 'emirates_id', 'family_book', 'residency_visa',
  'academic', 'fee_proof', 'photo', 'experience', 'other_docs',
];

export default function JoinRequests({ requests }) {
  const [open, setOpen]           = useState(false);
  const [rejectId, setRejectId]   = useState(null);
  const [comment,  setComment]    = useState('');

  /* actions */
  const approve = (id) => router.patch(`/admin/join-requests/${id}/approve`);
  const remove  = (id) => confirm('Delete this request?') &&
                          router.delete(`/admin/join-requests/${id}`);
  const reject  = () => {
    if (!comment.trim()) return alert('Add comment first.');
    router.patch(`/admin/join-requests/${rejectId}/reject`, {
      admin_comment: comment,
    }, { onSuccess: () => { setOpen(false); setComment(''); } });
  };

  /* ui */
  return (
    <AdminLayout title="Join Requests">
      <Card>
        <CardContent className="p-6 space-y-6">
          <h1 className="text-2xl font-semibold text-blue-700">
            Membership Requests
          </h1>

          {requests.length === 0 ? (
            <p className="text-muted-foreground text-center py-16">
              No join requests.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {requests.map((r) => (
                <Card key={r.id} className="border hover:shadow-lg transition">
                  <CardContent className="p-6 flex flex-col h-full gap-6">
                    <div className="space-y-2">
                      <h2 className="text-lg font-bold flex items-center gap-1">
                        <User className="w-4 h-4 text-blue-600" /> {r.name}
                      </h2>
                      <p className="text-sm flex items-center gap-1 text-muted-foreground">
                        <Mail className="w-4 h-4" /> {r.email}
                      </p>
                      <p className="text-sm italic border-l-4 pl-2 border-blue-200 whitespace-pre-wrap">
                        {r.message || '—'}
                      </p>
                      <p className="text-sm">
                        Type: <span className="capitalize font-medium text-blue-700">{r.membership_type}</span>
                      </p>

                      {/* status badge */}
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium
                        ${r.status==='approved' ? 'bg-green-100 text-green-700' :
                          r.status==='rejected' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'}`
                      }>
                        {r.status === 'approved' && <CheckCircle className="w-3 h-3" />}
                        {r.status === 'rejected' && <XCircle className="w-3 h-3" />}
                        {r.status === 'pending'  && <span className="w-2 h-2 bg-yellow-500 rounded-full" />}
                        {r.status}
                      </span>

                      {/* document links */}
                      <Separator />
                      <div className="grid grid-cols-2 gap-1 text-xs">
                        {docs.map((f) =>
                          r[f] && (
                            <a key={f} href={`/${r[f]}`} target="_blank" rel="noopener" className="flex items-center gap-1 text-blue-600 hover:underline">
                              <FileText className="w-4 h-4" /> {f.replace('_', ' ')}
                            </a>
                          )
                        )}
                      </div>
                    </div>

                    {/* actions */}
                    <div className="mt-auto flex flex-col gap-2">
                      {r.status !== 'approved' && (
                        <Button size="sm" className="bg-green-600 hover:bg-green-700"
                          onClick={() => approve(r.id)}>
                          <CheckCircle className="w-4 h-4 me-1" /> Approve
                        </Button>
                      )}

                      {r.status !== 'rejected' && (
                        <Button size="sm" variant="destructive"
                          onClick={() => { setRejectId(r.id); setComment(''); setOpen(true); }}>
                          <XCircle className="w-4 h-4 me-1" /> Reject
                        </Button>
                      )}

                      <Button size="sm" variant="outline" onClick={() => remove(r.id)}>
                        <Trash2 className="w-4 h-4 me-1" /> Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* reject dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Request</DialogTitle>
          </DialogHeader>
          <Textarea
            placeholder="Comment (required)…"
            rows={3}
            value={comment}
            onChange={(e)=>setComment(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={()=>setOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={reject}>Reject</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
