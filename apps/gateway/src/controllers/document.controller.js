/**
 * LAYER 3: CONTROLLERS
 * Request/Response Handler Layer
 * 
 * This layer contains:
 * - HTTP request handling
 * - Response formatting
 * - Input validation
 * - HTTP status code management
 * - Error translation to HTTP responses
 * 
 * Controllers call services and format responses
 */

import * as documentService from '../services/document.service.js';

/**
 * POST /api/v1/documents/upload
 * Upload and queue a document for processing
 */
export const uploadDocument = async (req, res) => {
    try {
        // Validate file exists (multer middleware ensures this)
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'MISSING_FILE',
                message: 'No file provided. Please upload a PDF document.'
            });
        }

        // Call service to create document
        const { document, jobId } = await documentService.createDocument(req.file);

        // Return 202 Accepted (async processing)
        return res.status(202).json({
            success: true,
            message: 'Document received and queued for processing',
            data: {
                documentId: document._id,
                originalName: document.originalName,
                status: document.status,
                jobId: jobId,
                createdAt: document.createdAt
            }
        });
    } catch (error) {
        console.error('❌ Upload Error:', error);
        return res.status(500).json({
            success: false,
            error: 'UPLOAD_FAILED',
            message: error.message
        });
    }
};

/**
 * GET /api/v1/documents
 * Retrieve all documents
 */
export const getAllDocuments = async (req, res) => {
    try {
        // Extract query parameters
        const skip = parseInt(req.query.skip) || 0;
        const limit = parseInt(req.query.limit) || 50;

        // Call service
        const documents = await documentService.fetchAllDocuments({
            skip,
            limit,
            sort: { createdAt: -1 }
        });

        return res.status(200).json({
            success: true,
            message: 'Documents retrieved successfully',
            data: documents,
            pagination: {
                skip,
                limit,
                count: documents.length
            }
        });
    } catch (error) {
        console.error('❌ Get All Documents Error:', error);
        return res.status(500).json({
            success: false,
            error: 'FETCH_FAILED',
            message: error.message
        });
    }
};

/**
 * GET /api/v1/documents/:id
 * Retrieve a single document by ID
 */
export const getDocumentById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ObjectId format
        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                error: 'INVALID_ID',
                message: 'Invalid document ID format'
            });
        }

        // Call service
        const document = await documentService.fetchDocumentById(id);

        return res.status(200).json({
            success: true,
            message: 'Document retrieved successfully',
            data: document
        });
    } catch (error) {
        console.error('❌ Get Document Error:', error);
        
        const statusCode = error.message.includes('not found') ? 404 : 500;
        return res.status(statusCode).json({
            success: false,
            error: statusCode === 404 ? 'NOT_FOUND' : 'FETCH_FAILED',
            message: error.message
        });
    }
};

/**
 * DELETE /api/v1/documents/:id
 * Delete a document
 */
export const deleteDocument = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ObjectId format
        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                error: 'INVALID_ID',
                message: 'Invalid document ID format'
            });
        }

        // Call service
        const document = await documentService.removeDocument(id);

        return res.status(200).json({
            success: true,
            message: 'Document deleted successfully',
            data: {
                documentId: document._id,
                originalName: document.originalName
            }
        });
    } catch (error) {
        console.error('❌ Delete Document Error:', error);
        
        const statusCode = error.message.includes('not found') ? 404 : 500;
        return res.status(statusCode).json({
            success: false,
            error: statusCode === 404 ? 'NOT_FOUND' : 'DELETE_FAILED',
            message: error.message
        });
    }
};

/**
 * GET /api/v1/documents/stats
 * Get document statistics
 */
export const getDocumentStats = async (req, res) => {
    try {
        const stats = await documentService.getDocumentStats();

        return res.status(200).json({
            success: true,
            message: 'Document statistics retrieved',
            data: stats
        });
    } catch (error) {
        console.error('❌ Stats Error:', error);
        return res.status(500).json({
            success: false,
            error: 'STATS_FAILED',
            message: error.message
        });
    }
};
