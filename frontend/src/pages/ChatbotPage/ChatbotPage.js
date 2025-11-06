import React, { useState } from "react";
import { SideMenu } from "./components/SideMenu";
import { ChatPage } from "./components/ChatPage";

const ChatbotPage = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div
      className="d-flex bg-gray-5"
      style={{
        height: "100vh",
        overflow: "hidden",
      }}
    >
      {/* ✅ Điều chỉnh width theo trạng thái collapse */}
      <div
        className="bg-white transition-all"
        style={{
          width: isCollapsed ? "60px" : "260px",
          overflowY: "auto",
        }}
      >
        {/* Truyền state & setter xuống */}
        <SideMenu isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      </div>

      <div
        style={{
          flex: 1,
          height: "100%",
          overflow: "hidden",
          transition: "all 0.3s ease",
        }}
      >
        <ChatPage />
      </div>
    </div>
  );
};

export default ChatbotPage;
