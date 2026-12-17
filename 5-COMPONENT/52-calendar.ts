import type { MODEL } from "../1-MODEL/index.ts";
import PROCEDURE from "../3-PROCEDURE/index.ts";
import INSTRUMENT from "../4-INSTRUMENT/index.ts";

const calendar: MODEL["COMPONENT"]["calendar"] = {
  updateCalendar(calendar) {
    const [savedCalendar]: MODEL["Data"]["Calendar"][] =
      INSTRUMENT.memory.setMemory("calendar", [calendar]);

    return savedCalendar;
  },
  getCalendar() {
    const [calendar]: MODEL["Data"]["Calendar"][] =
      INSTRUMENT.memory.getMemory("calendar");

    if (calendar) {
      return calendar;
    }

    const today = PROCEDURE.conversion.timeToDay(INSTRUMENT.timer.getTime());

    const emptyCalendar: MODEL["Data"]["Calendar"] = {
      month: PROCEDURE.conversion.moveMonth(today, 0),
      day: "",
      time: "",
      loading: false,
      slots: {},
    };

    return emptyCalendar;
  },
};

export default calendar;
