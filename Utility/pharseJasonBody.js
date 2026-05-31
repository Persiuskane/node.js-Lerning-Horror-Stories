export async function pharseJsnonBody(req) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
  }
  //   console.log("......", body);

  try {
    return JSON.parse(body);
  } catch (error) {
    console.log(error);
    return;
  }
}
