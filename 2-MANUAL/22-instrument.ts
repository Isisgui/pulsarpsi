import type { MODEL } from "../1-MODEL/index.ts";

const INSTRUMENT: MODEL["MANUAL"]["INSTRUMENT"] = (layer, { PROCEDURE }) => ({
  memory: {
    setMemory: async () => {
      const type = crypto.randomUUID();
      const days = [{ id: "2026-11-03", times: ["13:00"] }];
      const returnedDays = layer.memory.setMemory(type, days);

      days[0].times = [];

      const storedDays = layer.memory.getMemory(type);

      layer.memory.setMemory(type, []);

      return {
        setItems: storedDays[0].times[0] == "13:00",
        returnCopy: returnedDays[0].times[0] == "13:00",
        deleteAllItems: layer.memory.getMemory(type).length == 0,
      };
    },
    getMemory: async () => {
      const type = crypto.randomUUID();

      layer.memory.setMemory(type, [{ times: ["13:00"] }]);

      const [changedItem] = layer.memory.getMemory(type);

      changedItem.times = [];

      const [storedItem] = layer.memory.getMemory(type);

      layer.memory.setMemory(type, []);

      return {
        getItems: storedItem.times[0] == "13:00",
        returnCopy: changedItem.times.length == 0,
        readMissingTypeAsEmpty:
          layer.memory.getMemory(crypto.randomUUID()).length == 0,
      };
    },
    setContext: async () => {
      const originalContext = layer.memory.getContext();
      const invalidContexts = [
        undefined,
        { ...originalContext, env: "api" },
        { ...originalContext, mode: "" },
        { ...originalContext, server: undefined },
        { ...originalContext, clockOffset: NaN },
      ];

      const context = layer.memory.setContext({
        ...originalContext,
        server: " http://localhost:1/exec ",
      });
      const storedContext = layer.memory.getContext();
      const invalidContextErrors = invalidContexts.filter((invalidContext) => {
        try {
          return !layer.memory.setContext(invalidContext as any);
        } catch (error) {
          return error instanceof Error;
        }
      });

      layer.memory.setContext(originalContext);

      return {
        setContext: storedContext.server == "http://localhost:1/exec",
        returnContext: context.server == storedContext.server,
        rejectInvalidContext:
          invalidContextErrors.length == invalidContexts.length,
      };
    },
    getContext: async () => {
      const originalContext = layer.memory.getContext();
      let missingContextError: any = "";

      layer.memory.setMemory("context", []);

      try {
        layer.memory.getContext();
      } catch (error) {
        missingContextError = error;
      } finally {
        layer.memory.setContext(originalContext);
      }

      return {
        getContext: originalContext.mode == "test",
        crashWhenNotSet: missingContextError instanceof Error,
      };
    },
  },

  timer: {
    setTime: async () => {
      const tolerance = 20;
      const timerPrecision = 5;
      const runningTime = 30;
      const newYearMorning = new Date(2030, 0, 1, 10).getTime();
      const invalidTimes = [NaN, "1"] as any[];

      const returnedTime = layer.timer.setTime(newYearMorning);
      const timeAfterSet = layer.timer.getTime();

      await new Promise((resolve) => setTimeout(resolve, runningTime));

      const timeAfterWait = layer.timer.getTime();

      layer.timer.setTime();

      const timeAfterReset = layer.timer.getTime();
      const originalContext = layer.memory.getContext();

      layer.timer.setTime(newYearMorning);
      layer.memory.setContext({ ...originalContext, mode: "dev" });

      const timeOutsideTests = layer.timer.getTime();
      const outsideTestsError = await Promise.resolve()
        .then(() => layer.timer.setTime(newYearMorning))
        .catch((error) => error);

      layer.memory.setContext(originalContext);
      layer.timer.setTime();

      const invalidTimeErrors = await Promise.all(
        invalidTimes.map((time) =>
          Promise.resolve()
            .then(() => layer.timer.setTime(time))
            .catch((error) => error),
        ),
      );

      return {
        setTime:
          Math.abs(returnedTime - newYearMorning) < tolerance &&
          Math.abs(timeAfterSet - newYearMorning) < tolerance,
        keepTimeRunning:
          timeAfterWait - timeAfterSet >= runningTime - timerPrecision,
        resetToRealTime: Math.abs(timeAfterReset - Date.now()) < tolerance,
        giveComputerTimeOutsideTests:
          Math.abs(timeOutsideTests - Date.now()) < tolerance,
        rejectOutsideTests: outsideTestsError instanceof Error,
        rejectInvalidTime: invalidTimeErrors.every(
          (error) => error instanceof Error,
        ),
      };
    },
    getTime: async () => {
      const tolerance = 20;

      return {
        getRealTimeByDefault:
          Math.abs(layer.timer.getTime() - Date.now()) < tolerance,
      };
    },
    setTimer: async () => {
      const longestTimeout = 2147483647;
      const soon = layer.timer.getTime() + 40;
      const past = layer.timer.getTime() - 1000;
      const beyondLongestTimeout =
        layer.timer.getTime() + longestTimeout + 1000;
      const invalidTimes = [NaN, "1"] as any[];
      let rings: string[] = [];

      const soonTimer = layer.timer.setTimer(soon, () => {
        rings = [...rings, "soon"];
      });

      layer.timer.setTimer(past, () => {
        rings = [...rings, "past"];
      });

      await new Promise((resolve) => setTimeout(resolve, 10));

      const ringsBeforeSoon = rings;

      await new Promise((resolve) => setTimeout(resolve, 80));

      const ringsAfterSoon = rings;

      const timeBeyondLongestTimeoutError = await Promise.resolve()
        .then(() =>
          layer.timer.setTimer(beyondLongestTimeout, () => {
            rings = [...rings, "far"];
          }),
        )
        .catch((error) => error);
      const invalidTimeErrors = await Promise.all(
        invalidTimes.map((time) =>
          Promise.resolve()
            .then(() =>
              layer.timer.setTimer(time, () => {
                rings = [...rings, "never"];
              }),
            )
            .catch((error) => error),
        ),
      );
      const missingCallbackError = await Promise.resolve()
        .then(() => layer.timer.setTimer(soon, undefined as any))
        .catch((error) => error);

      return {
        returnTimer:
          typeof soonTimer.id == "string" &&
          soonTimer.id.length > 0 &&
          soonTimer.time == soon &&
          Number.isFinite(soonTimer.timeout) &&
          JSON.stringify(structuredClone(soonTimer)) ==
            JSON.stringify(soonTimer),
        fireAtTime: ringsAfterSoon.filter((ring) => ring == "soon").length == 1,
        notFireBeforeTime: !ringsBeforeSoon.includes("soon"),
        firePastTimeAtOnce: ringsBeforeSoon.includes("past"),
        rejectTimeBeyondLongestTimeout:
          timeBeyondLongestTimeoutError instanceof Error,
        rejectInvalidTime: invalidTimeErrors.every(
          (error) => error instanceof Error,
        ),
        rejectMissingCallback: missingCallbackError instanceof Error,
      };
    },
    clearTimer: async () => {
      const soon = layer.timer.getTime() + 20;
      let rings = 0;

      const timer = layer.timer.setTimer(soon, () => {
        rings = rings + 1;
      });
      const cleared = layer.timer.clearTimer(structuredClone(timer));

      const invalidTimers = [undefined, { id: timer.id }] as any[];

      await new Promise((resolve) => setTimeout(resolve, 50));

      const invalidTimerErrors = await Promise.all(
        invalidTimers.map((invalidTimer) =>
          Promise.resolve()
            .then(() => layer.timer.clearTimer(invalidTimer))
            .catch((error) => error),
        ),
      );

      return {
        missTimer: cleared === true && rings == 0,
        rejectInvalidTimer: invalidTimerErrors.every(
          (error) => error instanceof Error,
        ),
      };
    },
  },

  spreadsheet: {
    createSheet: async () => {
      const sheet = layer.spreadsheet.createSheet("Horarios", "Asia/Tokyo");
      let nameError: any = "";

      try {
        layer.spreadsheet.createSheet("", "Asia/Tokyo");
      } catch (error) {
        nameError = error;
      }

      return {
        createEmptySheet:
          sheet.name == "Horarios" &&
          sheet.timeZone == "Asia/Tokyo" &&
          sheet.rows.length == 0,
        rejectMissingName: nameError instanceof Error,
      };
    },
    addRow: async () => {
      const timeZone = "Asia/Tokyo";
      const sheet = {
        ...layer.spreadsheet.createSheet("Agendamentos", timeZone),
        textColumns: [1],
      };
      const { rows } = layer.spreadsheet.addRow(sheet, [
        "2026-11-03",
        "2026-11-03",
        "9:00",
        "14",
        "=SUM(1)",
        "'=SUM(1)",
        "Ana",
        7,
      ]);
      const [[day, textDay, time, number, formula, text, name, rawNumber]] =
        rows;
      let valuesError: any = "";

      try {
        layer.spreadsheet.addRow(sheet, "Ana" as any);
      } catch (error) {
        valuesError = error;
      }

      return {
        convertDayAndTime:
          day.getTime() ==
            PROCEDURE.conversion.zoneToTime("2026-11-03 00:00", timeZone) &&
          PROCEDURE.conversion.timeToZone(time.getTime(), timeZone, "HH:mm") ==
            "09:00",
        convertNumber: number === 14 && rawNumber === 7,
        convertFormula: formula.formula == "=SUM(1)",
        keepQuotedText: text == "=SUM(1)" && name == "Ana",
        keepTextColumns: textDay === "2026-11-03",
        keepGivenSheet: sheet.rows.length == 0,
        rejectInvalidValues: valuesError instanceof Error,
      };
    },
    openSheet: async () => {
      const script = layer.spreadsheet.startScript();

      script.sheets = [layer.spreadsheet.createSheet("Bloqueios", "UTC")];

      const sheet = layer.spreadsheet.openSheet(script, "Bloqueios");

      sheet.getRange("B:C").setNumberFormat("@");
      sheet.appendRow(["Data", "09:00", "10:00"]);
      sheet.appendRow(["x"]);

      const [, shortRow] = sheet.getDataRange().getValues();

      return {
        formatColumnsAsText:
          JSON.stringify(script.sheets[0].textColumns) == "[1,2]",
        appendRow: script.sheets[0].rows[0][1] == "09:00",
        countRows: sheet.getLastRow() == 2,
        fillShortRows: JSON.stringify(shortRow) == '["x","",""]',
      };
    },
    startScript: async () => {
      const script = layer.spreadsheet.startScript();
      const unboundScript = layer.spreadsheet.startScript({ bound: false });

      layer.spreadsheet.setupScript(script);

      const [testMessage, unboundTestMessage] = [script, unboundScript].map(
        ({ google }) => {
          try {
            return google.teste();
          } catch (error: any) {
            return error.message;
          }
        },
      );

      return {
        runCode: script.google.VERSION == layer.spreadsheet.getVersion(),
        startWithoutSheets: unboundScript.sheets.length == 0,
        showTestResult: testMessage.startsWith(
          "[resultado do teste] OK (versão",
        ),
        showTestProblem: unboundTestMessage.startsWith(
          "[resultado do teste] PROBLEMA [NO_SPREADSHEET]",
        ),
        surviveMissingEvent:
          JSON.parse(script.google.doGet().getContent()).code == "BAD_ACTION" &&
          JSON.parse(script.google.doPost().getContent()).code == "BAD_REQUEST",
      };
    },
    setupScript: async () => {
      const script = layer.spreadsheet.startScript();

      layer.spreadsheet.setupScript(script);

      const names = script.sheets.map(({ name }) => name);
      const [hours, , bookings] = script.sheets;

      layer.spreadsheet.setupScript(script);
      layer.spreadsheet.setupScript(script);

      return {
        createSheets:
          names.join(" ") == "Horarios Bloqueios Agendamentos" &&
          bookings.rows.length == 1,
        addExampleHours: hours.rows.length == 6,
        repeatWithoutDuplicates:
          script.sheets.length == 3 && script.sheets[0].rows.length == 6,
      };
    },
    getScript: async () => {
      const saoPaulo = "America/Sao_Paulo";
      const tokyo = "Asia/Tokyo";
      const tuesday = "2026-11-03";
      const tuesdayTimes = "13:00 14:00 15:00 16:00 17:00 18:00";
      const availability = { action: "availability" };
      const [mondayMorning, mondayDawn, mondayNight] = [
        "2026-11-02 08:00",
        "2026-11-02 01:30",
        "2026-11-02 22:30",
      ].map((date) => PROCEDURE.conversion.zoneToTime(date, saoPaulo));
      const [blockedTuesday, blockedThursday, blockedFriday, nine, three] = [
        "2026-11-03 00:00",
        "2026-11-05 00:00",
        "2026-11-06 00:00",
        "1899-12-30 09:00",
        "1899-12-30 15:00",
      ].map((date) => PROCEDURE.conversion.zoneToTime(date, saoPaulo));

      try {
        layer.timer.setTime(mondayMorning);

        const script = layer.spreadsheet.startScript();
        const firstVisit = layer.spreadsheet.getScript(script, availability);
        const createdSheets = script.sheets.length;
        const { slots } = firstVisit;
        const wideSlots = layer.spreadsheet.getScript(script, {
          ...availability,
          from: "2020-01-01",
          to: "2030-01-01",
        }).slots;
        const wideDays = Object.keys(wideSlots).sort();
        const oneDay = layer.spreadsheet.getScript(script, {
          ...availability,
          from: "2026-11-04",
          to: "2026-11-04",
        }).slots;
        const invalidRange = layer.spreadsheet.getScript(script, {
          ...availability,
          from: "abc",
          to: "2026-13-45",
        });
        const unknownAction = layer.spreadsheet.getScript(script, {
          action: "listar-tudo",
        });

        layer.spreadsheet.postScript(
          script,
          JSON.stringify({
            action: "book",
            date: tuesday,
            time: "13:00",
            name: "Ana Souza",
            phone: "(11) 98888-7777",
            email: "ana@example.com",
            notes: "",
            website: "",
          }),
        );

        const health = layer.spreadsheet.getScript(script, { action: "health" });
        const healthText = JSON.stringify(health);

        const partialScript = layer.spreadsheet.startScript();

        partialScript.sheets = [
          {
            ...layer.spreadsheet.createSheet("Horarios", saoPaulo),
            rows: [
              ["Dia", "Horários"],
              ["Sábado", "10:00"],
            ],
          },
        ];
        layer.spreadsheet.getScript(partialScript, availability);

        const blockedScript = layer.spreadsheet.startScript();

        layer.spreadsheet.setupScript(blockedScript);
        blockedScript.sheets = blockedScript.sheets.map((sheet) =>
          sheet.name == "Bloqueios"
            ? {
                ...sheet,
                rows: [
                  ["Data", "Horário", "Motivo"],
                  [tuesday, "", "Feriado"],
                  ["04/11/2026", "10:00", "Médico"],
                  [new Date(blockedThursday), 14, "número digitado"],
                  [new Date(blockedFriday), new Date(nine), "hora como data"],
                ],
              }
            : sheet,
        );

        const blockedSlots = layer.spreadsheet.getScript(
          blockedScript,
          availability,
        ).slots;

        const writtenScript = layer.spreadsheet.startScript();

        layer.spreadsheet.setupScript(writtenScript);
        writtenScript.sheets = writtenScript.sheets.map((sheet) =>
          sheet.name == "Horarios"
            ? {
                ...sheet,
                rows: [
                  ["Dia", "Horários"],
                  ["segunda-feira", "9h, 10h30; 14:00"],
                  ["TER", new Date(three), "16", 0.75],
                  [3, "08:00 08:00"],
                  ["Thursday", "7"],
                  ["Sexta", "09:00"],
                  ["Sexta", "17:00"],
                  ["sábado", "25:00, 9:99, oi"],
                  ["", "10:00"],
                ],
              }
            : sheet,
        );

        const writtenSlots = layer.spreadsheet.getScript(writtenScript, {
          ...availability,
          from: "2026-11-09",
          to: "2026-11-15",
        }).slots;

        const emptyScript = layer.spreadsheet.startScript();

        layer.spreadsheet.setupScript(emptyScript);
        emptyScript.sheets = emptyScript.sheets.map((sheet) =>
          sheet.name == "Horarios"
            ? {
                ...sheet,
                rows: [
                  ["Dia", "Horários"],
                  ["Feriado", "manhã"],
                ],
              }
            : sheet,
        );

        const emptyHealth = layer.spreadsheet.getScript(emptyScript, {
          action: "health",
        });

        const tokyoScript = layer.spreadsheet.startScript({ sheetTimeZone: tokyo });

        layer.spreadsheet.setupScript(tokyoScript);
        tokyoScript.sheets = tokyoScript.sheets.map((sheet) =>
          sheet.name == "Bloqueios"
            ? {
                ...sheet,
                rows: [
                  ["Data"],
                  [
                    new Date(
                      PROCEDURE.conversion.zoneToTime(
                        `${tuesday} 00:00`,
                        tokyo,
                      ),
                    ),
                  ],
                ],
              }
            : sheet,
        );

        const tokyoSlots = layer.spreadsheet.getScript(
          tokyoScript,
          availability,
        ).slots;

        const unboundScript = layer.spreadsheet.startScript({ bound: false });
        const unboundAvailability = layer.spreadsheet.getScript(
          unboundScript,
          availability,
        );
        const unboundHealth = layer.spreadsheet.getScript(unboundScript, {
          action: "health",
        });

        layer.timer.setTime(mondayDawn);

        const dawnSlots = layer.spreadsheet.getScript(script, availability).slots;

        layer.timer.setTime(mondayNight);

        const nightSlots = layer.spreadsheet.getScript(script, availability).slots;

        return {
          createSheetsOnFirstVisit: firstVisit.ok && createdSheets == 3,
          keepFilledSheets:
            partialScript.sheets.length == 3 &&
            partialScript.sheets[0].rows[1].join(" ") == "Sábado 10:00",
          followWeek:
            slots[tuesday].join(" ") == tuesdayTimes &&
            slots["2026-11-06"].join(" ") == "09:00 10:00 11:00" &&
            !slots["2026-11-07"] &&
            !slots["2026-11-08"],
          requireNotice:
            !slots["2026-11-02"] &&
            dawnSlots["2026-11-02"].join(" ") == "14:00 15:00 16:00",
          stayBetweenTodayAndLimit:
            wideDays[0] >= "2026-11-02" &&
            wideDays[wideDays.length - 1] <= "2027-01-01",
          filterByRange: Object.keys(oneDay).join(" ") == "2026-11-04",
          ignoreInvalidRange:
            invalidRange.ok && Object.keys(invalidRange.slots).length > 30,
          ignoreComputerTimeZone:
            nightSlots[tuesday].join(" ") == tuesdayTimes &&
            !nightSlots["2026-11-02"],
          readSheetTimeZone: !tokyoSlots[tuesday] && !!tokyoSlots["2026-11-04"],
          closeBlockedDay: !blockedSlots[tuesday] && blockedTuesday > 0,
          closeBlockedTime:
            blockedSlots["2026-11-04"].join(" ") == "09:00 11:00 14:00 15:00" &&
            !blockedSlots["2026-11-05"].includes("14:00") &&
            blockedSlots["2026-11-06"].join(" ") == "10:00 11:00",
          readManyFormats:
            writtenSlots["2026-11-09"].join(" ") == "09:00 10:30 14:00" &&
            writtenSlots["2026-11-10"].join(" ") == "15:00 16:00 18:00" &&
            writtenSlots["2026-11-11"].join(" ") == "08:00" &&
            writtenSlots["2026-11-12"].join(" ") == "07:00" &&
            !writtenSlots["2026-11-14"],
          joinRepeatedWeekday:
            writtenSlots["2026-11-13"].join(" ") == "09:00 17:00",
          getHealth:
            health.ok &&
            health.version == layer.spreadsheet.getVersion() &&
            health.timezone.script == saoPaulo &&
            health.timezone.spreadsheet == saoPaulo &&
            health.checks.notifyEmail === true &&
            health.freeDays > 30,
          hidePersonalDataInHealth: [
            "Ana",
            "98888",
            "ana@example.com",
            "dona@example.com",
            "Agenda Pulsar",
          ].every((secret) => !healthText.includes(secret)),
          reportMissingHours: !emptyHealth.ok && emptyHealth.code == "NO_HOURS",
          reportMissingSpreadsheet:
            unboundAvailability.code == "NO_SPREADSHEET" &&
            unboundHealth.code == "NO_SPREADSHEET" &&
            unboundHealth.error.includes("Extensões > Apps Script"),
          rejectUnknownAction: unknownAction.code == "BAD_ACTION",
        };
      } finally {
        layer.timer.setTime();
      }
    },
    postScript: async () => {
      const saoPaulo = "America/Sao_Paulo";
      const tuesday = "2026-11-03";
      const statusColumn = 7;
      const oneHour = 3600000;
      const mondayMorning = PROCEDURE.conversion.zoneToTime(
        "2026-11-02 08:00",
        saoPaulo,
      );
      const ana = {
        action: "book",
        date: tuesday,
        time: "13:00",
        name: "Ana Souza",
        phone: "(11) 98888-7777",
        email: "ana@example.com",
        notes: "",
        website: "",
      };
      const bia = {
        ...ana,
        name: "Bia Lima",
        phone: "11977776666",
        email: "bia@example.com",
      };
      const tuesdayOnly = {
        action: "availability",
        from: tuesday,
        to: tuesday,
      };

      try {
        layer.timer.setTime(mondayMorning);

        const script = layer.spreadsheet.startScript();

        layer.spreadsheet.setupScript(script);

        const anaResult = layer.spreadsheet.postScript(
          script,
          JSON.stringify({ ...ana, notes: "Primeira vez" }),
        );
        const [, anaRow] = script.sheets[2].rows;
        const [anaMail] = script.mails;
        const pendingTimes = layer.spreadsheet.getScript(script, tuesdayOnly).slots[
          tuesday
        ];
        const rivalResult = layer.spreadsheet.postScript(
          script,
          JSON.stringify(bia),
        );
        const rivalMail = script.mails[1];
        const [unconfirmedTimes, confirmedTimes] = [
          ["pendente", "revisar", "Cancelado"],
          [" Confirmado ", "confirmada", ""],
        ].map((statuses) =>
          statuses.map((status) => {
            script.sheets = script.sheets.map((sheet) =>
              sheet.name == "Agendamentos"
                ? {
                    ...sheet,
                    rows: [
                      sheet.rows[0],
                      anaRow.with(statusColumn, status),
                      ...sheet.rows.slice(2),
                    ],
                  }
                : sheet,
            );

            return layer.spreadsheet.getScript(script, tuesdayOnly).slots[tuesday];
          }),
        );
        const takenResult = layer.spreadsheet.postScript(
          script,
          JSON.stringify(bia),
        );
        const bookingsAfterTaken = script.sheets[2].rows.length;

        const convertingScript = layer.spreadsheet.startScript();

        layer.spreadsheet.setupScript(convertingScript);
        convertingScript.sheets = convertingScript.sheets.map((sheet) => ({
          ...sheet,
          textColumns: [],
        }));
        layer.spreadsheet.postScript(convertingScript, JSON.stringify(ana));

        const [, convertedRow] = convertingScript.sheets[2].rows;

        convertingScript.sheets = convertingScript.sheets.map((sheet) =>
          sheet.name == "Agendamentos"
            ? {
                ...sheet,
                rows: [
                  sheet.rows[0],
                  convertedRow.with(statusColumn, "confirmado"),
                ],
              }
            : sheet,
        );

        const convertedResult = layer.spreadsheet.postScript(
          convertingScript,
          JSON.stringify(bia),
        );

        const strictScript = layer.spreadsheet.startScript();

        layer.spreadsheet.setupScript(strictScript);
        strictScript.sheets = strictScript.sheets.map((sheet) =>
          sheet.name == "Bloqueios"
            ? layer.spreadsheet.addRow(sheet, [tuesday, "14:00", "x"])
            : sheet,
        );

        const unavailableCodes = [
          { time: "12:00" },
          { time: "14:00" },
          { date: "2026-11-02", time: "09:00" },
          { date: "2026-11-07", time: "09:00" },
          { date: "2027-06-01", time: "09:00" },
        ].map(
          (change) =>
            layer.spreadsheet.postScript(
              strictScript,
              JSON.stringify({ ...ana, ...change }),
            ).code,
        );
        const invalidCodes = [
          { date: "2026-02-30" },
          { date: "03/11/2026" },
          { time: "24:00" },
          { time: "9:00" },
          { name: "Al" },
          { name: "x".repeat(121) },
          { name: ["Ana Souza"] },
          { phone: "1199" },
          { phone: "12345678901234" },
          { email: "ana@" },
          { email: `${"a".repeat(250)}@x.com` },
          { notes: { a: 1 } },
          { notes: "x".repeat(1001) },
        ].map(
          (change) =>
            layer.spreadsheet.postScript(
              strictScript,
              JSON.stringify({ ...ana, ...change }),
            ).code,
        );
        const malformedCodes = [
          "não é json",
          "",
          "null",
          JSON.stringify({ action: "delete" }),
          "x".repeat(5001),
        ].map((body) => layer.spreadsheet.postScript(strictScript, body).code);
        const robotResult = layer.spreadsheet.postScript(
          strictScript,
          JSON.stringify({ ...ana, website: "http://spam" }),
        );
        const strictBookings = strictScript.sheets[2].rows.length - 1;
        const strictMails = strictScript.mails.length;

        layer.spreadsheet.postScript(
          strictScript,
          JSON.stringify({
            ...ana,
            name: '=IMPORTXML("http://x")',
            notes: "+1 ligação",
          }),
        );
        layer.spreadsheet.postScript(
          strictScript,
          JSON.stringify({ ...bia, name: "Bia\u0000 Lima\u0007" }),
        );

        const [, formulaRow, controlRow] = strictScript.sheets[2].rows;

        const repeatedScript = layer.spreadsheet.startScript();

        layer.spreadsheet.setupScript(repeatedScript);

        const repeatedResults = [
          { time: "13:00" },
          { time: "14:00", phone: "11 988887777" },
          { time: "15:00", phone: "21900000000", email: "ANA@Example.com" },
          { time: "16:00", email: "x@y.com" },
          { time: "17:00", phone: "21911112222", email: "outra@x.com" },
        ].map((change) =>
          layer.spreadsheet.postScript(
            repeatedScript,
            JSON.stringify({ ...ana, ...change }),
          ),
        );
        const repeatedStatuses = repeatedScript.sheets[2].rows
          .slice(1)
          .map((row) => row[statusColumn]);
        const repeatedTimes = layer.spreadsheet.getScript(
          repeatedScript,
          tuesdayOnly,
        ).slots[tuesday];

        const oldScript = layer.spreadsheet.startScript();

        layer.spreadsheet.setupScript(oldScript);
        oldScript.sheets = oldScript.sheets.map((sheet) =>
          sheet.name == "Agendamentos"
            ? ["2026-10-01", "2026-10-02"].reduce(
                (filledSheet, date) =>
                  layer.spreadsheet.addRow(filledSheet, [
                    new Date(mondayMorning),
                    date,
                    "09:00",
                    ana.name,
                    ana.phone,
                    ana.email,
                    "",
                    "pendente",
                  ]),
                sheet,
              )
            : sheet,
        );
        layer.spreadsheet.postScript(oldScript, JSON.stringify(ana));

        const oldStatus = oldScript.sheets[2].rows[3][statusColumn];

        const busyScript = layer.spreadsheet.startScript();

        layer.spreadsheet.setupScript(busyScript);
        busyScript.locked = true;

        const busyResult = layer.spreadsheet.postScript(
          busyScript,
          JSON.stringify(ana),
        );
        const busyBookings = busyScript.sheets[2].rows.length - 1;

        busyScript.locked = false;
        busyScript.mailFails = true;

        const unmailedResult = layer.spreadsheet.postScript(
          busyScript,
          JSON.stringify(ana),
        );
        const unmailedBookings = busyScript.sheets[2].rows.length - 1;

        const crowdedScript = layer.spreadsheet.startScript();

        layer.spreadsheet.setupScript(crowdedScript);

        const crowdedResults = Array.from({ length: 16 }, (_, position) =>
          layer.spreadsheet.postScript(
            crowdedScript,
            JSON.stringify({
              ...ana,
              phone: `119${String(position).padStart(8, "0")}`,
              email: `p${position}@x.com`,
            }),
          ),
        );

        layer.timer.setTime(mondayMorning + oneHour);

        const nextHourResult = layer.spreadsheet.postScript(
          crowdedScript,
          JSON.stringify(bia),
        );

        const unboundResult = layer.spreadsheet.postScript(
          layer.spreadsheet.startScript({ bound: false }),
          JSON.stringify(ana),
        );

        return {
          saveBooking:
            JSON.stringify(anaResult) == '{"ok":true}' &&
            anaRow[0] instanceof Date &&
            anaRow.slice(1).join("|") ==
              `${tuesday}|13:00|Ana Souza|(11) 98888-7777|ana@example.com|Primeira vez|pendente`,
          mailOwner:
            anaMail.to == "dona@example.com" &&
            anaMail.subject.includes(`${tuesday} às 13:00`),
          keepPendingTimeFree: pendingTimes.includes("13:00"),
          acceptRivalAndWarnOwner:
            rivalResult.ok &&
            !anaMail.body.includes("outro(s) pedido") &&
            rivalMail.body.includes("já tinha 1 outro(s) pedido"),
          keepUnconfirmedTimeFree: unconfirmedTimes.every((times: string[]) =>
            times.includes("13:00"),
          ),
          closeConfirmedTime:
            confirmedTimes.every(
              (times: string[]) => !times.includes("13:00"),
            ) &&
            takenResult.code == "TAKEN" &&
            bookingsAfterTaken == 3,
          readConvertedDayAndTime:
            convertedRow[1] instanceof Date &&
            convertedRow[2] instanceof Date &&
            convertedResult.code == "TAKEN",
          rejectUnavailableTime: unavailableCodes.every(
            (code) => code == "TAKEN",
          ),
          rejectInvalidBooking: invalidCodes.every((code) => code == "INVALID"),
          rejectMalformedRequest: malformedCodes.every(
            (code) => code == "BAD_REQUEST",
          ),
          ignoreRobot:
            JSON.stringify(robotResult) == '{"ok":true}' &&
            strictBookings == 0 &&
            strictMails == 0,
          saveFormulaAsText:
            formulaRow[3] === '=IMPORTXML("http://x")' &&
            formulaRow[6] === "+1 ligação",
          removeControlCharacters: controlRow[3] == "Bia  Lima",
          reviewRepeatedContact:
            repeatedStatuses.join(" ") ==
              "pendente pendente revisar revisar pendente" &&
            repeatedScript.mails.filter(({ subject }) =>
              subject.startsWith("[REVISAR]"),
            ).length == 2 &&
            repeatedScript.mails[2].body.includes("revisar"),
          hideReviewFromVisitor:
            repeatedResults.every(
              (result) => JSON.stringify(result) == '{"ok":true}',
            ) && repeatedTimes.length == 6,
          ignorePastBookings: oldStatus == "pendente",
          limitBookingsPerHour:
            crowdedResults.slice(0, 15).every(({ ok }) => ok) &&
            crowdedResults[15].code == "RATE_LIMIT" &&
            nextHourResult.ok,
          refuseWhenBusy:
            busyResult.code == "BUSY" &&
            /tente de novo/i.test(busyResult.error) &&
            busyBookings == 0,
          keepBookingWhenMailFails:
            JSON.stringify(unmailedResult) == '{"ok":true}' &&
            unmailedBookings == 1 &&
            busyScript.logs.some(
              ({ level, text }) =>
                level == "error" && text.startsWith("notify"),
            ),
          hideInternalErrors:
            unboundResult.code == "NO_SPREADSHEET" &&
            !/stack|at |Code\.gs/.test(unboundResult.error),
        };
      } finally {
        layer.timer.setTime();
      }
    },
    getVersion: async () => ({
      getVersion: /^\d{4}-\d{2}-\d{2}\.\d+$/.test(layer.spreadsheet.getVersion()),
    }),
  },

  backend: {
    getFreePort: async () => {
      const http = await import("node:http");
      const port = await layer.backend.getFreePort(3000);
      const server = http.createServer();

      await new Promise<void>((resolve) => server.listen(port, resolve));

      const nextPort = await layer.backend.getFreePort(port);

      await new Promise((resolve) => server.close(resolve));

      const invalidPortErrors = await Promise.all(
        [0, 65536, "3000"].map((invalidPort) =>
          layer.backend.getFreePort(invalidPort as any).catch((error) => error),
        ),
      );

      return {
        getFreePort: port >= 3000,
        skipUsedPort: nextPort > port,
        rejectInvalidPort: invalidPortErrors.every(
          (error) => error instanceof Error,
        ),
      };
    },
    startBackend: async () => {
      const port = await layer.backend.getFreePort(3000);
      const address = `http://127.0.0.1:${port}`;
      const backend = await layer.backend.startBackend(port, 30);

      try {
        const usedPortError = await layer.backend
          .startBackend(port)
          .catch((error) => error);
        const startTime = Date.now();
        const response = await fetch(`${address}/exec?action=health`);
        const health = await response.json();
        const duration = Date.now() - startTime;
        const invalidBooking = await fetch(`${address}/exec`, {
          method: "POST",
          body: "{}",
        }).then((answer) => answer.json());
        const otherPath = await fetch(`${address}/other`);
        const otherMethod = await fetch(`${address}/exec`, { method: "PUT" });

        return {
          answerRequests: health.ok && invalidBooking.code == "BAD_REQUEST",
          setupSpreadsheet: backend.script.sheets.length == 3,
          allowOtherPorts:
            response.headers.get("Access-Control-Allow-Origin") == "*",
          waitLatency: duration >= 25,
          refuseOtherRequests:
            otherPath.status == 404 && otherMethod.status == 404,
          rejectUsedPort: usedPortError instanceof Error,
        };
      } finally {
        backend.close();
      }
    },
    requestBackend: async () => {
      const originalContext = layer.memory.getContext();
      const originalFetch = globalThis.fetch;
      const google = "https://script.google.com/macros/s/AKfycbTESTE/exec";
      const local = "http://localhost:8000/exec";
      const refusedServers = [
        "https://evil.example.com/exec",
        "http://script.google.com/macros/s/X/exec",
        "https://script.google.com/macros/s/X/dev",
        "https://script.google.com.evil.io/macros/s/X/exec",
        "planilha",
        local,
      ];
      const answers: { [name: string]: () => Response } = {
        days: () => Response.json({ ok: true, slots: { "2026-11-03": [] } }),
        taken: () =>
          Response.json({ ok: false, code: "TAKEN", error: "reservado" }),
        page: () => new Response("<title>Google Drive</title>"),
        empty: () => new Response("null"),
        broken: () => new Response("{}", { status: 500 }),
      };
      let requests: { url: URL; options: any }[] = [];

      try {
        (globalThis as any).location = { hostname: "usuario.github.io" };
        globalThis.fetch = (async (url: URL, options: any) => {
          requests = [...requests, { url, options }];

          return answers[`${url.searchParams.get("answer")}`]();
        }) as any;
        layer.memory.setContext({ ...originalContext, server: google });

        const days = await layer.backend.requestBackend("GET", {
          answer: "days",
          from: "2026-11-02",
        });

        await layer.backend.requestBackend(
          "POST",
          { answer: "days" },
          { action: "book", name: "Ana" },
        );

        const [get, post] = requests;
        const [taken, page, empty, broken] = await Promise.all(
          ["taken", "page", "empty", "broken"].map((answer) =>
            layer.backend
              .requestBackend("GET", { answer })
              .catch((error) => error),
          ),
        );
        const methodError = await layer.backend
          .requestBackend("PUT" as any, {})
          .catch((error) => error);

        globalThis.fetch = (async () => {
          throw new TypeError("Failed to fetch");
        }) as any;

        const offline = await layer.backend
          .requestBackend("GET", {})
          .catch((error) => error);

        globalThis.fetch = ((_: URL, { signal }: any) =>
          new Promise((_resolve, reject) =>
            signal.addEventListener("abort", () => reject(signal.reason)),
          )) as any;

        const late = await layer.backend
          .requestBackend("GET", {}, undefined, 30)
          .catch((error) => error);

        requests = [];
        globalThis.fetch = (async (url: URL, options: any) => {
          requests = [...requests, { url, options }];

          return answers.days();
        }) as any;

        const refusals = await refusedServers.reduce(
          async (previousRefusals, server) => {
            const earlierRefusals = await previousRefusals;

            layer.memory.setContext({ ...originalContext, server });

            return [
              ...earlierRefusals,
              await layer.backend
                .requestBackend("GET", {})
                .catch((error) => error),
            ];
          },
          Promise.resolve<any[]>([]),
        );

        layer.memory.setContext({ ...originalContext, server: "" });

        const unconfigured = await layer.backend
          .requestBackend("GET", {})
          .catch((error) => error);
        const refusedRequests = requests.length;

        (globalThis as any).location = { hostname: "localhost" };
        layer.memory.setContext({ ...originalContext, server: local });
        await layer.backend.requestBackend("GET", {});

        return {
          sendQuery:
            `${get.url}` == `${google}?answer=days&from=2026-11-02` &&
            get.options.credentials == "omit" &&
            "2026-11-03" in days.slots,
          sendBodyWithoutPreflight:
            post.options.method == "POST" &&
            post.options.headers["Content-Type"] ==
              "text/plain;charset=utf-8" &&
            post.options.body == '{"action":"book","name":"Ana"}',
          passServerError:
            taken.cause.code == "TAKEN" && taken.message == "reservado",
          explainPage:
            page.cause.code == "NOT_JSON" &&
            page.message.includes("WhatsApp") &&
            page.cause.content.includes("Google Drive"),
          rejectEmptyAnswer: empty.cause.code == "NOT_JSON",
          explainHttpError: broken.cause.code == "HTTP_500",
          explainNetworkError: offline.cause.code == "NETWORK",
          giveUpAfterTimeout:
            late.cause.code == "NETWORK" &&
            late.cause.detail == "tempo esgotado",
          refuseOtherServers:
            refusals.every((error) => error.cause?.code == "BAD_URL") &&
            refusedRequests == 0,
          refuseMissingServer: unconfigured.cause.code == "NOT_CONFIGURED",
          acceptLocalServerOnLocalPage: requests.length == 1,
          rejectInvalidMethod: methodError instanceof Error,
        };
      } finally {
        delete (globalThis as any).location;
        globalThis.fetch = originalFetch;
        layer.memory.setContext(originalContext);
      }
    },
  },
});

export default INSTRUMENT;
