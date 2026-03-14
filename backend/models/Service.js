const mongoose = require('mongoose');

const spareItemSchema = new mongoose.Schema({
  spareName: { type: String, required: true },
  price: { type: Number, required: true, default: 0 },
  quantity: { type: Number, required: true, default: 1 }
}, { _id: false });

const serviceSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  customerName: { type: String },
  vehicleName: { type: String, required: true },
  kmRun: { type: Number },
  serviceType: { type: String },            // free-text, entered manually by admin
  labourCost: { type: Number, default: 0 },
  spareItems: { type: [spareItemSchema], default: [] }, // individual spare parts used
  spareCost: { type: Number, default: 0 },  // auto sum of spareItems price*qty
  totalBill: { type: Number, default: 0 },  // labourCost + spareCost
  paidAmount: { type: Number, default: 0 },
  pendingAmount: { type: Number, default: 0 },
  paymentStatus: { type: String, enum: ['Paid', 'Pending'], default: 'Pending' },
  serviceDate: { type: Date, default: Date.now },
  nextServiceDate: { type: Date }           // serviceDate + 90 days (auto)
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
