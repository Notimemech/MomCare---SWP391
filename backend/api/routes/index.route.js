const categoryRoutes = require("./category.route");
const userRoutes = require("./user.route");
const roleRoutes = require("./role.route");
const authRoutes = require("./auth.route");
const blogRoutes = require("./blog.route");
const upLoadRoutes = require("./upload.route");
const journalRoute = require("./journal.route");
const chatRoutes = require("./chat.route");
const qaRoute = require("./qa.route");
const profile = require("./profile.route");
const modelRoute = require("./model.route");
const conversationModel = require("./conversationModel.route");
const messageModel = require("./messageModel.route");
const participationRoute = require("./participation.route");
const attachmentRoute = require("./attachment.route");
const vaccineRoute = require("./vaccine.route");
const analyticsRoutes = require("./analytics.route");

const favoriteRoutes = require("./favorite.route");
const commentRoutes = require("./comment.route");

const vaccineScheduleRoutes = require("./schedule.route");
const vaccinationRecordRoutes = require("./record.route");
const babyRoutes = require("./baby.route");

module.exports = (app) => {
  const version = "/api";

  app.use(version + "/analytics", analyticsRoutes);

  app.use(version + "/qa", qaRoute);

  app.use(version + "/blog", blogRoutes);

  app.use(version + "/vaccines", vaccineRoute);

  app.use(version + "/users", userRoutes);

  app.use(version + "/category", categoryRoutes);

  app.use(version + "/role", roleRoutes);

  app.use(version + "/auth", authRoutes);

  app.use(version + "/upload", upLoadRoutes);

  app.use(version + "/journal", journalRoute);

  app.use(version + "/chat", chatRoutes);

  app.use(version + "/favorites", favoriteRoutes);

  app.use(version + "/comments", commentRoutes);

  app.use(version + "/profile", profile);

  app.use(version + "/models", modelRoute);

  app.use(version + "/schedule", vaccineScheduleRoutes);

  app.use(version + "/record", vaccinationRecordRoutes);

  app.use(version + "/baby", babyRoutes);

  app.use(version + "/conversationModel", conversationModel);

  app.use(version + "/messageModel", messageModel);

  app.use(version + "/participation", participationRoute);
  
  app.use(version + "/attachment", attachmentRoute);
};
