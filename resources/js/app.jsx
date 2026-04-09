// resources/js/app.jsx
import '../css/app.css';
import './bootstrap';

import { createRoot } from 'react-dom/client';
import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';

// ─── context + UI ──────────────────────────────────────────
import { ChatProvider }   from './Components/ChatContext.jsx';
import ChatModal          from './Components/ChatModal.jsx';
import ChatButton         from './Components/ChatButton.jsx';

// shadcn providers (generate with `npx shadcn add tooltip sheet` if missing)
import { TooltipProvider } from '@/components/ui/tooltip';
// import { SheetProvider }   from '@/components/ui/sheet'; // ← only if you generated one

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
  title: title => `${title} - ${appName}`,

  resolve: name =>
    resolvePageComponent(
      `./Pages/${name}.jsx`,
      import.meta.glob('./Pages/**/*.jsx')
    ),

  setup({ el, App, props }) {
    /* ── RTL/LTR on page change ──────────────────────────── */
    const setDir = locale =>
      document.documentElement.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');

    setDir(props.initialPage.props.locale);
    router.on('navigate', ({ detail }) => setDir(detail.page.props.locale));

    /* ── mount ───────────────────────────────────────────── */
    createRoot(el).render(
      <TooltipProvider delayDuration={0}>
        {/* If you *did* add a SheetProvider, unwrap the next two lines  */}
        {/* <SheetProvider> */}
          <ChatProvider>
            <App {...props} />

            {/* global chat UI */}
            <ChatModal />
            <ChatButton />
          </ChatProvider>
        {/* </SheetProvider> */}
      </TooltipProvider>
    );
  },

  progress: { color: '#4B5563' },
});
