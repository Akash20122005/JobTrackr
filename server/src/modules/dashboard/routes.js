const express = require("express");
const { authenticate } = require("../../middleware/auth");
const { getSummary } = require("./controller");

const router = express.Router();

router.get("/", authenticate, getSummary);

module.exports = router;
