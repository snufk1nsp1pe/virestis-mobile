const express = require("express");
const { changePassword, deleteAccount } = require("../controllers/accountController");
const requireAuth = require("../middleware/auth");

const router = express.Router();

router.put("/password", requireAuth, changePassword);
router.delete("/", requireAuth, deleteAccount);

module.exports = router;
