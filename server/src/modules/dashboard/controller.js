const { getDashboardSummary } = require("./service");

async function getSummary(req, res) {
  try {
    const summary = await getDashboardSummary(req.user.id);
    return res.json({ summary });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

module.exports = { getSummary };
