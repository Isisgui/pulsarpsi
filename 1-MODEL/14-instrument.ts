import type { MODEL } from "./index.ts";

export type INSTRUMENT = {
  memory: {
    memory: MODEL["Data"]["Memory"];
    setMemory(dataType: string, data: any[]): any[];
    getMemory(dataType: string): any[];
    setContext(context: MODEL["Data"]["Context"]): MODEL["Data"]["Context"];
    getContext(): MODEL["Data"]["Context"];
  };
  timer: {
    setTime(time?: number): number;
    getTime(): number;
    setTimer(time: number, callback: () => void): MODEL["Data"]["Timer"];
    clearTimer(timer: MODEL["Data"]["Timer"]): boolean;
  };
  spreadsheet: {
    createSheet(name: string, timeZone: string): MODEL["Data"]["Sheet"];
    addRow(
      sheet: MODEL["Data"]["Sheet"],
      values: any[],
    ): MODEL["Data"]["Sheet"];
    openSheet(script: MODEL["Data"]["Script"], name: string): any;
    startScript(options?: {
      scriptTimeZone?: string;
      sheetTimeZone?: string;
      bound?: boolean;
    }): MODEL["Data"]["Script"];
    setupScript(script: MODEL["Data"]["Script"]): boolean;
    getScript(
      script: MODEL["Data"]["Script"],
      query: { [key: string]: string },
    ): any;
    postScript(script: MODEL["Data"]["Script"], body: string): any;
    getVersion(): string;
  };
  backend: {
    getFreePort(firstPort: number): Promise<number>;
    startBackend(
      port: number,
      latency?: number,
    ): Promise<{ script: MODEL["Data"]["Script"]; close: () => void }>;
    requestBackend(
      method: "GET" | "POST",
      query: { [key: string]: string },
      body?: any,
      timeout?: number,
    ): Promise<any>;
  };
};
