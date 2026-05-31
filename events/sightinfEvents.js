import { EventEmitter } from "node:events";
import { createAlert } from "../Utility/crateAlert.js";

export const sightingEvent = new EventEmitter();
sightingEvent.on("new-sighting", createAlert);
