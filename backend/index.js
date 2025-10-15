const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const cors = require("cors");
const cookieParser  = require("cookie-parser");

const routesApi = require("./api/routes/index.route");

dotenv.config();

const app = express();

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

app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));

// API Routes
routesApi(app);

app.listen(port, () => {
  console.log(`Website đang chạy trên cổng ${port}`);
});
