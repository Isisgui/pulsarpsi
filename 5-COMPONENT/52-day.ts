import type { MODEL } from "../1-MODEL/index.ts";
import INSTRUMENT from "../4-INSTRUMENT/index.ts";

const day: MODEL["COMPONENT"]["day"] = {
  updateDay(days) {
    return INSTRUMENT.memory.setMemory("days", days);
  },
  getDay(dayIds) {
    const days: MODEL["Data"]["Day"][] = INSTRUMENT.memory.getMemory("days");

    return dayIds ? days.filter(({ id }) => dayIds.includes(id)) : days;
  },
};

export default day;
