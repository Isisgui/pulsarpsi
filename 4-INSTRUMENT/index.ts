import type { MODEL } from "../1-MODEL/index.ts";
import memory from "./41-memory.ts";
import timer from "./42-timer.ts";
import spreadsheet from "./43-spreadsheet.ts";
import backend from "./44-backend.ts";

const INSTRUMENT: MODEL["INSTRUMENT"] = {
  memory,
  timer,
  spreadsheet,
  backend,
};

export default INSTRUMENT;
