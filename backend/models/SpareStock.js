const mongoose = require('mongoose');

const spareStockSchema = new mongoose.Schema({
  spareName: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Spare', spareStockSchema);
