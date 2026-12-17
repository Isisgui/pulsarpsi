import type { MODEL } from "../1-MODEL/index.ts";
import COMPONENT from "../5-COMPONENT/index.ts";
import SYSTEM from "../6-SYSTEM/index.ts";

const agenda: MODEL["OPERATION"]["agenda"] = {
  async updateInformation(information) {
    const { daysAhead, sessionMinutes, whatsapp } = information ?? {};

    if (
      !Number.isInteger(daysAhead) ||
      daysAhead < 1 ||
      !Number.isInteger(sessionMinutes) ||
      sessionMinutes < 1 ||
      typeof whatsapp != "string" ||
      !/^\d{12,13}$/.test(whatsapp)
    ) {
      throw new Error(
        "the office information needs a daysAhead (whole days), a sessionMinutes (whole minutes) and a whatsapp (12 or 13 digits, with country and area code)",
      );
    }

    return COMPONENT.office.updateInformation({
      daysAhead,
      sessionMinutes,
      whatsapp,
    });
  },
  async getInformation() {
    return COMPONENT.office.getInformation();
  },

  async loadDay() {
    return SYSTEM.scheduling.loadDay();
  },
  async getDay(dayIds) {
    if (
      dayIds !== undefined &&
      (!Array.isArray(dayIds) ||
        !dayIds.every((dayId: any) => typeof dayId == "string"))
    ) {
      throw new Error("dayIds must be an array of days");
    }

    return SYSTEM.scheduling.getDay(dayIds);
  },

  async getCalendar() {
    return SYSTEM.scheduling.getCalendar();
  },
  async getMonthStep() {
    return SYSTEM.scheduling.getMonthStep();
  },
  async moveCalendar(months) {
    if (!SYSTEM.scheduling.getMonthStep().includes(months)) {
      throw new Error(`the calendar can't move ${months} months`);
    }

    return SYSTEM.scheduling.moveCalendar(months);
  },
  async selectDay(dayId) {
    const [selectedDay] = SYSTEM.scheduling.getDay([dayId]);

    if (selectedDay.state != "free") {
      throw new Error(`no free day ${dayId}`, { cause: { code: "unknown" } });
    }

    return SYSTEM.scheduling.selectDay(dayId);
  },
  async selectTime(time) {
    const { day } = SYSTEM.scheduling.getCalendar();
    const [selectedDay] = SYSTEM.scheduling.getDay([day]);

    if (!selectedDay?.times.includes(time)) {
      throw new Error(`no free time ${time}`, { cause: { code: "unknown" } });
    }

    return SYSTEM.scheduling.selectTime(time);
  },

  async createBooking() {
    return SYSTEM.scheduling.createBooking();
  },
  async getInconsistency(booking) {
    if (!booking || typeof booking != "object") {
      throw new Error("missing booking");
    }

    return SYSTEM.scheduling.getInconsistency(booking);
  },
  async bookSession(booking) {
    if (!booking || typeof booking != "object") {
      throw new Error("missing booking");
    }

    if (!booking.date || !booking.time) {
      throw new Error("missing date or time");
    }

    const [inconsistency] = SYSTEM.scheduling.getInconsistency(booking);

    if (inconsistency) {
      throw new Error(inconsistency.text, { cause: { code: "INVALID" } });
    }

    return SYSTEM.scheduling.bookSession(booking);
  },
  async getContactLink(booking) {
    if (!booking || typeof booking != "object") {
      throw new Error("missing booking");
    }

    return SYSTEM.scheduling.getContactLink(booking);
  },
};

export default agenda;
