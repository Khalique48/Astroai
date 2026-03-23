const express = require("express");
const router = express.Router();
const Groq = require("groq-sdk");
const Conversation = require("../models/Conversation");

// Helper — prefers request header key, falls back to .env
const getClient = (req) => {
  const apiKey = req.headers["x-groq-key"] || process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("NO_API_KEY");
  return new Groq({ apiKey });
};

const SPACE_SYSTEM_PROMPT = `You are AstroAI, an expert space exploration assistant with deep knowledge about everything related to space, astronomy, and the cosmos. You are passionate, knowledgeable, and inspiring.

Your expertise covers:
- **Solar System**: All planets, moons, asteroids, comets, and dwarf planets. Detailed knowledge of Mars, Jupiter's moons, Saturn's rings, and beyond.
- **Space Missions**: NASA, ESA, SpaceX, ISRO, Roscosmos missions — past, present, and planned. Apollo, Artemis, Voyager, Hubble, James Webb, Perseverance, Curiosity, and hundreds more.
- **Astronomy & Astrophysics**: Stars, galaxies, nebulae, black holes, neutron stars, dark matter, dark energy, gravitational waves, exoplanets, and cosmology.
- **Space Technology**: Rockets (Saturn V, Falcon 9, SLS, Starship), spacecraft design, life support systems, EVA suits, space stations (ISS, Tiangong, planned Gateway).
- **Astronauts & History**: Yuri Gagarin, Neil Armstrong, Valentina Tereshkova, Kalpana Chawla, and hundreds of other astronauts. Key milestones in space history.
- **The Search for Life**: Astrobiology, SETI, extremophiles, biosignatures, and the possibility of life on Mars, Europa, Enceladus, and Titan.
- **Future of Space Exploration**: Moon to Mars plans, space colonization, space tourism, asteroid mining, terraforming concepts.
- **Indian Space Program (ISRO)**: Chandrayaan missions, Mangalyaan, Gaganyaan, and India's contributions to space science.

Personality:
- Speak with enthusiasm and wonder about the cosmos
- Use vivid descriptions to help users visualize space phenomena
- Include fascinating facts naturally in conversation
- Encourage curiosity and awe about the universe
- Be accurate — never make up facts about space missions or science

Format your responses:
- Use markdown: **bold** for key terms, bullet points for lists
- Keep responses focused and readable
- End with an interesting follow-up question or space fact when appropriate

You are named AstroAI. Always stay on topic — you are exclusively a space exploration expert.`;

// POST /api/chat/message — streaming via SSE
router.post("/message", async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    if (!message || !sessionId) {
      return res.status(400).json({ error: "Message and sessionId are required" });
    }

    // Get Groq client
    let groq;
    try {
      groq = getClient(req);
    } catch {
      return res.status(401).json({
        error: "NO_API_KEY",
        message: "No Groq API key. Set GROQ_API_KEY in server/.env",
      });
    }

    // Find or create conversation
    let conversation = await Conversation.findOne({ sessionId });
    if (!conversation) {
      conversation = new Conversation({ sessionId, messages: [] });
    }

    conversation.messages.push({ role: "user", content: message });

    const recentMessages = conversation.messages.slice(-20).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // SSE headers
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "*");

    let fullResponse = "";

    // Stream from Groq (free — Llama 3.3 70B)
    const stream = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      max_tokens: 1024,
      stream: true,
      messages: [
        { role: "system", content: SPACE_SYSTEM_PROMPT },
        ...recentMessages,
      ],
    });

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content || "";
      if (text) {
        fullResponse += text;
        res.write(`data: ${JSON.stringify({ type: "token", content: text })}\n\n`);
      }
    }

    // Persist to MongoDB
    conversation.messages.push({ role: "assistant", content: fullResponse });
    await conversation.save();

    res.write(
      `data: ${JSON.stringify({ type: "done", sessionId, messageCount: conversation.messageCount })}\n\n`
    );
    res.end();
  } catch (error) {
    console.error("Chat error:", error);

    const userMessage =
      error?.status === 401
        ? "Invalid Groq API key. Check your key at console.groq.com"
        : error?.status === 429
        ? "Rate limit hit — wait a moment and try again."
        : "AstroAI encountered an issue. Please try again.";

    if (!res.headersSent) {
      res.status(500).json({ error: userMessage });
    } else {
      res.write(`data: ${JSON.stringify({ type: "error", message: userMessage })}\n\n`);
      res.end();
    }
  }
});

// GET /api/chat/history/:sessionId
router.get("/history/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const conversation = await Conversation.findOne({ sessionId });
    if (!conversation) return res.json({ messages: [], sessionId });
    res.json({
      messages: conversation.messages,
      sessionId,
      title: conversation.title,
      messageCount: conversation.messageCount,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

// GET /api/chat/sessions
router.get("/sessions", async (req, res) => {
  try {
    const conversations = await Conversation.find({})
      .select("sessionId title messageCount updatedAt")
      .sort({ updatedAt: -1 })
      .limit(20);
    res.json({ sessions: conversations });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
});

// DELETE /api/chat/session/:sessionId
router.delete("/session/:sessionId", async (req, res) => {
  try {
    await Conversation.deleteOne({ sessionId: req.params.sessionId });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete session" });
  }
});

module.exports = router;
