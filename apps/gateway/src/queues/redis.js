import { Queue } from 'bullmq';
import dotenv from 'dotenv';

dotenv.config();

export const redisConfig = {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT || '17438', 10),
    password: process.env.REDIS_PASS,
    maxRetriesPerRequest: null // Mandatory requirement for BullMQ architecture
};

// Define the Document Processing Queue
export const documentQueue = new Queue('document-processing', {
    connection: redisConfig
});

console.log('⚡ BullMQ Ingestion Broker Initialized');
