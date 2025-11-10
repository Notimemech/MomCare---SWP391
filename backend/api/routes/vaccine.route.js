const express = require("express");
const router = express.Router();
const vaccineController = require("../controllers/vaccine.controller");

router.get("/", vaccineController.index);

router.get("/:id", vaccineController.detail);

router.post("/", vaccineController.create);

router.put("/:id", vaccineController.update);

router.delete("/:id", vaccineController.remove);

router.put("/restore/:id", vaccineController.restore);

module.exports = router;
