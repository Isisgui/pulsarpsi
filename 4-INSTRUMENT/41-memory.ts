import type { MODEL } from "../1-MODEL/index.ts";

const memory: MODEL["INSTRUMENT"]["memory"] = {
  memory: {},
  setContext(context) {
    if (
      !context ||
      typeof context != "object" ||
      context.env != "web" ||
      !["test", "dev"].includes(context.mode) ||
      typeof context.server != "string" ||
      !Number.isFinite(context.clockOffset)
    ) {
      throw new Error(
        "context needs an env (web), a mode (test or dev), a server (the address of the Web App, or empty) and a clockOffset",
      );
    }

    return this.setMemory("context", [
      {
        env: context.env,
        mode: context.mode,
        server: context.server.trim(),
        clockOffset: context.clockOffset,
      },
    ])[0];
  },
  getContext() {
    const [context]: MODEL["Data"]["Context"][] = this.getMemory("context");

    if (!context) {
      throw new Error("the context is not set: call setContext first");
    }

    return context;
  },

  setMemory(type, data) {
    this.memory = { ...this.memory, [type]: structuredClone(data) };

    return structuredClone(data);
  },
  getMemory(type) {
    return structuredClone(this.memory[type] ?? []);
  },
};

export default memory;
