import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

export const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('🚀 MongoDB Engine Connected Successfully');
    } catch (error) {
        console.error('❌ MongoDB Connection Failure:', error.message);
        process.exit(1);
    }
};