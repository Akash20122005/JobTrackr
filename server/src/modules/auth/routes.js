const express = require("express");
const { authenticate } = require("../../middleware/auth");
const { issueCsrfToken } = require("../../middleware/csrf");
const { currentUser, loginUser, logoutUser, registerUser } = require("./controller");

const router = express.Router();

router.get("/csrf", issueCsrfToken);
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", authenticate, logoutUser);
router.get("/me", authenticate, currentUser);

module.exports = router;
