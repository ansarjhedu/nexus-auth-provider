const User = require('../models/User');
const {generateTokens} = require('../utils/tokenManager')
const jwt = require('jsonwebtoken')
const Token = require('../models/Token')

const registerUser = async (req, res) => {
    try {
        const { email, password, role } = req.body;

        if (!email || !password || !role) {
            return res.status(400).json({ error: 'One or more fields are missing' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            // Using a generic message is safer, but for registration, 
            // telling them the user exists is usually okay.
            return res.status(400).json({ error: 'User already exists' });
        }

        const user = await User.create({ email, password, role });

        return res.status(201).json({
            id: user._id,
            email: user.email,
            role: user.role,
            message: 'User registered Successfully'
        });
    } catch (error) {
        return res.status(500).json({ error: "Internal Server Error" });
    }
};

const loginUser = async (req, res) => {
    try {
        const {email, password} = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // CORRECT WAY: Select the password during the find query
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Since we did .select('+password'), user.password is now available
        const isPasswordCorrect = await user.comparePassword(password);
        if (!isPasswordCorrect) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        //let's generate tokens 
        // This handles the DB save and the Cookie automatically!
        const accessToken =await generateTokens(res, user);

        // 3. Update last login (Good for audits)
        await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });
        

        // Success! (Next step: Tokens)
        return res.status(200).json({
            message: "Login successful",
            accessToken, // Frontend stores this in memory
            user: { id: user._id, email: user.email, role: user.role }
        });
    } catch (error) {
        return res.status(500).json({ error: "Internal Server Error" });
    }
};

const refreshSession = async (req, res) => {
    try {
        // 1. Get refreshtoken (No await needed for cookies)
        const refreshtokenString = req.cookies.refreshToken;
        if (!refreshtokenString) {
            return res.status(401).json("Unauthorized Access");
        }

        // 2. Verify token
        let decoded;
        try {
            decoded = jwt.verify(refreshtokenString, process.env.JWT_REFRESH_SECRET);
        } catch (error) {
            return res.status(403).json({ error: "Invalid or expired refresh token" });
        }

        // 3. Find and Delete in DB
      
        const deletedToken = await Token.findOneAndDelete({ refreshToken: refreshtokenString });

        if (!deletedToken) {
            await Token.deleteMany({ user: decoded.id });
            return res.status(403).json({ error: "Security Alert: Token reuse detected." });
        }

        // 4. Find the user
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(404).json("Error finding the user");
        }

        // 5. Generate NEW tokens
        const newAccessToken = await generateTokens(res, user); 
        return res.status(200).json({ accessToken: newAccessToken });

    } catch (error) {
        console.error("SYSTEM ERROR:", error.message);
        return res.status(500).json({ error: "Internal Server Error" });
    }
}
    const logoutUser=async (req,res)=>{
        try{
            // get refreshtoken from cookies
            const refreshTokenString= req.cookies.refreshToken        
            if(!refreshTokenString){
                 return res.status(401).json("Unatuhorized Access")
            }

            //delete refresh token
            const deleteToken= await Token.findOneAndDelete({refreshToken: refreshTokenString})
            if(!deleteToken){
                 return res.status(401).json("could not delete the token")
            }

            // 2. Tell the browser to delete the cookie
        // Note: The options (httpOnly, etc.) should match how you created it
        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV !== 'development',
            sameSite: 'strict'
        });

        return res.status(200).json({ message: "Logged out successfully" });
        }catch(error){
             console.log(error.message)
         return res.status(500).json({ error: "Internal Server Error" });
        }
    }

module.exports = {
    registerUser,
    loginUser,
    refreshSession,
    logoutUser
}