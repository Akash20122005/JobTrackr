const { Application, statuses } = require("../../models/Application");

async function getDashboardSummary(userId) {
  const groupedCounts = await Application.aggregate([
    { $match: { user: new Application.base.Types.ObjectId(userId) } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);
  const statusCounts = Object.fromEntries(statuses.map((status) => [status, 0]));
  for (const item of groupedCounts) {
    statusCounts[item._id] = item.count;
  }

  return {
    total: Object.values(statusCounts).reduce((total, count) => total + count, 0),
    byStatus: statusCounts,
  };
}

module.exports = { getDashboardSummary };
