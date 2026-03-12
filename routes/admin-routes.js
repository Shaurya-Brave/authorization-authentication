const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth-middlewear');
const adminMiddleware = require('../middleware/admin-middlewear');

router.get('/welcome', authMiddleware, adminMiddleware, (req, res)=>{
    res.json({
        message: 'Welcome to the admin page'
    });
});

module.exports = router;