const { Types } = require("mongoose");
const { statuses } = require("../../models/Application");

const allowedFields = new Set(["company", "role", "status", "interviewDate", "notes"]);

function validateApplication(body, { partial = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Application data must be an object" };
  }

  const unexpected = Object.keys(body).filter((key) => !allowedFields.has(key));
  if (unexpected.length > 0) {
    return { error: `Unsupported field: ${unexpected[0]}` };
  }

  const data = {};
  for (const field of ["company", "role", "notes"]) {
    if (body[field] === undefined) {
      if (!partial && field !== "notes") {
        return { error: `${field} is required` };
      }
      continue;
    }
    if (typeof body[field] !== "string") {
      return { error: `${field} must be a string` };
    }
    const value = body[field].trim();
    const maxLength = field === "notes" ? 5000 : 120;
    if (value.length > maxLength || (!partial && field !== "notes" && !value)) {
      return { error: `${field} is invalid` };
    }
    data[field] = value;
  }

  if (body.status !== undefined) {
    if (!statuses.includes(body.status)) {
      return { error: "status is invalid" };
    }
    data.status = body.status;
  } else if (!partial) {
    data.status = "Applied";
  }

  if (body.interviewDate !== undefined) {
    if (body.interviewDate === null || body.interviewDate === "") {
      data.interviewDate = null;
    } else {
      const date = new Date(body.interviewDate);
      if (Number.isNaN(date.getTime())) {
        return { error: "interviewDate must be a valid date" };
      }
      data.interviewDate = date;
    }
  }

  if (!partial && (data.company === undefined || data.role === undefined)) {
    return { error: "company and role are required" };
  }
  if (partial && Object.keys(data).length === 0) {
    return { error: "At least one supported field is required" };
  }

  return { data };
}

function isValidApplicationId(id) {
  return Types.ObjectId.isValid(id) && String(new Types.ObjectId(id)) === id;
}

module.exports = { isValidApplicationId, validateApplication };
