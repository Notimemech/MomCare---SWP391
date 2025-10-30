import React from "react";

import { SideMenu } from "./components/SideMenu";
import { ChatPage } from "./components/ChatPage";

const ChatbotPage = () => {
  return (
    <div className="d-flex bg-gray-5">
      <div className="bg-white">
        <SideMenu />
      </div>
      <div style={{flex: "1"}}>
        <ChatPage />
      </div>
    </div>
  );
};

export default ChatbotPage;
