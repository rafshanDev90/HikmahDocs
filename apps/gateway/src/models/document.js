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
    timestamps: true // Automatically injects createdAt and updatedAt fields
});

export const Document = mongoose.model('Document', DocumentSchema);
