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
      if (res.code === 200) setConversations(res.data);
    } catch (err) {
      console.error("Failed to load conversations", err);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  const handleNewChat = async () => {
    try {
      const namePlaceholder = "Cuộc trò chuyện mới";
      const res = await api.post("/conversationModel/create", {
        Name: namePlaceholder,
      });
      if (res.code === 200 && res.data && res.data.ConversationModelID) {
        // set as current
        const conv = {
          ConversationModelID: res.data.ConversationModelID,
          Name: namePlaceholder,
        };
        setSelectedConversation(conv);
        // refresh list
        await fetchConversations();
      } else {
        // fallback: refetch list and select last
        await fetchConversations();
        const last = conversations[conversations.length - 1];
        if (last) setSelectedConversation(last);
      }
    } catch (err) {
      console.error("Create conversation failed", err);
    }
  };

  const handleSelectConversation = (conv) => {
    setSelectedConversation(conv);
  };

  return (
    <div
      className="d-flex bg-gray-5"
      style={{ height: "100vh", overflow: "hidden" }}
    >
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
        />
      </div>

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
