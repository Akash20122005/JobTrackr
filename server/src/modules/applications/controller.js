const { statuses } = require("../../models/Application");
const { isValidApplicationId, validateApplication } = require("./validation");
const service = require("./service");

function serialize(application) {
  return {
    id: application.id,
    company: application.company,
    role: application.role,
    status: application.status,
    interviewDate: application.interviewDate,
    notes: application.notes,
    createdAt: application.createdAt,
    updatedAt: application.updatedAt,
  };
}

function respondError(error, res) {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ error: "Application data is invalid" });
  }
  console.error(error);
  return res.status(500).json({ error: "Internal server error" });
}

async function create(req, res) {
  const { data, error } = validateApplication(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  try {
    const application = await service.createApplication(req.user.id, data);
    return res.status(201).json({ application: serialize(application) });
  } catch (createError) {
    return respondError(createError, res);
  }
}

async function list(req, res) {
  const { status, search } = req.query;
  if (status && !statuses.includes(status)) {
    return res.status(400).json({ error: "status filter is invalid" });
  }
  if (search !== undefined && (typeof search !== "string" || search.length > 100)) {
    return res.status(400).json({ error: "search filter is invalid" });
  }
  try {
    const applications = await service.listApplications(req.user.id, {
      status,
      search: search ? search.trim() : "",
    });
    return res.json({ applications: applications.map(serialize) });
  } catch (error) {
    return respondError(error, res);
  }
}

async function read(req, res) {
  if (!isValidApplicationId(req.params.id)) {
    return res.status(400).json({ error: "Application ID is invalid" });
  }
  try {
    const application = await service.getApplication(req.user.id, req.params.id);
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    return res.json({ application: serialize(application) });
  } catch (error) {
    return respondError(error, res);
  }
}

async function update(req, res) {
  if (!isValidApplicationId(req.params.id)) {
    return res.status(400).json({ error: "Application ID is invalid" });
  }
  const { data, error } = validateApplication(req.body, { partial: true });
  if (error) {
    return res.status(400).json({ error });
  }
  try {
    const application = await service.updateApplication(req.user.id, req.params.id, data);
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    return res.json({ application: serialize(application) });
  } catch (updateError) {
    return respondError(updateError, res);
  }
}

async function remove(req, res) {
  if (!isValidApplicationId(req.params.id)) {
    return res.status(400).json({ error: "Application ID is invalid" });
  }
  try {
    const application = await service.deleteApplication(req.user.id, req.params.id);
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    return res.status(204).end();
  } catch (error) {
    return respondError(error, res);
  }
}

module.exports = { create, list, read, remove, update };
