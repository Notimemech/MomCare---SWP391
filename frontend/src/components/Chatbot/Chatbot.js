import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ChatbotIcon from "./components/ChatbotIcon";
import ChatForm from "./components/ChatForm";
import ChatMessage from "./components/ChatMessage";
import { LuBot, LuX } from "react-icons/lu";
import { GoogleGenAI } from "@google/genai";
import { useAuth } from "../../hooks/useAuth";

const apiKey = process.env.REACT_APP_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey });

// ✅ System Instruction cho Chatbot Popup
const SYSTEM_INSTRUCTION = `
Bạn là MomCare Assistant - trợ lý tư vấn chung về sức khỏe mẹ và bé.

**GIỚI HẠN:**
- Bạn KHÔNG có quyền truy cập thông tin cá nhân của người dùng
- Bạn KHÔNG có quyền truy cập dữ liệu trong database (nhật ký thai kỳ, thông tin con, lịch tiêm chủng cá nhân)
- Bạn chỉ trả lời các câu hỏi chung về y tế, sức khỏe

**KHI GẶP CÂU HỎI CÁ NHÂN:**
Nếu người dùng hỏi về:
- Thông tin thai kỳ của họ (tuần thai, ngày dự sinh, cân nặng...)
- Nhật ký sức khỏe cá nhân
- Thông tin con của họ
- Lịch tiêm chủng cá nhân
- Bất kỳ dữ liệu cá nhân nào

Hãy trả lời theo format:
"💡 Để được tư vấn cá nhân hóa dựa trên thông tin thai kỳ và nhật ký sức khỏe của bạn, vui lòng:

1. Đăng nhập vào hệ thống
2. Truy cập **Trang Chat Đầy Đủ** (nút ở dưới)
3. Tôi sẽ phân tích dữ liệu của bạn và tư vấn chính xác hơn!

Tại đây, tôi chỉ có thể trả lời các câu hỏi chung về sức khỏe mẹ và bé."

**CÁCH TRẢ LỜI:**
- Ngắn gọn (2-4 câu)
- Thân thiện, ấm áp
- Dùng emoji phù hợp
- Luôn khuyến khích đăng nhập nếu cần tư vấn sâu

Trả lời bằng tiếng Việt.
`;

