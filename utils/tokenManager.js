const jwt = require('jsonwebtoken');
const Token = require('../models/Token');

const generateTokens = async (res, user) => {
  
    // 1. Create the tokens
    const accessToken = jwt.sign(
        { id: user._id, role: user.role }, 
        process.env.JWT_ACCESS_SECRET, 
        { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
        { id: user._id }, 
        process.env.JWT_REFRESH_SECRET, 
        { expiresIn: '7d' }
    );

    // 2. Save Refresh Token to MongoDB
    // We set the expiration 7 days from now to match the JWT
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await Token.create({
        user: user._id,
        refreshToken: refreshToken,
        expiresAt: expiresAt
    });

    // 3. Set Refresh Token in an HttpOnly Cookie
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV !== 'development', // true in production (HTTPS)
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in ms
    });

    // 4. Return the Access Token (so it can be sent in JSON)
    return accessToken;
};

module.exports = { generateTokens };