import path from "node:path";
import fs from "node:fs/promises";
import { sendResponce } from "./sendResponce.js";
import { getContentType } from "./getContentType.js";

export async function serveStatic(res, req, baseDir, urlObj) {
  const publicDir = path.join(baseDir, "public");
  const filePath = path.join(
    publicDir,
    req.url === "/" ? "index.html" : urlObj.pathname,
  );

  try {
    const content = await fs.readFile(filePath);
    const mimeType = getContentType(path.extname(filePath));
    sendResponce(res, content, 200, mimeType);
  } catch (error) {
    if (error.code === "ENOENT") {
      const content = await fs.readFile(path.join(publicDir, "404.html"));
      sendResponce(res, content, 404, "text/html");
    } else {
      sendResponce(
        res,
        `<html><h1>Server Error! Error Code: ${error.code}</h1></html>`,
        500,
        "text/html",
      );
    }
  }
}
