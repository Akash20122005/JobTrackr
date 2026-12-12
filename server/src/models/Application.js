const mongoose = require("mongoose");

const statuses = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    status: { type: String, enum: statuses, default: "Applied", required: true },
    interviewDate: { type: Date, default: null },
    notes: { type: String, trim: true, maxlength: 5000, default: "" },
  },
  { timestamps: true },
);

module.exports = {
  Application: mongoose.model("Application", applicationSchema),
  statuses,
};
