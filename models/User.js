const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Schema = mongoose.Schema; // Fixed

const userSchema = new Schema({
    email: {
        type: String,
        required: [true, "Email is Required"],
        trim: true,
        unique: true,
        lowercase: true,
        // Added: Basic regex validation for emails
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
    },
    password: {
        type: String,
        required: [true, "Password is Required"],
        minlength: 6,
        select: false // Good job!
    },
    isVerified: {
        type: Boolean, // Added type
        default: false
    },
    accountStatus: {
        type: String,
        enum: ['active', 'suspended', 'pending'],
        default: 'pending' // Added default
    },
    lastLogin: {
        type: Date, // Fixed syntax
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user' // Added default
    }
}, { timestamps: true });

// Pre-save hook
userSchema.pre('save', async function(next) {
    // Only hash the password if it has been modified (or is new)
    if (!this.isModified('password')) return next();

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    } catch (error) {
        console.log(error.message)
    }
});

// Instance method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
    // Note: 'this.password' only exists if you explicitly 
    // .select('+password') in your query!
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);