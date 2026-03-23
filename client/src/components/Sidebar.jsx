import { useEffect, useState } from "react";

export default function Sidebar({
  sessionId,
  onNewChat,
  onLoadSession,
  onDeleteSession,
  refreshTrigger,
  isOpen,
  onClose,
}) {
  const [sessions, setSessions] = useState([]);

  const fetchSessions = async () => {
    try {
      const res = await fetch("/api/chat/sessions");
      const data = await res.json();
      setSessions(data.sessions || []);
    } catch (err) {
      // Silently fail if no DB
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [refreshTrigger]);

  const handleDelete = async (e, sid) => {
    e.stopPropagation();
    try {
      await fetch(`/api/chat/session/${sid}`, { method: "DELETE" });
      setSessions((prev) => prev.filter((s) => s.sessionId !== sid));
      if (sid === sessionId) onNewChat();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      {isOpen && <div className="mobile-overlay" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo">
            <div className="logo-icon">🛸</div>
            <span className="logo-text">AstroAI</span>
          </div>
          <button className="new-chat-btn" onClick={onNewChat}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
            New Mission
          </button>
        </div>

        <div className="sidebar-sessions">
          {sessions.length > 0 && (
            <>
              <p className="sessions-label">Mission Logs</p>
              {sessions.map((s) => (
                <div
                  key={s.sessionId}
                  className={`session-item ${s.sessionId === sessionId ? "active" : ""}`}
                  onClick={() => { onLoadSession(s.sessionId); onClose(); }}
                >
                  <div className="session-dot" />
                  <span className="session-title">{s.title}</span>
                  <button
                    className="session-delete"
                    onClick={(e) => handleDelete(e, s.sessionId)}
                    title="Delete session"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </>
          )}
        </div>

        <div className="sidebar-footer">
          <div className="status-pill">
            <div className="status-dot" />
            <span>MISSION CONTROL ONLINE</span>
          </div>
        </div>
      </aside>
    </>
  );
}
