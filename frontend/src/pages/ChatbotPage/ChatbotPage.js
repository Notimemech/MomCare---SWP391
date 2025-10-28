import React from "react";
import "./ChatbotPage.css";
import { SideMenu } from "./components/SideMenu";
import { ChatPage } from "./components/ChatPage";

const ChatbotPage = () => {
  return (
    <div className="d-flex bg-gray-5">
      <div className="bg-white" style={{ paddingRight: "75px" }}>
        <SideMenu />
      </div>
      <div style={{flex: "1"}}>
        <ChatPage />
      </div>
    </div>
  );
};

export default ChatbotPage;
