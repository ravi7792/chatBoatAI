export function createReply(message) {
  const text = message.toLowerCase();

  if (/^(hi|hello|hey)\b/.test(text)) return "Hello! How can I help you today?";
  if (text.includes("name")) return "I'm Nova, your friendly demo chatbot.";
  if (text.includes("thank")) return "You're welcome! Glad I could help.";
  if (text.includes("help")) return "I can chat, answer simple questions, and help you draft ideas. What would you like to work on?";
  if (text.includes("html") || text.includes("website")) return "For a quick website, start with a clean HTML structure, add accessible styles, and keep the JavaScript separate when the project grows.";
  if (text.includes("bye")) return "Goodbye! Come back anytime.";

  return "Thanks for sharing that. Could you add a little more detail so I can give you a better answer?";
}