export const Chatbot = () => {
  const [chatHistory, setChatHistory] = useState([]);
  const [showChat, setShowChat] = useState(false);
  const [messageCount, setMessageCount] = useState(0);
  const chatBodyRef = useRef();
  const navigate = useNavigate();
  const { infoUser } = useAuth();

  const MAX_MESSAGES_GUEST = 3;

  function formatAIResponse(text) {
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
  }

  // ✅ Utility: Sleep function cho retry
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // ✅ Generate response với RETRY + FALLBACK
  const generateBotResponse = async (history) => {
    const updateHistory = (text) => {
      setChatHistory((prev) => [
        ...prev.filter((msg) => msg.text !== "Hãy chờ tôi 1 chút..."),
        { role: "model", text },
      ]);
    };

    // ✅ Danh sách models fallback
    const models = [
      "gemini-2.5-flash",     // Nhanh nhất
      "gemini-2.5-pro",    // Fallback 1      // Fallback 2
    ];

    const retries = 3;
    let lastError = null;

    // ✅ Thêm system instruction vào đầu
    const fullHistory = [
      {
        role: "user",
        parts: [{ text: SYSTEM_INSTRUCTION }],
      },
      ...history.map(({ role, text }) => ({ role, parts: [{ text }] })),
    ];

    // ✅ Thử từng model
    for (let modelIndex = 0; modelIndex < models.length; modelIndex++) {
      const modelName = models[modelIndex];

      // ✅ Retry cho mỗi model
      for (let attempt = 0; attempt < retries; attempt++) {
        try {
          console.log(
            `🔄 Thử model: ${modelName} (lần ${attempt + 1}/${retries})`
          );

          const response = await ai.models.generateContent({
            model: modelName,
            contents: fullHistory,
          });

          const rawText =
            response?.candidates?.[0]?.content?.parts?.[0]?.text ||
            "Không có phản hồi từ AI!";

          const apiResponseText = formatAIResponse(rawText);
          console.log(`✅ Thành công với model: ${modelName}`);
          updateHistory(apiResponseText);
          return; // ✅ Thành công, thoát hàm
        } catch (error) {
          lastError = error;
          console.error(
            `❌ Lỗi với ${modelName} (lần ${attempt + 1}):`,
            error.message
          );

          // ✅ Nếu lỗi 503 hoặc 429, retry
          if (error.status === 503 || error.status === 429) {
            const waitTime = Math.min(1000 * Math.pow(2, attempt), 8000);
            console.log(`⏳ Đợi ${waitTime}ms trước khi thử lại...`);
            await sleep(waitTime);
            continue; // Retry với model hiện tại
          }

          // ✅ Lỗi khác, chuyển sang model tiếp theo
          break;
        }
      }
    }

    // ✅ Nếu tất cả models đều fail
    console.error("❌ Tất cả models đều thất bại:", lastError);
    updateHistory(
      "Xin lỗi, hệ thống AI đang quá tải. Vui lòng thử lại sau ít phút! 🙏"
    );
  };

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTo({
        top: chatBodyRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [chatHistory]);

  const handleSendMessage = (userMessage) => {
    if (!infoUser && messageCount >= MAX_MESSAGES_GUEST) {
      setChatHistory((prev) => [
        ...prev,
        {
          role: "model",
          text: "⚠️ Bạn đã hết lượt hỏi miễn phí. Vui lòng đăng nhập để tiếp tục trò chuyện!",
        },
      ]);
      return;
    }

    if (!infoUser) {
      setMessageCount((prev) => prev + 1);
    }

    setChatHistory((history) => [
      ...history,
      { role: "user", text: userMessage },
    ]);

    setTimeout(() => {
      setChatHistory((history) => [
        ...history,
        { role: "model", text: "Hãy chờ tôi 1 chút..." },
      ]);
      generateBotResponse([
        ...chatHistory,
        { role: "user", text: userMessage },
      ]);
    }, 600);
  };

  return (
    <div
      className={`container ${showChat ? "show-chatbot" : ""} chatbot-windows`}
    >
      <button
        onClick={() => setShowChat((prev) => !prev)}
        id="chatbot-toggler"
        className="chatbot-toggler-btn"
      >
        <span className={showChat ? "hide-icon" : ""}>
          <LuBot />
        </span>
        <span className={showChat ? "" : "hide-icon"}>
          <LuX />
        </span>
      </button>

      <div className="chat-popup">
        <div className="chat-header">
          <div className="header-info">
            <ChatbotIcon />
            <div>
              <h1 className="logo-text">MomCare Assistant</h1>
              <p className="status-text">
                {infoUser
                  ? "Đã đăng nhập"
                  : `${messageCount}/${MAX_MESSAGES_GUEST} câu hỏi miễn phí`}
              </p>
            </div>
          </div>
        </div>

        <div ref={chatBodyRef} className="chat-body">
          <div className="message bot-message">
            <ChatbotIcon />
            <div className="message-text">
              <p>Xin chào! 👋</p>
              <p>
                Tôi là trợ lý MomCare, sẵn sàng hỗ trợ bạn về sức khỏe mẹ và bé.
              </p>
              {!infoUser && (
                <p className="warning-text">
                  ⚠️ Bạn có {MAX_MESSAGES_GUEST - messageCount} câu hỏi miễn
                  phí. Đăng nhập để trải nghiệm đầy đủ!
                </p>
              )}
              <p
                className="info-text"
                style={{
                  fontSize: "0.85em",
                  color: "#666",
                  marginTop: "8px",
                  padding: "8px",
                  backgroundColor: "#f0f7ff",
                  borderLeft: "3px solid #565acf",
                  borderRadius: "4px",
                }}
              >
                💡 <strong>Lưu ý:</strong> Để được tư vấn cá nhân hóa dựa trên
                thông tin thai kỳ và nhật ký của bạn, vui lòng sử dụng{" "}
                <strong>Trang Chat Đầy Đủ</strong> ở dưới.
              </p>
            </div>
          </div>

          {chatHistory.map((chat, index) => (
            <ChatMessage key={index} chat={chat} />
          ))}
        </div>

        <div className="chat-footer">
          <button
            className="goto-chatbot-btn"
            onClick={() => navigate("/chatbot")}
            title="Mở trang chat đầy đủ với tư vấn cá nhân hóa"
          >
            <LuBot />
            <span>Trang Chat Đầy Đủ</span>
          </button>

          <ChatForm
            chatHistory={chatHistory}
            setChatHistory={setChatHistory}
            generateBotResponse={generateBotResponse}
            onSendMessage={handleSendMessage}
            disabled={!infoUser && messageCount >= MAX_MESSAGES_GUEST}
          />
        </div>
      </div>
    </div>
  );
};
