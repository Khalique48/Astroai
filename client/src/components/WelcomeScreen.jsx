const SUGGESTIONS = [
  { icon: "🔴", text: "What makes Mars a candidate for human colonization?" },
  { icon: "🌌", text: "Explain how black holes form and what happens inside them" },
  { icon: "🚀", text: "Tell me about the Artemis program and moon missions" },
  { icon: "🪐", text: "What are the most interesting moons in our solar system?" },
  { icon: "👨‍🚀", text: "Who was the first human to walk on the moon?" },
  { icon: "🔭", text: "What has the James Webb telescope discovered so far?" },
];

export default function WelcomeScreen({ onSuggestion }) {
  return (
    <div className="welcome">
      <div className="welcome-orb" />
      <h1 className="welcome-title">Welcome to AstroAI</h1>
      <p className="welcome-sub">
        Your AI-powered companion for space exploration. Ask me anything about
        planets, missions, astronauts, black holes, or the cosmos itself.
      </p>
      <div className="suggestions-grid">
        {SUGGESTIONS.map((s, i) => (
          <button
            key={i}
            className="suggestion-card"
            onClick={() => onSuggestion(s.text)}
          >
            <span className="suggestion-icon">{s.icon}</span>
            <span className="suggestion-text">{s.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
