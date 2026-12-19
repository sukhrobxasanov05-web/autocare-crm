const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    client: { type: String, required: true, trim: true },
    vehicle: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["wash", "maintenance"],
      default: "maintenance",
    },
    work: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0, default: 0 },
    duration: { type: Number, min: 0, default: 30 },
    date: {
      type: String,
      required: true,
      default: () => new Date().toISOString().split("T")[0],
    },
    nextService: { type: String, default: "-" },
    status: {
      type: String,
      enum: ["Completed", "In Progress", "Pending"],
      default: "Completed",
    },
    isPaid: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Service", serviceSchema);