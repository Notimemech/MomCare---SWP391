import React, { useState } from "react";
import { LuBot } from "react-icons/lu";
import { ChatForm } from "./ChatForm";
import { ChatMessage } from "./ChatMessage";
import { useRef } from "react";
import { useAuth } from "../../../hooks/useAuth";
import { useEffect } from "react";
import api from "../../../libs/api";

export const ChatPage = () => {
  const [chatHistory, setChatHistory] = useState([]);
  const [currentConversation, setCurrentConversation] = useState({
    ConversationModelID: 1,
  });
  const { infoUser } = useAuth();
  const chatContainerRef = useRef();

  useEffect(() => {
    const fetchMessages = async () => {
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
              text: m.Content,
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

      // Thêm loading state
      setChatHistory((prev) => [
        ...prev,
        {
          role: "model",
          text: "Hãy chờ chúng tôi 1 lát...",
          messageType: "text",
          timestamp: new Date(),
        },
      ]);

      // Lưu tin nhắn user
      await api.post("/messageModel/create", {
        UserID: infoUser.UserID,
        ModelID: null,
        ConversationModelID: currentConversation.ConversationModelID,
        Content: userMsg.text,
        MessageType: userMsg.messageType || "text",
      });

      // Gọi API để nhận phản hồi
      const res = await api.post("/messageModel/reply", {
        ConversationModelID: currentConversation.ConversationModelID,
        History: history.filter((msg) => msg.text !== "Hãy chờ chúng tôi 1 lát..."),
      });

      if (res.code === 200) {
        // Xóa message loading và thêm response
        setChatHistory((prev) => [
          ...prev.filter((msg) => msg.text !== "Hãy chờ chúng tôi 1 lát..."),
          {
            role: "model",
            text: res.reply,
            messageType: "text",
            timestamp: new Date(),
          },
        ]);
      }
    } catch (err) {
      console.error("Error:", err);
      setChatHistory((prev) => [
        ...prev.filter((msg) => msg.text !== "Hãy chờ chúng tôi 1 lát..."),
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
