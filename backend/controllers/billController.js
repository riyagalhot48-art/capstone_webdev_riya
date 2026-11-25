const mongoose = require("mongoose");
const DeliveryLog = require("../models/DeliveryLog");
const asyncHandler = require("../utils/asyncHandler");
const { isMonth, currentMonth } = require("../utils/dates");

// Monthly bill: ONLY delivered meals are counted (aggregation pipeline).
exports.myBill = asyncHandler(async (req, res) => {
  const month = isMonth(req.query.month) ? req.query.month : currentMonth();

  const lines = await DeliveryLog.aggregate([
    {
      $match: {
        customer: new mongoose.Types.ObjectId(req.user.id),
        status: "delivered",
        date: { $gte: `${month}-01`, $lte: `${month}-31` },
      },
    },
    { $group: { _id: "$subscription", daysDelivered: { $sum: 1 }, total: { $sum: "$amount" } } },
    { $lookup: { from: "subscriptions", localField: "_id", foreignField: "_id", as: "sub" } },
    { $unwind: "$sub" },
    { $lookup: { from: "plans", localField: "sub.plan", foreignField: "_id", as: "plan" } },
    { $unwind: "$plan" },
    {
      $project: {
        _id: 0, subscription: "$_id", planName: "$plan.name", planType: "$plan.type",
        pricePerMeal: "$sub.pricePerMeal", mealsPerDay: "$sub.mealsPerDay",
        daysDelivered: 1, mealsDelivered: { $multiply: ["$daysDelivered", "$sub.mealsPerDay"] }, total: 1,
      },
    },
  ]);

  res.json({ month, lines, grandTotal: lines.reduce((sum, l) => sum + l.total, 0) });
});

// Cook earnings for a month, per customer
exports.cookEarnings = asyncHandler(async (req, res) => {
  const month = isMonth(req.query.month) ? req.query.month : currentMonth();
  const rows = await DeliveryLog.aggregate([
    {
      $match: {
        cook: new mongoose.Types.ObjectId(req.user.id),
        status: "delivered",
        date: { $gte: `${month}-01`, $lte: `${month}-31` },
      },
    },
    { $group: { _id: "$customer", daysDelivered: { $sum: 1 }, total: { $sum: "$amount" } } },
    { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "c" } },
    { $unwind: "$c" },
    { $project: { _id: 0, customer: "$c.name", daysDelivered: 1, total: 1 } },
    { $sort: { total: -1 } },
  ]);
  res.json({ month, rows, grandTotal: rows.reduce((s, r) => s + r.total, 0) });
});
