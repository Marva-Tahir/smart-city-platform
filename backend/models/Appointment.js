const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    departmentLabel: {
      type: String,
      required: true,
    },
    facility: {
      type: String,
      required: true,
    },
    subDepartment: {
      type: String,
      required: true,
    },
    serviceType: {
      type: String,
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid"],
      default: "Pending",
    },
    user: {
      type: String,
      required: true,
    },
    billingName: String,
    billingEmail: String,
  },
  {
    timestamps: true,
  }
);

const Appointment = mongoose.model("Appointment", appointmentSchema);

module.exports = Appointment;
