import type { MODEL } from "../1-MODEL/index.ts";
import PROCEDURE from "../3-PROCEDURE/index.ts";
import INSTRUMENT from "./index.ts";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const spreadsheet: MODEL["INSTRUMENT"]["spreadsheet"] = {
  createSheet(name, timeZone) {
    if (typeof name != "string" || name.length == 0) {
      throw new Error(`name must be a non-empty string, got "${name}"`);
    }

    const sheet: MODEL["Data"]["Sheet"] = {
      name,
      timeZone,
      rows: [],
      textColumns: [],
    };

    return sheet;
  },
  addRow(sheet, values) {
    if (!Array.isArray(values)) {
      throw new Error("values must be an array");
    }

    const row = [...values].map((value, column) => {
      if (typeof value != "string") {
        return value;
      }

      if (value.startsWith("'")) {
        return value.slice(1);
      }

      if (/^[=+\-@]/.test(value) && !/^-?\d/.test(value)) {
        return { formula: value };
      }

      if (sheet.textColumns.includes(column)) {
        return value;
      }

      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return new Date(
          PROCEDURE.conversion.zoneToTime(`${value} 00:00`, sheet.timeZone),
        );
      }

      if (/^\d{1,2}:\d{2}$/.test(value)) {
        return new Date(
          PROCEDURE.conversion.zoneToTime(
            `1899-12-30 ${value.padStart(5, "0")}`,
            sheet.timeZone,
          ),
        );
      }

      return /^-?\d+(\.\d+)?$/.test(value) ? Number(value) : value;
    });

    const grownSheet: MODEL["Data"]["Sheet"] = {
      ...sheet,
      rows: [...sheet.rows, row],
    };

    return grownSheet;
  },
  openSheet(script, name) {
    return {
      getName: () => name,
      getLastRow: () =>
        script.sheets.find((sheet) => sheet.name == name)?.rows.length,
      setFrozenRows: () => undefined,
      appendRow: (values: any[]) => {
        script.sheets = script.sheets.map((sheet) =>
          sheet.name == name ? this.addRow(sheet, values) : sheet,
        );
      },
      getDataRange: () => ({
        getValues: () => {
          const rows =
            script.sheets.find((sheet) => sheet.name == name)?.rows ?? [];
          const width = Math.max(1, ...rows.map((row) => row.length));

          return rows.map((row) =>
            Array.from({ length: width }, (_, column) => row[column] ?? ""),
          );
        },
      }),
      getRange: (range: any) => {
        const [firstColumn, lastColumn] = `${range}`
          .split(":")
          .map((column) => column.charCodeAt(0) - "A".charCodeAt(0));
        const formattedRange = {
          setFontWeight: () => formattedRange,
          setBackground: () => formattedRange,
          setDataValidation: () => formattedRange,
          setNumberFormat: (format: string) => {
            script.sheets = script.sheets.map((sheet) =>
              sheet.name == name && format == "@"
                ? {
                    ...sheet,
                    textColumns: [
                      ...sheet.textColumns,
                      ...Array.from(
                        { length: lastColumn - firstColumn + 1 },
                        (_, position) => firstColumn + position,
                      ),
                    ],
                  }
                : sheet,
            );

            return formattedRange;
          },
        };

        return formattedRange;
      },
    };
  },
  startScript(options = {}) {
    const {
      scriptTimeZone = "America/Sao_Paulo",
      sheetTimeZone = scriptTimeZone,
      bound = true,
    } = options;
    const ownerEmail = "dona@example.com";
    const startedScript: MODEL["Data"]["Script"] = {
      sheets: [],
      mails: [],
      logs: [],
      cache: {},
      locked: false,
      mailFails: false,
      google: {},
    };

    const spreadsheet = {
      getName: () => "Agenda Pulsar",
      getSpreadsheetTimeZone: () => sheetTimeZone,
      getSheetByName: (name: string) =>
        startedScript.sheets.some((sheet) => sheet.name == name)
          ? this.openSheet(startedScript, name)
          : undefined,
      insertSheet: (name: string) => {
        startedScript.sheets = [
          ...startedScript.sheets,
          this.createSheet(name, sheetTimeZone),
        ];

        return this.openSheet(startedScript, name);
      },
    };
    const validation = {
      requireValueInList: () => validation,
      setAllowInvalid: () => validation,
      build: () => validation,
    };

    startedScript.google = vm.createContext({
      Date: class extends Date {
        constructor(...values: any[]) {
          super(
            ...((values.length == 0
              ? [INSTRUMENT.timer.getTime()]
              : values) as [any]),
          );
        }
        static now() {
          return INSTRUMENT.timer.getTime();
        }
        static [Symbol.hasInstance](value: any) {
          return value instanceof Date;
        }
      },
      console: {
        error: (text: string) => {
          startedScript.logs = [
            ...startedScript.logs,
            { level: "error", text },
          ];
        },
      },
      Logger: {
        log: (text: string) => {
          startedScript.logs = [...startedScript.logs, { level: "log", text }];
        },
      },
      SpreadsheetApp: {
        getActive: () => (bound ? spreadsheet : undefined),
        flush: () => undefined,
        newDataValidation: () => validation,
      },
      Session: {
        getScriptTimeZone: () => scriptTimeZone,
        getEffectiveUser: () => ({ getEmail: () => ownerEmail }),
      },
      Utilities: {
        formatDate: (date: Date, timeZone: string, pattern: string) =>
          PROCEDURE.conversion.timeToZone(date.getTime(), timeZone, pattern),
      },
      LockService: {
        getScriptLock: () => ({
          tryLock: () => !startedScript.locked,
          releaseLock: () => undefined,
        }),
      },
      CacheService: {
        getScriptCache: () => ({
          get: (key: string) => startedScript.cache[key],
          put: (key: string, value: string) => {
            startedScript.cache = { ...startedScript.cache, [key]: value };
          },
        }),
      },
      MailApp: {
        sendEmail: (to: string, subject: string, body: string) => {
          if (startedScript.mailFails) {
            throw new Error("Service invoked too many times: email");
          }

          startedScript.mails = [...startedScript.mails, { to, subject, body }];
        },
      },
      ContentService: {
        MimeType: { JSON: "application/json" },
        createTextOutput: (text: string) => ({
          setMimeType: () => ({ getContent: () => text }),
        }),
      },
    });
    vm.runInContext(
      fs.readFileSync(
        path.resolve(import.meta.dirname, "../environment/spreadsheet/Code.gs"),
        "utf8",
      ),
      startedScript.google,
      { filename: "Code.gs" },
    );

    return startedScript;
  },
  setupScript(script) {
    script.google.setup();

    return true;
  },
  getScript(script, query) {
    return JSON.parse(script.google.doGet({ parameter: query }).getContent());
  },
  postScript(script, body) {
    return JSON.parse(
      script.google.doPost({ postData: { contents: body } }).getContent(),
    );
  },
  getVersion() {
    const code = fs.readFileSync(
      path.resolve(import.meta.dirname, "../environment/spreadsheet/Code.gs"),
      "utf8",
    );

    return code.match(/var VERSION = '([^']+)'/)?.[1] ?? "";
  },
};

export default spreadsheet;
