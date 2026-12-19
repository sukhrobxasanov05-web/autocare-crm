const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
    appointmentId: { type: String, required: false },
    serviceName: { type: String, required: true },
    carName: { type: String, default: '' },
    method: {
      type: String,
      enum: ['payme', 'click', 'uzum', 'card', 'cash'],
      required: true,
    },
    basePrice: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    tipAmount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    cashbackEarned: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['paid', 'pending_cash'],
      default: 'paid',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);