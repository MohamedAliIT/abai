import React, { createContext, useContext, useState } from 'react';

/* global open/close state */
const ChatCtx = createContext({ open: false, setOpen: () => {} });

export const useChat = () => useContext(ChatCtx);

export function ChatProvider({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <ChatCtx.Provider value={{ open, setOpen }}>
      {children}
    </ChatCtx.Provider>
  );
}
