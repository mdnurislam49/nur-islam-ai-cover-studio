
require("dotenv").config();

const express = require("express");
const path = require("path");
const multer = require("multer");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 3000;

const API_BASE = "https://api.wav.com/api/public/v1";
const API_KEY = process.env.WAV_API_KEY;

// Security and middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "20kb" }));

// Serve public folder
app.use(express.static(path.join(__dirname, "public")));

// Homepage route
app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// API rate limit
app.use("/api/", rateLimit({
  windowMs: 60_000,
  limit: 12
}));

// Audio upload configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 1
  },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype || !file.mimetype.startsWith("audio/")) {
      return cb(new Error("শুধু অডিও ফাইল আপলোড করা যাবে।"));
    }
    cb(null, true);
  }
});

// API key verification
function requireKey(_req, res, next) {
  if (!API_KEY || API_KEY === "PASTE_YOUR_PRIVATE_KEY_HERE") {
    return res.status(503).json({
      error: "সার্ভারে WAV_API_KEY সেট করা হয়নি।"
    });
  }
  next();
}

// WAV API request
async function wavFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: API_KEY,
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message || data.detail || `Wav API error: ${response.status}`
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

// Get voice catalogue
app.get("/api/voices", requireKey, async (_req, res, next) => {
  try {
    const data = await wavFetch(`${API_BASE}/getAllVoices`);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// Create AI cover
app.post(
  "/api/cover",
  requireKey,
  upload.single("audio"),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: "প্রথমে একটি অডিও ফাইল নির্বাচন করুন।"
        });
      }

      const voiceId = String(req.body.voice_id || "").trim();

      if (!voiceId || voiceId.length > 200) {
        return res.status(400).json({
          error: "একটি voice নির্বাচন করুন।"
        });
      }

      const pitch = Number(req.body.pitch || 0);

      if (!Number.isInteger(pitch) || pitch < -12 || pitch > 12) {
        return res.status(400).json({
          error: "Pitch -12 থেকে 12-এর মধ্যে দিন।"
        });
      }

      const form = new FormData();

      const audioBlob = new Blob(
        [req.file.buffer],
        { type: req.file.mimetype }
      );

      form.append("audio_file", audioBlob, req.file.originalname);
      form.append("voice_id", voiceId);
      form.append("pitch", String(pitch));

      const data = await wavFetch(`${API_BASE}/Cover`, {
        method: "POST",
        body: form
      });

      res.json(data);

    } catch (err) {
      next(err);
    }
  }
);

// Check conversion status
app.get("/api/status/:taskId", requireKey, async (req, res, next) => {
  try {
    const taskId = String(req.params.taskId || "");

    if (!/^[0-9a-zA-Z-]{8,100}$/.test(taskId)) {
      return res.status(400).json({
        error: "Task ID সঠিক নয়।"
      });
    }

    const params = new URLSearchParams({
      conversionType: "COVER",
      task_id: taskId
    });

    const data = await wavFetch(
      `${API_BASE}/byId?${params.toString()}`
    );

    res.json(data);

  } catch (err) {
    next(err);
  }
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err.message);

  const status =
    err.status ||
    (err instanceof multer.MulterError ? 400 : 500);

  res.status(status).json({
    error: err.message || "সার্ভারে সমস্যা হয়েছে।",
    code: err.data?.error_code || undefined
  });
});

// Start server
app.listen(PORT, () => {
  console.log(
    `Nur Islam AI Cover Studio running at http://localhost:${PORT}`
  );
});
