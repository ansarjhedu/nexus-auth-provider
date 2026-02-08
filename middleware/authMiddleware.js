const jwt = require('jsonwebtoken');

const protect = async (req, res, next) => {
    try {
        let token;

        // 1. Check if the Authorization header exists and starts with "Bearer"
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            // The header format is: "Bearer <token>"
            token = req.headers.authorization.split(' ')[1];
        }

        
        if (!token) {
            return res.status(401).json({ error: "Not authorized, no token provided" });
        }

        // 2. Verify the Access Token
        try {
            const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

            // 3. Attach user data to the request object
            // This allows the next function (the controller) to know WHO the user is
            req.user = {
                id: decoded.id,
                role: decoded.role
            };

            next(); // Move to the actual route handler
        } catch (err) {
            // 4. Specifically check if the error is an expiration error
            if (err.name === 'TokenExpiredError') {
                return res.status(401).json({ 
                    error: "Access token expired", 
                    code: "TOKEN_EXPIRED" // Frontend looks for this code to trigger /refresh
                });
            }
            return res.status(401).json({ error: "Invalid token" });
        }

    } catch (error) {
        console.error("Auth Middleware Error:", error.message);
        return res.status(500).json({ error: "Internal Server Error" });
    }
};

// 5. Optional: Role-based middleware (since you know RBAC)
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ error: "Forbidden: You do not have permission" });
        }
        next();
    };
};

module.exports = { protect, authorize };