
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDB = require("../config/db");
const User = require("../models/User");

const updateAdminPassword = async () => {
  try {
    const email = process.env.ADMIN_EMAIL;
    const newPassword = process.env.ADMIN_PASSWORD;

    if (!email || !newPassword) {
      throw new Error("Admin email or password missing in .env");
    }

    if (newPassword.length < 12) {
      throw new Error("Admin password must contain at least 12 characters");
    }

    await connectDB();

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
      role: "admin",
    });

    if (!user) {
      throw new Error("Admin account not found");
    }

    user.password = await bcrypt.hash(newPassword, 12);

    await user.save();

    console.log("--------------------------------");
    console.log("ADMIN PASSWORD UPDATED SUCCESSFULLY");
    console.log("--------------------------------");
    console.log("Admin:", user.name);
    console.log("Email:", user.email);
    console.log("Role:", user.role);
    console.log("--------------------------------");

  } catch (error) {
    console.error("Password Update Error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

updateAdminPassword();
