const Customer = require('../models/Customer');
const Sale = require('../models/Sales');
const Service = require('../models/Service');

const getDashboardStats = async (req, res) => {
  try {
    const totalCustomers = await Customer.countDocuments();
    const totalSales = await Sale.countDocuments();
    const totalServices = await Service.countDocuments();

    // Total pending payments
    const salesPending = await Sale.aggregate([
      { $match: { paymentStatus: 'Pending' } },
      { $group: { _id: null, total: { $sum: '$pendingAmount' } } }
    ]);
    const servicesPending = await Service.aggregate([
      { $match: { paymentStatus: 'Pending' } },
      { $group: { _id: null, total: { $sum: '$pendingAmount' } } }
    ]);
    const totalPending = (salesPending[0]?.total || 0) + (servicesPending[0]?.total || 0);

    // Pending payment records
    const pendingSales = await Sale.find({ paymentStatus: 'Pending' })
      .populate('customerId', 'name phone')
      .select('customerName pendingAmount customerId vehicleName finalPrice paidAmount');

    const pendingServices = await Service.find({ paymentStatus: 'Pending' })
      .populate('customerId', 'name phone')
      .select('customerName pendingAmount customerId vehicleName totalBill paidAmount');

    const today = new Date();
    const windowDate = new Date();
    windowDate.setDate(today.getDate() + 30); // show reminders due within next 30 days

    // ── Reminder Type 1: Services whose nextServiceDate is within 30 days ──
    const serviceReminders = await Service.find({
      nextServiceDate: { $lte: windowDate }
    })
      .populate('customerId', 'name phone')
      .sort({ nextServiceDate: 1 })
      .limit(50);

    // ── Reminder Type 2: Sales where salesDate + 90 days is within 30 days ──
    // (first service due after vehicle purchase — if no service has been done yet)
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(today.getDate() - 90);        // sold ~90 days ago
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(today.getDate() - 60);         // sold at least 60 days ago (due within 30d)

    const salesForReminder = await Sale.find({
      salesDate: { $gte: sixtyDaysAgo, $lte: ninetyDaysAgo }  // sale was 60–90 days ago
    })
      .populate('customerId', 'name phone')
      .sort({ salesDate: 1 });

    // Filter out vehicles that already have a service record
    const salesReminders = [];
    for (const sale of salesForReminder) {
      const hasService = await Service.exists({
        customerId: sale.customerId,
        vehicleName: { $regex: new RegExp(`^${sale.vehicleName}$`, 'i') }
      });
      if (!hasService) {
        // Compute the reminder date (salesDate + 90 days)
        const dueDate = new Date(sale.salesDate);
        dueDate.setDate(dueDate.getDate() + 90);
        salesReminders.push({
          _id: sale._id,
          customerName: sale.customerName,
          customerId: sale.customerId,
          vehicleName: sale.vehicleName,
          serviceDate: sale.salesDate,     // sale date acts as "last event"
          nextServiceDate: dueDate,
          source: 'sale'                   // flag for frontend display
        });
      }
    }

    res.json({
      totalCustomers,
      totalSales,
      totalServices,
      totalPending,
      pendingSales,
      pendingServices,
      serviceReminders,   // from actual service records
      salesReminders      // from sales records (first service due)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getDashboardStats };

