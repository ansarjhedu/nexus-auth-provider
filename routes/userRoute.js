const express= require('express');
const router= express.Router();
const {registerUser,loginUser,refreshSession,logoutUser}=require('../controller/userController')
const {protect,authorize}= require('../middleware/authMiddleware')
const {authLimiter}= require('../middleware/limitMiddleware')


router.post('/register',authLimiter,registerUser);
router.get('/login',authLimiter,loginUser);
router.get('/refresh',refreshSession);
router.post('/logout',logoutUser);

// Anyone logged in can get their profile
router.get('/me', protect, (req, res) => {
    res.json({ message: `Hello user ${req.user.id}` });
});

// ONLY Admins can see the dashboard
router.get('/admin-stats', protect, authorize('admin'), (req, res) => {
    res.json({ message: "Welcome to the secret admin dashboard" });
});

module.exports=router