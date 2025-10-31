const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const multer = require("multer");

const app = express();

// Enable CORS for all routes
app.use(cors({ optionsSuccessStatus: 200 }));

// Serve static files from public directory
app.use(express.static("public"));

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Configure multer to store uploaded files in /uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Keep original name on disk
    cb(null, file.originalname);
  },
});
const upload = multer({ storage: storage });

// API endpoint for timestamp (kept from original project)
app.get("/api/:date?", (req, res) => {
  let dateString = req.params.date;
  let date;

  // If no date provided, use current date
  if (!dateString) {
    date = new Date();
  } else {
    // Check if dateString is Unix timestamp (all numbers)
    if (/^\d+$/.test(dateString)) {
      date = new Date(parseInt(dateString));
    } else {
      date = new Date(dateString);
    }
  }

  // Check if date is valid
  if (date.toString() === "Invalid Date") {
    res.json({ error: "Invalid Date" });
    return;
  }

  // Return both unix and utc timestamps
  res.json({
    unix: date.getTime(),
    utc: date.toUTCString(),
  });
});

// File metadata microservice endpoints
// Accept form with file input named 'upfile'
app.post("/api/fileanalyse", upload.single("upfile"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  res.json({
    name: req.file.originalname,
    type: req.file.mimetype,
    size: req.file.size,
  });
});

// Alias endpoint (some testers use /api/file)
app.post("/api/file", upload.single("upfile"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  res.json({
    name: req.file.originalname,
    type: req.file.mimetype,
    size: req.file.size,
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
