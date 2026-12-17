import type { MODEL } from "../1-MODEL/index.ts";
import memory from "./41-memory.ts";
import timer from "./42-timer.ts";
import script from "./43-script.ts";
import backend from "./44-backend.ts";

const INSTRUMENT: MODEL["INSTRUMENT"] = {
  memory,
  timer,
  script,
  backend,
};

export default INSTRUMENT;
