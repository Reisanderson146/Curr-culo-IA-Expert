import React, { useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Declare html2pdf global to avoid TS errors
declare const html2pdf: any;

interface ResumePreviewProps {
  messages: { role: string, text: string }[];
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({ messages }) => {
  const resumeRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  // Logic to find and CLEAN the resume content
  const resumeContent = useMemo(() => {
    const modelMessages = messages.filter(m => m.role === 'model');
    if (modelMessages.length === 0) return null;
    
    const reversed = [...modelMessages].reverse();
    // Look for a message that contains a clear Markdown Header level 1 or 2
    const candidateMessage = reversed.find(m => m.text.includes('# ') || m.text.includes('## '));
    
    if (!candidateMessage) return null;

    let text = candidateMessage.text;

    // CLEANER: If the AI disobeyed and added "Here is the resume...", we cut it.
    // We look for the first occurrence of "# " (H1 Name) or "## " (Section)
    const firstHeaderIndex = text.search(/^#\s/m); // Regex for start of line H1
    if (firstHeaderIndex !== -1) {
      return text.substring(firstHeaderIndex);
    }
    
    // Fallback if no H1, try H2
    const secondHeaderIndex = text.search(/^##\s/m);
    if (secondHeaderIndex !== -1) {
       return text.substring(secondHeaderIndex);
    }

    return text;
  }, [messages]);

  const handleDownload = async () => {
    if (!resumeRef.current) return;

    setIsDownloading(true);

    const element = resumeRef.current;
    
    // Configuration for multi-page support
    const opt = {
      margin:       [10, 10, 12, 10], // Margem ajustada
      filename:     'meu-curriculo-expert.pdf',
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { 
        scale: 2, 
        useCORS: true, 
        scrollY: 0, 
        letterRendering: true,
        windowHeight: element.scrollHeight 
      },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
      // Configuração CRÍTICA:
      // 'avoid': Lista exaustiva de seletores para evitar quebra interna.
      // O html2pdf moverá o elemento inteiro para a próxima página se ele for cortado.
      pagebreak:    { 
        mode: ['css', 'legacy'], 
        before: [], 
        after: [], 
        avoid: ['h2', 'h3', 'ul', 'li', '.resume-h2', '.resume-h3', '.resume-ul', '.resume-li'] 
      } 
    };

    try {
      // Use the global html2pdf library
      if (typeof html2pdf !== 'undefined') {
        await html2pdf().set(opt).from(element).save();
      } else {
        alert("Biblioteca de PDF ainda carregando. Tente novamente em alguns segundos.");
      }
    } catch (err) {
      console.error("Erro ao gerar PDF", err);
      alert("Houve um erro ao gerar o PDF. Tente novamente.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full">
      {/* Header moved inside component for better control */}
      <div className="h-14 border-b border-[#30363d] flex items-center justify-between px-6 bg-[#161b22] flex-shrink-0">
          <span className="text-sm font-semibold text-gray-300">Visualização do Documento</span>
          <div className="flex gap-2">
            <button 
              onClick={handleDownload}
              disabled={!resumeContent || isDownloading}
              className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                resumeContent && !isDownloading
                ? 'bg-primary-600 hover:bg-primary-500 text-white' 
                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
              }`} 
              title="Baixar PDF"
            >
              {isDownloading ? (
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
              )}
              {isDownloading ? 'Gerando...' : 'Baixar PDF'}
            </button>
          </div>
      </div>

      {/* Scrollable Area */}
      <div className="flex-1 overflow-y-auto bg-[#252a33] p-6 lg:p-10 flex justify-center">
        {!resumeContent ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 text-center p-4">
            <svg className="w-16 h-16 mb-4 opacity-20" fill="currentColor" viewBox="0 0 24 24">
              <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
            </svg>
            <p>O currículo gerado aparecerá aqui</p>
          </div>
        ) : (
          /* Resume Paper Div - This is what gets printed */
          <div ref={resumeRef} id="resume-content" className="bg-white shadow-xl rounded-sm resume-paper w-[210mm] min-h-[297mm] p-[15mm] md:p-[20mm] text-left">
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              components={{
                // Usando classes CSS estritas definidas no index.html para garantir consistência total
                h1: ({node, ...props}) => <h1 className="resume-h1" {...props} />,
                h2: ({node, ...props}) => <h2 className="resume-h2" {...props} />,
                h3: ({node, ...props}) => <h3 className="resume-h3" {...props} />,
                ul: ({node, ...props}) => <ul className="resume-ul" {...props} />,
                li: ({node, ...props}) => <li className="resume-li" {...props} />,
                p: ({node, ...props}) => <p className="resume-p" {...props} />,
                strong: ({node, ...props}) => <strong className="resume-strong" {...props} />,
                em: ({node, ...props}) => <em className="resume-em" {...props} />,
                hr: ({node, ...props}) => <hr className="resume-hr" {...props} />,
              }}
            >
              {resumeContent}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
};