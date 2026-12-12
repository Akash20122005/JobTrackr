const { Application } = require("../../models/Application");

function ownerFilter(userId, applicationId) {
  return { _id: applicationId, user: userId };
}

async function createApplication(userId, data) {
  return Application.create({ ...data, user: userId });
}

async function listApplications(userId, { status, search }) {
  const filter = { user: userId };
  if (status) {
    filter.status = status;
  }
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const expression = new RegExp(escaped, "i");
    filter.$or = [{ company: expression }, { role: expression }];
  }
  return Application.find(filter).sort({ updatedAt: -1 });
}

async function getApplication(userId, applicationId) {
  return Application.findOne(ownerFilter(userId, applicationId));
}

async function updateApplication(userId, applicationId, data) {
  return Application.findOneAndUpdate(ownerFilter(userId, applicationId), data, {
    new: true,
    runValidators: true,
  });
}

async function deleteApplication(userId, applicationId) {
  return Application.findOneAndDelete(ownerFilter(userId, applicationId));
}

module.exports = {
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
};
