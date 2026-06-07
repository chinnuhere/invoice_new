const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { authenticate } = require('../middleware/auth');

const upload = multer({ storage: multer.memoryStorage() });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

router.post('/', authenticate, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const fileBase64 = req.file.buffer.toString('base64');
    const dataURI = `data:${req.file.mimetype};base64,${fileBase64}`;

    // If Cloudinary environment variables are not configured, return a mock URL for developer convenience
    if (!process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME === 'xxx') {
      console.warn("Cloudinary not configured. Returning local mock URL.");
      return res.json({ url: `https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=256` });
    }

    const uploadResponse = await cloudinary.uploader.upload(dataURI, {
      folder: `invoiceapp/${req.user.id}`,
      resource_type: 'auto'
    });

    return res.json({ url: uploadResponse.secure_url });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
