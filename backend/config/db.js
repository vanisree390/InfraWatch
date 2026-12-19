
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env");
    }

    const connection = await mongoose.connect(
      process.env.MONGO_URI
    );

    console.log("MongoDB Connected Successfully");
    console.log("Host:", connection.connection.host);
    console.log("Database:", connection.connection.name);

  } catch (error) {
    console.error(
      "MongoDB connection failed:",
      error.message
    );

    throw error;
  }
};

export default connectDB;
