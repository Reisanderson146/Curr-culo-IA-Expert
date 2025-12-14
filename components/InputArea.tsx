import React, { useState, useRef } from 'react';
import { Attachment } from '../types';
import { fileToBase64 } from '../utils';

interface InputAreaProps {
  onSend: (text: string, attachments: Attachment[]) => void;
  isLoading: boolean;
}

export const InputArea: React.FC<InputAreaProps> = ({ onSend, isLoading }) => {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if ((!text.trim() && attachments.length === 0) || isLoading) return;
    onSend(text, attachments);
    setText('');
    setAttachments([]);
    // Reset textarea height
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newAttachments: Attachment[] = [];
      for (let i = 0; i < e.target.files.length; i++) {
        const file = e.target.files[i];
        // Basic validation for images and PDF
        if (file.type.startsWith('image/') || file.type === 'application/pdf') {
          try {
            const base64 = await fileToBase64(file);
            newAttachments.push({
              inlineData: {
                data: base64,
                mimeType: file.type
              },
              name: file.name
            });
          } catch (err) {
            console.error("Falha ao ler arquivo", err);
          }
        } else {
          alert(`Tipo de arquivo ${file.type} não suportado. Por favor envie Imagens ou PDF.`);
        }
      }
      setAttachments(prev => [...prev, ...newAttachments]);
      // Reset input value to allow selecting same file again
      e.target.value = '';
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const autoResize = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    target.style.height = 'auto';
    target.style.height = `${Math.min(target.scrollHeight, 200)}px`;
    setText(target.value);
  };

  return (
    <div className="bg-[#1e232b] border-t border-[#30363d] p-4">
      {/* Attachments Preview */}
      {attachments.length > 0 && (
        <div className="flex gap-2 mb-2 overflow-x-auto pb-2">
          {attachments.map((att, idx) => (
            <div key={idx} className="relative group bg-gray-800 rounded p-2 pr-6 border border-gray-700 flex-shrink-0">
               <span className="text-xs text-gray-300 truncate block max-w-[100px]">{att.name}</span>
               <button 
                onClick={() => removeAttachment(idx)}
                className="absolute top-1 right-1 text-gray-400 hover:text-red-400"
               >
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
               </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-end gap-3 max-w-4xl mx-auto">
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="p-3 text-gray-400 hover:text-primary-400 hover:bg-[#2d333b] rounded-full transition-colors flex-shrink-0"
          title="Anexar PDF ou Imagem"
        >
           <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          onChange={handleFileChange} 
          accept="image/*,application/pdf"
          multiple
        />

        <div className="flex-1 bg-[#0d1117] border border-[#30363d] rounded-2xl flex items-center px-4 py-2 focus-within:ring-2 focus-within:ring-primary-500/50 transition-all">
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={autoResize}
            onKeyDown={handleKeyDown}
            placeholder="Descreva sua experiência, cole o texto do LinkedIn ou peça dicas..."
            className="w-full bg-transparent border-none focus:ring-0 text-gray-200 resize-none max-h-[200px] py-2"
            style={{ minHeight: '24px' }}
          />
        </div>

        <button 
          onClick={handleSend}
          disabled={isLoading || (!text.trim() && attachments.length === 0)}
          className={`p-3 rounded-full flex-shrink-0 transition-all ${
            isLoading || (!text.trim() && attachments.length === 0)
            ? 'bg-[#2d333b] text-gray-500 cursor-not-allowed'
            : 'bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-900/20'
          }`}
        >
            {isLoading ? (
                <svg className="w-6 h-6 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7"></path></svg>
            )}
        </button>
      </div>
    </div>
  );
};
