import type { MODEL } from "../1-MODEL/index.ts";

const COMPONENT: MODEL["MANUAL"]["COMPONENT"] = (layer, { INSTRUMENT }) => ({
  practice: {
    getPractice: async () => {
      const practice = layer.practice.getPractice();
      const { google } = INSTRUMENT.script.startScript();

      return {
        getPractice: practice.sessionMinutes > 0,
        showSameDaysAsScript: practice.daysAhead == google.DAYS_AHEAD,
        writeWhatsappInDigits: /^\d{12,13}$/.test(practice.whatsapp),
      };
    },
  },
  day: {
    updateDay: async () => {
      const originalDays = layer.day.getDay();

      try {
        const days = layer.day.updateDay([
          { id: "2026-11-03", times: ["13:00"] },
        ]);

        layer.day.updateDay([{ id: "2026-11-04", times: ["09:00"] }]);

        return {
          returnDays: days[0].times[0] == "13:00",
          replaceDays:
            layer.day
              .getDay()
              .map(({ id }) => id)
              .join(" ") == "2026-11-04",
        };
      } finally {
        layer.day.updateDay(originalDays);
      }
    },
    getDay: async () => {
      const originalDays = layer.day.getDay();

      try {
        layer.day.updateDay([
          { id: "2026-11-03", times: ["13:00"] },
          { id: "2026-11-04", times: ["09:00"] },
        ]);

        const [wednesday] = layer.day.getDay(["2026-11-04"]);

        return {
          getAllDaysByDefault: layer.day.getDay().length == 2,
          getGivenDays: wednesday.times[0] == "09:00",
          ignoreMissingDay: layer.day.getDay(["2026-11-05"]).length == 0,
        };
      } finally {
        layer.day.updateDay(originalDays);
      }
    },
  },
  calendar: {
    updateCalendar: async () => {
      const calendar = {
        month: "2026-12-01",
        day: "2026-12-02",
        time: "09:00",
        loading: true,
      };

      try {
        const returnedCalendar = layer.calendar.updateCalendar(calendar);

        return {
          updateCalendar:
            JSON.stringify(layer.calendar.getCalendar()) ==
            JSON.stringify(calendar),
          returnCalendar: returnedCalendar.day == calendar.day,
        };
      } finally {
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    getCalendar: async () => {
      try {
        INSTRUMENT.memory.setMemory("calendar", []);
        INSTRUMENT.timer.setTime(new Date(2026, 10, 20, 12).getTime());

        const { month, day, time, loading } = layer.calendar.getCalendar();

        return {
          startInCurrentMonth: month == "2026-11-01",
          startWithoutSelection: day == "" && time == "" && !loading,
        };
      } finally {
        INSTRUMENT.timer.setTime();
      }
    },
  },
  booking: {
    createBooking: async () => {
      const { mode, ...fields } = layer.booking.createBooking();

      return {
        createEmptyBooking: Object.values(fields).every((value) => value == ""),
        bookOnline: mode == "Online",
      };
    },
    getProblem: async () => {
      const ana = {
        ...layer.booking.createBooking(),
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
        layer.booking
          .getProblem(booking)
          .map(({ id }) => id)
          .join(" "),
      );
      const problems = layer.booking.getProblem(layer.booking.createBooking());

      return {
        acceptValidBooking: layer.booking.getProblem(ana).length == 0,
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
  star: {
    createStar: async () => {
      const stars = layer.star.createStar(650, 500);

      return {
        fillArea: stars.length == 50,
        limitQuantity: layer.star.createStar(5000, 5000).length == 220,
        stayInsideArea: stars.every(
          ({ x, y }) => x >= 0 && x <= 650 && y >= 0 && y <= 500,
        ),
        sparkleOnlyWhenNear: stars.every(
          ({ depth, sparkle }) => sparkle == depth > 0.93,
        ),
      };
    },
    createShootingStar: async () => {
      const stars = Array.from({ length: 50 }, () =>
        layer.star.createShootingStar(1000, 500),
      );

      return {
        startAtTop: stars.every(({ y }) => y >= 0 && y <= 200),
        flyTowardsCenter: stars.every(({ x, speedX }) =>
          speedX > 0 ? x <= 500 : x >= 500,
        ),
        startNew: stars.every(({ age, lifetime }) => age == 0 && lifetime > 0),
      };
    },
  },
});

export default COMPONENT;
