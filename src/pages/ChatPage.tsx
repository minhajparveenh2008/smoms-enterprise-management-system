import { useState } from 'react';
import type { FormEvent } from 'react';

interface ChatMessage {
  id: number;
  sender: string;
  text: string;
}

interface ChatPageProps {
  chatMessages: ChatMessage[];
  onSendMessage?: (message: string) => void;
}

export function ChatPage({ chatMessages, onSendMessage }: ChatPageProps) {
  const [draftMessage, setDraftMessage] = useState('');

  const handleSendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draftMessage.trim()) {
      return;
    }
    onSendMessage?.(draftMessage.trim());
    setDraftMessage('');
  };

  return (
    <div className="card chat-card">
      <div className="page-header">
        <h2>Maintenance Chat</h2>
      </div>
      <div className="chat-list">
        {chatMessages.map(message => (
          <div key={message.id} className="chat-item">
            <strong>{message.sender}:</strong> {message.text}
          </div>
        ))}
      </div>
      <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <input value={draftMessage} onChange={e => setDraftMessage(e.target.value)} placeholder="Type your message" style={{ flex: 1 }} />
        <button className="primary" type="submit">Send</button>
      </form>
    </div>
  );
}
