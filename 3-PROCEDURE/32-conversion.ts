import type { MODEL } from "../1-MODEL/index.ts";

const conversion: MODEL["PROCEDURE"]["conversion"] = {
  argsToJson(args, keys) {
    if (
      !Array.isArray(args) ||
      !args.every((item: any) => typeof item == "string")
    ) {
      throw new Error("args must be an array of strings");
    }

    if (
      keys !== undefined &&
      (!Array.isArray(keys) ||
        !keys.every((key: any) => typeof key == "string"))
    ) {
      throw new Error("keys must be an array of strings");
    }

    const keyPositions: number[] = args
      .map((item, position) => (item.startsWith("-") ? position : -1))
      .filter((position) => position != -1);

    if (keys !== undefined) {
      const unknownKeys = keyPositions
        .map((keyPosition) => args[keyPosition].slice(1))
        .filter((key) => !keys.includes(key));

      if (unknownKeys.length > 0) {
        throw new Error(
          `unknown key ${unknownKeys.map((key) => `-${key}`).join(" ")} (a value that starts with "-" goes in double quotes)`,
        );
      }

      if (args.length > 0 && keyPositions[0] != 0) {
        throw new Error(
          `"${args[0]}" has no key: every value follows its key, as in -title <title>`,
        );
      }
    }

    const options: MODEL["Data"]["Args"] = Object.fromEntries(
      keyPositions.map((keyPosition, keyNumber) => {
        const values = args
          .slice(keyPosition + 1, keyPositions[keyNumber + 1] ?? args.length)
          .map((value) =>
            value.length >= 3 &&
            value.startsWith('"') &&
            value.endsWith('"') &&
            (value.slice(1, -1).startsWith("-") ||
              value.slice(1, -1).startsWith('"'))
              ? value.slice(1, -1)
              : value,
          );

        return [
          args[keyPosition].slice(1),
          values.length == 0 ? true : values.length == 1 ? values[0] : values,
        ];
      }),
    );

    return options;
  },
  textToTerminal(text) {
    if (typeof text != "string") {
      throw new Error("text must be text");
    }

    const controlCharacters = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g;

    return text.replace(controlCharacters, "");
  },
  textToTitle(text) {
    if (typeof text != "string") {
      throw new Error("text must be text");
    }

    return text.charAt(0).toUpperCase() + text.slice(1);
  },
  textToPhone(text) {
    if (typeof text != "string") {
      throw new Error("text must be text");
    }

    const digits = text.replace(/\D/g, "").slice(0, 11);
    const areaCode = digits.slice(0, 2);

    if (digits.length > 7) {
      return `(${areaCode}) ${digits.slice(2, -4)}-${digits.slice(-4)}`;
    }

    return digits.length > 2 ? `(${areaCode}) ${digits.slice(2)}` : digits;
  },
  timeToDay(time) {
    if (!Number.isFinite(time)) {
      throw new Error(`time must be a number of milliseconds, got "${time}"`);
    }

    const date = new Date(time);
    const year = String(date.getFullYear()).padStart(4, "0");
    const [month, day] = [date.getMonth() + 1, date.getDate()].map((part) =>
      String(part).padStart(2, "0"),
    );

    return `${year}-${month}-${day}`;
  },
  dayToWeekday(dayId) {
    return new Date(this.moveDay(dayId, 0)).getUTCDay();
  },
  dayToText(dayId, format) {
    const formats: { [format: string]: Intl.DateTimeFormatOptions } = {
      month: { month: "long" },
      year: { year: "numeric" },
      weekday: { weekday: "long" },
      date: { day: "numeric", month: "long" },
      full: { weekday: "long", day: "numeric", month: "long" },
    };

    if (!formats[format]) {
      throw new Error(
        `format must be ${Object.keys(formats).join(", ")}, got "${format}"`,
      );
    }

    return new Intl.DateTimeFormat("pt-BR", {
      ...formats[format],
      timeZone: "UTC",
    }).format(new Date(this.moveDay(dayId, 0)));
  },
  moveDay(dayId, days) {
    const time =
      typeof dayId == "string" && /^\d{4}-\d{2}-\d{2}$/.test(dayId)
        ? Date.parse(dayId)
        : NaN;

    if (
      Number.isNaN(time) ||
      new Date(time).toISOString().slice(0, 10) != dayId
    ) {
      throw new Error(`a day must be written as YYYY-MM-DD, got "${dayId}"`);
    }

    if (!Number.isInteger(days)) {
      throw new Error(`days must be a whole number, got "${days}"`);
    }

    const dayDuration = 86400000;

    return new Date(time + days * dayDuration).toISOString().slice(0, 10);
  },
  moveMonth(dayId, months) {
    if (!Number.isInteger(months)) {
      throw new Error(`months must be a whole number, got "${months}"`);
    }

    const [year, month] = this.moveDay(dayId, 0).split("-").map(Number);

    return new Date(Date.UTC(year, month - 1 + months, 1))
      .toISOString()
      .slice(0, 10);
  },
  timeToZone(time, timeZone, pattern) {
    if (!Number.isFinite(time)) {
      throw new Error(`time must be a number of milliseconds, got "${time}"`);
    }

    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", {
        timeZone,
        hourCycle: "h23",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
        .formatToParts(new Date(time))
        .map(({ type, value }) => [type, value]),
    );

    return pattern
      .replace("yyyy", parts.year)
      .replace("MM", parts.month)
      .replace("dd", parts.day)
      .replace("HH", parts.hour)
      .replace("mm", parts.minute)
      .replace("ss", parts.second);
  },
  zoneToTime(date, timeZone) {
    const wantedTime = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(date)
      ? Date.parse(`${date.replace(" ", "T")}Z`)
      : NaN;

    if (Number.isNaN(wantedTime)) {
      throw new Error(
        `date must be written as YYYY-MM-DD HH:mm, got "${date}"`,
      );
    }

    const corrections = [1, 2, 3];

    return corrections.reduce((time) => {
      const shownDate = this.timeToZone(time, timeZone, "yyyy-MM-ddTHH:mm:ssZ");

      return time + wantedTime - Date.parse(shownDate);
    }, wantedTime);
  },
};

export default conversion;
