import type { MODEL } from "./index.ts";

export type COMPONENT = {
  practice: {
    getPractice(): MODEL["Data"]["Practice"];
  };
  day: {
    updateDay(days: MODEL["Data"]["Day"][]): MODEL["Data"]["Day"][];
    getDay(dayIds?: MODEL["Data"]["Day"]["id"][]): MODEL["Data"]["Day"][];
  };
  calendar: {
    updateCalendar(
      calendar: MODEL["Data"]["Calendar"],
    ): MODEL["Data"]["Calendar"];
    getCalendar(): MODEL["Data"]["Calendar"];
  };
  booking: {
    createBooking(): MODEL["Data"]["Booking"];
    getProblem(booking: MODEL["Data"]["Booking"]): MODEL["Data"]["Problem"][];
  };
  star: {
    createStar(width: number, height: number): MODEL["Data"]["Star"][];
    createShootingStar(
      width: number,
      height: number,
    ): MODEL["Data"]["ShootingStar"];
  };
};
