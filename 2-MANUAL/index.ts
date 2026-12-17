import type { MODEL } from "../1-MODEL/index.ts";
import PROCEDURE from "./21-procedure.ts";
import INSTRUMENT from "./22-instrument.ts";
import COMPONENT from "./23-component.ts";
import SYSTEM from "./24-system.ts";
import OPERATION from "./25-operation.ts";
import APPLICATION from "./26-application.ts";

const MANUAL: MODEL["MANUAL"] = {
  PROCEDURE,
  INSTRUMENT,
  COMPONENT,
  SYSTEM,
  OPERATION,
  APPLICATION,
};

export default MANUAL;
