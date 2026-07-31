const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
require("dotenv").config();

const User = require("./models/User");

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("Connected to MongoDB");

    const hashedPassword = await bcrypt.hash("Admin@123", 10);

    const admin = await User.create({
      name: "System Admin",
      email: "admin@smartcity.com",
      password: hashedPassword,
      role: "admin",
    });

    console.log("Admin created successfully:", admin);

    await mongoose.disconnect();
  } catch (error) {
    console.error("Error creating admin:", error);
  }
}

createAdmin();