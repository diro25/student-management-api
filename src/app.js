const express = require("express");
const studentsRouter = require("./routes/students");

const app = express();

// 1. Read JSON request bodies into req.body
app.use(express.json());

// 2. Simple welcome route that lists the endpoints
app.get("/", (req, res) => {
  res.json({
    message: "Student Management API",
    endpoints: [
      "GET    /students",
      "GET    /students/:id",
      "POST   /students",
      "PUT    /students/:id",
      "PATCH  /students/:id",
      "DELETE /students/:id",
    ],
  });
});

// 3. All student routes live in their own router
app.use("/students", studentsRouter);

// 4. No route matched: 404
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// 5. Error handler (the four parameters tell Express this is the error handler)
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in the request body." });
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error." });
});

module.exports = app;
