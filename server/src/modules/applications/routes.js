const express = require("express");
const { authenticate } = require("../../middleware/auth");
const controller = require("./controller");

const router = express.Router();

router.use(authenticate);
router.route("/").get(controller.list).post(controller.create);
router
  .route("/:id")
  .get(controller.read)
  .patch(controller.update)
  .delete(controller.remove);

module.exports = router;
