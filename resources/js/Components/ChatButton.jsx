// resources/js/Components/ChatButton.jsx
import React from 'react';
import { Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useChat } from './ChatContext';

export default function ChatButton() {
  const { open, setOpen } = useChat();

  const dir = document.documentElement.getAttribute('dir') || 'ltr';
  const sideClass = dir === 'rtl' ? 'left-6' : 'right-6';

  return (
    <div className={`fixed bottom-6 ${sideClass} z-[1055]`}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            size="icon"
            className="w-14 h-14 rounded-full shadow-xl bg-gradient-to-r from-blue-600 to-blue-400 hover:from-blue-700 hover:to-blue-500"
            onClick={() => setOpen((o) => !o)}
            aria-label="Chat with our AI"
          >
            <Bot className="w-6 h-6 text-white" />
          </Button>
        </TooltipTrigger>
        {!open && (
          <TooltipContent side="top" align="center" className="bg-white text-blue-600 font-semibold text-sm shadow-md">
            Chat with our AI
          </TooltipContent>
        )}
      </Tooltip>
    </div>
  );
}
