import { sightingEvent } from "../events/sightinfEvents.js";
import { addNewSightings } from "../Utility/addNewSightings.js";
import { getData } from "../Utility/getData.js";
import { pharseJsnonBody } from "../Utility/pharseJasonBody.js";
import { sanitizeData } from "../Utility/sanitizeData.js";
import { sendResponce } from "../Utility/sendResponce.js";

export async function handleGet(res, urlObj, queryObj) {
  const data = await getData();
  //   console.log(req.url, req.params, queryObj);
  if (urlObj.pathname === "/api/encounters") {
    if (queryObj.featured === "true") {
      const featuredDataJson = JSON.stringify(data.filter((e) => e.featured));
      return sendResponce(res, featuredDataJson, 200, "application/json");
    }
    if (queryObj.id) {
      const encounter = JSON.stringify(data.find((e) => e.id === queryObj.id));
      return sendResponce(res, encounter, 200, "application/json");
    }
    const dataJson = JSON.stringify(data);
    return sendResponce(res, dataJson, 200, "application/json");
  } else if (urlObj.pathname === "/api/categories") {
    const cats = [...new Set(data.map((e) => e.category))];
    const catsJson = JSON.stringify(cats);
    return sendResponce(res, catsJson, 200, "application/json");
  }
}

export async function handlePost(req, res, urlObj) {
  const pharsedBody = sanitizeData(await pharseJsnonBody(req));
  if (!pharsedBody) {
    return sendResponce(
      res,
      JSON.stringify({ error: "Required Fields Missing or Invalid Data" }),
      400,
      "application/json",
    );
  }
  try {
    addNewSightings(pharsedBody);
    sendResponce(res, JSON.stringify(pharsedBody), 201, "application/json");
    sightingEvent.emit("new-sighting", pharsedBody);
  } catch (error) {
    sendResponce(
      res,
      JSON.stringify({ error: error }),
      400,
      "application/json",
    );
  }
}
