const express = require('express');
const multer = require('multer');
const router = express.Router();
const { upload } = require('../middleware/upload');
const { uploadToCloudinary } = require('../utils/cloudinary');
const catchAsyncErrors = require('../utils/catchAsyncErrors');
const ErrorHandler = require('../utils/errorHandler');

// Convert multer errors (e.g. file too large) into 400 errors.
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    let message = 'Invalid file upload.';
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Image must be smaller than 5 MB.';
    }
    return next(new ErrorHandler(message, 400));
  }
  next(err);
};

router.post(
  '/upload-image',
  upload.single('image'),
  handleMulterError,
  catchAsyncErrors(async (req, res, next) => {
    if (!req.file) {
      return next(new ErrorHandler('Please upload an image', 400));
    }

    const cloudinaryResult = await uploadToCloudinary(
      req.file.buffer,
      'Ticket_booking'
    );

    return res.status(200).json({
      success: true,
      imageUrl: cloudinaryResult.secure_url,
    });
  })
);

module.exports = router;
