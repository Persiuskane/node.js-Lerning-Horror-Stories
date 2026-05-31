import http from "node:http";
import { serveStatic } from "./Utility/serveStatic.js";

// Get the Module's Directory
const __dirName = import.meta.dirname;
const port = 3006;

const server = http.createServer(async (req, res) => {
  await serveStatic(res, req, __dirName);

  res.end();
});

server.listen(port, () => console.log(`server is started in Port:${port}`));
