import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const { MONGO_URI } = process.env;

if (!MONGO_URI) {
  throw new Error("MONGO_URI is not defined in environment variables");
}

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1); // exit if initial connection fails
  }
};

mongoose.connection.on("disconnected", () => console.warn("Mongoose disconnected"));
mongoose.connection.on("reconnected", () => console.log("Mongoose reconnected"));
mongoose.connection.on("error", (err) => console.error("MongoDB connection error:", err));

const gracefulExit = async (signal) => {
  await mongoose.connection.close();
  console.log(`Mongoose disconnected on app termination (${signal})`);
  process.exit(0);
};

process.on("SIGINT", () => gracefulExit("SIGINT"));
process.on("SIGTERM", () => gracefulExit("SIGTERM"));

export default connectDB;
