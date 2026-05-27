import http from "node:http";
import { serveStatic } from "./Utility/serveStatic.js";

// Get the Module's Directory
const __dirName = import.meta.dirname;
const port = 3006;

const server = http.createServer((req, res) => {
  serveStatic(__dirName);
  const string = "<html><h1>The Server Is Working</h1></html>";
  res.setHeader("content-type", "text/html");
  res.statusCode = 200;
  res.write(string);
  res.end();
});

server.listen(port, () => console.log(`server is started in Port:${port}`));
