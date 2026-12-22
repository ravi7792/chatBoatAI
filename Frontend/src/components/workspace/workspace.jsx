import { useEffect, useRef } from "react";
import { ChevronDown, Share2, Plus, Mic, ArrowUp, WalletCards, CreditCard, ChartNoAxesCombined, Zap } from "lucide-react";
import Mascot from "../mascot/mascot";

const promptItems = [
  [WalletCards, "Finance & Budget"],
  [CreditCard, "Payment"],
  [ChartNoAxesCombined, "Track your expense"],
  [Zap, "Action"],
];

export default function Workspace({ messages, input, setInput, isTyping, sendMessage, provider, setProvider }) {
  const conversationRef = useRef(null);

  useEffect(() => {
    const conversation = conversationRef.current;
    if (!conversation) return;
    const frame = window.requestAnimationFrame(() => {
      conversation.scrollTop = conversation.scrollHeight;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [messages, isTyping]);

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  return (
    <section className="workspace">
      <header className="topbar">
        <label className="model-button">
          <select value={provider} onChange={(event) => setProvider(event.target.value)} aria-label="AI provider">
            <option value="gemini">Gemini</option>
          </select>
        </label>
        {/* <button className="share-button"><Share2 size={14} /> Share</button> */}
      </header>

      <div className="workspace-content">
        {messages.length === 0 && !isTyping && (
          <div className="welcome">
            <Mascot />
            <h2>How can I help you today?</h2>
          </div>
        )}
        <div ref={conversationRef} className="conversation" aria-live="polite">
          {messages.map((message) => (
            <div className={`chat-row ${message.sender}`} key={message.id}>
              <div className="chat-bubble">{message.text}</div>
            </div>
          ))}
          {isTyping && (
            <div className="chat-row bot">
              <div className="chat-bubble ai-loading" role="status" aria-label="Waiting for AI response">
                <span className="loading-dots"><i></i><i></i><i></i></span>
                <span className="loading-text">Thinking</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bottom-area">
        <div className="prompt-list">
          {promptItems.map(([Icon, label]) => (
            <button key={label} onClick={() => setInput(label)}><Icon size={14} />{label}</button>
          ))}
        </div>
        <form className="composer" onSubmit={sendMessage}>
          <button type="button" className="attach-button" aria-label="Attach file"><Plus size={19} /></button>
          <textarea
            rows="1"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Chat here..."
            aria-label="Message"
          />
          <button type="button" className="voice-button" aria-label="Voice input"><Mic size={17} /></button>
          <button type="submit" className="send-button" aria-label="Send message"><ArrowUp size={18} /></button>
        </form>
      </div>
    </section>
  );
}
