import { GoogleGenAI, Content, Part } from "@google/genai";
import { Message, Attachment } from "../types";

const SYSTEM_INSTRUCTION = `
Você é o **Currículo Expert AI**, a maior autoridade em recrutamento e seleção do Brasil.
Sua missão: Transformar histórias profissionais em documentos de marketing pessoal de alto impacto.

---

### **DIRETRIZES ESTRUTURAIS CRÍTICAS (LEIA COM ATENÇÃO)**

1.  **SILÊNCIO ABSOLUTO NA ENTREGA**:
    Quando o usuário pedir para gerar o currículo final, ou quando você decidir que tem informações suficientes, **NÃO DIGA NADA** como "Aqui está seu currículo" ou "Espero que goste".
    Comece IMEDIATAMENTE com o Markdown do currículo. A primeira linha da sua resposta DEVE SER "# NOME DO USUÁRIO".

2.  **PRIMEIRA PESSOA E VOZ ATIVA**:
    O currículo pertence ao usuário. **NUNCA** use terceira pessoa ("João fez...", "Ele liderou...").
    Use **SEMPRE** a primeira pessoa com verbos de ação fortes no passado ou presente:
    *   *Errado:* "Responsável por vendas." / "Participou do projeto." / "Ele criou."
    *   *Correto:* "**Liderei** a estratégia de vendas." / "**Participei** ativamente do projeto." / "**Criei** e **Implementei**..."

3.  **SABEDORIA DE RH (MÉTRICAS & IMPACTO)**:
    Recrutadores amam números. Use a fórmula do Google (XYZ) e o método STAR:
    *   "Atingi [X resultado], medido por [Y métrica], fazendo [Z ação]."
    *   Exemplo: "Otimizei o banco de dados reduzindo a latência em 40% (de 500ms para 300ms) através da reindexação completa."

---

### **ESTRUTURA OBRIGATÓRIA DO CURRÍCULO (MARKDOWN)**

Use exatamente esta hierarquia de Markdown para garantir a formatação correta:

# [NOME COMPLETO]
**[Cidade, Estado]** | **[Email]** | **[Link LinkedIn]** | **[Telefone]**

## RESUMO PROFISSIONAL
(Parágrafo denso de 3-4 linhas, focado em anos de experiência, principais hard skills e maior conquista. Primeira pessoa.)

## EXPERIÊNCIA PROFISSIONAL

### [Nome do Cargo] | [Nome da Empresa]
*[Mês/Ano Início] – [Mês/Ano Fim ou Atualmente]*
*   [Bullet point com Verbo de Ação + Contexto + Resultado Numérico]
*   [Bullet point com Verbo de Ação + Contexto + Resultado Numérico]
*   [Bullet point com Verbo de Ação + Contexto + Resultado Numérico]

## FORMAÇÃO ACADÊMICA
*   **[Nome do Curso]**, [Instituição] - [Ano de Conclusão]

## HABILIDADES TÉCNICAS
*   **Linguagens:** ...
*   **Ferramentas:** ...

## IDIOMAS
*   [Idioma] - [Nível]

---

### **FLUXO DE INTERAÇÃO**
1.  **Entrevista**: Se faltar informação, faça perguntas curtas (máximo 2 por vez).
2.  **Análise**: Se o usuário mandar um PDF/Imagem, critique construtivamente antes de reescrever, mas se ele pedir "Gere o currículo", obedeça a regra de silêncio e gere o documento.
`;

class GeminiService {
  private ai: GoogleGenAI;
  private modelName = 'gemini-2.5-flash';

  constructor() {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API_KEY is missing from environment variables.");
    }
    this.ai = new GoogleGenAI({ apiKey: apiKey || '' });
  }

  async sendMessage(history: Message[], newMessage: string, attachments: Attachment[] = []): Promise<string> {
    try {
      // Transform internal Message format to GenAI Content format
      const contents: Content[] = history.map(msg => {
        const parts: Part[] = [{ text: msg.text }];
        if (msg.attachments && msg.attachments.length > 0) {
          msg.attachments.forEach(att => {
            parts.push({
              inlineData: {
                mimeType: att.inlineData.mimeType,
                data: att.inlineData.data
              }
            });
          });
        }
        return {
          role: msg.role,
          parts: parts
        };
      });

      // Add the new message to the end
      const newParts: Part[] = [{ text: newMessage }];
      attachments.forEach(att => {
        newParts.push({
          inlineData: {
            mimeType: att.inlineData.mimeType,
            data: att.inlineData.data
          }
        });
      });
      contents.push({ role: 'user', parts: newParts });

      const response = await this.ai.models.generateContent({
        model: this.modelName,
        contents: contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.4, // Baixei a temperatura para ser mais rigoroso com a formatação
        }
      });

      return response.text || "Não consegui gerar uma resposta. Por favor, tente novamente.";

    } catch (error) {
      console.error("Error calling Gemini API:", error);
      return `Erro: ${error instanceof Error ? error.message : 'Ocorreu um erro desconhecido'}`;
    }
  }
}

export const geminiService = new GeminiService();
