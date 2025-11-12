const MessageModel = require("../models/messageModelModel");
const ConversationModel = require("../models/conversationModelModel");
const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

// ✅ Khởi tạo Gemini
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey });

// ✅ Hàm sinh phản hồi từ Gemini
async function generateGeminiReply(history, context) {
  try {
    // ✅ Đưa context vào đầu nội dung hội thoại
    const fullHistory = [
      {
        role: "user",
        parts: [
          {
            text: context,
          },
        ],
      },
      ...history.map((msg) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }],
      })),
    ];

    // ✅ Gọi Gemini API theo đúng mẫu bạn yêu cầu
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: fullHistory,
    });

    // ✅ Lấy text phản hồi an toàn
    const rawText =
      response?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Không có phản hồi từ AI!";

    console.log("Gemini raw response:", rawText);
    return rawText;
  } catch (error) {
    console.error("Gemini error:", error);
    return "Hiện tại hệ thống đang có vấn đề, xin hãy quay lại sau!";
  }
}

module.exports.index = async (req, res) => {
  try {
    const data = await MessageModel.getAllMessages();
    return res.json({ code: 200, message: "Thành công!", data });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

module.exports.detail = async (req, res) => {
  try {
    const msg = await MessageModel.getMessageById(req.params.id);
    if (!msg) return res.json({ code: 404, message: "Không tìm thấy!" });
    return res.json({ code: 200, message: "Thành công!", data: msg });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// Get messages by conversation
module.exports.getByConversation = async (req, res) => {
  try {
    const messages = await MessageModel.getMessagesByConversation(
      req.params.conversationId
    );
    return res.json({
      code: 200,
      message: "Thành công!",
      data: messages,
    });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// Create message
module.exports.create = async (req, res) => {
  try {
    // Validate that either UserID or ModelID is provided, but not both
    if (
      (req.body.UserID && req.body.ModelID) ||
      (!req.body.UserID && !req.body.ModelID)
    ) {
      return res.json({
        code: 400,
        message: "Phải cung cấp một và chỉ một trong UserID hoặc ModelID!",
      });
    }
    console.log("Received ConversationModelID:", req.body.ConversationModelID);

    await MessageModel.createMessage(req.body);
    return res.json({ code: 200, message: "Thêm thành công!" });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thêm thất bại!" });
  }
};

module.exports.reply = async (req, res) => {
  try {
    const { ConversationModelID, History } = req.body;

    // ✅ Đảm bảo cuộc trò chuyện tồn tại
    const conversation = await ConversationModel.getConversationById(ConversationModelID);
    if (!conversation) {
      await ConversationModel.createConversation({
        Name: `Chat ${new Date().toLocaleString()}`,
        CreateAt: new Date(),
      });
    }

    // ✅ Context mặc định
    const defaultContext = `
    Bạn là MediTro AI 🤱 — một trợ lý chăm sóc sức khỏe mẹ và bé, lịch sự, ấm áp và khoa học.
    Trả lời bằng tiếng Việt tự nhiên, ngắn gọn (dưới 5 câu).
    Nếu người dùng hỏi ngoài chủ đề mẹ và bé, hãy lịch sự từ chối.
    `;

    // ✅ Gọi Gemini sinh phản hồi
    const aiResponse = await generateGeminiReply(History, defaultContext);
    console.log("AI Response:", aiResponse);

    // Nếu Gemini không trả text
    if (!aiResponse || aiResponse.trim() === "") {
      return res.status(500).json({
        code: 500,
        message: "Gemini không trả phản hồi hợp lệ!",
      });
    }

    // ✅ Lưu phản hồi AI vào DB
    await MessageModel.createMessage({
      UserID: null,
      ModelID: 1,
      ConversationModelID,
      Content: aiResponse,
      MessageType: "text",
      TimeStamp: new Date(),
    });

    return res.json({
      code: 200,
      reply: aiResponse,
    });
  } catch (err) {
    console.error("Error:", err);
    return res.status(500).json({
      code: 500,
      message: "Lỗi khi xử lý tin nhắn!",
    });
  }
};
module.exports.update = async (req, res) => {
  try {
    await MessageModel.updateMessage(req.params.id, req.body);
    return res.json({ code: 200, message: "Cập nhật thành công!" });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Cập nhật thất bại!" });
  }
};

module.exports.delete = async (req, res) => {
  try {
    await MessageModel.deleteMessage(req.params.id);
    return res.json({ code: 200, message: "Xóa thành công!" });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Xóa thất bại!" });
  }
};
