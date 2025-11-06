import React from "react";
import { SideMenu } from "./components/SideMenu";
import { ChatPage } from "./components/ChatPage";

const ChatbotPage = () => {
  return (
    <div
      className="d-flex bg-gray-5"
      style={{
        height: "100vh",            
        overflow: "hidden",         
      }}
    >
      <div className="bg-white" style={{ width: "260px", overflowY: "auto" }}>
        <SideMenu />
      </div>

      <div style={{ flex: 1, height: "100%", overflow: "hidden" }}>
        <ChatPage />
      </div>
    </div>
  );
};

export default ChatbotPage;
