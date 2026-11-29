const express = require("express");
const app = express();

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("KKeep backend is running!");
});

app.get("/api/status", (req, res) => {
  res.json({
    status: "online",
    name: "KKeep"
  });
});

app.listen(PORT, () => {
  console.log("KKeep server is running!");
});
