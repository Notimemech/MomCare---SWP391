const express = require("express");
const dotenv = require("dotenv");
const sql = require("mssql");
const path = require("path");
const cors = require("cors");

const app = express();

dotenv.config();

app.use(cors());

const port = process.env.PORT || 5000;

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

app.use(express.static(path.join(__dirname, 'public')));

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  options: {
    trustServerCertificate: true,
    trustedConnection: false
  }
};

app.get('/', async (req, res) => {
  return res.json("Hello World");
});

app.get('/category', async (req, res) => {
  try {
    const pool = await sql.connect(config);
    const data = pool.request().query("SELECT * FROM Category");
    data.then(result => {
      return res.json(result);
    })
  } catch (error) {
    console.log(error);
  }
});

app.get('/user', async (req, res) => {
  try {
    const pool = await sql.connect(config);
    const data = pool.request().query("SELECT * FROM [User]");
    data.then(result => {
      return res.json(result);
    })
  } catch (error) {
    console.log(error);
  }
});

app.listen(port, () => {
  console.log(`Website đang chạy trên cổng ${port}`);
});
