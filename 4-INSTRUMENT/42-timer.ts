import type { MODEL } from "../1-MODEL/index.ts";
import INSTRUMENT from "./index.ts";

const timer: MODEL["INSTRUMENT"]["timer"] = {
  setTime(time) {
    if (time !== undefined && !Number.isFinite(time)) {
      throw new Error(`time must be a number of milliseconds, got "${time}"`);
    }

    const [context]: MODEL["Data"]["Context"][] =
      INSTRUMENT.memory.getMemory("context");

    if (time !== undefined && context?.mode != "test") {
      throw new Error("time can only be set when running tests");
    }

    if (context) {
      INSTRUMENT.memory.setMemory("context", [
        {
          ...context,
          clockOffset: time === undefined ? 0 : time - Date.now(),
        },
      ]);
    }

    return this.getTime();
  },
  getTime() {
    const [context]: MODEL["Data"]["Context"][] =
      INSTRUMENT.memory.getMemory("context");

    return Date.now() + (context?.mode == "test" ? context.clockOffset : 0);
  },
  setTimer(time, callback) {
    const longestTimeout = 2147483647;

    if (!Number.isFinite(time)) {
      throw new Error(`time must be a number of milliseconds, got "${time}"`);
    }

    if (time - this.getTime() > longestTimeout) {
      throw new Error(
        `time must be at most ${longestTimeout} milliseconds from now, got "${time}"`,
      );
    }

    if (typeof callback != "function") {
      throw new Error("callback must be a function");
    }

    const timeout = setTimeout(
      () => {
        try {
          callback();
        } catch (ignoredCallbackError) {}
      },
      Math.max(time - this.getTime(), 0),
    );

    const timer: MODEL["Data"]["Timer"] = {
      id: crypto.randomUUID(),
      time,
      timeout: Number(timeout),
    };

    return timer;
  },
  clearTimer(timer) {
    if (
      !timer ||
      typeof timer != "object" ||
      typeof timer.id != "string" ||
      !Number.isFinite(timer.time) ||
      !Number.isFinite(timer.timeout)
    ) {
      throw new Error("timer must be a timer created by setTimer");
    }

    clearTimeout(timer.timeout);

    return true;
  },
};

export default timer;
