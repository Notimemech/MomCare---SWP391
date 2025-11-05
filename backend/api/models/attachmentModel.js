const sql = require("mssql");
const database = require("../config/database");

module.exports.getAllAttachments = async () => {
  const pool = await database.connect();
  const result = await pool.request().query("SELECT * FROM [Attachments]");
  return result.recordset;
};

module.exports.getAttachmentById = async (AttachmentID) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("AttachmentID", sql.BigInt, AttachmentID)
    .query("SELECT * FROM [Attachments] WHERE AttachmentID = @AttachmentID");
  return result.recordset[0];
};

module.exports.createAttachment = async (data) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("OriginalFileName", sql.NVarChar(sql.MAX), data.OriginalFileName)
    .input("MessageID", sql.BigInt, data.MessageID)
    .input("FileSize", sql.BigInt, data.FileSize)
    .input("CreateAt", sql.DateTime, new Date())
    .input("StorageURL", sql.NVarChar(sql.MAX), data.StorageURL)
    .input("FileType", sql.NVarChar(50), data.FileType)
    .query(`INSERT INTO [Attachments]
        (OriginalFileName, MessageID, FileSize, CreateAt, StorageURL, FileType)
        VALUES (@OriginalFileName, @MessageID, @FileSize, @CreateAt, @StorageURL, @FileType)`);
  return result.rowsAffected;
};

module.exports.deleteAttachment = async (AttachmentID) => {
  const pool = await database.connect();
  const result = await pool
    .request()
    .input("AttachmentID", sql.BigInt, AttachmentID)
    .query("DELETE FROM [Attachments] WHERE AttachmentID=@AttachmentID");
  return result.rowsAffected;
};
