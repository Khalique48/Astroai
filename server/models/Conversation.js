const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["user", "assistant"],
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const ConversationSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: "New Mission Briefing",
    },
    messages: [MessageSchema],
    messageCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate title from first user message
ConversationSchema.pre("save", function (next) {
  if (this.messages.length > 0 && this.title === "New Mission Briefing") {
    const firstUserMsg = this.messages.find((m) => m.role === "user");
    if (firstUserMsg) {
      this.title =
        firstUserMsg.content.slice(0, 50) +
        (firstUserMsg.content.length > 50 ? "..." : "");
    }
  }
  this.messageCount = this.messages.length;
  next();
});

module.exports = mongoose.model("Conversation", ConversationSchema);
