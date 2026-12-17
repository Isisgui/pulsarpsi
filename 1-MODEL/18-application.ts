import type { BuildContext } from "esbuild";
import type { MODEL } from "./index.ts";

export type APPLICATION = {
  web: {
    execute: <Result>(
      document: Document,
      noticeId: string,
      operation: () => Result | Promise<Result>,
    ) => Promise<Result | false>;
    createElement: (
      document: Document,
      tag: string,
      properties?: { [property: string]: any },
      attributes?: { [attribute: string]: string },
      children?: (Node | string)[],
    ) => HTMLElement;
    renderInformation: (document: Document) => Promise<HTMLElement[]>;
    renderDay: (
      document: Document,
      day: MODEL["Data"]["Day"],
    ) => HTMLElement;
    renderCalendar: (document: Document, step?: number) => Promise<HTMLElement>;
    renderTime: (document: Document) => Promise<HTMLElement>;
    renderInconsistency: (
      document: Document,
      fieldIds: string[],
      inconsistencies: MODEL["Data"]["Inconsistency"][],
    ) => HTMLElement[];
    renderSuccess: (
      document: Document,
      booking: MODEL["Data"]["Booking"],
    ) => Promise<HTMLElement>;
    readBooking: (document: Document) => Promise<MODEL["Data"]["Booking"]>;
    loadDay: (document: Document) => Promise<boolean>;
    moveCalendar: (document: Document, step: number) => Promise<boolean>;
    selectDay: (document: Document, dayId: string) => Promise<HTMLElement>;
    openModal: (document: Document, time: string) => Promise<HTMLElement>;
    closeModal: (document: Document) => boolean;
    checkField: (document: Document, fieldId: string) => Promise<HTMLElement[]>;
    sendBooking: (document: Document) => Promise<boolean>;
    listenCalendar: (document: Document) => boolean;
    listenModal: (document: Document) => boolean;
    listen: (document: Document) => Promise<boolean>;
    createBuilder: (server: string, minify: boolean) => Promise<BuildContext>;
    build: (server: string) => Promise<string>;
    run: () => Promise<boolean>;
  };
};
