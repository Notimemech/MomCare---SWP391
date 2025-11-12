import React, { useState, useEffect, useRef } from "react";
import { LuBot } from "react-icons/lu";
import toast from "react-hot-toast";
import { ChatForm } from "./ChatForm";
import { ChatMessage } from "./ChatMessage";
import { useAuth } from "../../../hooks/useAuth";
import api from "../../../libs/api";

const ChatPage = ({ currentConversation, onConversationCreated }) => {
  const [chatHistory, setChatHistory] = useState([]);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [editingMessage, setEditingMessage] = useState(null);
  const { infoUser } = useAuth();
  const chatContainerRef = useRef();

  const formatAIResponse = (text) => {
    if (!text) return "";
    return text
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/^### (.+)$/gm, "<h3>$1</h3>")
      .replace(/^## (.+)$/gm, "<h2>$1</h2>")
      .replace(/^# (.+)$/gm, "<h1>$1</h1>")
      .replace(/^- (.+)$/gm, "• $1")
      .replace(/^(\d+)\. /gm, "$1. ")
      .replace(/`(.+?)`/g, "<code>$1</code>")
      .replace(/\n\n+/g, "<br/><br/>")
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
              text: m.UserID ? m.Content : formatAIResponse(m.Content),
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

      setIsAIThinking(true);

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
            text: formatAIResponse(res.reply),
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
    } finally {
      setIsAIThinking(false);
    }
  };

  const handleCopyMessage = (text) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        toast.success("Đã sao chép tin nhắn!", {
          duration: 2000,
        });
      })
      .catch((err) => {
        console.error("Copy failed:", err);
        toast.error("Không thể sao chép!", {
          duration: 2000,
        });
      });
  };

  const handleEditMessage = (message) => {
    if (isAIThinking) return;

    const lastUserIndex = chatHistory
      .map((m, i) => (m.role === "user" ? i : -1))
      .filter((i) => i !== -1)
      .pop();

    if (lastUserIndex === undefined) return;

    const newHistory = chatHistory.slice(0, lastUserIndex + 1);

    setChatHistory(newHistory);
    setEditingMessage(message);

    toast("Chỉnh sửa tin nhắn...", {
      icon: "✏️",
      duration: 2000,
    });
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!currentConversation) {
    return (
      <div className="chatpage d-flex flex-column justify-content-center align-items-center h-100">
        <div className="text-center">
          <LuBot className="mb-3 chat-welcome-icon text-primary" />
          <h2 className="mb-3 text-primary">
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

  const lastUserMessageIndex = chatHistory
    .map((m, i) => (m.role === "user" ? i : -1))
    .filter((i) => i !== -1)
    .pop();

  return (
    <div className="chatpage d-flex flex-column h-100">
      <div
        ref={chatContainerRef}
        className="chatbot-main flex-fill overflow-auto p-3"
      >
        <div className="message model-message">
          <LuBot className="bot-icon p-1 rounded-circle text-white bg-primary" />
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
            onCopy={handleCopyMessage}
            onEdit={handleEditMessage}
            isLastUserMessage={idx === lastUserMessageIndex}
            isAIThinking={isAIThinking}
          />
        ))}
      </div>

      <div className="chatbot-form border-top p-2">
        <ChatForm
          chatHistory={chatHistory}
          setChatHistory={setChatHistory}
          generateResponse={generateResponse}
          editingMessage={editingMessage}
          setEditingMessage={setEditingMessage}
        />
      </div>
    </div>
  );
};

export default ChatPage;
