const MessageModel = require("../models/messageModelModel");
const ConversationModel = require("../models/conversationModelModel");
const { GoogleGenAI } = require("@google/genai");
const { retrieveAllRelevantInfo } = require("../utils/retrieval");
require("dotenv").config();

// ✅ Khởi tạo Gemini
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey });

// ✅ Utility: Sleep function cho retry
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ✅ Hàm sinh phản hồi từ Gemini với RETRY + FALLBACK
async function generateGeminiReply(history, context, retries = 3) {
  const models = [
    "gemini-2.5-pro", // ✅ Model nhanh nhất, ưu tiên đầu tiên
    "gemini-2.5-flash" // ✅ Fallback 2
  ];

  let lastError = null;

  for (let modelIndex = 0; modelIndex < models.length; modelIndex++) {
    const modelName = models[modelIndex];

    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        console.log(
          `🔄 Thử model: ${modelName} (lần ${attempt + 1}/${retries})`
        );

        // ✅ Đưa context vào đầu nội dung hội thoại
        const fullHistory = [
          {
            role: "user",
            parts: [{ text: context }],
          },
          ...history.map((msg) => ({
            role: msg.role === "user" ? "user" : "model",
            parts: [{ text: msg.text }],
          })),
        ];

        // ✅ Gọi Gemini API
        const response = await ai.models.generateContent({
          model: modelName,
          contents: fullHistory,
        });

        // ✅ Lấy text phản hồi
        const rawText = response.text || "Không có phản hồi từ AI!";

        console.log(`✅ Thành công với model: ${modelName}`);
        return rawText;
      } catch (error) {
        lastError = error;
        console.error(
          `❌ Lỗi với ${modelName} (lần ${attempt + 1}):`,
          error.message
        );

        // ✅ Nếu lỗi 503 hoặc 429 (rate limit), retry
        if (error.status === 503 || error.status === 429) {
          const waitTime = Math.min(
            1000 * Math.pow(2, attempt),
            8000
          ); // Exponential backoff: 1s, 2s, 4s, 8s
          console.log(`⏳ Đợi ${waitTime}ms trước khi thử lại...`);
          await sleep(waitTime);
          continue; // Retry với model hiện tại
        }

        // ✅ Nếu lỗi khác (không phải overload), chuyển sang model tiếp theo
        break;
      }
    }
  }

  // ✅ Nếu tất cả models đều fail, trả về thông báo lỗi
  console.error("❌ Tất cả models đều thất bại:", lastError);
  return "Xin lỗi, hệ thống AI đang quá tải. Vui lòng thử lại sau ít phút! 🙏";
}

/**
 * Xây dựng context động từ retrieval data
 */
