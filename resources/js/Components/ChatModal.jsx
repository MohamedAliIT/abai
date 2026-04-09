import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useChat } from './ChatContext.jsx';
import InnerChat from './InnerChat.jsx';

/* -------------------------------------------------------------------------- */
/*                          choose a host for the portal                      */
/* -------------------------------------------------------------------------- */
const portalRoot =
  document.getElementById('chat-portal') || document.body;

/* -------------------------------------------------------------------------- */
/*                               main component                               */
/* -------------------------------------------------------------------------- */
export default function ChatModal() {
  const { open, setOpen } = useChat();

  /* ---------------------- close on ESC key when open ---------------------- */
  useEffect(() => {
    if (!open) return;
    const onEsc = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, setOpen]);

  if (!open) return null; // nothing while closed

  /* ----------------------- RTL-aware anchor position ---------------------- */
  const dir = document.documentElement.getAttribute('dir') || 'ltr';
  const anchorClass = dir === 'rtl' ? 'left-6' : 'right-6';

  /* ----------------------------- portal tree ----------------------------- */
  return createPortal(
    <div className="fixed inset-0 z-[1055] pointer-events-none">
      {/* translucent backdrop */}
      <div
        className="absolute inset-0 bg-black/25 backdrop-blur-sm pointer-events-auto"
        onClick={() => setOpen(false)}
      />

      {/* floating chat card */}
      <div
        className={`absolute bottom-6 ${anchorClass} pointer-events-auto`}
      >
        <InnerChat />
      </div>
    </div>,
    portalRoot
  );
}
