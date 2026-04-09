// resources/js/Components/InnerChat.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useChat } from './ChatContext';
import {
  Card,
  CardContent,
  CardHeader,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Loader2, SendHorizonal, X } from 'lucide-react';

/* ---------------- fetch helpers (unchanged) ---------------- */
const req = async (method, url, body) => {
  const csrf = document.querySelector('meta[name="csrf-token"]')?.content ?? '';
  const opts = {
    method,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'X-CSRF-TOKEN': csrf,
    },
  };
  if (method !== 'GET') {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body || {});
  }
  const res = await fetch(url, opts);
  const json = await res.clone().json().catch(() => null);
  if (res.ok) return json ?? {};
  const msg = json?.errors ? Object.values(json.errors)[0][0] : json?.message || (await res.text());
  throw new Error(msg || 'Unknown error');
};
const getJSON = (u) => req('GET', u);
const postJSON = (u, p) => req('POST', u, p);

/* ----------------------------------------------------------- */
export default function InnerChat() {
  const { setOpen } = useChat();
  const bodyRef = useRef(null);
  const [auth, setAuth] = useState(false);
  const [busy, setBusy] = useState(true);
  const [msgs, setMsgs] = useState([]);

  /* history */
  useEffect(() => {
    (async () => {
      try {
        const { auth: ok, messages } = await getJSON('/chatbot/history');
        if (ok) {
          setAuth(true);
          setMsgs(messages);
        }
      } catch {/* ignore */}
      setBusy(false);
    })();
  }, []);

  /* autoscroll */
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs]);

  /* send */
  const send = async (text) => {
    const userMsg = text.trim();
    if (!userMsg) return;
    setMsgs((m) => [...m, { is_bot: false, content: userMsg }]);
    try {
      const { response } = await postJSON('/chatbot', { message: userMsg });
      setMsgs((m) => [...m, { is_bot: true, content: response }]);
    } catch (err) {
      alert(err.message);
    }
  };

  /* logout */
  const logout = async () => {
    try {
      await postJSON('/chatbot/logout');
      setAuth(false);
      setMsgs([]);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <Card className="w-80 rounded-2xl shadow-xl animate-in fade-in slide-in-from-bottom-5 duration-200">
      <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-t-2xl flex justify-between items-center py-3 px-4">
        <span className="font-semibold">Virtual Assistant</span>
        <div className="flex gap-2 items-center">
          {auth && (
            <Button size="xs" variant="secondary" onClick={logout} className="text-blue-600">
              Logout
            </Button>
          )}
          <Button size="icon" variant="ghost" onClick={() => setOpen(false)} className="text-white">
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-4 bg-muted rounded-b-2xl">
        {busy ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          </div>
        ) : auth ? (
          <ChatPane msgs={msgs} bodyRef={bodyRef} onSend={send} />
        ) : (
          <AuthTabs onSuccess={() => setAuth(true)} />
        )}
      </CardContent>
    </Card>
  );
}

/* ---------------- Chat ---------------- */
function ChatPane({ msgs, bodyRef, onSend }) {
  const [val, setVal] = useState('');
  return (
    <div className="space-y-3">
      <ScrollArea ref={bodyRef} className="h-60 pr-2">
        {msgs.map((m, i) => (
          <div key={i} className={`mb-2 ${m.is_bot ? 'text-start' : 'text-end'}`}>
            <span className={`whitespace-pre-wrap break-words inline-block px-3 py-2 rounded-xl text-sm leading-relaxed ${m.is_bot ? 'bg-gray-200 text-gray-800' : 'bg-blue-600 text-white'}`}>
              {m.content}
            </span>
          </div>
        ))}
      </ScrollArea>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSend(val);
          setVal('');
        }}
        className="flex gap-2"
      >
        <Textarea
          rows={1}
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder="Type your message…"
          className="flex-1 resize-none"
        />
        <Button type="submit" size="icon" disabled={!val.trim()}>
          <SendHorizonal className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}

/* ---------------- Auth ---------------- */
function AuthTabs({ onSuccess }) {
  const [tab, setTab] = useState('login');
  const [login, setLogin] = useState({ email: '', password: '' });
  const [reg, setReg] = useState({ name: '', email: '', password: '', password_confirmation: '', accept_policy: false });

  const submit = async (mode) => {
    try {
      mode === 'login'
        ? await postJSON('/chatbot/login', login)
        : await postJSON('/chatbot/register', { ...reg, accept_policy: reg.accept_policy ? 1 : 0 });
      onSuccess();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <Tabs value={tab} onValueChange={setTab} className="w-full">
      <TabsList className="grid grid-cols-2 mb-4">
        <TabsTrigger value="login">Login</TabsTrigger>
        <TabsTrigger value="register">Register</TabsTrigger>
      </TabsList>

      <TabsContent value="login">
        <form onSubmit={(e) => { e.preventDefault(); submit('login'); }} className="space-y-3">
          <Input type="email" placeholder="Email" value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} required />
          <Input type="password" placeholder="Password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} required />
          <Button className="w-full">Login</Button>
        </form>
      </TabsContent>

      <TabsContent value="register">
        <form onSubmit={(e) => { e.preventDefault(); submit('register'); }} className="space-y-3">
          <Input placeholder="Name" value={reg.name} onChange={(e) => setReg({ ...reg, name: e.target.value })} required />
          <Input type="email" placeholder="Email" value={reg.email} onChange={(e) => setReg({ ...reg, email: e.target.value })} required />
          <Input type="password" placeholder="Password" value={reg.password} onChange={(e) => setReg({ ...reg, password: e.target.value })} required />
          <Input type="password" placeholder="Confirm Password" value={reg.password_confirmation} onChange={(e) => setReg({ ...reg, password_confirmation: e.target.value })} required />
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={reg.accept_policy} onChange={(e) => setReg({ ...reg, accept_policy: e.target.checked })} className="w-4 h-4" />
            I accept the <a href="/privacy-policy" target="_blank" className="text-blue-600 underline">Privacy Policy</a>
          </label>
          <Button className="w-full">Register</Button>
        </form>
      </TabsContent>
    </Tabs>
  );
}
