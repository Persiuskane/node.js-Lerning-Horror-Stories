import sanitize from "sanitize-html";

export function sanitizeData(dataObj) {
  if (!dataObj) {
    return undefined;
  }
  const required = [
    "title",
    "date",
    "location",
    "category",
    "details",
    "submitter",
  ];
  const sanatizeObj = {};
  //   console.log(dataObj);
  for (const [key, value] of Object.entries(dataObj)) {
    if (typeof value === "string") {
      sanatizeObj[
        sanitize(key, { allowedTags: ["b"], allowedAttributes: [] })
      ] = sanitize(value, { allowedTags: ["b"], allowedAttributes: [] });
    } else {
      return undefined;
    }
  }
  for (const field of required) {
    if (!sanatizeObj[field]) {
      //   throw new Error("Required Field Missing");
      return undefined;
    }
  }
  for (const [key, value] of Object.entries(sanatizeObj)) {
    if (!required.find((e) => e === key)) {
      return undefined;
    }
  }
  return sanatizeObj;
}
