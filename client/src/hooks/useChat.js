import { useState, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";

const getOrCreateSessionId = () => {
  let id = sessionStorage.getItem("astroai_session");
  if (!id) {
    id = uuidv4();
    sessionStorage.setItem("astroai_session", id);
  }
  return id;
};

export function useChat() {
  const [sessionId, setSessionId] = useState(getOrCreateSessionId);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const loadSession = useCallback(async (sid) => {
    setSessionId(sid);
    sessionStorage.setItem("astroai_session", sid);
    setError(null);
    try {
      const res = await fetch(`/api/chat/history/${sid}`);
      const data = await res.json();
      setMessages(data.messages || []);
    } catch (err) {
      setError("Failed to load conversation history.");
    }
  }, []);

  const newChat = useCallback(() => {
    const newId = uuidv4();
    sessionStorage.setItem("astroai_session", newId);
    setSessionId(newId);
    setMessages([]);
    setError(null);
  }, []);

  const sendMessage = useCallback(async (content) => {
    if (!content.trim() || isLoading) return;

    const userMsg = { role: "user", content, timestamp: new Date() };
    const placeholderMsg = { role: "assistant", content: "", timestamp: new Date() };

    setMessages((prev) => [...prev, userMsg, placeholderMsg]);
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/chat/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content, sessionId }),
      });

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const parsed = JSON.parse(line.slice(6));
            if (parsed.type === "token") {
              fullText += parsed.content;
              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  ...updated[updated.length - 1],
                  content: fullText,
                };
                return updated;
              });
            } else if (parsed.type === "done") {
              setRefreshTrigger((n) => n + 1);
            } else if (parsed.type === "error") {
              setError(parsed.message);
            }
          } catch {
            // Skip malformed lines
          }
        }
      }
    } catch (err) {
      console.error("Send error:", err);
      setError("Connection issue — please check your API key and server.");
      setMessages((prev) => prev.slice(0, -1)); // Remove placeholder
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, sessionId]);

  return {
    sessionId,
    messages,
    isLoading,
    error,
    refreshTrigger,
    sendMessage,
    newChat,
    loadSession,
    clearError: () => setError(null),
  };
}
