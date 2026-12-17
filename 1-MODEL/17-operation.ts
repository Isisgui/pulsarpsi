import type { MODEL } from "./index.ts";

export type OPERATION = {
  agenda: {
    updateInformation(
      information: MODEL["Data"]["Office"],
    ): Promise<MODEL["Data"]["Office"]>;
    getInformation(): Promise<MODEL["Data"]["Office"]>;

    loadDay(): Promise<MODEL["Data"]["Day"][]>;
    getDay(
      dayIds?: MODEL["Data"]["Day"]["id"][],
    ): Promise<MODEL["Data"]["Day"][]>;

    getCalendar(): Promise<MODEL["Data"]["Calendar"]>;
    getSchedule(): Promise<MODEL["Data"]["Schedule"][]>;
    getMonthStep(): Promise<number[]>;
    moveCalendar(months: number): Promise<MODEL["Data"]["Calendar"]>;
    selectDay(
      dayId: MODEL["Data"]["Day"]["id"],
    ): Promise<MODEL["Data"]["Calendar"]>;
    selectTime(time: string): Promise<MODEL["Data"]["Calendar"]>;

    createBooking(): Promise<MODEL["Data"]["Booking"]>;
    getProblem(
      booking: MODEL["Data"]["Booking"],
    ): Promise<MODEL["Data"]["Problem"][]>;
    bookSession(booking: MODEL["Data"]["Booking"]): Promise<boolean>;
    getContactLink(booking: MODEL["Data"]["Booking"]): Promise<string>;
  };
};
