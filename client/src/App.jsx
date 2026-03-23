import { useEffect, useRef, useState } from "react";
import StarField from "./components/StarField";
import Sidebar from "./components/Sidebar";
import MessageBubble from "./components/MessageBubble";
import InputBar from "./components/InputBar";
import WelcomeScreen from "./components/WelcomeScreen";
import { useChat } from "./hooks/useChat";

export default function App() {
  const {
    sessionId,
    messages,
    isLoading,
    error,
    refreshTrigger,
    sendMessage,
    newChat,
    loadSession,
    clearError,
  } = useChat();

  const messagesEndRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (msg) => {
    clearError();
    sendMessage(msg);
  };

  const handleSuggestion = (text) => {
    handleSend(text);
  };

  const hasMessages = messages.length > 0;

  return (
    <>
      <StarField />

      <div className="app">
        <Sidebar
          sessionId={sessionId}
          onNewChat={() => { newChat(); setSidebarOpen(false); }}
          onLoadSession={loadSession}
          onDeleteSession={() => {}}
          refreshTrigger={refreshTrigger}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="main">
          {/* Topbar */}
          <header className="topbar">
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <button
                className="menu-toggle"
                onClick={() => setSidebarOpen((o) => !o)}
                aria-label="Toggle menu"
              >
                ☰
              </button>
              <span className="topbar-title">
                {hasMessages ? "ACTIVE MISSION" : "MISSION BRIEFING"}
              </span>
            </div>
            <span className="topbar-badge">Ask Astroai</span>
          </header>

          {/* Messages */}
          <div className="messages-container">
            {!hasMessages ? (
              <WelcomeScreen onSuggestion={handleSuggestion} />
            ) : (
              <>
                {messages.map((msg, i) => (
                  <MessageBubble
                    key={i}
                    message={msg}
                    isStreaming={isLoading && i === messages.length - 1}
                  />
                ))}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Error Banner */}
          {error && (
            <div className="error-banner">
              <span>⚠️</span>
              <span>{error}</span>
              <button
                onClick={clearError}
                style={{ marginLeft: "auto", background: "none", border: "none", color: "inherit", cursor: "pointer" }}
              >
                ✕
              </button>
            </div>
          )}

          {/* Input */}
          <InputBar onSend={handleSend} isLoading={isLoading} />
        </main>
      </div>
    </>
  );
}
