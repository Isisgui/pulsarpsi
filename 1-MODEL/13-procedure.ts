import type { MODEL } from "./index.ts";

export type PROCEDURE = {
  test: {
    runTest(test: MODEL["Data"]["Test"]): Promise<string>;
  };
  conversion: {
    argsToJson(
      args: string[],
      keys?: string[],
    ): {
      [key: string]: boolean | string | string[];
    };
    textToTerminal(text: string): string;
    textToTitle(text: string): string;
    textToPhone(text: string): string;
    timeToDay(time: number): MODEL["Data"]["Day"]["id"];
    dayToWeekday(dayId: MODEL["Data"]["Day"]["id"]): number;
    dayToText(
      dayId: MODEL["Data"]["Day"]["id"],
      format: "month" | "year" | "weekday" | "date" | "full",
    ): string;
    moveDay(
      dayId: MODEL["Data"]["Day"]["id"],
      days: number,
    ): MODEL["Data"]["Day"]["id"];
    moveMonth(
      dayId: MODEL["Data"]["Day"]["id"],
      months: number,
    ): MODEL["Data"]["Day"]["id"];
    timeToZone(time: number, timeZone: string, pattern: string): string;
    zoneToTime(date: string, timeZone: string): number;
  };
};
