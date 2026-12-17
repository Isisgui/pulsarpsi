import type { MODEL } from "../1-MODEL/index.ts";

const SYSTEM: MODEL["MANUAL"]["SYSTEM"] = (
  layer,
  { INSTRUMENT, COMPONENT },
) => ({
  scheduling: {
    loadDay: async () => {
      const originalContext = INSTRUMENT.memory.getContext();
      const port = await INSTRUMENT.backend.getFreePort(3000);
      const backend = await INSTRUMENT.backend.startBackend(port);

      try {
        INSTRUMENT.memory.setContext({
          ...originalContext,
          server: `http://127.0.0.1:${port}/exec`,
        });
        INSTRUMENT.timer.setTime(new Date(2026, 10, 2, 12).getTime());

        const loading = layer.scheduling.loadDay();
        const calendarWhileLoading = layer.scheduling.getCalendar();
        const days = await loading;
        const calendarAfterLoading = layer.scheduling.getCalendar();
        const storedDays = layer.scheduling.getDay();

        backend.script.locked = true;
        backend.script.sheets = [];

        const loadError = await layer.scheduling
          .loadDay()
          .catch((error) => error);

        return {
          loadFreeDays: days.some(
            ({ id, times }) =>
              id == "2026-11-04" && times.join(" ").startsWith("09:00 10:00"),
          ),
          storeDays: JSON.stringify(storedDays) == JSON.stringify(days),
          markLoading:
            calendarWhileLoading.loading && !calendarAfterLoading.loading,
          passError: loadError.cause?.code == "BUSY",
          clearDaysAfterError:
            Object.keys(layer.scheduling.getCalendar().slots).length == 0 &&
            !layer.scheduling.getCalendar().loading,
        };
      } finally {
        backend.close();
        INSTRUMENT.memory.setContext(originalContext);
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    getCalendar: async () => {
      try {
        COMPONENT.calendar.updateCalendar({
          month: "2026-12-01",
          day: "2026-12-02",
          time: "09:00",
          loading: false,
          slots: {},
        });

        return {
          matchComponent:
            JSON.stringify(layer.scheduling.getCalendar()) ==
            JSON.stringify(COMPONENT.calendar.getCalendar()),
        };
      } finally {
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    getDay: async () => {
      const calendar = {
        month: "2026-11-01",
        day: "2026-11-04",
        time: "",
        loading: false,
        slots: {
          "2026-11-02": ["09:00"],
          "2026-11-04": ["09:00", "10:00"],
        },
      };

      try {
        INSTRUMENT.timer.setTime(new Date(2026, 10, 3, 12).getTime());
        COMPONENT.calendar.updateCalendar(calendar);

        const days = layer.scheduling.getDay();
        const [, monday, tuesday, wednesday] = days;
        const givenDays = layer.scheduling.getDay(["2026-11-04", "2027-02-01"]);

        COMPONENT.calendar.updateCalendar({ ...calendar, loading: true });

        const loadingDays = layer.scheduling.getDay();

        COMPONENT.calendar.updateCalendar({ ...calendar, month: "2027-02-01" });

        const february = layer.scheduling.getDay();

        return {
          getEveryDayOfMonth: days.length == 30 && february.length == 28,
          getGivenDays:
            JSON.stringify(givenDays[0]) == JSON.stringify(wednesday) &&
            givenDays[1].state == "off",
          showFreeDay: wednesday.state == "free" && wednesday.times.length == 2,
          closeDayWithoutTimes: tuesday.state == "off",
          closePastDay: monday.state == "off" && monday.times.length == 0,
          closeDayBeyondLimit: february.every(({ state }) => state == "off"),
          markToday:
            days
              .filter(({ today }) => today)
              .map(({ id }) => id)
              .join(" ") == "2026-11-03",
          markSelectedDay: wednesday.selected && !tuesday.selected,
          markLoadingDays:
            loadingDays[1].state == "off" &&
            loadingDays.slice(2).every(({ state }) => state == "loading"),
        };
      } finally {
        INSTRUMENT.timer.setTime();
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    getMonthStep: async () => {
      try {
        INSTRUMENT.timer.setTime(new Date(2026, 10, 2, 12).getTime());

        const [first, middle, last] = [
          "2026-11-01",
          "2026-12-01",
          "2027-01-01",
        ].map((month) => {
          COMPONENT.calendar.updateCalendar({
            month,
            day: "",
            time: "",
            loading: false,
            slots: {},
          });

          return layer.scheduling.getMonthStep().join(" ");
        });

        return {
          stayAfterCurrentMonth: first == "1",
          moveBothWays: middle == "-1 1",
          stayBeforeLastMonth: last == "-1",
        };
      } finally {
        INSTRUMENT.timer.setTime();
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    moveCalendar: async () => {
      try {
        COMPONENT.calendar.updateCalendar({
          month: "2026-12-01",
          day: "2026-12-02",
          time: "",
          loading: false,
          slots: {},
        });

        const { month, day } = layer.scheduling.moveCalendar(1);

        return {
          moveCalendar:
            month == "2027-01-01" &&
            layer.scheduling.moveCalendar(-1).month == "2026-12-01",
          keepSelectedDay: day == "2026-12-02",
        };
      } finally {
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    selectDay: async () => {
      try {
        layer.scheduling.selectDay("2026-11-03");
        layer.scheduling.selectTime("13:00");

        const { day, time } = layer.scheduling.selectDay("2026-11-04");

        return { selectDay: day == "2026-11-04", clearTime: time == "" };
      } finally {
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    selectTime: async () => {
      try {
        layer.scheduling.selectDay("2026-11-03");

        const { day, time } = layer.scheduling.selectTime("13:00");

        return { selectTime: time == "13:00", keepDay: day == "2026-11-03" };
      } finally {
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    createBooking: async () => {
      try {
        layer.scheduling.selectDay("2026-11-03");
        layer.scheduling.selectTime("13:00");

        const { date, time, name } = layer.scheduling.createBooking();

        return {
          useSelectedTime: date == "2026-11-03" && time == "13:00",
          leaveContactEmpty: name == "",
        };
      } finally {
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    getInconsistency: async () => {
      const booking = COMPONENT.office.createBooking();

      return {
        matchComponent:
          JSON.stringify(layer.scheduling.getInconsistency(booking)) ==
          JSON.stringify(COMPONENT.office.getInconsistency(booking)),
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
        notes: "Primeira vez",
        website: "",
      };

      try {
        INSTRUMENT.memory.setContext({
          ...originalContext,
          server: `http://127.0.0.1:${port}/exec`,
        });
        INSTRUMENT.timer.setTime(new Date(2026, 10, 2, 12).getTime());

        const isBooked = await layer.scheduling.bookSession(ana);
        const takenError = await layer.scheduling
          .bookSession({ ...ana, time: "12:00" })
          .catch((error) => error);
        const [, , bookings] = backend.script.sheets;

        return {
          bookSession:
            isBooked &&
            bookings.rows.length == 2 &&
            bookings.rows[1].slice(1, 7).join("|") ==
              "2026-11-04|09:00|Ana Souza|(11) 98888-7777|ana@example.com|Primeira vez",
          passError: takenError.cause?.code == "TAKEN",
        };
      } finally {
        backend.close();
        INSTRUMENT.memory.setContext(originalContext);
      }
    },
    getContactLink: async () => {
      const link = new URL(
        layer.scheduling.getContactLink({
          ...COMPONENT.office.createBooking(),
          date: "2026-11-03",
          time: "13:00",
          name: "Ana & Bia",
        }),
      );
      const { whatsapp } = COMPONENT.office.getInformation();

      return {
        openWhatsapp:
          link.origin == "https://wa.me" && link.pathname == `/${whatsapp}`,
        describeSession:
          link.searchParams.get("text") ==
          "Olá, Isis! Acabei de agendar uma sessão pelo site para terça-feira, 3 de novembro às 13:00 (online). Meu nome é Ana & Bia.",
      };
    },
  },
});

export default SYSTEM;
