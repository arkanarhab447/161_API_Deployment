const express = require("express");
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let databaseReady = false;
let databasePromise = null;

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API Komik is running",
  });
});

app.use(async (req, res, next) => {
  try {
    if (!databaseReady) {
      if (!databasePromise) {
        const connectDatabase = require("./config/db");
        databasePromise = connectDatabase();
      }

      await databasePromise;
      databaseReady = true;
    }
    next();
  } catch (error) {
    console.error("Database initialization failed:", error.message);
    databasePromise = null;
    return res.status(500).json({
      success: false,
      message: "Database initialization failed",
      error: error.message,
    });
  }
});

app.use("/api", (req, res, next) => {
  try {
    require("./routes/api")(req, res, next);
  } catch (error) {
    console.error("API initialization failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "API initialization failed",
      error: error.message,
    });
  }
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

module.exports = app;