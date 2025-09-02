const mongoose = require("mongoose");

const ConnectionString = process.env.MONGO_URI;

async function connectToDatabase() {
  try {
    await mongoose.connect(ConnectionString);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Couldn't connect to the database");
  }
}

module.exports = connectToDatabase;
