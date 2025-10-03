// db.js
const mongoose = require("mongoose");

async function connectToDb() {
  const uri = process.env.MONGO_URI || "mongodb://localhost:27017/meetdb";
  mongoose.set("strictQuery", false);
  await mongoose.connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log("Connected to MongoDB");
}

module.exports = { connectToDb, mongoose };
