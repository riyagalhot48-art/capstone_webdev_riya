// Run once:  npm run seed   -> creates an admin account (admins can't self-register)
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = "admin@tiffinbox.com";
  if (await User.findOne({ email })) console.log("Admin already exists");
  else {
    await User.create({ name: "Admin", email, passwordHash: await bcrypt.hash("admin123", 10), role: "admin" });
    console.log("Admin created ->", email, "/ admin123 (change this password)");
  }
  await mongoose.disconnect();
})();
