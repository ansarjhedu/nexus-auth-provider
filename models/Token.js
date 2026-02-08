const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const tokenSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId, // Fixed typo from typeof
        ref: 'User',
        required: true
    },
    refreshToken: {
        type: String,
        required: true,
        index: true // Adding an index makes lookups faster
    },
    expiresAt: {
        type: Date,
        required: true,
        index: { expires: 0 } // This is the TTL Index! 
        // MongoDB will delete this doc automatically at this Date.
    }
});

module.exports = mongoose.model('Token', tokenSchema);