import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Resolve static folders directly from node_modules regardless of package export names
const scramjetPath = path.join(path.dirname(require.resolve("@mercuryworkshop/scramjet/package.json")), "dist");
const epoxyPath = path.join(path.dirname(require.resolve("@mercuryworkshop/epoxy-transport/package.json")), "dist");
const baremuxPath = path.join(path.dirname(require.resolve("@mercuryworkshop/bare-mux/package.json")), "dist");

const app = express();
const server = createServer();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "20kb" }));

// Serve Scramjet, Epoxy, and BareMux runtime files
app.use("/scram/", express.static(scramjetPath));
app.use("/epoxy/", express.static(epoxyPath));
app.use("/baremux/", express.static(baremuxPath));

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

// Route HTTP requests to Express
server.on("request", (req, res) => {
  app.handle(req, res);
});

// Route WebSocket upgrades to Wisp
server.on("upgrade", (req, socket, head) => {
  if (req.url.endsWith("/wisp/")) {
    wisp.routeRequest(req, socket, head);
  } else {
    socket.end();
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Mmeep running on port ${PORT}`);
});
