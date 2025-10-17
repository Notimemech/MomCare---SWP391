const express = require("express");
const router = express.Router();
const controller = require("../controllers/category.controller");

// RESTful routes
router.get("/", controller.index);
router.get("/:CategoryID", controller.detail);
router.post("/", controller.create);
router.put("/:CategoryID", controller.update);
router.delete("/:CategoryID", controller.delete);
router.put("/restore/:CategoryID", controller.restore);

module.exports = router;
