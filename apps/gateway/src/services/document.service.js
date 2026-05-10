/**
 * LAYER 2: SERVICES
 * Business Logic Layer
 * 
 * This layer contains:
 * - Core business logic
 * - Data access and manipulation
 * - Queue management
 * - Database operations
 * - Error handling
 * 
 * Services are pure functions that don't know about HTTP
 */

import path from 'path';
import fs from 'fs';
import { Document } from '../models/document.js';
import { documentQueue } from '../queues/redis.js';

const STORAGE_DIR = path.resolve(process.env.SHARED_STORAGE_PATH || '../../shared_storage');

// Ensure storage directory exists
if (!fs.existsSync(STORAGE_DIR)) {
    fs.mkdirSync(STORAGE_DIR, { recursive: true });
}

/**
 * Create a new document record and queue processing job
 * @param {Object} fileData - File metadata from multer
 * @returns {Promise<Object>} - Created document and job info
 */
export const createDocument = async (fileData) => {
    try {
        // Validate file exists
        if (!fileData) {
            throw new Error('File data is required');
        }

        // Queue async processing job
        const processingJob = await documentQueue.add(
            'extract-and-embed',
            {
                filename: fileData.filename,
                absolutePath: fileData.path,
                mimeType: fileData.mimetype
            },
            {
                attempts: 3,
                backoff: { type: 'exponential', delay: 3000 }
            }
        );

        // Persist document metadata to MongoDB
        const documentRecord = await Document.create({
            originalName: fileData.originalname,
            systemName: fileData.filename,
            mimeType: fileData.mimetype,
            sizeInBytes: fileData.size,
            storagePath: fileData.path,
            status: 'pending',
            bullJobId: processingJob.id
        });

        return {
            document: documentRecord,
            jobId: processingJob.id
        };
    } catch (error) {
        throw new Error(`Failed to create document: ${error.message}`);
    }
};

/**
 * Retrieve all documents with pagination support
 * @param {Object} options - Query options (skip, limit, sort)
 * @returns {Promise<Array>} - Array of documents
 */
export const fetchAllDocuments = async (options = {}) => {
    try {
        const { skip = 0, limit = 50, sort = { createdAt: -1 } } = options;

        const documents = await Document.find()
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean();

        return documents;
    } catch (error) {
        throw new Error(`Failed to fetch documents: ${error.message}`);
    }
};

/**
 * Retrieve a single document by ID
 * @param {String} documentId - MongoDB document ID
 * @returns {Promise<Object>} - Document object
 */
export const fetchDocumentById = async (documentId) => {
    try {
        const document = await Document.findById(documentId).lean();

        if (!document) {
            throw new Error('Document not found');
        }

        return document;
    } catch (error) {
        throw new Error(`Failed to fetch document: ${error.message}`);
    }
};

/**
 * Update document status
 * @param {String} documentId - MongoDB document ID
 * @param {String} status - New status (pending, processing, completed, failed)
 * @param {String} errorMessage - Optional error message
 * @returns {Promise<Object>} - Updated document
 */
export const updateDocumentStatus = async (documentId, status, errorMessage = null) => {
    try {
        const updateData = { status };
        if (errorMessage) {
            updateData.errorMessage = errorMessage;
        }

        const document = await Document.findByIdAndUpdate(
            documentId,
            updateData,
            { new: true }
        );

        if (!document) {
            throw new Error('Document not found');
        }

        return document;
    } catch (error) {
        throw new Error(`Failed to update document status: ${error.message}`);
    }
};

/**
 * Delete a document and its associated file
 * @param {String} documentId - MongoDB document ID
 * @returns {Promise<Object>} - Deleted document info
 */
export const removeDocument = async (documentId) => {
    try {
        const document = await Document.findByIdAndDelete(documentId);

        if (!document) {
            throw new Error('Document not found');
        }

        // Delete file from storage system
        try {
            if (fs.existsSync(document.storagePath)) {
                fs.unlinkSync(document.storagePath);
            }
        } catch (fileError) {
            console.warn(`Warning: Failed to delete file: ${document.storagePath}`);
        }

        return document;
    } catch (error) {
        throw new Error(`Failed to delete document: ${error.message}`);
    }
};

/**
 * Get document statistics
 * @returns {Promise<Object>} - Document count by status
 */
export const getDocumentStats = async () => {
    try {
        const stats = await Document.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        return stats;
    } catch (error) {
        throw new Error(`Failed to get document statistics: ${error.message}`);
    }
};
