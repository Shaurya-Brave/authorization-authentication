const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth-middlewear');
const adminMiddleware = require('../middleware/admin-middlewear');
const uploadMiddleware = require('../middleware/upload-middlewear');
const {uploadImage, fetchImagesController, deleteImageController} = require('../controllers/image-controller');

router.post('/upload', authMiddleware, adminMiddleware, uploadMiddleware.single('image'), uploadImage);
router.get('/get', authMiddleware, fetchImagesController);
router.delete('/delete/:id', authMiddleware, adminMiddleware, deleteImageController)

module.exports = router;