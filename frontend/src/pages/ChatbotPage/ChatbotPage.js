import React, { useState, useEffect } from "react";
import { SideMenu } from "./components/SideMenu";
import ChatPage from "./components/ChatPage";
import api from "../../libs/api";

const ChatbotPage = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);

  const fetchConversations = async () => {
    try {
      const res = await api.get("/conversationModel/");
      if (res.code === 200) {
        setConversations(res.data);
        return res.data; // ✅ Trả về danh sách để dùng ngay
      }
      return [];
    } catch (err) {
      console.error("Failed to load conversations", err);
      return [];
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  const handleNewChat = async () => {
    try {
      const res = await api.post("/conversationModel/create", {
        Name: "Tạo mới...",
      });

      if (res.code === 200 && res.data && res.data.ConversationModelID) {
        // ✅ Bước 1: Fetch lại danh sách conversations
        const updatedConversations = await fetchConversations();

        // ✅ Bước 2: Tìm conversation vừa tạo trong danh sách mới
        const newConv = updatedConversations.find(
          (conv) => conv.ConversationModelID === res.data.ConversationModelID
        );

        // ✅ Bước 3: Set conversation từ danh sách (đảm bảo reference khớp)
        if (newConv) {
          setSelectedConversation(newConv);
        } else {
          // Fallback nếu không tìm thấy
          setSelectedConversation({
            ConversationModelID: res.data.ConversationModelID,
            Name: res.data.Name,
          });
        }
      }
    } catch (err) {
      console.error("Create conversation failed", err);
    }
  };

  const handleSelectConversation = (conv) => {
    setSelectedConversation(conv);
  };

  const handleDeleteConversation = async (conversationId) => {
    if (selectedConversation?.ConversationModelID === conversationId) {
      setSelectedConversation(null);
    }
    await fetchConversations();
  };

  return (
    <div
      className="d-flex bg-gray-5"
      style={{ height: "100vh", overflow: "hidden" }}
    >
      {/* Side Menu */}
      <div
        className="bg-white transition-all"
        style={{ width: isCollapsed ? "60px" : "260px", overflowY: "auto" }}
      >
        <SideMenu
          isCollapsed={isCollapsed}
          setIsCollapsed={setIsCollapsed}
          conversations={conversations}
          onNewChat={handleNewChat}
          onSelectConversation={handleSelectConversation}
          selectedConversation={selectedConversation}
          fetchConversations={fetchConversations}
          onDeleteConversation={handleDeleteConversation}
        />
      </div>

      {/* Chat Area */}
      <div
        style={{
          flex: 1,
          height: "100%",
          overflow: "hidden",
          transition: "all 0.3s ease",
          width: "75%",
        }}
      >
        <ChatPage
          currentConversation={selectedConversation}
          onConversationCreated={(conv) => {
            setSelectedConversation({
              ConversationModelID: conv.ConversationModelID,
              Name: conv.Name,
            });
            fetchConversations();
          }}
        />
      </div>
    </div>
  );
};

export default ChatbotPage;