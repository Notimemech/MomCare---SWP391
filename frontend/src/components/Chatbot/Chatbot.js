import React, { useState } from "react";
import { LuBot, LuChevronDown, LuX } from "react-icons/lu";

export const Chatbot = () => {
  const [showChatbot, setShowChatbot] = useState(false);

  const handleShowChatbot = () => {
    setShowChatbot(!showChatbot);
  };

  return (
    <div>
      <div className={`container ${showChatbot ? "show-chatbot" : ""}`}>
        <button
          className="fs-3 d-flex border border-0 rounded-circle cursor-pointer bg-primary text-white align-items-center justify-content-center"
          style={{
            width: "50px",
            height: "50px",
            lineHeight: "1",
          }}
          id="chatbot-toggler"
          onClick={() => {
            handleShowChatbot();
          }}
        >
          <LuBot className="chat-icon" />
          <LuX className="chat-icon" />
        </button>

        <div className="chat-popup">
          {/* Chat header */}
          <div className="chat-header">
            <LuBot />

            <h2 className="logo-text">Chatbot</h2>
            <LuChevronDown />
          </div>
          {/* Chat-body */}
          <div className="chat-body"></div>
        </div>
      </div>
    </div>
  );
};
