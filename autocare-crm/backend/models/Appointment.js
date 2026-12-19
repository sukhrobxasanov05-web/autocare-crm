const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    client: { type: String, required: true, trim: true },
    vehicle: { type: String, required: true, trim: true },
    serviceName: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['wash', 'maintenance'],
      default: 'wash',
    },
    date: { type: String, required: true },
    time: { type: String, required: true },
    price: { type: Number, default: 0, min: 0 },
    isPaid: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['Scheduled', 'In Progress', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);