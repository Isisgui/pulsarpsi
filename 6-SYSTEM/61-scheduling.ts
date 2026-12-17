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

      COMPONENT.calendar.updateCalendar({
        ...this.getCalendar(),
        slots: slots ?? {},
      });
    } catch (error) {
      COMPONENT.calendar.updateCalendar({ ...this.getCalendar(), slots: {} });

      throw error;
    } finally {
      COMPONENT.calendar.updateCalendar({
        ...this.getCalendar(),
        loading: false,
      });
    }

    return this.getDay();
  },
  getDay(dayIds) {
    const { daysAhead } = COMPONENT.office.getInformation();
    const { month, day, loading, slots } = this.getCalendar();
    const today = PROCEDURE.conversion.timeToDay(INSTRUMENT.timer.getTime());
    const lastDay = PROCEDURE.conversion.moveDay(today, daysAhead);
    const longestMonth = 31;
    const daysOfMonth = Array.from({ length: longestMonth }, (_, position) =>
      PROCEDURE.conversion.moveDay(month, position),
    ).filter((id) => id.slice(0, 7) == month.slice(0, 7));

    const days: MODEL["Data"]["Day"][] = (dayIds ?? daysOfMonth).map((id) => {
      const isInRange = id >= today && id <= lastDay;
      const times = isInRange && !loading ? (slots[id] ?? []) : [];
      const loadedState = times.length > 0 ? "free" : "off";
      const scheduledDay: MODEL["Data"]["Day"] = {
        id,
        times,
        state: isInRange && loading ? "loading" : loadedState,
        today: id == today,
        selected: id == day,
      };

      return scheduledDay;
    });

    return days;
  },

  getCalendar() {
    return COMPONENT.calendar.getCalendar();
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

    const booking: MODEL["Data"]["Booking"] = {
      ...COMPONENT.office.createBooking(),
      date: day,
      time,
    };

    return booking;
  },
  getInconsistency(booking) {
    return COMPONENT.office.getInconsistency(booking);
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
