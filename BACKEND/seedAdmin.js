import mongoose from "mongoose";
import userModel from "./src/models/user.model.js";
import { config } from "./src/config/config.js";

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;

if (!email || !password || password.length < 10) {
  console.log("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 10 characters) first.");
  process.exit(1);
}

await mongoose.connect(config.MONGO_URI);

const exists = await userModel.findOne({ email: email.toLowerCase() });

if (exists) {
  console.log("Admin already exists");
} else {
  await userModel.create({
    name: "Admin",
    email,
    password,
    contact: "9999999999",
    role: "admin",
  });
  console.log("Admin created");
}

process.exit();