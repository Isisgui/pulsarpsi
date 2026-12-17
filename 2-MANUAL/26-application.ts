import type { MODEL } from "../1-MODEL/index.ts";

const APPLICATION: MODEL["MANUAL"]["APPLICATION"] = {
  web: (layer, { INSTRUMENT, COMPONENT }) => ({
    execute: async () => {
      const { JSDOM } = await import("jsdom");
      const { document } = new JSDOM('<p id="notice" hidden></p>').window;
      const notice: any = document.getElementById("notice");
      const originalWarn = console.warn;
      let warnings: string[] = [];

      try {
        console.warn = (text) => {
          warnings = [...warnings, text];
        };

        const failure = await layer.execute(document, "notice", () => {
          throw new Error("sem agenda", {
            cause: { code: "NETWORK", detail: "tempo esgotado" },
          });
        });
        const noticeAfterFailure = !notice.hidden && notice.textContent;

        await layer.execute(document, "notice", () => {
          throw new Error("ocupado", { cause: { code: "TAKEN" } });
        });

        const result = await layer.execute(document, "notice", async () => 7);

        return {
          returnResult: result === 7,
          showError: failure === false && noticeAfterFailure == "sem agenda",
          hideOldError: notice.hidden,
          warnOwnerInConsole:
            warnings.join() == "[Pulsar] agenda: NETWORK — tempo esgotado",
        };
      } finally {
        console.warn = originalWarn;
      }
    },
    createElement: async () => {
      const { JSDOM } = await import("jsdom");
      const { document } = new JSDOM().window;
      const small = layer.createElement(document, "small");
      const button = layer.createElement(
        document,
        "button",
        { className: "slot", disabled: true },
        { "data-time": "13:00" },
        ["13:00", small],
      );

      return {
        createElementWithTag: button.tagName == "BUTTON",
        applyProperties:
          button.className == "slot" && button.matches(":disabled"),
        applyAttributes: button.dataset.time == "13:00",
        appendChildren:
          button.textContent == "13:00" && button.lastChild == small,
        createEmptyElementByDefault: small.outerHTML == "<small></small>",
      };
    },
    renderDay: async () => {
      const { JSDOM } = await import("jsdom");
      const { document } = new JSDOM().window;
      const tuesday: MODEL["Data"]["MonthDay"] = {
        id: "2026-11-03",
        times: ["13:00", "14:00"],
        state: "free",
        today: true,
        selected: true,
      };
      const [free, single, off, loading] = [
        tuesday,
        { ...tuesday, times: ["13:00"], today: false, selected: false },
        { ...tuesday, times: [], state: "off" as const },
        { ...tuesday, times: [], state: "loading" as const },
      ].map((monthDay) => layer.renderDay(document, monthDay));

      return {
        identifyDay: free.dataset.key == "2026-11-03",
        showDayNumber: free.textContent == "3",
        describeDay:
          free.ariaLabel == "terça-feira, 3 de novembro, 2 horários livres" &&
          single.ariaLabel == "terça-feira, 3 de novembro, 1 horário livre" &&
          off.ariaLabel == "terça-feira, 3 de novembro, sem horários" &&
          loading.ariaLabel == "terça-feira, 3 de novembro, carregando",
        markDay:
          free.className == "day day--today day--free day--selected" &&
          single.className == "day day--free",
        pressSelectedDay:
          free.ariaPressed == "true" && single.ariaPressed == "false",
        disableOtherDays:
          !free.matches(":disabled") &&
          [off, loading].every((day) => day.matches(":disabled")),
      };
    },
    renderCalendar: async () => {
      const fs = await import("node:fs");
      const { JSDOM } = await import("jsdom");
      const page = fs.readFileSync("8-APPLICATION/81-web/dev/index.html");
      const { document } = new JSDOM(page).window;

      try {
        INSTRUMENT.timer.setTime(new Date(2026, 11, 2, 12).getTime());
        INSTRUMENT.memory.setMemory("calendar", []);
        COMPONENT.day.updateDay([{ id: "2026-12-03", times: ["13:00"] }]);

        const grid = await layer.renderCalendar(document);
        const classAfterFirstRender = grid.className;

        await layer.renderCalendar(document, 1);

        return {
          showMonth:
            document.getElementById("cal-month")?.textContent == "Dezembro" &&
            document.getElementById("cal-year")?.textContent == "2026",
          alignFirstWeekday: grid.querySelectorAll(".day--blank").length == 2,
          showEveryDay: grid.querySelectorAll("button").length == 31,
          showFreeDay: grid.querySelectorAll(".day--free").length == 1,
          limitMonths:
            !!document.getElementById("cal-prev")?.matches(":disabled") &&
            !document.getElementById("cal-next")?.matches(":disabled"),
          slideOnlyWhenMoving:
            !classAfterFirstRender.includes("slide") &&
            grid.classList.contains("slide-left"),
        };
      } finally {
        INSTRUMENT.timer.setTime();
        COMPONENT.day.updateDay([]);
      }
    },
    renderTime: async () => {
      const fs = await import("node:fs");
      const { JSDOM } = await import("jsdom");
      const page = fs.readFileSync("8-APPLICATION/81-web/dev/index.html");
      const { document } = new JSDOM(page).window;
      const calendar = {
        month: "2026-11-01",
        day: "",
        time: "",
        loading: false,
      };

      try {
        COMPONENT.calendar.updateCalendar(calendar);
        COMPONENT.day.updateDay([
          { id: "2026-11-03", times: ["13:00", "14:00"] },
        ]);

        const [unselected, loading, times, empty] = await [
          calendar,
          { ...calendar, day: "2026-11-03", loading: true },
          { ...calendar, day: "2026-11-03" },
          { ...calendar, day: "2026-11-04" },
        ].reduce(async (previousPages, shownCalendar) => {
          const earlierPages = await previousPages;

          COMPONENT.calendar.updateCalendar(shownCalendar);

          const timesElement = await layer.renderTime(document);

          return [
            ...earlierPages,
            {
              text: `${timesElement.textContent}`.trim(),
              skeletons:
                timesElement.querySelectorAll(".slot--skeleton").length,
              labels: [...timesElement.querySelectorAll("button")].map(
                ({ ariaLabel, dataset }) => `${ariaLabel} ${dataset.time}`,
              ),
            },
          ];
        }, Promise.resolve<{ text: string; skeletons: number; labels: string[] }[]>([]));

        return {
          inviteToSelectDay: unselected.text.startsWith("Os dias com horários"),
          showLoading: loading.skeletons == 6 && loading.labels.length == 0,
          showTimes:
            times.labels.join() ==
              "Agendar às 13:00 13:00,Agendar às 14:00 14:00" &&
            times.text == "13:0050 min14:0050 min",
          explainFullDay:
            empty.labels.length == 0 &&
            empty.text.includes("acabaram de ser preenchidos"),
        };
      } finally {
        INSTRUMENT.memory.setMemory("calendar", []);
        COMPONENT.day.updateDay([]);
      }
    },
    renderProblem: async () => {
      const fs = await import("node:fs");
      const { JSDOM } = await import("jsdom");
      const page = fs.readFileSync("8-APPLICATION/81-web/dev/index.html");
      const { document } = new JSDOM(page).window;
      const problems: MODEL["Data"]["Problem"][] = [
        { id: "name", text: "Conte como você se chama." },
        { id: "email", text: "Informe um e-mail válido." },
      ];
      const [name, phone] = layer.renderProblem(
        document,
        ["name", "phone"],
        problems,
      );
      const nameText = name.querySelector(".field__error")?.textContent;
      const nameIsInvalid = !!name.querySelector("[aria-invalid=true]");
      const emailError = document
        .getElementById("f-email")
        ?.closest(".has-error");
      const phoneError = phone.matches(".has-error");

      layer.renderProblem(document, ["name"], []);

      return {
        showProblem: nameText == problems[0].text && nameIsInvalid,
        ignoreOtherFields: !emailError && !phoneError,
        clearProblem:
          !name.matches(".has-error") &&
          !name.querySelector("[aria-invalid]") &&
          name.querySelector(".field__error")?.textContent == "",
      };
    },
    renderSuccess: async () => {
      const fs = await import("node:fs");
      const { JSDOM } = await import("jsdom");
      const page = fs.readFileSync("8-APPLICATION/81-web/dev/index.html");
      const { document } = new JSDOM(page).window;
      const nameInput: any = document.getElementById("f-name");

      nameInput.value = "Ana Souza";

      const success = await layer.renderSuccess(document, {
        ...COMPONENT.booking.createBooking(),
        date: "2026-11-03",
        time: "13:00",
        name: "Ana Souza",
      });

      return {
        confirmSession:
          document.getElementById("success-text")?.textContent ==
          "Ana, sua sessão ficou para terça-feira, 3 de novembro às 13:00. Vou confirmar pelo WhatsApp ou e-mail em breve.",
        linkWhatsapp: !!document
          .getElementById("success-whatsapp")
          ?.getAttribute("href")
          ?.startsWith("https://wa.me/"),
        replaceForm:
          !success.hidden &&
          !!document.getElementById("modal-form-view")?.hidden,
        clearForm: nameInput.value == "",
      };
    },
    readBooking: async () => {
      const fs = await import("node:fs");
      const { JSDOM } = await import("jsdom");
      const page = fs.readFileSync("8-APPLICATION/81-web/dev/index.html");
      const { document } = new JSDOM(page).window;

      try {
        COMPONENT.calendar.updateCalendar({
          month: "2026-11-01",
          day: "2026-11-03",
          time: "13:00",
          loading: false,
        });

        Object.entries({
          name: " Ana Souza ",
          phone: "(11) 98888-7777",
          email: " ana@example.com",
          notes: " oi ",
          website: " spam",
        }).map(([fieldId, value]) =>
          Object.assign(document.getElementById(`f-${fieldId}`) as any, {
            value,
          }),
        );

        const booking = await layer.readBooking(document);

        return {
          readTrimmedFields:
            booking.name == "Ana Souza" &&
            booking.phone == "(11) 98888-7777" &&
            booking.email == "ana@example.com" &&
            booking.notes == "oi",
          readSelectedTime:
            booking.date == "2026-11-03" && booking.time == "13:00",
          readTrap: booking.website == " spam",
        };
      } finally {
        INSTRUMENT.memory.setMemory("calendar", []);
      }
    },
    drawStar: async () => {
      const star: MODEL["Data"]["Star"] = {
        x: 10,
        y: 20,
        radius: 1,
        depth: 1,
        color: "255,255,255",
        phase: 0,
        speed: 1,
        sparkle: false,
      };
      const sky: MODEL["Data"]["Sky"] = {
        width: 100,
        height: 100,
        scroll: 0,
        time: 0,
        still: true,
        stars: [],
        shootingStars: [],
        nextShootingTime: 0,
      };
      const [round, scrolled, sparkling] = [
        { star, sky },
        { star, sky: { ...sky, scroll: 200 } },
        { star: { ...star, sparkle: true }, sky },
      ].map((drawing) => {
        let arcs: number[][] = [];
        let curves = 0;

        layer.drawStar(
          {
            beginPath: () => undefined,
            moveTo: () => undefined,
            fill: () => undefined,
            arc: (...position: number[]) => {
              arcs = [...arcs, position];
            },
            quadraticCurveTo: () => {
              curves = curves + 1;
            },
          } as any,
          drawing.star,
          drawing.sky,
        );

        return { arcs, curves };
      });

      return {
        drawRoundStar:
          round.arcs.length == 1 && round.arcs[0][1] == 20 && round.curves == 0,
        followScroll: Math.abs(scrolled.arcs[0][1] - 90) < 0.001,
        drawSparklingStar: sparkling.arcs.length == 0 && sparkling.curves == 4,
      };
    },
    drawShootingStar: async () => {
      let points: number[][] = [];

      layer.drawShootingStar(
        {
          createLinearGradient: () => ({ addColorStop: () => undefined }),
          beginPath: () => undefined,
          stroke: () => undefined,
          moveTo: (...point: number[]) => {
            points = [...points, point];
          },
          lineTo: (...point: number[]) => {
            points = [...points, point];
          },
        } as any,
        { x: 100, y: 50, speedX: 5, speedY: 2, age: 1, lifetime: 10 },
      );

      return { drawTailBehind: JSON.stringify(points) == "[[100,50],[30,22]]" };
    },
    build: async () => {
      const server = "https://script.google.com/macros/s/AKfycbTESTE/exec";
      const page = await layer.build(server);

      return {
        startWithDoctype: page.startsWith("<!doctype html>"),
        inlineStyleAndScript:
          page.includes("<style>") &&
          page.includes("<script>") &&
          !/(href|src)="index\./.test(page),
        inlineImages:
          page.includes('src="data:image/jpeg;base64,') &&
          page.includes('href="data:image/svg+xml;base64,'),
        useServer: page.includes(server),
        minify: !page.includes("\n  ") && !page.includes("<!--"),
        leaveSimulatorOut:
          !page.includes("SpreadsheetApp") && !page.includes("runInContext"),
      };
    },
    run: async () => {
      const originalArgs = process.argv;

      try {
        const errors = await [
          ["-mode", "other", "-server", "http://localhost:1/exec"],
          ["-mode", "build"],
        ].reduce(async (previousErrors, args) => {
          const earlierErrors = await previousErrors;

          process.argv = [...originalArgs.slice(0, 2), ...args];

          return [...earlierErrors, await layer.run().catch((error) => error)];
        }, Promise.resolve<any[]>([]));

        return {
          rejectUnknownMode: errors[0] instanceof Error,
          rejectMissingServer: errors[1] instanceof Error,
        };
      } finally {
        process.argv = originalArgs;
      }
    },
    listen: async () => {
      const fs = await import("node:fs");
      const http = await import("node:http");
      const puppeteer = await import("puppeteer-core");
      const [chrome] = [
        `${process.env.CHROME_PATH}`,
        "/usr/bin/google-chrome",
        "/usr/bin/google-chrome-stable",
        "/usr/bin/chromium",
        "/usr/bin/chromium-browser",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      ].filter((file) => fs.existsSync(file));

      if (!chrome) {
        return {};
      }

      const port = await INSTRUMENT.backend.getFreePort(3000);
      const backend = await INSTRUMENT.backend.startBackend(port);
      const html = await layer.build(`http://127.0.0.1:${port}/exec`);
      const server = http.createServer((_, response) =>
        response
          .writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
          .end(html),
      );
      const pagePort = await INSTRUMENT.backend.getFreePort(port + 1);

      await new Promise<void>((resolve) => server.listen(pagePort, resolve));

      const browser = await puppeteer.launch({
        executablePath: chrome,
        headless: true,
        args: ["--no-sandbox"],
      });

      try {
        const page = await browser.newPage();
        let errors: string[] = [];

        page.on("pageerror", (error) => {
          errors = [...errors, `${error}`];
        });
        page.on("console", (message) => {
          errors = [
            ...errors,
            ...(message.type() == "error" ? [message.text()] : []),
          ];
        });
        await page.setViewport({ width: 1280, height: 900 });
        await page.emulateMediaFeatures([
          { name: "prefers-reduced-motion", value: "reduce" },
        ]);
        await page.goto(`http://127.0.0.1:${pagePort}`, {
          waitUntil: "networkidle0",
        });
        await page.waitForSelector(".day--free");

        const noticeIsHidden = await page.$eval(
          "#agenda-notice",
          (notice: any) => notice.hidden,
        );
        const trap = await page.$eval("#f-website", (input) => {
          const { width, height } = input.getBoundingClientRect();

          return width <= 1 && height <= 1;
        });

        await page.focus(".day--free");
        await page.keyboard.press("ArrowRight");

        const keyboardMoves = await page.evaluate(() => {
          const focused: any = document.activeElement;
          const first: any = document.querySelector(".day--free");

          return (
            focused.matches(".day--free") &&
            focused.dataset.key > first.dataset.key
          );
        });

        await page.click("#cal-next");
        await page.waitForSelector("#cal-grid.slide-left");
        await page.click("#cal-prev");
        await page.waitForSelector("#cal-grid.slide-right");

        await page.click(".day--free");
        await page.waitForSelector(".slot[data-time]");

        const day = await page.$eval(
          ".day--selected",
          (element: any) => element.dataset.key,
        );
        const shownTimes = await page.$$eval(
          ".slot[data-time]",
          (elements: any[]) => elements.map(({ dataset }) => dataset.time),
        );
        const { slots } = INSTRUMENT.script.getScript(backend.script, {
          action: "availability",
        });
        const [time] = shownTimes;

        await page.click(".slot[data-time]");
        await page.waitForSelector("#booking-modal[open]");
        await page.click("#submit-btn");
        await page.waitForSelector("[aria-invalid=true]");

        const invalidFields = await page.$$eval(
          "[aria-invalid=true]",
          (elements: any[]) => elements.map(({ name }) => name),
        );
        const focusedField = await page.evaluate(
          () => document.activeElement?.id,
        );
        const rowsAfterInvalid = backend.script.sheets[2].rows.length;

        await page.type("#f-name", "Teste Navegador");
        await page.type("#f-phone", "11987654321");
        await page.type("#f-email", "nav@example.com");
        await page.waitForFunction(
          () => !document.querySelector("[aria-invalid=true]"),
        );

        const shownPhone = await page.$eval(
          "#f-phone",
          (input: any) => input.value,
        );

        await page.click("#submit-btn");
        await page.waitForSelector("#modal-success-view:not([hidden])");

        const [, savedRow] = backend.script.sheets[2].rows;

        await page.click("#modal-success-view [data-close]");
        await page.waitForSelector("#booking-modal:not([open])");
        await page.waitForSelector(`.slot[data-time="${time}"]`);

        const errorsAfterBooking = errors.length;

        backend.script.sheets = backend.script.sheets.map((sheet) =>
          sheet.name == "Agendamentos"
            ? {
                ...sheet,
                rows: [sheet.rows[0], savedRow.with(8, "confirmado")],
              }
            : sheet,
        );
        await page.click(`.slot[data-time="${time}"]`);
        await page.waitForSelector("#booking-modal[open]");
        await page.type("#f-name", "Atrasada Silva");
        await page.type("#f-phone", "31933334444");
        await page.type("#f-email", "atrasada@example.com");
        await page.click("#submit-btn");
        await page.waitForSelector("#form-error:not([hidden])");

        const takenText = await page.$eval(
          "#form-error",
          (element) => element.textContent,
        );

        await page.waitForFunction(
          (takenTime) =>
            !document.querySelector(`.slot[data-time="${takenTime}"]`) &&
            !document.querySelector(".slot--skeleton"),
          {},
          time,
        );

        return {
          loadAgenda: noticeIsHidden && errorsAfterBooking == 0,
          showTimesOfSpreadsheet: shownTimes.join() == slots[day].join(),
          moveWithKeyboard: keyboardMoves,
          hideTrapFromPeople: trap,
          rejectIncompleteForm:
            invalidFields.join() == "name,phone,email" &&
            focusedField == "f-name" &&
            rowsAfterInvalid == 1,
          formatPhone: shownPhone == "(11) 98765-4321",
          bookSession:
            savedRow.slice(1).join("|") ==
            `${day}|${time}|Teste Navegador|(11) 98765-4321|nav@example.com|Online||pendente`,
          explainTakenTime: !!takenText?.includes("acabou de ser reservado"),
          saveNothingWhenTaken: backend.script.sheets[2].rows.length == 2,
        };
      } finally {
        await browser.close();
        server.close();
        backend.close();
      }
    },
    listenOnPhone: async () => {
      const fs = await import("node:fs");
      const http = await import("node:http");
      const puppeteer = await import("puppeteer-core");
      const [chrome] = [
        `${process.env.CHROME_PATH}`,
        "/usr/bin/google-chrome",
        "/usr/bin/google-chrome-stable",
        "/usr/bin/chromium",
        "/usr/bin/chromium-browser",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      ].filter((file) => fs.existsSync(file));

      if (!chrome) {
        return {};
      }

      const port = await INSTRUMENT.backend.getFreePort(3000);
      const backend = await INSTRUMENT.backend.startBackend(port);
      const html = await layer.build(`http://127.0.0.1:${port}/exec`);
      const unauthorizedHtml = await layer.build(
        `http://127.0.0.1:${port + 1}/exec`,
      );
      const server = http.createServer((request, response) =>
        response
          .writeHead(200, {
            "Content-Type": "text/html; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
          })
          .end(request.url == "/unauthorized" ? unauthorizedHtml : html),
      );

      await new Promise<void>((resolve) => server.listen(port + 1, resolve));

      const browser = await puppeteer.launch({
        executablePath: chrome,
        headless: true,
        args: ["--no-sandbox"],
      });

      try {
        const page = await browser.newPage();

        await page.setViewport({
          width: 375,
          height: 740,
          isMobile: true,
          hasTouch: true,
        });
        await page.goto(`http://127.0.0.1:${port + 1}`, {
          waitUntil: "networkidle0",
        });
        await page.waitForSelector(".day--free");

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );

        await page.$eval(".day--free", (element: any) => element.click());
        await page.waitForSelector(".slot[data-time]");
        await page.$eval(".slot[data-time]", (element: any) => element.click());
        await page.waitForSelector("#booking-modal[open]");
        await page.$eval("#modal-form-view [data-close]", (element: any) =>
          element.click(),
        );
        await page.waitForSelector("#booking-modal:not([open])");

        const modalIsReady = await page.$eval(
          "#booking-modal",
          (element) => !element.classList.contains("is-closing"),
        );

        await page.$eval("#links", (element) =>
          element.scrollIntoView({ behavior: "instant" }),
        );
        await page.waitForSelector('.nav__link.is-active[href="#links"]');
        await page.waitForSelector("#nav.is-stuck");
        await page.waitForSelector("#links .reveal.is-visible");

        await page.goto(`http://127.0.0.1:${port + 1}/unauthorized`, {
          waitUntil: "networkidle0",
        });
        await page.waitForSelector("#agenda-notice:not([hidden])");

        const noticeText = await page.$eval(
          "#agenda-notice",
          (element) => element.textContent,
        );
        const freeDays = await page.$$eval(
          ".day--free",
          (elements) => elements.length,
        );

        return {
          fitScreen: overflow <= 0,
          closeModalAfterAnimation: modalIsReady,
          followNavigation: true,
          offerWhatsappWhenUnavailable:
            !!noticeText?.includes("WhatsApp") && freeDays == 0,
        };
      } finally {
        await browser.close();
        server.close();
        backend.close();
      }
    },
  }),
};

export default APPLICATION;
