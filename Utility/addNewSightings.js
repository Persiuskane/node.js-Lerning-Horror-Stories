import { getData } from "./getData.js";
import fs from "node:fs/promises";
import path from "node:path";

export async function addNewSightings(sighting, featured = false) {
  try {
    const oldData = await getData();
    const id = `${oldData.length + 1}`;
    const pathToData = path.join("data", "data.json");

    sighting.id = `enc-${id.padStart(3, 0)}`;
    sighting.featured = featured;
    oldData.push(sighting);

    await fs.writeFile(pathToData, JSON.stringify(oldData, null, 2), "utf-8");
  } catch (error) {
    console.log(error);
  }
}
