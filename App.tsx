import React, { useState, useEffect, useRef } from 'react';
import { generateId } from './utils';
import { Message, Attachment, AppMode } from './types';
import { geminiService } from './services/geminiService';
import { ChatBubble } from './components/ChatBubble';
import { InputArea } from './components/InputArea';
import { ResumePreview } from './components/ResumePreview';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: "Olá! Sou o **Currículo Expert AI**. \n\nEstou aqui para criar um currículo incrível para você, melhorar seu CV atual ou importar dados do seu LinkedIn (via PDF ou texto). \n\n**Como começar:**\n- Anexe seu Currículo atual (PDF/Imagem)\n- Cole o texto do seu perfil do LinkedIn\n- Apenas digite *\"Me ajude a criar meu currículo\"* para iniciarmos uma entrevista.",
      timestamp: Date.now()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [mobileMode, setMobileMode] = useState<AppMode>(AppMode.CHAT);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (text: string, attachments: Attachment[]) => {
    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      text,
      attachments,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const responseText = await geminiService.sendMessage(messages, text, attachments);
      
      const aiMsg: Message = {
        id: generateId(),
        role: 'model',
        text: responseText,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, aiMsg]);

    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: generateId(),
        role: 'model',
        text: "Encontrei um erro ao processar sua solicitação. Por favor, tente novamente.",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0d1117] text-white">
      
      {/* Sidebar / Left Context Area */}
      <div className="hidden lg:flex flex-col w-64 border-r border-[#30363d] bg-[#010409]">
        <div className="p-5 border-b border-[#30363d] flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-purple-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg">
            CV
          </div>
          <h1 className="font-semibold text-lg tracking-tight">Expert AI</h1>
        </div>
        <div className="p-4 space-y-4">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Instruções</div>
          <div className="text-sm text-gray-400 space-y-3 leading-relaxed">
            <p>1. <span className="text-primary-400 font-medium">LinkedIn:</span> Exporte seu perfil para PDF ou copie todo o texto e cole aqui.</p>
            <p>2. <span className="text-primary-400 font-medium">Currículo Existente:</span> Envie um PDF ou Imagem do seu CV para análise.</p>
            <p>3. <span className="text-primary-400 font-medium">Entrevista:</span> Posso te fazer perguntas para criarmos do zero.</p>
          </div>
        </div>
        <div className="mt-auto p-4 border-t border-[#30363d] text-xs text-gray-600">
           Powered by Gemini 2.5
        </div>
      </div>

      {/* Main Chat Area */}
      <div className={`flex flex-col flex-1 h-full relative transition-all duration-300 ${mobileMode === AppMode.PREVIEW ? 'hidden md:flex' : 'flex'}`}>
        
        {/* Mobile Header */}
        <div className="lg:hidden p-4 border-b border-[#30363d] flex justify-between items-center bg-[#161b22]">
           <div className="font-bold">Currículo Expert AI</div>
           <button 
             onClick={() => setMobileMode(mobileMode === AppMode.CHAT ? AppMode.PREVIEW : AppMode.CHAT)}
             className="text-xs bg-primary-600 px-3 py-1 rounded text-white"
           >
             {mobileMode === AppMode.CHAT ? 'Ver Currículo' : 'Voltar ao Chat'}
           </button>
        </div>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-8 space-y-2">
           {messages.map((msg) => (
             <ChatBubble key={msg.id} message={msg} />
           ))}
           {isLoading && (
             <div className="flex justify-start w-full mb-6">
                <div className="flex items-center gap-2 p-4 text-gray-400 text-sm">
                   <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce"></span>
                   <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></span>
                   <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></span>
                   <span className="ml-2">Analisando...</span>
                </div>
             </div>
           )}
           <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <InputArea onSend={handleSendMessage} isLoading={isLoading} />
      </div>

      {/* Preview Pane */}
      <div className={`
        ${mobileMode === AppMode.PREVIEW ? 'flex' : 'hidden'} 
        lg:flex flex-col w-full lg:w-[45%] border-l border-[#30363d] bg-[#0d1117] relative
      `}>
         {/* Resume Preview handles its own header now */}
         <ResumePreview messages={messages} />
      </div>

    </div>
  );
};

export default App;
