import type { Data } from "./11-data.ts";
import type { MANUAL } from "./12-manual.ts";
import type { PROCEDURE } from "./13-procedure.ts";
import type { INSTRUMENT } from "./14-instrument.ts";
import type { COMPONENT } from "./15-component.ts";
import type { SYSTEM } from "./16-system.ts";
import type { OPERATION } from "./17-operation.ts";
import type { APPLICATION } from "./18-application.ts";

export type MODEL = {
  Data: Data;
  MANUAL: MANUAL;
  PROCEDURE: PROCEDURE;
  INSTRUMENT: INSTRUMENT;
  COMPONENT: COMPONENT;
  SYSTEM: SYSTEM;
  OPERATION: OPERATION;
  APPLICATION: APPLICATION;
};
