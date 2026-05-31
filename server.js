import http from "node:http";
import { serveStatic } from "./Utility/serveStatic.js";
import { handleGet, handlePost } from "./handlers/rootHandlers.js";

// Get the Module's Directory
const __dirName = import.meta.dirname;
const port = 3006;

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const queryObj = Object.fromEntries(urlObj.searchParams);

  if (req.url.startsWith("/api")) {
    if (req.method === "GET") {
      handleGet(res, urlObj, queryObj);
    } else if (req.method === "POST") {
      handlePost(req, res, urlObj);
    }
  } else if (!req.url.startsWith("/api")) {
    await serveStatic(res, req, __dirName, urlObj);
  }
});

server.listen(port, () => console.log(`server is started in Port:${port}`));
