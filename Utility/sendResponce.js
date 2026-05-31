export function sendResponce(res, content, statusCode, contentType) {
  res.setHeader("content-type", contentType);
  res.statusCode = statusCode;
  res.write(content);
}