function buildDynamicContext(retrievalData) {
  let context = `
Bạn là MomCare AI 🤱 — trợ lý chăm sóc sức khỏe mẹ và bé.
Trả lời bằng tiếng Việt, ngắn gọn (dưới 10 câu), ấm áp và khoa học.
`;

  // ✅ A. THÔNG TIN CÁ NHÂN
  if (retrievalData.personal) {
    const { profile, journal, babies } = retrievalData.personal;

    if (profile) {
      context += `\n--- Thông tin thai kỳ của người dùng ---\n`;
      context += `- Tuần thai hiện tại: ${profile.WeeksPregnant || "chưa rõ"}\n`;
      context += `- Giai đoạn: ${profile.CurrentStage || "chưa rõ"}\n`;
      if (profile.DueDate) {
        context += `- Ngày dự sinh: ${new Date(
          profile.DueDate
        ).toLocaleDateString("vi-VN")}\n`;
      }
    }

    if (journal && journal.length > 0) {
      context += `\n--- Nhật ký sức khỏe gần đây ---\n`;
      journal.forEach((j, i) => {
        context += `${i + 1}. ${new Date(j.CreatedAt).toLocaleDateString(
          "vi-VN"
        )}: `;
        if (j.Symptoms) context += `Triệu chứng: ${j.Symptoms}. `;
        if (j.Mood) context += `Tâm trạng: ${j.Mood}. `;
        if (j.Weight) context += `Cân nặng: ${j.Weight}kg. `;
        if (j.KickCount) context += `Số lần đá: ${j.KickCount}.`;
        context += `\n`;
      });
    }

    if (babies && babies.length > 0) {
      context += `\n--- Thông tin con ---\n`;
      babies.forEach((b, i) => {
        context += `${i + 1}. ${b.FullName} (${b.Gender}), ${b.AgeInMonths} tháng tuổi\n`;
      });
    }
  }

  // ✅ B. KNOWLEDGE BASE
  if (retrievalData.content && retrievalData.content.length > 0) {
    context += `\n--- Kiến thức từ bài viết chuyên môn ---\n`;
    retrievalData.content.forEach((c, i) => {
      context += `${i + 1}. [${c.CategoryName}] ${c.ContentTitle}\n`;
      context += `   ${c.ContentDesc.substring(0, 200)}...\n`;
    });
  }

  // ✅ C. VACCINE INFORMATION (MỚI THÊM)
  if (retrievalData.vaccine && retrievalData.vaccine.length > 0) {
    context += `\n--- Thông tin Vaccine ---\n`;
    retrievalData.vaccine.forEach((v, i) => {
      context += `${i + 1}. ${v.VaccineName} (phòng ${v.Pathogen})\n`;
      context += `   - Mô tả: ${v.Description}\n`;
      context += `   - Lợi ích: ${v.Benefit}\n`;
      if (v.Contraindication) {
        context += `   - Chống chỉ định: ${v.Contraindication}\n`;
      }
    });
  }

  // ✅ D. VACCINE SCHEDULE FOR MOM (MỚI THÊM)
  if (retrievalData.vaccineScheduleMom && retrievalData.vaccineScheduleMom.length > 0) {
    context += `\n--- Lịch tiêm chủng cho mẹ (theo tuần thai) ---\n`;
    retrievalData.vaccineScheduleMom.forEach((vs, i) => {
      context += `${i + 1}. ${vs.VaccineName} - Tuần ${vs.ScheduledWeek} (mũi ${vs.DoseNumber}/${vs.TotalDose})\n`;
      context += `   - ${vs.Description}\n`;
    });
  }

  // ✅ E. VACCINE SCHEDULE FOR BABY (MỚI THÊM)
  if (retrievalData.vaccineScheduleBaby && retrievalData.vaccineScheduleBaby.length > 0) {
    context += `\n--- Lịch tiêm chủng cho bé (theo tháng tuổi) ---\n`;
    retrievalData.vaccineScheduleBaby.forEach((vs, i) => {
      context += `${i + 1}. ${vs.VaccineName} - Tháng ${vs.ScheduledMonth} (mũi ${vs.DoseNumber}/${vs.TotalDose})\n`;
      context += `   - ${vs.Description}\n`;
    });
  }

  // ✅ F. VACCINATION RECORDS (MỚI THÊM)
  if (retrievalData.vaccineRecords && retrievalData.vaccineRecords.length > 0) {
    context += `\n--- Lịch sử tiêm chủng ---\n`;
    retrievalData.vaccineRecords.forEach((vr, i) => {
      const targetName = vr.BabyName || "Mẹ";
      const injectedDate = vr.InjectedDate 
        ? new Date(vr.InjectedDate).toLocaleDateString("vi-VN")
        : "Chưa tiêm";
      context += `${i + 1}. ${vr.VaccineName} (${targetName}) - ${vr.Status} - ${injectedDate}\n`;
    });
  }

  context += `\n--- Hướng dẫn trả lời ---
- Ưu tiên sử dụng thông tin cá nhân, lịch tiêm chủng và kiến thức chuyên môn ở trên
- Nếu có thông tin thai kỳ hoặc thông tin bé, hãy cá nhân hóa câu trả lời
- Đối với câu hỏi về vaccine, trả lời dựa trên lịch tiêm chuẩn và lịch sử tiêm chủng
- Nếu không có thông tin liên quan, trả lời dựa trên kiến thức chung
- Luôn lịch sự, ấm áp và khoa học
`;

  return context;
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
    const { ConversationModelID, History, UserID } = req.body;

    // ✅ Đảm bảo conversation tồn tại
    let conversationId = ConversationModelID;
    if (!conversationId) {
      conversationId = await ConversationModel.createConversation({
        Name: "Cuộc trò chuyện mới",
        CreateAt: new Date(),
      });
    }

    // ✅ Lấy câu hỏi cuối cùng của user
    const lastUserMessage = History[History.length - 1]?.text || "";

    // ✅ BƯỚC 1: RETRIEVAL
    const retrievalData = await retrieveAllRelevantInfo(
      UserID,
      lastUserMessage
    );

    // ✅ BƯỚC 2: BUILD CONTEXT
    const dynamicContext = buildDynamicContext(retrievalData);

    console.log("📋 Dynamic Context:", dynamicContext);

    // ✅ BƯỚC 3: GENERATION với RETRY + FALLBACK
    const aiResponse = await generateGeminiReply(History, dynamicContext, 3);

    if (!aiResponse || aiResponse.trim() === "") {
      return res.status(500).json({
        code: 500,
        message: "Gemini không trả phản hồi hợp lệ!",
      });
    }

    // ✅ Lưu phản hồi AI
    await MessageModel.createMessage({
      UserID: null,
      ModelID: 1,
      ConversationModelID: conversationId,
      Content: aiResponse,
      MessageType: "text",
      TimeStamp: new Date(),
    });

    // ✅ (Optional) Trả về sources
    const sources = [
      ...retrievalData.content.map((c) => c.ContentTitle),
    ];

    return res.json({
      code: 200,
      reply: aiResponse,
      conversationId,
      sources: sources.length > 0 ? sources : undefined,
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
