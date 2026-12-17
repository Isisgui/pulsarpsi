import type { MODEL } from "../1-MODEL/index.ts";

const OPERATION: MODEL["MANUAL"]["OPERATION"] = (
  layer,
  { INSTRUMENT, COMPONENT, SYSTEM },
) => ({
  agenda: {
    updateInformation: async () => {
      const originalInformation = COMPONENT.office.getInformation();
      const information = {
        daysAhead: 30,
        sessionMinutes: 45,
        whatsapp: "5511999999999",
      };
      const invalidInformations = [
        undefined,
        { ...information, daysAhead: 0 },
        { ...information, daysAhead: "30" },
        { ...information, sessionMinutes: 45.5 },
        { ...information, whatsapp: "(11) 99999-9999" },
        { ...information, whatsapp: 5511999999999 },
      ];

      try {
        await layer.agenda.updateInformation({
          ...information,
          extra: true,
        } as any);

        const storedInformation = COMPONENT.office.getInformation();
        const invalidInformationErrors = await Promise.all(
          invalidInformations.map((invalidInformation) =>
            layer.agenda
              .updateInformation(invalidInformation as any)
              .catch((error) => error),
          ),
        );

        return {
          updateInformation: storedInformation.sessionMinutes == 45,
          keepOnlyInformation:
            JSON.stringify(storedInformation) == JSON.stringify(information),
          rejectInvalidInformation: invalidInformationErrors.every(
            (error) => error instanceof Error,
          ),
        };
      } finally {
        COMPONENT.office.updateInformation(originalInformation);
      }
    },
    getInformation: async () => ({
      matchComponent:
        JSON.stringify(await layer.agenda.getInformation()) ==
        JSON.stringify(COMPONENT.office.getInformation()),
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
      }
    },
    getDay: async () => {
      try {
        COMPONENT.calendar.updateCalendar({
          ...COMPONENT.calendar.getCalendar(),
          slots: { "2026-11-03": ["13:00"] },
        });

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
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    getCalendar: async () => ({
      matchSystem:
        JSON.stringify(await layer.agenda.getCalendar()) ==
        JSON.stringify(SYSTEM.scheduling.getCalendar()),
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
        INSTRUMENT.timer.setTime(new Date(2026, 10, 2, 12).getTime());
        COMPONENT.calendar.updateCalendar({
          ...COMPONENT.calendar.getCalendar(),
          slots: { "2026-11-03": ["13:00"] },
        });

        const { day } = await layer.agenda.selectDay("2026-11-03");
        const unknownError = await layer.agenda
          .selectDay("2026-11-04")
          .catch((error) => error);

        return {
          selectDay: day == "2026-11-03",
          rejectDayWithoutTimes: unknownError.cause?.code == "unknown",
        };
      } finally {
        INSTRUMENT.timer.setTime();
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    selectTime: async () => {
      try {
        INSTRUMENT.timer.setTime(new Date(2026, 10, 2, 12).getTime());

        const missingDayError = await layer.agenda
          .selectTime("13:00")
          .catch((error) => error);

        COMPONENT.calendar.updateCalendar({
          ...COMPONENT.calendar.getCalendar(),
          slots: { "2026-11-03": ["13:00"] },
        });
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
        INSTRUMENT.timer.setTime();
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    createBooking: async () => ({
      matchSystem:
        JSON.stringify(await layer.agenda.createBooking()) ==
        JSON.stringify(SYSTEM.scheduling.createBooking()),
    }),
    getInconsistency: async () => {
      const booking = COMPONENT.office.createBooking();
      const missingBookingError = await layer.agenda
        .getInconsistency(undefined as any)
        .catch((error) => error);

      return {
        matchSystem:
          JSON.stringify(await layer.agenda.getInconsistency(booking)) ==
          JSON.stringify(SYSTEM.scheduling.getInconsistency(booking)),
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
        ...COMPONENT.office.createBooking(),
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
