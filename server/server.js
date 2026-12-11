require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const path = require("path");

const enquiryRoutes = require("./routes/enquiryRoutes");
const adminAuthRoutes = require("./routes/adminAuthRoutes");
const blogRoutes = require("./routes/blogRoutes");
const mediaRoutes = require("./routes/mediaRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();
app.use((req, res, next) => {
  console.log(`[REQUEST RECEIVED] ${req.method} ${req.originalUrl}`);
  next();
});
app.set("trust proxy", 1);

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "https://masterintechsolutions.com",
  "https://www.masterintechsolutions.com",
  "https://enquiry.masterintechsolutions.com",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      // such as server-to-server requests and health checks.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "8mb" }));
app.use(cookieParser());
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    maxAge: "7d",
    immutable: true,
  })
);

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Master Intech API is running.",
  });
});

app.use("/api/enquiries", enquiryRoutes);
app.use("/api/admin", adminAuthRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/media", mediaRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
