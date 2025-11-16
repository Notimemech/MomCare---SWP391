import React from "react";
import { LuBot, LuImage, LuFile, LuCopy, LuPencil } from "react-icons/lu";

export const ChatMessage = ({ 
  chat, 
  timeString, 
  onCopy, 
  onEdit, 
  isLastUserMessage,
  isAIThinking 
}) => {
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
          <div className="message-file d-flex align-items-center">
            <LuFile className="me-2" />
            <a href={chat.text} download>Download File</a>
          </div>
        );
      case 'text':
      default:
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
          <LuBot className="bot-icon p-1 border-0 rounded-circle text-white bg-primary" />
        )}
        <p>
          {renderMessageContent()}
          <br />
          {timeString && <span className="timestamp">{timeString}</span>}
        </p>
      </div>

      {/* ✅ Nút Copy và Edit cho tin nhắn user */}
      {chat.role === "user" && (
        <div className="d-flex gap-2 mt-1 justify-content-end message-actions">
          {/* Nút Copy */}
          <button
            onClick={() => onCopy && onCopy(chat.text)}
            disabled={isAIThinking}
            className="btn btn-sm btn-icon"
            title={isAIThinking ? "AI đang suy nghĩ..." : "Sao chép tin nhắn"}
          >
            <LuCopy />
          </button>

          {/* Nút Edit - chỉ hiện cho tin nhắn cuối */}
          {isLastUserMessage && (
            <button
              onClick={() => onEdit && onEdit(chat)}
              disabled={isAIThinking}
              className="btn btn-sm btn-icon"
              title={isAIThinking ? "AI đang suy nghĩ..." : "Chỉnh sửa tin nhắn"}
            >
              <LuPencil />
            </button>
          )}
        </div>
      )}
    </div>
  );
};