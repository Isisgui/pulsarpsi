import type { MODEL } from "../1-MODEL/index.ts";
import MANUAL from "../2-MANUAL/index.ts";
import PROCEDURE from "../3-PROCEDURE/index.ts";
import INSTRUMENT from "../4-INSTRUMENT/index.ts";
import COMPONENT from "../5-COMPONENT/index.ts";
import SYSTEM from "../6-SYSTEM/index.ts";
import OPERATION from "../7-OPERATION/index.ts";
import web from "./81-web/index.ts";
import information from "./81-web/dev/assets/information.json" with { type: "json" };

const APPLICATION: MODEL["APPLICATION"] = {
  web,
};

const usage = [
  "usage: node 8-APPLICATION/index.ts -env web -mode test|dev|build -database memory|backend [-server <address>]",
  "",
  "web: the site",
  "  -env web -mode test -database memory",
  "      run the tests",
  "  -env web -mode dev -database memory",
  "      serve the site on the first free port from 3000, with a simulated spreadsheet",
  "  -env web -mode dev -database backend -server <address>",
  "      serve the site on the first free port from 3000, with the real spreadsheet",
  "  -env web -mode build -database backend -server <address>",
  "      build one file: 8-APPLICATION/81-web/build/index.html",
  "",
  "-server: the address of the Web App, as in https://script.google.com/macros/s/.../exec",
].join("\n");

(async () => {
  try {
    const options = PROCEDURE.conversion.argsToJson(process.argv.slice(2), [
      "env",
      "mode",
      "database",
      "server",
    ]);
    const { env, mode, database, server } = options;
    const simulatedLatency = 400;

    if (env != "web") {
      throw new Error(`env must be web, got ${env}`);
    }

    if (database != "memory" && database != "backend") {
      throw new Error(`database must be memory or backend, got ${database}`);
    }

    if (database == "memory" && server !== undefined) {
      throw new Error("-server needs -database backend");
    }

    await OPERATION.agenda.updateInformation(information);

    if (mode == "test") {
      if (database != "memory") {
        throw new Error("the tests only run with -database memory");
      }

      INSTRUMENT.memory.setContext({ env, mode, server: "", clockOffset: 0 });

      const dependency = {
        PROCEDURE,
        INSTRUMENT,
        COMPONENT,
        SYSTEM,
        OPERATION,
      };
      const gradeLog = await PROCEDURE.test.runTest({
        PROCEDURE: MANUAL.PROCEDURE(PROCEDURE),
        INSTRUMENT: MANUAL.INSTRUMENT(INSTRUMENT, dependency),
        COMPONENT: MANUAL.COMPONENT(COMPONENT, dependency),
        SYSTEM: MANUAL.SYSTEM(SYSTEM, dependency),
        OPERATION: MANUAL.OPERATION(OPERATION, dependency),
        APPLICATION: {
          web: MANUAL.APPLICATION.web(APPLICATION.web, dependency),
        },
      });

      console.log(gradeLog);
      process.exitCode = gradeLog.includes("❌") ? 1 : 0;

      return;
    }

    if (mode == "dev" && database == "memory") {
      const port = await INSTRUMENT.backend.getFreePort(3001);

      INSTRUMENT.memory.setContext({ env, mode, server: "", clockOffset: 0 });
      await INSTRUMENT.backend.startBackend(port, simulatedLatency);
      process.argv.push("-server", `http://localhost:${port}/exec`);
    }

    await APPLICATION.web.run();
  } catch (error: any) {
    console.error(
      PROCEDURE.conversion.textToTerminal(
        `Error: ${error.message}\n\n${usage}`,
      ),
    );
    process.exitCode = 1;
  }
})();

export default APPLICATION;
