const mongoose = require('mongoose');

const serviceRecordSchema = new mongoose.Schema(
  {
    client: { type: String, required: true, trim: true },
    vehicle: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['wash', 'maintenance'],
      default: 'maintenance',
    },
    work: { type: String, required: true, trim: true },
    price: { type: Number, required: true },
    date: { type: String, required: true },
    nextService: { type: String, default: '-' },
    status: {
      type: String,
      enum: ['Completed', 'In Progress', 'Pending'],
      default: 'Completed',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ServiceRecord', serviceRecordSchema);