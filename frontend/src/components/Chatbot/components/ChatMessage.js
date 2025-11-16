import React from "react";
import ChatbotIcon from "./ChatbotIcon";

const ChatMessage = ({ chat }) => {
  return (
    <div className={`message ${chat.role === "model" ? "bot-message" : "user-message"}`}>
      {chat.role === "model" && <ChatbotIcon />}
      
      <div 
        className="message-text"
        // ✅ Render HTML được format
        dangerouslySetInnerHTML={{ __html: chat.text }}
      />
    </div>
  );
};

export default ChatMessage;
