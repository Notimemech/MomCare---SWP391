import React, { useState, useEffect, useRef } from "react";
import { LuBot } from "react-icons/lu";
import { ChatForm } from "./ChatForm";
import { ChatMessage } from "./ChatMessage";
import { useAuth } from "../../../hooks/useAuth";
import api from "../../../libs/api";

const ChatPage = ({ currentConversation, onConversationCreated }) => {
  const [chatHistory, setChatHistory] = useState([]);
  const { infoUser } = useAuth();
  const chatContainerRef = useRef();

  // ✅ Function format AI response với Markdown
  const formatAIResponse = (text) => {
    if (!text) return "";

    return text
      // Bold: **text** → <strong>text</strong>
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      // Italic: *text* → <em>text</em>
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      // Headers
      .replace(/^### (.+)$/gm, "<h3>$1</h3>")
      .replace(/^## (.+)$/gm, "<h2>$1</h2>")
      .replace(/^# (.+)$/gm, "<h1>$1</h1>")
      // Bullet points: - item → • item
      .replace(/^- (.+)$/gm, "• $1")
      // Numbered lists: giữ nguyên
      .replace(/^(\d+)\. /gm, "$1. ")
      // Inline code: `code` → <code>code</code>
      .replace(/`(.+?)`/g, "<code>$1</code>")
      // Line breaks: \n\n → <br/><br/>
      .replace(/\n\n+/g, "<br/><br/>")
      // Single line break
      .replace(/\n/g, "<br/>")
      .trim();
  };

  useEffect(() => {
    const fetchMessages = async () => {
      if (!currentConversation || !currentConversation.ConversationModelID) {
        setChatHistory([]);
        return;
      }
      try {
        const res = await api.get(
          `/messageModel/conversation/${currentConversation.ConversationModelID}`
        );
        if (res.code === 200 && res.data) {
          const sorted = res.data.sort(
            (a, b) => new Date(a.TimeStamp) - new Date(b.TimeStamp)
          );
          setChatHistory(
            sorted.map((m) => ({
              role: m.UserID ? "user" : "model",
              text: m.UserID ? m.Content : formatAIResponse(m.Content), // ✅ Format AI response
              messageType: m.MessageType,
              timestamp: m.TimeStamp,
            }))
          );
        }
      } catch (err) {
        console.error("Lỗi khi tải tin nhắn:", err);
      }
    };
    fetchMessages();
  }, [currentConversation]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const generateResponse = async (history) => {
    try {
      if (!history || history.length === 0) return;
      const userMsg = history[history.length - 1];
      if (!userMsg || !userMsg.text) return;

      setChatHistory((prev) => [
        ...prev,
        {
          role: "model",
          text: "Hãy chờ chúng tôi 1 lát...",
          messageType: "text",
          timestamp: new Date(),
        },
      ]);

      await api.post("/messageModel/create", {
        UserID: infoUser?.UserID || null,
        ModelID: null,
        ConversationModelID: currentConversation?.ConversationModelID || null,
        Content: userMsg.text,
        MessageType: userMsg.messageType || "text",
      });

      const res = await api.post("/messageModel/reply", {
        ConversationModelID: currentConversation?.ConversationModelID || null,
        History: history,
        UserID: infoUser?.UserID || null,
      });

      if (res.code === 200) {
        if (res.conversationId && onConversationCreated) {
          onConversationCreated({
            ConversationModelID: res.conversationId,
            Name: currentConversation?.Name || null,
          });
        }

        setChatHistory((prev) => [
          ...prev.filter((m) => m.text !== "Hãy chờ chúng tôi 1 lát..."),
          {
            role: "model",
            text: formatAIResponse(res.reply), // ✅ Format AI response
            messageType: "text",
            timestamp: new Date(),
          },
        ]);
      }
    } catch (err) {
      console.error("Error:", err);
      setChatHistory((prev) => [
        ...prev.filter((m) => m.text !== "Hãy chờ chúng tôi 1 lát..."),
        {
          role: "model",
          text: "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại!",
          messageType: "text",
          timestamp: new Date(),
        },
      ]);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ✅ Hiển thị giao diện chào mừng khi chưa chọn conversation
  if (!currentConversation) {
    return (
      <div className="chatpage d-flex flex-column justify-content-center align-items-center h-100">
        <div className="text-center">
          <LuBot
            className="mb-3"
            style={{
              fontSize: "4rem",
              color: "#565acf",
            }}
          />
          <h2 className="mb-3" style={{ color: "#565acf" }}>
            Chào mừng đến với MomCare Chat 🤱
          </h2>
          <p className="text-muted">
            Hãy chọn một cuộc trò chuyện từ menu bên trái
            <br />
            hoặc tạo cuộc trò chuyện mới để bắt đầu!
          </p>
        </div>
      </div>
    );
  }

  // ✅ Hiển thị chat khi đã chọn conversation
  return (
    <div className="chatpage flex flex-col h-full">
      <div
        ref={chatContainerRef}
        className="chatbot-main flex-1 overflow-y-auto overflow-x-hidden p-3 break-words"
      >
        <div className="message model-message">
          <LuBot
            className="p-1 rounded-circle text-black"
            style={{
              width: "30px",
              height: "30px",
              backgroundColor: "#565acf",
            }}
          />
          <p>
            Chào mừng bạn đến với MomCare 🤱
            <br />
            Mình có thể giúp gì cho bạn hôm nay?
          </p>
        </div>

        {chatHistory.map((chat, idx) => (
          <ChatMessage
            key={idx}
            chat={chat}
            timeString={formatTime(chat.timestamp)}
          />
        ))}
      </div>

      <div className="chatbot-form border-t border-gray-300 p-2">
        <ChatForm
          chatHistory={chatHistory}
          setChatHistory={setChatHistory}
          generateResponse={generateResponse}
        />
      </div>
    </div>
  );
};

export default ChatPage;
