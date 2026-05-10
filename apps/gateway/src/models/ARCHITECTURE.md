/**
 * LAYER 1: MODELS
 * Data Layer - Schema Definition
 * File: src/models/document.js (already exists)
 * 
 * This layer defines the Document schema and MongoDB model.
 * No business logic, just data structure definition.
 */

import mongoose from 'mongoose';

const DocumentSchema = new mongoose.Schema({
    originalName: {
        type: String,
        required: true,
        trim: true
    },
    systemName: {
        type: String,
        required: true,
        unique: true
    },
    mimeType: {
        type: String,
        required: true
    },
    sizeInBytes: {
        type: Number,
        required: true
    },
    storagePath: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed'],
        default: 'pending'
    },
    bullJobId: {
        type: String,
        required: true
    },
    errorMessage: {
        type: String,
        default: null
    }
}, {
    timestamps: true
});

export const Document = mongoose.model('Document', DocumentSchema);
