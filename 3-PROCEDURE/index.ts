import type { MODEL } from "../1-MODEL/index.ts";
import test from "./31-test.ts";
import conversion from "./32-conversion.ts";

const PROCEDURE: MODEL["PROCEDURE"] = {
  test,
  conversion,
};

export default PROCEDURE;
