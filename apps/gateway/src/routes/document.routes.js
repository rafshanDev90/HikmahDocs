/**
 * LAYER 4: ROUTES
 * Endpoint Mapping & Middleware Configuration Layer
 * 
 * This layer contains:
 * - Route definitions
 * - Middleware configuration (multer, validation, etc.)
 * - HTTP method mapping
 * - Request pipeline setup
 * 
 * Routes are thin - they only map endpoints to controllers
 */

import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import * as documentController from '../controllers/document.controller.js';

const router = express.Router();

// ============================================
// MIDDLEWARE CONFIGURATION
// ============================================

const STORAGE_DIR = path.resolve(process.env.SHARED_STORAGE_PATH || '../../shared_storage');

// Ensure storage directory exists
if (!fs.existsSync(STORAGE_DIR)) {
    fs.mkdirSync(STORAGE_DIR, { recursive: true });
}

// Multer disk storage configuration
const diskStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, STORAGE_DIR),
    filename: (req, file, cb) => {
        const uniqueToken = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
        // Sanitize spaces in filenames for compatibility
        const cleanName = file.originalname.replace(/\s+/g, '_');
        cb(null, `${uniqueToken}-${cleanName}`);
    }
});

// File type filter - only PDF allowed
const fileFilter = (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
        cb(null, true);
    } else {
        cb(new Error('Invalid file format. Only PDF files are accepted.'), false);
    }
};

// Multer middleware
const upload = multer({
    storage: diskStorage,
    fileFilter: fileFilter,
    limits: { fileSize: 25 * 1024 * 1024 } // 25MB limit
});

// ============================================
// ROUTE DEFINITIONS
// ============================================

/**
 * POST /api/v1/documents/upload
 * Upload a new document
 */
router.post('/upload', upload.single('file'), documentController.uploadDocument);

/**
 * GET /api/v1/documents
 * List all documents with pagination
 */
router.get('/', documentController.getAllDocuments);

/**
 * GET /api/v1/documents/stats
 * Get document statistics
 * (Must be before :id route to avoid matching :id)
 */
router.get('/stats', documentController.getDocumentStats);

/**
 * GET /api/v1/documents/:id
 * Retrieve a specific document by ID
 */
router.get('/:id', documentController.getDocumentById);

/**
 * DELETE /api/v1/documents/:id
 * Delete a specific document
 */
router.delete('/:id', documentController.deleteDocument);

export default router;
