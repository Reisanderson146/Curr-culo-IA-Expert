export interface Attachment {
  inlineData: {
    data: string; // base64
    mimeType: string;
  };
  name?: string; // For UI display
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  attachments?: Attachment[];
  timestamp: number;
}

export enum AppMode {
  CHAT = 'CHAT',
  PREVIEW = 'PREVIEW', // Mobile only toggle
}
