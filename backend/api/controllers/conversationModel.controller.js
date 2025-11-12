const ConversationModel = require("../models/conversationModelModel");

// [GET] /api/conversation/
module.exports.index = async (req, res) => {
  try {
    const data = await ConversationModel.getAllConversations();
    return res.json({ code: 200, message: "Thành công!", data });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// [GET] /api/conversation/detail/:id
module.exports.detail = async (req, res) => {
  try {
    const data = await ConversationModel.getConversationById(req.params.id);
    if (!data) return res.json({ code: 404, message: "Không tìm thấy!" });
    return res.json({ code: 200, message: "Thành công!", data });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// [POST] /api/conversation/create
module.exports.create = async (req, res) => {
  try {
    // ✅ Tạo conversation trước
    const newId = await ConversationModel.createConversation({
      Name: "Tạo mới...", // tên tạm
      CreateAt: new Date(),
    });
    
    // ✅ Cập nhật tên với format đúng
    const finalName = `Cuộc trò chuyện số ${newId}`;
    await ConversationModel.updateConversation(newId, { Name: finalName });
    
    return res.json({ 
      code: 200, 
      message: "Thêm thành công!", 
      data: { 
        ConversationModelID: newId, 
        Name: finalName // ✅ Trả về tên đã format
      } 
    });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thêm thất bại!" });
  }
};

// [PUT] /api/conversation/update/:id
module.exports.update = async (req, res) => {
  try {
    await ConversationModel.updateConversation(req.params.id, req.body);
    return res.json({ code: 200, message: "Cập nhật thành công!" });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Cập nhật thất bại!" });
  }
};

// [DELETE] /api/conversation/delete/:id
module.exports.delete = async (req, res) => {
  try {
    await ConversationModel.deleteConversation(req.params.id);
    return res.json({ code: 200, message: "Xóa thành công!" });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Xóa thất bại!" });
  }
};

// Tạo tiêu đề ngắn từ tin nhắn (dùng Gemini)
async function generateTitleFromFirstMessage(firstUserMessage) {
  try {
    const prompt = [
      {
        role: "user",
        parts: [
          {
            text: `Từ câu sau, hãy gợi ý một tiêu đề ngắn (3-6 từ) phù hợp cho cuộc trò chuyện: "${firstUserMessage}". Trả lại chỉ 1 dòng tiêu đề, bằng tiếng Việt.`
          }
        ]
      }
    ];
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
    });
    const raw = response?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    // Lấy một dòng đầu, trim
    return raw.split("\n")[0].trim().slice(0, 200);
  } catch (err) {
    console.error("Title generation error:", err);
    return null;
  }
}

module.exports.reply = async (req, res) => {
  try {
    const { ConversationModelID, History } = req.body;

    // đảm bảo History hợp lệ
    const history = Array.isArray(History) ? History : [];

    // Nếu client không gửi ConversationModelID hoặc conversation không tồn tại -> tạo mới
    let conversationId = ConversationModelID;
    if (!conversationId) {
      // tạo conversation tạm thời với tên placeholder
      const createdId = await ConversationModel.createConversation({
        Name: "Cuộc trò chuyện mới",
        CreateAt: new Date(),
      });
      conversationId = createdId;
    } else {
      const conversation = await ConversationModel.getConversationById(conversationId);
      if (!conversation) {
        const createdId = await ConversationModel.createConversation({
          Name: "Cuộc trò chuyện mới",
          CreateAt: new Date(),
        });
        conversationId = createdId;
      }
    }

    // Context mặc định
    const defaultContext = `
    Bạn là MomCare 🤱 — một trợ lý chăm sóc sức khỏe mẹ và bé, lịch sự, ấm áp và khoa học.
    Trả lời bằng tiếng Việt tự nhiên, ngắn gọn (dưới 5 câu).
    Nếu người dùng hỏi ngoài chủ đề mẹ và bé, hãy lịch sự từ chối.
    `;

    // Gọi Gemini để tạo phản hồi
    const aiResponse = await generateGeminiReply(history, defaultContext);

    if (!aiResponse || aiResponse.trim() === "") {
      return res.status(500).json({ code: 500, message: "Gemini không trả phản hồi hợp lệ!" });
    }

    // Lưu phản hồi AI vào DB
    await MessageModel.createMessage({
      UserID: null,
      ModelID: 1,
      ConversationModelID: conversationId,
      Content: aiResponse,
      MessageType: "text",
      TimeStamp: new Date(),
    });

    // Nếu conversation vừa mới được tạo (hoặc tên là placeholder), sinh tiêu đề dựa trên tin nhắn đầu tiên (nếu có)
    if (history.length > 0) {
      const firstUser = history.find(h => h.role === "user") || history[0];
      if (firstUser && firstUser.text) {
        const title = await generateTitleFromFirstMessage(firstUser.text);
        if (title) {
          try {
            await ConversationModel.updateConversation(conversationId, { Name: title });
          } catch (e) {
            console.error("Update conversation name failed:", e);
          }
        }
      }
    }

    return res.json({ code: 200, reply: aiResponse, conversationId });
  } catch (err) {
    console.error("Error:", err);
    return res.status(500).json({
      code: 500,
      message: "Lỗi khi xử lý tin nhắn!",
    });
  }
};
