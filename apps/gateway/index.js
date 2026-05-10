import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { documentQueue } from "./src/queues/redis.js";
import { connectDB } from "./src/config/db.js";

import documentRoutes from "./src/routes/document.routes.js"

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Bind Multi-Tenant Storage Route Subsystem
app.use("/api/v1/documents", documentRoutes);


// Routes
app.get("/", (req, res) => {
    res.send("HikmahDocs Gateway API Running");
});

// Database Connection
connectDB();

app.listen(PORT, () => {
    console.log(`🚀 Gateway Server Running on Port ${PORT}`);
});