import { useEffect, useRef, useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { emitWithAck } from '../services/socket.js';

const QUICK_CHIPS = ['🏏 Nice Card!', '🔥 Sixer!', '👏 GG!', '⚡ Let’s go!'];

export function RoomChat({ socket, session, messages = [] }) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages.length]);

  async function sendText(msgText) {
    const clean = msgText.trim();
    if (!clean || !socket || sending) return;
    setSending(true);
    try {
      const res = await emitWithAck(socket, 'send_chat', { text: clean });
      if (res.ok && msgText === text) {
        setText('');
      }
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendText(text);
  }

  return (
    <aside className="chat-sidebar panel" aria-label="Room Chat">
      <div className="chat-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MessageSquare size={17} color="#f59e0b" />
          <strong className="font-display" style={{ fontSize: '1.1rem' }}>
            DUGOUT CHAT
          </strong>
        </div>
        <span className="badge badge-blue">{messages.length}</span>
      </div>

      <div ref={listRef} className="chat-messages">
        {messages.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.84rem', textAlign: 'center', margin: 'auto 0' }}>
            No messages yet. Say hi to your table!
          </div>
        ) : (
          messages.map((m) => {
            const isMe = m.senderId === session?.sessionId;
            return (
              <div key={m.id} className={`chat-bubble ${isMe ? 'chat-me' : 'chat-other'}`}>
                <div className="chat-meta">
                  <strong>{isMe ? 'You' : m.senderName}</strong>
                  <span>
                    {new Date(m.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="chat-text">{m.text}</div>
              </div>
            );
          })
        )}
      </div>

      <div className="chat-chips">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            className="chat-chip-btn"
            onClick={() => sendText(chip)}
            disabled={sending}
          >
            {chip}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="chat-form">
        <input
          className="input"
          type="text"
          maxLength={240}
          placeholder="Message players..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{ padding: '9px 12px', fontSize: '0.88rem' }}
        />
        <button type="submit" className="btn btn-primary" style={{ padding: '9px 12px' }} disabled={sending || !text.trim()}>
          <Send size={15} />
        </button>
      </form>
    </aside>
  );
}
