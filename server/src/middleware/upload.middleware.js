const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Resolve the upload directory path inside the server root
const uploadDir = path.join(__dirname, '../../uploads');

// Dynamically create the upload directory if it does not exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * Storage configuration determining local directory target and unique naming formats.
 */
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

/**
 * Filter blocking invalid or malicious formats (restricting to archives, docs, and images).
 */
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.zip', '.rar', '.pdf', '.doc', '.docx', '.ppt', '.pptx', '.png', '.jpg', '.jpeg'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only archive files (.zip, .rar), document files (.pdf, .doc, .docx, .ppt, .pptx), or images (.png, .jpg, .jpeg) are allowed.'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB file size ceiling
  }
});

module.exports = upload;
