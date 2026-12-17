import type { MODEL } from "./index.ts";

export type SYSTEM = {
  scheduling: {
    loadDay(): Promise<MODEL["Data"]["Day"][]>;
    getDay(dayIds?: MODEL["Data"]["Day"]["id"][]): MODEL["Data"]["Day"][];
    getCalendar(): MODEL["Data"]["Calendar"];
    getMonthStep(): number[];
    moveCalendar(months: number): MODEL["Data"]["Calendar"];
    selectDay(dayId: MODEL["Data"]["Day"]["id"]): MODEL["Data"]["Calendar"];
    selectTime(time: string): MODEL["Data"]["Calendar"];
    createBooking(): MODEL["Data"]["Booking"];
    getInconsistency(booking: MODEL["Data"]["Booking"]): MODEL["Data"]["Inconsistency"][];
    bookSession(booking: MODEL["Data"]["Booking"]): Promise<boolean>;
    getContactLink(booking: MODEL["Data"]["Booking"]): string;
  };
};
