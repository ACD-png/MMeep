
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "20kb" }));

// Serve your existing website files
app.use(express.static(__dirname));

// Homepage
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Mmeep proxy endpoint
app.post("/api/proxy/check", (req, res) => {
  const { url } = req.body || {};

  if (!url || typeof url !== "string") {
    return res.status(400).json({
      error: "Please enter a valid URL."
    });
  }

  let parsed;

  try {
    parsed = new URL(url);
  } catch {
    return res.status(400).json({
      error: "Invalid URL."
    });
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    return res.status(400).json({
      error: "Only HTTP and HTTPS URLs are supported."
    });
  }

  if (parsed.username || parsed.password) {
    return res.status(400).json({
      error: "URLs containing credentials are not allowed."
    });
  }

  res.json({
    success: true,
    url: parsed.href,
    message: "URL validated. Proxy fetching is not enabled."
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Mmeep running on port ${PORT}`);
});
