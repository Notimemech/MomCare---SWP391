import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ChatbotIcon from "./components/ChatbotIcon";
import ChatForm from "./components/ChatForm";
import ChatMessage from "./components/ChatMessage";
import { LuBot, LuX } from "react-icons/lu";
import { GoogleGenAI } from "@google/genai";
import { useAuth } from "../../hooks/useAuth";
import { marked } from "marked"; // ✅ Import marked

const apiKey = process.env.REACT_APP_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey });

// ✅ Configure marked
marked.setOptions({
  breaks: true, // Convert \n to <br>
  gfm: true, // GitHub Flavored Markdown
});

export const Chatbot = () => {
  const [chatHistory, setChatHistory] = useState([]);
  const [showChat, setShowChat] = useState(false);
  const [messageCount, setMessageCount] = useState(0);
  const chatBodyRef = useRef();
  const navigate = useNavigate();
  const { infoUser } = useAuth();

  const MAX_MESSAGES_GUEST = 3;

  function formatAIResponse(text) {
    if (!text) return "";
    
    // ✅ Cải thiện format với nhiều quy tắc hơn
    return text
      // Xử lý bold text: **text** -> <strong>text</strong>
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      
      // Xử lý italic: *text* -> <em>text</em>
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      
      // Xử lý heading: ### Heading -> <h3>Heading</h3>
      .replace(/^### (.+)$/gm, "<h3>$1</h3>")
      .replace(/^## (.+)$/gm, "<h2>$1</h2>")
      .replace(/^# (.+)$/gm, "<h1>$1</h1>")
      
      // Xử lý bullet points: - item -> • item
      .replace(/^- (.+)$/gm, "• $1")
      
      // Xử lý numbered list: 1. item -> 1. item (giữ nguyên)
      .replace(/^(\d+)\. /gm, "$1. ")
      
      // Xử lý code inline: `code` -> <code>code</code>
      .replace(/`(.+?)`/g, "<code>$1</code>")
      
      // Xử lý line breaks: nhiều \n -> <br/>
      .replace(/\n\n+/g, "<br/><br/>")
      .replace(/\n/g, "<br/>")
      
      .trim();
  }

  const generateBotResponse = async (history) => {
    const updateHistory = (text) => {
      setChatHistory((prev) => [
        ...prev.filter((msg) => msg.text !== "Hãy chờ tôi 1 chút..."),
        { role: "model", text },
      ]);
    };

    history = history.map(({ role, text }) => ({ role, parts: [{ text }] }));

    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: history,
      });

      const rawText =
        response?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Không có phản hồi từ AI!";

      const apiResponseText = formatAIResponse(rawText);
      updateHistory(apiResponseText);
    } catch (error) {
      console.error("Something wrong happened", error);
      updateHistory("Hiện tại hệ thống đang có vấn đề, xin hãy quay lại sau!");
    }
  };

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTo({
        top: chatBodyRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [chatHistory]);

  const handleSendMessage = (userMessage) => {
    if (!infoUser && messageCount >= MAX_MESSAGES_GUEST) {
      setChatHistory((prev) => [
        ...prev,
        {
          role: "model",
          text: "⚠️ Bạn đã hết lượt hỏi miễn phí. Vui lòng đăng nhập để tiếp tục trò chuyện!",
        },
      ]);
      return;
    }

    if (!infoUser) {
      setMessageCount((prev) => prev + 1);
    }

    setChatHistory((history) => [
      ...history,
      { role: "user", text: userMessage },
    ]);

    setTimeout(() => {
      setChatHistory((history) => [
        ...history,
        { role: "model", text: "Hãy chờ tôi 1 chút..." },
      ]);
      generateBotResponse([
        ...chatHistory,
        { role: "user", text: userMessage },
      ]);
    }, 600);
  };

  return (
    <div
      className={`container ${showChat ? "show-chatbot" : ""} chatbot-windows`}
    >
      {/* ✅ Toggle Button - Icon LuBot */}
      <button
        onClick={() => setShowChat((prev) => !prev)}
        id="chatbot-toggler"
        className="chatbot-toggler-btn"
      >
        <span className={showChat ? "hide-icon" : ""}>
          <LuBot /> {/* ✅ Đổi thành LuBot */}
        </span>
        <span className={showChat ? "" : "hide-icon"}>
          <LuX />
        </span>
      </button>

      {/* Chat Popup */}
      <div className="chat-popup">
        {/* Chat Header */}
        <div className="chat-header">
          <div className="header-info">
            <ChatbotIcon />
            <div>
              <h1 className="logo-text">MomCare Assistant</h1>
              <p className="status-text">
                {infoUser
                  ? "Đã đăng nhập"
                  : `${messageCount}/${MAX_MESSAGES_GUEST} câu hỏi miễn phí`}
              </p>
            </div>
          </div>
        </div>

        {/* Chat Body */}
        <div ref={chatBodyRef} className="chat-body">
          <div className="message bot-message">
            <ChatbotIcon />
            <div className="message-text">
              <p>Xin chào! 👋</p>
              <p>
                Tôi là trợ lý MomCare, sẵn sàng hỗ trợ bạn về sức khỏe mẹ và bé.
              </p>
              {!infoUser && (
                <p className="warning-text">
                  ⚠️ Bạn có {MAX_MESSAGES_GUEST - messageCount} câu hỏi miễn
                  phí. Đăng nhập để trải nghiệm đầy đủ!
                </p>
              )}
            </div>
          </div>

          {chatHistory.map((chat, index) => (
            <ChatMessage key={index} chat={chat} />
          ))}
        </div>

        {/* Chat Footer */}
        <div className="chat-footer">
          <button
            className="goto-chatbot-btn"
            onClick={() => navigate("/chatbot")}
            title="Mở trang chat đầy đủ"
          >
            <LuBot /> {/* ✅ Đổi thành LuBot */}
            <span>Mở trang chat đầy đủ</span>
          </button>

          <ChatForm
            chatHistory={chatHistory}
            setChatHistory={setChatHistory}
            generateBotResponse={generateBotResponse}
            onSendMessage={handleSendMessage}
            disabled={!infoUser && messageCount >= MAX_MESSAGES_GUEST}
          />
        </div>
      </div>
    </div>
  );
};
