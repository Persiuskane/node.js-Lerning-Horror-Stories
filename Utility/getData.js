import fs from "node:fs/promises";
import path from "node:path";

export async function getData() {
  try {
    const pathToData = path.join("data", "data.json");
    const dataJson = await fs.readFile(pathToData, "utf-8");
    const data = await JSON.parse(dataJson);
    return data;
  } catch (error) {
    console.log(error);
    return [];
  }
}
