const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const http = require("http");
const { Server } = require("socket.io");

const routesApi = require("./api/routes/index.route");

dotenv.config();

const app = express();
const httpServer = http.createServer(app);

app.use(cors({
  origin: "http://localhost:3000", // Chỉ định 1 tên miền cụ thể,
  credentials: true, // Cho phép gửi cookie
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"], // Các phương thức được phép
  allowedHeaders: ["Content-Type", "Authorization"]
}));

/* New Route to the TinyMCE Node module */
app.use('/tinymce', express.static(path.join(__dirname, 'node_modules', 'tinymce')));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cấu hình lấy được cookie
app.use(cookieParser());

const port = process.env.PORT || 5000;

app.use(express.static(path.join(__dirname, '../frontend/public')));

// Khởi tạo socket.io server
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:3000", // FE chạy ở 3000
    methods: ["GET", "POST"]
  },
});

// Khi có client kết nối
io.on("connection", (socket) => {
  console.log("New user connected:", socket.id);

  socket.on("joinRoom", (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.id} joined room ${roomId}`);
  });

  // Khi nhận tin nhắn từ client
  socket.on("sendMessage", (msg, roomId) => {
    // BE nhận được tín hiệu bên FE, phát lại để cho người nhắn còn lại nhìn được
    socket.broadcast.to(roomId).emit("newMessage", msg);

    io.emit("updateUserList", {
      userId: msg.SenderID,
      latestMessage: msg ? (msg.Content ? msg.Content : `${msg.Username} đã gửi 1 ảnh`) : "Chưa có tin nhắn",
      createdAt: msg.CreatedAt,
    });
  });

  socket.on("deleteMessage", ({ messageId, conversationId, userId  }) => {
    // Phát đến các client khác trong cùng phòng (trừ người gửi)
    socket.broadcast.to(conversationId).emit("messageDeleted", { messageId });

    io.emit("updateUserList", {
      conversationId,
      userId,
      latestMessage: "Tin nhắn đã bị xóa",
      createdAt: new Date().toISOString(),
    });
  });


  // Khi user rời khỏi
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// API Routes
routesApi(app);

httpServer.listen(port, () => {
  console.log(`Website đang chạy trên cổng ${port}`);
});
