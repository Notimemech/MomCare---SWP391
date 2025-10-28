import React, { useEffect, useRef, useState } from "react";
import "./ChatBot.css";
import ChatbotIcon from "./components/ChatbotIcon";
import ChatForm from "./components/ChatForm";
import ChatMessage from "./components/ChatMessage";
import { LuBot, LuX } from "react-icons/lu";
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.REACT_APP_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey });
console.log(ai);
export const Chatbot = () => {
  const [chatHistory, setChatHistory] = useState([]);
  const [showChat, setShowChat] = useState(false);
  const chatBodyRef = useRef();

  function formatAIResponse(text) {
    if (!text) return "";

    return text
      .replace(/\*\*/g, "") // Bỏ ** in đậm
      .replace(/#+\s?/g, "") // Bỏ # Heading markdown
      .replace(/-\s?/g, "• ") // Chuyển '-' thành bullet
      .replace(/\n{2,}/g, "\n") // Giảm nhiều dòng trống
      .trim();
  }

  const generateBotResponse = async (history) => {
    const updateHistory = (text) => {
      setChatHistory((prev) => [
        ...prev.filter((msg) => msg.text !== "Thinking..."),
        { role: "model", text },
      ]);
    };

    history = history.map(({ role, text }) => ({ role, parts: [{ text }] }));

    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: history,
      });

      console.log(response);

      const rawText =
        response?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Không có phản hồi từ AI!";

      const apiResponseText = formatAIResponse(rawText);

      updateHistory(apiResponseText);
    } catch (error) {
      console.error("Something wrong happened", error);
      updateHistory("Hiện tại hệ thống đang có vấn đề, xin hãy quay lại sau!");
    }
    console.log(history);
  };

  useEffect(() => {
    chatBodyRef.current.scrollTo({
      top: chatBodyRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [chatHistory]);

  return (
    <div className={`container ${showChat ? "show-chatbot" : ""} chatbot-windows`}>
      <button
        onClick={() => {
          setShowChat((prev) => !prev);
        }}
        id="chatbot-toggler"
      >
        <span>
          <LuBot />
        </span>
        <span>
          <LuX />
        </span>
      </button>
      <div className="chat-popup">
        {/* Chat header */}
        <div className="chat-header">
          <div className="header-info">
            <ChatbotIcon />
            <h1 className="logo-text">Chatbot</h1>
          </div>
        </div>

        {/* Chat body */}
        <div ref={chatBodyRef} className="chat-body">
          <div className="message bot-message">
            <ChatbotIcon />
            <p className="message-text">
              Hey there <br /> How can I help you
            </p>
          </div>

          {/* Render chat history dynamically */}
          {chatHistory.map((chat, index) => (
            <ChatMessage key={index} chat={chat} />
          ))}
        </div>

        {/* Chat footer */}
        <div className="chat-footer">
          <ChatForm
            chatHistory={chatHistory}
            setChatHistory={setChatHistory}
            generateBotResponse={generateBotResponse}
          />
        </div>
      </div>
    </div>
  );
};
