import type { MODEL } from "../1-MODEL/index.ts";

const COMPONENT: MODEL["MANUAL"]["COMPONENT"] = (layer, { INSTRUMENT }) => ({
  office: {
    updateInformation: async () => {
      const originalInformation = layer.office.getInformation();

      try {
        const information = layer.office.updateInformation({
          daysAhead: 30,
          sessionMinutes: 45,
          whatsapp: "5511999999999",
        });

        return {
          updateInformation:
            JSON.stringify(layer.office.getInformation()) ==
            '{"daysAhead":30,"sessionMinutes":45,"whatsapp":"5511999999999"}',
          returnInformation:
            JSON.stringify(information) ==
            JSON.stringify(layer.office.getInformation()),
        };
      } finally {
        layer.office.updateInformation(originalInformation);
      }
    },
    getInformation: async () => {
      const originalInformation = layer.office.getInformation();
      const { google } = INSTRUMENT.script.startScript();
      let missingInformationError: any = "";

      INSTRUMENT.memory.setMemory("office", []);

      try {
        layer.office.getInformation();
      } catch (error) {
        missingInformationError = error;
      } finally {
        layer.office.updateInformation(originalInformation);
      }

      return {
        getInformation: originalInformation.sessionMinutes > 0,
        showSameDaysAsScript:
          originalInformation.daysAhead == google.DAYS_AHEAD,
        crashWhenNotSet: missingInformationError instanceof Error,
      };
    },
    createBooking: async () => {
      const { mode, ...fields } = layer.office.createBooking();

      return {
        createEmptyBooking: Object.values(fields).every((value) => value == ""),
        bookOnline: mode == "Online",
      };
    },
    getProblem: async () => {
      const ana = {
        ...layer.office.createBooking(),
        name: "Ana Souza",
        phone: "(11) 98888-7777",
        email: " ana@example.com ",
      };
      const [shortName, shortPhone, longPhone, wrongEmail] = [
        { ...ana, name: " Al " },
        { ...ana, phone: "(11) 9888" },
        { ...ana, phone: "12345678901234" },
        { ...ana, email: "ana@example" },
      ].map((booking) =>
        layer.office
          .getProblem(booking)
          .map(({ id }) => id)
          .join(" "),
      );
      const problems = layer.office.getProblem(layer.office.createBooking());

      return {
        acceptValidBooking: layer.office.getProblem(ana).length == 0,
        findProblemOfEachField:
          shortName == "name" &&
          shortPhone == "phone" &&
          longPhone == "phone" &&
          wrongEmail == "email",
        followFormOrder:
          problems.map(({ id }) => id).join(" ") == "name phone email",
        explainProblem: problems.every(({ text }) => text.length > 0),
      };
    },
  },
  calendar: {
    updateCalendar: async () => {
      const calendar = {
        month: "2026-12-01",
        day: "2026-12-02",
        time: "09:00",
        loading: true,
        days: [{ id: "2026-12-02", times: ["09:00"] }],
      };

      try {
        const returnedCalendar = layer.calendar.updateCalendar(calendar);

        layer.calendar.updateCalendar({
          ...calendar,
          days: [{ id: "2026-12-03", times: ["10:00"] }],
        });

        return {
          updateCalendar:
            layer.calendar.getCalendar().month == calendar.month &&
            layer.calendar.getCalendar().time == calendar.time,
          returnCalendar:
            JSON.stringify(returnedCalendar) == JSON.stringify(calendar),
          replaceDays:
            layer.calendar
              .getDay()
              .map(({ id }) => id)
              .join(" ") == "2026-12-03",
        };
      } finally {
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    getCalendar: async () => {
      try {
        INSTRUMENT.memory.setMemory("calendar", []);
        INSTRUMENT.timer.setTime(new Date(2026, 10, 20, 12).getTime());

        const { month, day, time, loading, days } =
          layer.calendar.getCalendar();

        return {
          startInCurrentMonth: month == "2026-11-01",
          startWithoutSelection: day == "" && time == "" && !loading,
          startWithoutDays: days.length == 0,
        };
      } finally {
        INSTRUMENT.timer.setTime();
      }
    },
    getDay: async () => {
      try {
        layer.calendar.updateCalendar({
          ...layer.calendar.getCalendar(),
          days: [
            { id: "2026-11-03", times: ["13:00"] },
            { id: "2026-11-04", times: ["09:00"] },
          ],
        });

        const [wednesday] = layer.calendar.getDay(["2026-11-04"]);

        return {
          getAllDaysByDefault: layer.calendar.getDay().length == 2,
          getGivenDays: wednesday.times[0] == "09:00",
          ignoreMissingDay: layer.calendar.getDay(["2026-11-05"]).length == 0,
        };
      } finally {
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
  },
});

export default COMPONENT;
