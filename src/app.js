const express = require("express");
const morgan = require("morgan");
const path = require("path");

const studentsRoutes = require("./routes/students.routes");
const logger = require("./logger");

const app = express();

app.use(morgan("dev"));
app.use(express.json());

// serve UI
app.use(express.static(path.join(process.cwd(), "public")));

// health check
app.get("/", (req, res) => {
  res.json({ ok: true, app: "sis4", message: "API berjalan" });
});

// routes API
app.use("/api/students", studentsRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ ok: false, message: "Route tidak ditemukan" });
});

// error handler (winston)
app.use((err, req, res, next) => {
  logger.error("Unhandled error", {
    message: err.message,
    stack: err.stack,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip
  });

  res.status(500).json({
    ok: false,
    message: "Terjadi error pada server",
    error: process.env.NODE_ENV === "production" ? undefined : err.message
  });
});

module.exports = app;
