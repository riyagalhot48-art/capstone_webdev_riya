const mongoose = require("mongoose");

module.exports = async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log("MongoDB connected");
  } catch (e) {
    console.error("MongoDB connection failed:", e.message);
    if (/ECONNREFUSED|ServerSelection/i.test(e.message) && /127\.0\.0\.1|localhost/.test(process.env.MONGO_URI || "")) {
      console.error("\n>>> MongoDB is not running on this laptop.");
      console.error(">>> Install MongoDB Community Server (tick 'Install as a Service'), then run this again.");
      console.error(">>> Or press Win+R, type services.msc, find 'MongoDB Server' and click Start.\n");
    }
    process.exit(1);
  }
};
