import type { MODEL } from "./index.ts";

export type COMPONENT = {
  office: {
    updateInformation(
      information: MODEL["Data"]["Office"],
    ): MODEL["Data"]["Office"];
    getInformation(): MODEL["Data"]["Office"];
    createBooking(): MODEL["Data"]["Booking"];
    getProblem(booking: MODEL["Data"]["Booking"]): MODEL["Data"]["Problem"][];
  };
  calendar: {
    updateCalendar(
      calendar: MODEL["Data"]["Calendar"],
    ): MODEL["Data"]["Calendar"];
    getCalendar(): MODEL["Data"]["Calendar"];
    getDay(dayIds?: MODEL["Data"]["Day"]["id"][]): MODEL["Data"]["Day"][];
  };
};
