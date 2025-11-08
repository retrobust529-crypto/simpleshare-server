// SimpleShare PIN file server
import express from "express";
import multer from "multer";
import fs from "fs";
import crypto from "crypto";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());
const upload = multer({ dest: "uploads/" });

const pins = {}; // { pin: [{ name, path, size, url }] }

// Generate 6-digit PIN
const makePin = () => Math.floor(100000 + Math.random() * 900000).toString();

// Serve static uploaded files
app.use("/files", express.static("uploads"));

// Upload endpoint
app.post("/api/upload", upload.array("files"), (req, res) => {
  const pin = makePin();
  pins[pin] = req.files.map(f => ({
    name: f.originalname,
    size: f.size,
    path: f.path,
    url: `/files/${f.filename}`
  }));
  res.json({ pin });
});

// Fetch files for PIN
app.get("/api/files", (req, res) => {
  const pin = req.query.pin;
  const list = pins[pin];
  if (!list) return res.status(404).json({ message: "Invalid PIN" });
  res.json({ files: list });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("✅ SimpleShare server running on port " + PORT));
