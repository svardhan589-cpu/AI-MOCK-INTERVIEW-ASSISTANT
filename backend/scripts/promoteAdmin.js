
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const promoteAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL;

    if (!email) {
      throw new Error("ADMIN_EMAIL is missing in .env");
    }

    await connectDB();

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      throw new Error("No account found with the configured ADMIN_EMAIL");
    }

    user.role = "admin";
    await user.save();

    console.log("--------------------------------");
    console.log("ADMIN ACCOUNT UPDATED SUCCESSFULLY");
    console.log("--------------------------------");
    console.log("Name:", user.name);
    console.log("Email:", user.email);
    console.log("Role:", user.role);
    console.log("--------------------------------");

  } catch (error) {
    console.error("Admin Promotion Error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

promoteAdmin();
