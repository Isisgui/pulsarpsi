import type { MODEL } from "../1-MODEL/index.ts";
import PROCEDURE from "../3-PROCEDURE/index.ts";
import INSTRUMENT from "../4-INSTRUMENT/index.ts";

const calendar: MODEL["COMPONENT"]["calendar"] = {
  updateCalendar(calendar) {
    return INSTRUMENT.memory.setMemory("calendar", [calendar])[0];
  },
  getCalendar() {
    const [calendar]: MODEL["Data"]["Calendar"][] =
      INSTRUMENT.memory.getMemory("calendar");

    if (calendar) {
      return calendar;
    }

    const today = PROCEDURE.conversion.timeToDay(INSTRUMENT.timer.getTime());

    return {
      month: PROCEDURE.conversion.moveMonth(today, 0),
      day: "",
      time: "",
      loading: false,
      days: [],
    };
  },
  getDay(dayIds) {
    const { days } = this.getCalendar();

    return dayIds ? days.filter(({ id }) => dayIds.includes(id)) : days;
  },
};

export default calendar;
