import React, { useState } from "react";
import { LuArrowUp, LuBot } from "react-icons/lu";
import { ChatForm } from "./ChatForm";
import { ChatMessage } from "./ChatMessage";

export const ChatPage = () => {
  const [chatHistory, setChatHistory] = useState([]);

  const generateResponse = async (history) => {
    const updateHistory = (text) => {
      setChatHistory((prev) => [
        ...prev.filter((msg) => msg.text !== "Thinking..."),
        { role: "model", text, timestamp: new Date() },
      ]);
    };

    console.log(history);
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return null;
    try {
      return new Date(timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      console.error("Invalid timestamp", e);
      return null;
    }
  };

  const timeString = formatTime(new Date());

  return (
    <div className="chatpage">
      <div className="chatbot-main">
        <div className="message model-message">
          <LuBot
            className="p-1 border border-0 rounded-circle text-black"
            style={{
              width: "30px",
              height: "30px",
              backgroundColor: "#565acf",
            }}
          />
          <p>
            Chào mừng bạn đến với hệ thống MomCare 🤱
            <br /> Mình có thể giúp gì cho bạn?
            <br />
            <span className="timestamp">{timeString}</span>
          </p>
        </div>
        {chatHistory.map((chat) => (
          <ChatMessage chat={chat} timeString={formatTime(chat.timestamp)} />
        ))}
      </div>
      <div className="chatbot-form">
        <ChatForm
          chatHistory={chatHistory}
          setChatHistory={setChatHistory}
          generateResponse={generateResponse}
        />
      </div>
    </div>
  );
};
