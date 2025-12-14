import React from 'react';
import { Message } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';

interface ChatBubbleProps {
  message: Message;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] ${isUser ? 'bg-[#2d333b] text-white rounded-2xl rounded-tr-sm' : 'bg-transparent text-gray-100'} p-4`}>
        
        {/* Header: Name & Time */}
        <div className="flex items-center gap-2 mb-2 opacity-70 text-xs">
           <span className="font-semibold">{isUser ? 'Você' : 'Especialista em CV'}</span>
           {/* Simple timestamp */}
           <span>{new Date(message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
        </div>

        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {message.attachments.map((att, idx) => (
              <div key={idx} className="bg-gray-700 rounded p-2 flex items-center gap-2 text-xs border border-gray-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path></svg>
                <span className="truncate max-w-[150px]">{att.name || 'Anexo'}</span>
              </div>
            ))}
          </div>
        )}

        {/* Text Content */}
        <div className="text-sm leading-relaxed">
            <MarkdownRenderer content={message.text} />
        </div>
      </div>
    </div>
  );
};
