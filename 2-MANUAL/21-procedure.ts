import type { MODEL } from "../1-MODEL/index.ts";

const PROCEDURE: MODEL["MANUAL"]["PROCEDURE"] = (layer) => ({
  test: {
    runTest: async () => {
      const celebration = "All tests passed! :)";
      let methodsInRunOrder: string[] = [];

      const testWithFailure: MODEL["Data"]["Test"] = {
        COMPONENT: {
          note: {
            createNote: async () => {
              await Promise.resolve();
              methodsInRunOrder = [...methodsInRunOrder, "note.createNote"];

              return { createNotes: true, incrementIndex: false };
            },
            getNote: async () => {
              methodsInRunOrder = [...methodsInRunOrder, "note.getNote"];

              return { getNote: true };
            },
          },
          list: {
            createList: async () => {
              methodsInRunOrder = [...methodsInRunOrder, "list.createList"];

              return { createLists: true };
            },
          },
        },
      };
      const testWithSkippedMethod: MODEL["Data"]["Test"] = {
        COMPONENT: {
          note: {
            createNote: async () => ({ createNotes: true }),
            getNote: async () => ({}),
          },
        },
      };
      const testWithOnlySkippedMethods: MODEL["Data"]["Test"] = {
        COMPONENT: { note: { getNote: async () => ({}) } },
      };
      const testWithTextAssertion = {
        COMPONENT: {
          note: { createNote: async () => ({ createNotes: "yes" }) },
        },
      };
      const testWithoutFunctions = {
        COMPONENT: { note: { createNote: true } },
      };

      const logWithFailure = (await layer.test.runTest(testWithFailure)).split(
        "\n",
      );
      const logWithSkippedMethod = (
        await layer.test.runTest(testWithSkippedMethod)
      ).split("\n");
      const logWithOnlySkippedMethods = (
        await layer.test.runTest(testWithOnlySkippedMethods)
      ).split("\n");
      const logWithTextAssertion = (
        await layer.test.runTest(testWithTextAssertion as any)
      ).split("\n");
      const invalidTestError = await layer.test
        .runTest(testWithoutFunctions as any)
        .catch((error) => error);

      return {
        logEveryAssertion: [
          "✅ - COMPONENT.note.createNote.createNotes",
          "❌ - COMPONENT.note.createNote.incrementIndex",
          "✅ - COMPONENT.note.getNote.getNote",
          "✅ - COMPONENT.list.createList.createLists",
        ].every((line, position) => logWithFailure[position] == line),
        logScore: logWithFailure.includes("Score: 3 / 4"),
        logSkippedTests:
          logWithSkippedMethod.includes(
            "➖ - COMPONENT.note.getNote (skipped)",
          ) &&
          logWithSkippedMethod.includes("Skipped: 1") &&
          logWithSkippedMethod.includes("Score: 1 / 1"),
        celebrateWhenAllPassed: logWithSkippedMethod.includes(celebration),
        notCelebrateWhenSomeFailed: !logWithFailure.includes(celebration),
        notCelebrateWhenNothingRan:
          !logWithOnlySkippedMethods.includes(celebration),
        runMethodsInOrder:
          JSON.stringify(methodsInRunOrder) ==
          JSON.stringify([
            "note.createNote",
            "note.getNote",
            "list.createList",
          ]),
        failNonBooleanAssertion: logWithTextAssertion.includes(
          "❌ - COMPONENT.note.createNote.createNotes",
        ),
        rejectInvalidTest: invalidTestError instanceof Error,
      };
    },
  },
  conversion: {
    argsToJson: async () => {
      const updateNoteKeys = ["updateNote", "notes", "title", "open"];
      const updateNoteArgs = [
        "-updateNote",
        "-notes",
        "n1",
        "-title",
        "buy milk",
        "-open",
      ];
      const argsWithQuotesAndCommas = [
        "-title",
        `say "hi",x`,
        "-content",
        `"q"`,
        "-index",
        `a\\`,
      ];
      const argsWithSeveralValues = [
        "-notes",
        "n1, n2",
        "n3",
        "-lists",
        "l1",
        "l2 l3",
        "l4",
        "-open",
      ];
      const argsWithNegativeIndex = ["-index", "-1"];
      const argsWithQuotedDashText = [
        "-index",
        `"-1"`,
        "-content",
        `"- buy milk"`,
        `"--"`,
      ];
      const argsWithQuotedQuoteText = [
        "-title",
        `""-1""`,
        "-content",
        `""q""`,
        `"""`,
      ];
      const argsWithMisspelledKeys = [
        ...updateNoteArgs,
        "-titel",
        "milk",
        "-1",
      ];
      const argsStartingWithValue = ["n1", "-updateNote"];
      const argsWithNumber = ["-index", 1];

      const unknownKeyError = await Promise.resolve()
        .then(() =>
          layer.conversion.argsToJson(argsWithMisspelledKeys, updateNoteKeys),
        )
        .catch((error) => error);
      const valueWithoutKeyError = await Promise.resolve()
        .then(() =>
          layer.conversion.argsToJson(argsStartingWithValue, updateNoteKeys),
        )
        .catch((error) => error);
      const nonTextArgsError = await Promise.resolve()
        .then(() => layer.conversion.argsToJson(argsWithNumber as any))
        .catch((error) => error);
      const nonTextKeysError = await Promise.resolve()
        .then(() => layer.conversion.argsToJson(updateNoteArgs, [1] as any))
        .catch((error) => error);

      return {
        getValidConversion:
          JSON.stringify(layer.conversion.argsToJson(updateNoteArgs)) ==
          JSON.stringify({
            updateNote: true,
            notes: "n1",
            title: "buy milk",
            open: true,
          }),
        getVerbatimValues:
          JSON.stringify(
            layer.conversion.argsToJson(argsWithQuotesAndCommas),
          ) ==
          JSON.stringify({ title: `say "hi",x`, content: `"q"`, index: `a\\` }),
        getItemList:
          JSON.stringify(layer.conversion.argsToJson(argsWithSeveralValues)) ==
          JSON.stringify({
            notes: ["n1, n2", "n3"],
            lists: ["l1", "l2 l3", "l4"],
            open: true,
          }),
        readDashPrefixedItemAsKey:
          JSON.stringify(layer.conversion.argsToJson(argsWithNegativeIndex)) ==
          JSON.stringify({ index: true, 1: true }),
        readQuotedDashTextAsValue:
          JSON.stringify(layer.conversion.argsToJson(argsWithQuotedDashText)) ==
          JSON.stringify({ index: "-1", content: ["- buy milk", "--"] }),
        readQuotedQuoteTextAsValue:
          JSON.stringify(
            layer.conversion.argsToJson(argsWithQuotedQuoteText),
          ) == JSON.stringify({ title: `"-1"`, content: [`"q"`, `"`] }),
        acceptGivenKeys:
          JSON.stringify(
            layer.conversion.argsToJson(updateNoteArgs, [
              ...updateNoteKeys,
              "content",
            ]),
          ) == JSON.stringify(layer.conversion.argsToJson(updateNoteArgs)),
        rejectUnknownKey: `${unknownKeyError}`.includes(
          "unknown key -titel -1",
        ),
        rejectValueWithoutKey: `${valueWithoutKeyError}`.includes(
          `"n1" has no key`,
        ),
        rejectNonTextArgs: nonTextArgsError instanceof Error,
        rejectNonTextKeys: nonTextKeysError instanceof Error,
      };
    },
    textToTerminal: async () => {
      const clearScreen = "\u001b[2J";
      const setWindowTitle = "\u001b]0;title\u0007";
      const invalidTextError = await Promise.resolve()
        .then(() => layer.conversion.textToTerminal(undefined as any))
        .catch((error) => error);

      return {
        removeControlCharacters:
          layer.conversion.textToTerminal(
            `milk${clearScreen}${setWindowTitle}\r\u007f\u009b`,
          ) == "milk[2J]0;title",
        keepLineBreaksAndTabs:
          layer.conversion.textToTerminal("2\tliters\nde açaí") ==
          "2\tliters\nde açaí",
        rejectNonText: invalidTextError instanceof Error,
      };
    },
    textToTitle: async () => {
      const invalidTextErrors = [7, undefined].filter((text) => {
        try {
          return !layer.conversion.textToTitle(text as any);
        } catch (error) {
          return error instanceof Error;
        }
      });

      return {
        raiseFirstLetter:
          layer.conversion.textToTitle("novembro de 2026") ==
          "Novembro de 2026",
        readEmptyText: layer.conversion.textToTitle("") == "",
        rejectNonText: invalidTextErrors.length == 2,
      };
    },
    textToPhone: async () => {
      const invalidTextErrors = [7, undefined].filter((text) => {
        try {
          return !layer.conversion.textToPhone(text as any);
        } catch (error) {
          return error instanceof Error;
        }
      });

      return {
        formatMobile:
          layer.conversion.textToPhone("11987654321") == "(11) 98765-4321",
        formatLandline:
          layer.conversion.textToPhone("1133334444") == "(11) 3333-4444",
        formatWhileTyping:
          layer.conversion.textToPhone("11") == "11" &&
          layer.conversion.textToPhone("119") == "(11) 9" &&
          layer.conversion.textToPhone("1198765") == "(11) 98765",
        dropExtraDigits:
          layer.conversion.textToPhone("(11) 98765-43219") == "(11) 98765-4321",
        rejectNonText: invalidTextErrors.length == 2,
      };
    },
    timeToDay: async () => {
      const invalidTimeErrors = [NaN, "2026"].filter((time) => {
        try {
          return !layer.conversion.timeToDay(time as any);
        } catch (error) {
          return error instanceof Error;
        }
      });

      return {
        convertLocalDay:
          layer.conversion.timeToDay(new Date(2026, 0, 5).getTime()) ==
            "2026-01-05" &&
          layer.conversion.timeToDay(new Date(2026, 0, 5, 23, 59).getTime()) ==
            "2026-01-05",
        rejectInvalidTime: invalidTimeErrors.length == 2,
      };
    },
    dayToWeekday: async () => ({
      countFromSunday:
        layer.conversion.dayToWeekday("2026-11-01") == 0 &&
        layer.conversion.dayToWeekday("2026-11-07") == 6,
    }),
    dayToText: async () => {
      const day = "2026-11-03";
      let formatError: any = "";

      try {
        layer.conversion.dayToText(day, "short" as any);
      } catch (error) {
        formatError = error;
      }

      return {
        writeMonthAndYear:
          layer.conversion.dayToText(day, "month") == "novembro" &&
          layer.conversion.dayToText(day, "year") == "2026",
        writeWeekday:
          layer.conversion.dayToText(day, "weekday") == "terça-feira",
        writeDate: layer.conversion.dayToText(day, "date") == "3 de novembro",
        writeFullDate:
          layer.conversion.dayToText(day, "full") ==
          "terça-feira, 3 de novembro",
        rejectUnknownFormat: formatError instanceof Error,
      };
    },
    moveDay: async () => {
      const invalidDays = ["2026-02-30", "2026-13-01", "03/11/2026", 7];
      const invalidDayErrors = invalidDays.filter((day) => {
        try {
          return !layer.conversion.moveDay(day as any, 0);
        } catch (error) {
          return error instanceof Error;
        }
      });
      let stepError: any = "";

      try {
        layer.conversion.moveDay("2026-11-03", 0.5);
      } catch (error) {
        stepError = error;
      }

      return {
        moveForward: layer.conversion.moveDay("2026-12-31", 1) == "2027-01-01",
        moveBack: layer.conversion.moveDay("2026-03-01", -1) == "2026-02-28",
        rejectInvalidDay: invalidDayErrors.length == invalidDays.length,
        rejectPartOfDay: stepError instanceof Error,
      };
    },
    moveMonth: async () => {
      let stepError: any = "";

      try {
        layer.conversion.moveMonth("2026-11-03", 0.5);
      } catch (error) {
        stepError = error;
      }

      return {
        getFirstDay:
          layer.conversion.moveMonth("2026-11-30", 0) == "2026-11-01",
        moveForward:
          layer.conversion.moveMonth("2026-12-31", 2) == "2027-02-01",
        moveBack: layer.conversion.moveMonth("2026-01-31", -1) == "2025-12-01",
        rejectPartOfMonth: stepError instanceof Error,
      };
    },
    timeToZone: async () => {
      const time = Date.UTC(2026, 10, 3, 1, 30);
      let timeError: any = "";

      try {
        layer.conversion.timeToZone(NaN, "UTC", "yyyy");
      } catch (error) {
        timeError = error;
      }

      return {
        showTimeOfZone:
          layer.conversion.timeToZone(
            time,
            "America/Sao_Paulo",
            "yyyy-MM-dd HH:mm:ss",
          ) == "2026-11-02 22:30:00" &&
          layer.conversion.timeToZone(time, "Asia/Tokyo", "HH:mm") == "10:30",
        rejectInvalidTime: timeError instanceof Error,
      };
    },
    zoneToTime: async () => {
      let dateError: any = "";

      try {
        layer.conversion.zoneToTime("2026-11-03", "UTC");
      } catch (error) {
        dateError = error;
      }

      return {
        readTimeOfZone:
          layer.conversion.zoneToTime(
            "2026-11-02 22:30",
            "America/Sao_Paulo",
          ) == Date.UTC(2026, 10, 3, 1, 30),
        roundTripOldDate:
          layer.conversion.timeToZone(
            layer.conversion.zoneToTime(
              "1899-12-30 09:00",
              "America/Sao_Paulo",
            ),
            "America/Sao_Paulo",
            "yyyy-MM-dd HH:mm",
          ) == "1899-12-30 09:00",
        rejectInvalidDate: dateError instanceof Error,
      };
    },
  },
});

export default PROCEDURE;
