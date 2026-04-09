/* resources/js/Layouts/PublicLayout.jsx */
import { useEffect, useRef, useState } from 'react';
import { Head } from '@inertiajs/react';
import useExternalScript from '@/hooks/useExternalScript';

export default function PublicLayout({ children }) {
  const footerRef  = useRef(null);
  const [showChat, setShowChat] = useState(false);

  /* -- trigger once the footer is ~200 px away -- */
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setShowChat(true),
      { root: null, rootMargin: '200px' }
    );
    if (footerRef.current) io.observe(footerRef.current);
    return () => io.disconnect();
  }, []);

  // /* inject the live-chat script when showChat === true */
  // useExternalScript({
  //   src: 'https://cdn.pulse.is/livechat/loader.js',
  //   attrs: { 'data-live-chat-id': '6835cc536ef6a5b15d0d162d' },
  //   trigger: showChat,
  // });

  return (
    <>
      <Head title="…" />
      {children}

      {/* ------------- FOOTER ------------- */}
      <footer ref={footerRef} className="bg-gray-900 text-gray-400">
        {/* …your footer markup… */}
      </footer>
    </>
  );
}
