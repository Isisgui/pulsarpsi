import type { MODEL } from "../1-MODEL/index.ts";

const OPERATION: MODEL["MANUAL"]["OPERATION"] = (
  layer,
  { INSTRUMENT, COMPONENT, SYSTEM },
) => ({
  agenda: {
    getPractice: async () => ({
      matchComponent:
        JSON.stringify(await layer.agenda.getPractice()) ==
        JSON.stringify(COMPONENT.practice.getPractice()),
    }),
    loadDay: async () => {
      const originalContext = INSTRUMENT.memory.getContext();
      const port = await INSTRUMENT.backend.getFreePort(3000);
      const backend = await INSTRUMENT.backend.startBackend(port);

      try {
        INSTRUMENT.memory.setContext({
          ...originalContext,
          server: `http://127.0.0.1:${port}/exec`,
        });

        const loading = layer.agenda.loadDay();
        const isLoading = SYSTEM.scheduling.getCalendar().loading;
        const days = await loading;

        return {
          loadDays:
            days.length > 0 &&
            JSON.stringify(days) == JSON.stringify(SYSTEM.scheduling.getDay()),
          markLoadingAtOnce: isLoading,
        };
      } finally {
        backend.close();
        INSTRUMENT.memory.setContext(originalContext);
        INSTRUMENT.memory.setMemory("calendar", []);
        COMPONENT.day.updateDay([]);
      }
    },
    getDay: async () => {
      try {
        COMPONENT.day.updateDay([{ id: "2026-11-03", times: ["13:00"] }]);

        const invalidDayErrors = await Promise.all(
          ["2026-11-03", [7]].map((dayIds) =>
            layer.agenda.getDay(dayIds as any).catch((error) => error),
          ),
        );

        return {
          matchSystem:
            JSON.stringify(await layer.agenda.getDay()) ==
            JSON.stringify(SYSTEM.scheduling.getDay()),
          rejectInvalidDayIds: invalidDayErrors.every(
            (error) => error instanceof Error,
          ),
        };
      } finally {
        COMPONENT.day.updateDay([]);
      }
    },
    getCalendar: async () => ({
      matchSystem:
        JSON.stringify(await layer.agenda.getCalendar()) ==
        JSON.stringify(SYSTEM.scheduling.getCalendar()),
    }),
    getMonthDay: async () => ({
      matchSystem:
        JSON.stringify(await layer.agenda.getMonthDay()) ==
        JSON.stringify(SYSTEM.scheduling.getMonthDay()),
    }),
    getMonthStep: async () => ({
      matchSystem:
        JSON.stringify(await layer.agenda.getMonthStep()) ==
        JSON.stringify(SYSTEM.scheduling.getMonthStep()),
    }),
    moveCalendar: async () => {
      try {
        INSTRUMENT.timer.setTime(new Date(2026, 10, 2, 12).getTime());
        INSTRUMENT.memory.setMemory("calendar", []);

        const pastError = await layer.agenda
          .moveCalendar(-1)
          .catch((error) => error);
        const { month } = await layer.agenda.moveCalendar(1);

        return {
          moveCalendar: month == "2026-12-01",
          rejectMonthOutOfRange: pastError instanceof Error,
        };
      } finally {
        INSTRUMENT.timer.setTime();
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    selectDay: async () => {
      try {
        COMPONENT.day.updateDay([{ id: "2026-11-03", times: ["13:00"] }]);

        const { day } = await layer.agenda.selectDay("2026-11-03");
        const unknownError = await layer.agenda
          .selectDay("2026-11-04")
          .catch((error) => error);

        return {
          selectDay: day == "2026-11-03",
          rejectDayWithoutTimes: unknownError.cause?.code == "unknown",
        };
      } finally {
        COMPONENT.day.updateDay([]);
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    selectTime: async () => {
      try {
        const missingDayError = await layer.agenda
          .selectTime("13:00")
          .catch((error) => error);

        COMPONENT.day.updateDay([{ id: "2026-11-03", times: ["13:00"] }]);
        await layer.agenda.selectDay("2026-11-03");

        const { time } = await layer.agenda.selectTime("13:00");
        const unknownError = await layer.agenda
          .selectTime("14:00")
          .catch((error) => error);

        return {
          selectTime: time == "13:00",
          rejectTakenTime: unknownError.cause?.code == "unknown",
          rejectTimeWithoutDay: missingDayError.cause?.code == "unknown",
        };
      } finally {
        COMPONENT.day.updateDay([]);
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    createBooking: async () => ({
      matchSystem:
        JSON.stringify(await layer.agenda.createBooking()) ==
        JSON.stringify(SYSTEM.scheduling.createBooking()),
    }),
    getProblem: async () => {
      const booking = COMPONENT.booking.createBooking();
      const missingBookingError = await layer.agenda
        .getProblem(undefined as any)
        .catch((error) => error);

      return {
        matchSystem:
          JSON.stringify(await layer.agenda.getProblem(booking)) ==
          JSON.stringify(SYSTEM.scheduling.getProblem(booking)),
        rejectMissingBooking: missingBookingError instanceof Error,
      };
    },
    bookSession: async () => {
      const originalContext = INSTRUMENT.memory.getContext();
      const port = await INSTRUMENT.backend.getFreePort(3000);
      const backend = await INSTRUMENT.backend.startBackend(port);
      const ana: MODEL["Data"]["Booking"] = {
        date: "2026-11-04",
        time: "09:00",
        name: "Ana Souza",
        phone: "(11) 98888-7777",
        email: "ana@example.com",
        mode: "Online",
        notes: "",
        website: "",
      };

      try {
        INSTRUMENT.memory.setContext({
          ...originalContext,
          server: `http://127.0.0.1:${port}/exec`,
        });
        INSTRUMENT.timer.setTime(new Date(2026, 10, 2, 12).getTime());

        const [missingBooking, missingTime, invalidEmail] = await Promise.all(
          [undefined, { ...ana, time: "" }, { ...ana, email: "ana@" }].map(
            (booking) =>
              layer.agenda.bookSession(booking as any).catch((error) => error),
          ),
        );
        const rowsAfterErrors = backend.script.sheets[2].rows.length;
        const isBooked = await layer.agenda.bookSession(ana);

        return {
          bookSession: isBooked && backend.script.sheets[2].rows.length == 2,
          rejectMissingBooking: missingBooking instanceof Error,
          rejectMissingTime: missingTime instanceof Error,
          rejectInvalidContact: invalidEmail.cause?.code == "INVALID",
          saveNothingInvalid: rowsAfterErrors == 1,
        };
      } finally {
        backend.close();
        INSTRUMENT.memory.setContext(originalContext);
      }
    },
    getContactLink: async () => {
      const booking = {
        ...COMPONENT.booking.createBooking(),
        date: "2026-11-03",
      };
      const missingBookingError = await layer.agenda
        .getContactLink(undefined as any)
        .catch((error) => error);

      return {
        matchSystem:
          (await layer.agenda.getContactLink(booking)) ==
          SYSTEM.scheduling.getContactLink(booking),
        rejectMissingBooking: missingBookingError instanceof Error,
      };
    },
  },
});

export default OPERATION;
