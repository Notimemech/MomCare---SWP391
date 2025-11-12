import React from "react";
import { LuBot, LuImage, LuFile } from "react-icons/lu";

export const ChatMessage = ({ chat, timeString }) => {
  const renderMessageContent = () => {
    switch (chat.messageType) {
      case 'image':
        return (
          <div className="message-image">
            <img src={chat.text} alt="Shared" className="img-fluid rounded" />
          </div>
        );
      case 'file':
        return (
          <div className="message-file">
            <LuFile className="me-2" />
            <a href={chat.text} download>Download File</a>
          </div>
        );
      case 'text':
      default:
        // ✅ Nếu là AI response, render HTML; nếu là user, giữ nguyên text
        if (chat.role === "model") {
          return <span dangerouslySetInnerHTML={{ __html: chat.text }} />;
        }
        return chat.text;
    }
  };

  return (
    <div>
      <div className={`message ${chat.role === "model" ? "model" : "user"}-message`}>
        {chat.role === "model" && (
          <LuBot
            className="p-1 border border-0 rounded-circle text-black"
            style={{
              width: "30px",
              height: "30px",
              backgroundColor: "#565acf",
            }}
          />
        )}
        <p>
          {renderMessageContent()}
          <br />
          {timeString && <span className="timestamp">{timeString}</span>}
        </p>
      </div>
    </div>
  );
};