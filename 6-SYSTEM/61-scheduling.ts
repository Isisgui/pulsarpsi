import type { MODEL } from "../1-MODEL/index.ts";
import PROCEDURE from "../3-PROCEDURE/index.ts";
import INSTRUMENT from "../4-INSTRUMENT/index.ts";
import COMPONENT from "../5-COMPONENT/index.ts";

const scheduling: MODEL["SYSTEM"]["scheduling"] = {
  async loadDay() {
    const { daysAhead } = COMPONENT.office.getInformation();
    const today = PROCEDURE.conversion.timeToDay(INSTRUMENT.timer.getTime());

    COMPONENT.calendar.updateCalendar({ ...this.getCalendar(), loading: true });

    try {
      const { slots } = await INSTRUMENT.backend.requestBackend("GET", {
        action: "availability",
        from: today,
        to: PROCEDURE.conversion.moveDay(today, daysAhead),
      });
      const days = Object.entries<string[]>(slots ?? {}).map(([id, times]) => ({
        id,
        times,
      }));

      return COMPONENT.calendar.updateCalendar({ ...this.getCalendar(), days })
        .days;
    } catch (error) {
      COMPONENT.calendar.updateCalendar({ ...this.getCalendar(), days: [] });

      throw error;
    } finally {
      COMPONENT.calendar.updateCalendar({
        ...this.getCalendar(),
        loading: false,
      });
    }
  },
  getDay(dayIds) {
    return COMPONENT.calendar.getDay(dayIds);
  },

  getCalendar() {
    return COMPONENT.calendar.getCalendar();
  },
  getSchedule() {
    const { daysAhead } = COMPONENT.office.getInformation();
    const { month, day, loading } = this.getCalendar();
    const today = PROCEDURE.conversion.timeToDay(INSTRUMENT.timer.getTime());
    const lastDay = PROCEDURE.conversion.moveDay(today, daysAhead);
    const longestMonth = 31;
    const timesByDay = new Map(
      this.getDay().map(({ id, times }) => [id, times]),
    );

    return Array.from({ length: longestMonth }, (_, position) =>
      PROCEDURE.conversion.moveDay(month, position),
    )
      .filter((id) => id.slice(0, 7) == month.slice(0, 7))
      .map((id) => {
        const isInRange = id >= today && id <= lastDay;
        const times = isInRange && !loading ? (timesByDay.get(id) ?? []) : [];
        const loadedState = times.length > 0 ? "free" : "off";

        return {
          id,
          times,
          state: isInRange && loading ? "loading" : loadedState,
          today: id == today,
          selected: id == day,
        };
      });
  },
  getMonthStep() {
    const { daysAhead } = COMPONENT.office.getInformation();
    const { month } = this.getCalendar();
    const today = PROCEDURE.conversion.timeToDay(INSTRUMENT.timer.getTime());
    const firstMonth = PROCEDURE.conversion.moveMonth(today, 0);
    const lastMonth = PROCEDURE.conversion.moveMonth(
      PROCEDURE.conversion.moveDay(today, daysAhead),
      0,
    );

    return [-1, 1].filter((step) => {
      const nextMonth = PROCEDURE.conversion.moveMonth(month, step);

      return nextMonth >= firstMonth && nextMonth <= lastMonth;
    });
  },
  moveCalendar(months) {
    const calendar = this.getCalendar();

    return COMPONENT.calendar.updateCalendar({
      ...calendar,
      month: PROCEDURE.conversion.moveMonth(calendar.month, months),
    });
  },
  selectDay(dayId) {
    return COMPONENT.calendar.updateCalendar({
      ...this.getCalendar(),
      day: dayId,
      time: "",
    });
  },
  selectTime(time) {
    return COMPONENT.calendar.updateCalendar({ ...this.getCalendar(), time });
  },

  createBooking() {
    const { day, time } = this.getCalendar();

    return { ...COMPONENT.office.createBooking(), date: day, time };
  },
  getProblem(booking) {
    return COMPONENT.office.getProblem(booking);
  },
  async bookSession(booking) {
    await INSTRUMENT.backend.requestBackend(
      "POST",
      {},
      { action: "book", ...booking },
    );

    return true;
  },
  getContactLink(booking) {
    const { whatsapp } = COMPONENT.office.getInformation();
    const date = PROCEDURE.conversion.dayToText(booking.date, "full");
    const message = `Olá, Isis! Acabei de agendar uma sessão pelo site para ${date} às ${booking.time} (online). Meu nome é ${booking.name}.`;

    return `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
  },
};

export default scheduling;
