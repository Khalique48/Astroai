import ReactMarkdown from "react-markdown";

function TypingIndicator() {
  return (
    <div className="typing-indicator">
      <div className="typing-dot" />
      <div className="typing-dot" />
      <div className="typing-dot" />
    </div>
  );
}

export default function MessageBubble({ message, isStreaming }) {
  const isUser = message.role === "user";
  const isTyping = message.role === "assistant" && message.content === "" && isStreaming;

  return (
    <div className={`message-wrapper ${message.role}`}>
      <div className="message-bubble">
        {!isUser && (
          <div className="message-meta">
            <div className="message-avatar">🛸</div>
            <span className="message-sender">ASTRO_AI</span>
          </div>
        )}

        {isTyping ? (
          <TypingIndicator />
        ) : (
          <div className="message-content">
            {isUser ? (
              <span>{message.content}</span>
            ) : (
              <>
                <ReactMarkdown>{message.content}</ReactMarkdown>
                {isStreaming && <span className="stream-cursor" />}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
