import PROCEDURE from "../../../3-PROCEDURE/index.ts";
import INSTRUMENT from "../../../4-INSTRUMENT/index.ts";
import OPERATION from "../../../7-OPERATION/index.ts";
import information from "./assets/information.json" with { type: "json" };

/** @typedef {import("../../../1-MODEL/index.ts").MODEL} MODEL */

const web = {
  async execute(document, noticeId, operation) {
    const noticeElement = document.getElementById(noticeId);

    noticeElement.hidden = true;

    try {
      return await operation();
    } catch (error) {
      const { code = "ERROR", detail = "" } = error.cause ?? {};

      noticeElement.hidden = false;
      noticeElement.textContent = error.message;

      if (!["TAKEN", "INVALID"].includes(code)) {
        console.warn(`[Pulsar] agenda: ${code} — ${detail}`);
      }

      return false;
    }
  },

  createElement(
    document,
    tag,
    properties = {},
    attributes = {},
    children = [],
  ) {
    const createdElement = document.createElement(tag);

    Object.assign(createdElement, properties);
    Object.entries(attributes).map(([name, value]) =>
      createdElement.setAttribute(name, value),
    );
    createdElement.append(...children);

    return createdElement;
  },

  async renderInformation(document) {
    const { sessionMinutes, whatsapp } =
      await OPERATION.agenda.getInformation();
    const minutesElements = [
      ...document.querySelectorAll('[data-information="sessionMinutes"]'),
    ];
    const whatsappElements = [
      ...document.querySelectorAll('[data-information="whatsapp"]'),
    ];

    minutesElements.map((element) => {
      element.textContent = `${sessionMinutes}`;
    });
    whatsappElements.map((element) => {
      element.href = `https://wa.me/${whatsapp}`;
    });

    return [...minutesElements, ...whatsappElements];
  },

  renderDay(document, day) {
    const { id, times, state, today, selected } = day;
    const date = PROCEDURE.conversion.dayToText(id, "full");
    const dayNumber = Number(id.slice(-2));
    const descriptions = {
      loading: "carregando",
      off: "sem horários",
      free: `${times.length} ${times.length == 1 ? "horário livre" : "horários livres"}`,
    };

    return this.createElement(
      document,
      "button",
      {
        type: "button",
        className: [
          "day",
          ...(today ? ["day--today"] : []),
          `day--${state}`,
          ...(state == "free" && selected ? ["day--selected"] : []),
        ].join(" "),
        textContent: dayNumber,
        disabled: state != "free",
      },
      {
        "data-key": id,
        style: `--d: ${dayNumber}`,
        "aria-label": `${date}, ${descriptions[state]}`,
        ...(state == "free" && { "aria-pressed": `${selected}` }),
      },
    );
  },

  async renderCalendar(document, step = 0) {
    const gridElement = document.getElementById("cal-grid");
    const { month } = await OPERATION.agenda.getCalendar();
    const days = await OPERATION.agenda.getDay();
    const monthSteps = await OPERATION.agenda.getMonthStep();
    const blankDays = Array.from(
      { length: PROCEDURE.conversion.dayToWeekday(month) },
      () =>
        this.createElement(document, "span", { className: "day day--blank" }),
    );

    document.getElementById("cal-month").textContent =
      PROCEDURE.conversion.textToTitle(
        PROCEDURE.conversion.dayToText(month, "month"),
      );
    document.getElementById("cal-year").textContent =
      PROCEDURE.conversion.dayToText(month, "year");
    document.getElementById("cal-prev").disabled = !monthSteps.includes(-1);
    document.getElementById("cal-next").disabled = !monthSteps.includes(1);
    gridElement.replaceChildren(
      ...blankDays,
      ...days.map((day) => this.renderDay(document, day)),
    );

    if (step != 0) {
      gridElement.classList.remove("slide-left", "slide-right");
      gridElement.getBoundingClientRect();
      gridElement.classList.add(step > 0 ? "slide-left" : "slide-right");
    }

    return gridElement;
  },

  async renderTime(document) {
    const timesElement = document.getElementById("slots");
    const { day, loading } = await OPERATION.agenda.getCalendar();
    const { sessionMinutes } = await OPERATION.agenda.getInformation();
    const [{ times }] = await OPERATION.agenda.getDay([day]);
    const skeletonLength = 6;

    if (day == "") {
      return timesElement;
    }

    if (loading) {
      timesElement.replaceChildren(
        ...Array.from({ length: skeletonLength }, (_, position) =>
          this.createElement(
            document,
            "span",
            { className: "slot slot--skeleton" },
            { style: `--i: ${position}` },
          ),
        ),
      );

      return timesElement;
    }

    if (times.length == 0) {
      timesElement.innerHTML = `<div class="slots__empty"><svg class="slots__empty-star" aria-hidden="true"><use href="#star-burst"/></svg><p>Os horários desse dia acabaram de ser preenchidos. Que tal escolher outro dia?</p></div>`;

      return timesElement;
    }

    timesElement.replaceChildren(
      ...times.map((time, position) =>
        this.createElement(
          document,
          "button",
          { type: "button", className: "slot" },
          {
            "data-time": time,
            style: `--i: ${position}`,
            "aria-label": `Agendar às ${time}`,
          },
          [
            time,
            this.createElement(document, "small", {
              textContent: `${sessionMinutes} min`,
            }),
          ],
        ),
      ),
    );

    return timesElement;
  },

  renderInconsistency(document, fieldIds, inconsistencies) {
    return fieldIds.map((fieldId) => {
      const inputElement = document.getElementById(`f-${fieldId}`);
      const fieldElement = inputElement.closest(".field");
      const inconsistency = inconsistencies.find(({ id }) => id == fieldId);

      fieldElement.classList.remove("has-error");
      fieldElement.querySelector(".field__error").textContent =
        inconsistency?.text ?? "";
      inputElement.removeAttribute("aria-invalid");

      if (inconsistency) {
        fieldElement.getBoundingClientRect();
        fieldElement.classList.add("has-error");
        inputElement.setAttribute("aria-invalid", "true");
      }

      return fieldElement;
    });
  },

  async renderSuccess(document, booking) {
    const successElement = document.getElementById("modal-success-view");
    const date = PROCEDURE.conversion.dayToText(booking.date, "full");
    const [firstName] = booking.name.split(" ");

    document.getElementById("success-text").textContent =
      `${firstName}, sua sessão ficou para ${date} às ${booking.time}. Vou confirmar pelo WhatsApp ou e-mail em breve.`;
    document.getElementById("success-whatsapp").href =
      await OPERATION.agenda.getContactLink(booking);
    document.getElementById("modal-form-view").hidden = true;
    successElement.hidden = false;
    document.getElementById("success-title").focus();
    document.getElementById("booking-form").reset();

    return successElement;
  },

  async readBooking(document) {
    const booking = await OPERATION.agenda.createBooking();
    const fields = ["name", "phone", "email", "notes"].map((fieldId) => [
      fieldId,
      document.getElementById(`f-${fieldId}`).value.trim(),
    ]);

    /** @type {MODEL["Data"]["Booking"]} */
    const filledBooking = {
      ...booking,
      ...Object.fromEntries(fields),
      website: document.getElementById("f-website").value,
    };

    return filledBooking;
  },

  async loadDay(document) {
    const loading = this.execute(document, "agenda-notice", () =>
      OPERATION.agenda.loadDay(),
    );

    await this.renderCalendar(document);
    await this.renderTime(document);

    const days = await loading;

    await this.renderCalendar(document);
    await this.renderTime(document);

    return days !== false;
  },

  async moveCalendar(document, step) {
    await OPERATION.agenda.moveCalendar(step);
    await this.renderCalendar(document, step);

    return true;
  },

  async selectDay(document, dayId) {
    const view = document.defaultView;
    const dateElement = document.getElementById("selected-date");
    const gridElement = document.getElementById("cal-grid");
    const previousCalendar = await OPERATION.agenda.getCalendar();

    await OPERATION.agenda.selectDay(dayId);

    [...gridElement.querySelectorAll(".day--free")].map((dayElement) => {
      const isSelected = dayElement.dataset.key == dayId;

      dayElement.classList.toggle("day--selected", isSelected);
      dayElement.setAttribute("aria-pressed", `${isSelected}`);
    });

    if (previousCalendar.day != dayId) {
      const weekday = PROCEDURE.conversion.textToTitle(
        PROCEDURE.conversion.dayToText(dayId, "weekday"),
      );

      dateElement.textContent = `${weekday} | dia ${PROCEDURE.conversion.dayToText(dayId, "date")}`;
      dateElement.classList.remove("is-changing");
      dateElement.getBoundingClientRect();
      dateElement.classList.add("is-changing");
    }

    const timesElement = await this.renderTime(document);
    const { top } = dateElement.getBoundingClientRect();
    const isOutOfSight = top > view.innerHeight * 0.6 || top < 0;

    if (isOutOfSight && view.matchMedia("(max-width: 860px)").matches) {
      dateElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    return timesElement;
  },

  async openModal(document, time) {
    const modalElement = document.getElementById("booking-modal");
    const { day } = await OPERATION.agenda.selectTime(time);
    const { sessionMinutes } = await OPERATION.agenda.getInformation();
    const date = PROCEDURE.conversion.textToTitle(
      PROCEDURE.conversion.dayToText(day, "full"),
    );

    document.getElementById("modal-summary").textContent =
      `${date} · ${time} (${sessionMinutes} min)`;
    document.getElementById("modal-form-view").hidden = false;
    document.getElementById("modal-success-view").hidden = true;
    document.getElementById("form-error").hidden = true;
    this.renderInconsistency(document, ["name", "phone", "email"], []);
    modalElement.showModal();
    document.getElementById("f-name").focus();

    return modalElement;
  },

  closeModal(document) {
    const modalElement = document.getElementById("booking-modal");

    if (!modalElement.open || modalElement.classList.contains("is-closing")) {
      return false;
    }

    if (
      document.defaultView.matchMedia("(prefers-reduced-motion: reduce)")
        .matches
    ) {
      modalElement.close();

      return true;
    }

    modalElement.classList.add("is-closing");
    modalElement.addEventListener(
      "animationend",
      () => {
        modalElement.classList.remove("is-closing");
        modalElement.close();
      },
      { once: true },
    );

    return true;
  },

  async checkField(document, fieldId) {
    const booking = await this.readBooking(document);
    const inconsistencies = await OPERATION.agenda.getInconsistency(booking);

    return this.renderInconsistency(document, [fieldId], inconsistencies);
  },

  async sendBooking(document) {
    const submitElement = document.getElementById("submit-btn");
    const booking = await this.readBooking(document);
    const inconsistencies = await OPERATION.agenda.getInconsistency(booking);

    this.renderInconsistency(document, ["name", "phone", "email"], inconsistencies);

    if (inconsistencies.length > 0) {
      document.getElementById(`f-${inconsistencies[0].id}`).focus();

      return false;
    }

    submitElement.classList.add("is-loading");

    const isBooked = await this.execute(document, "form-error", () =>
      OPERATION.agenda.bookSession(booking),
    );

    submitElement.classList.remove("is-loading");

    if (isBooked) {
      await this.renderSuccess(document, booking);
    }

    this.loadDay(document);

    return isBooked;
  },

  createStar(width, height) {
    const colors = ["244,233,247", "226,169,241", "218,196,224", "255,255,255"];
    const largestQuantity = 220;
    const areaPerStar = 6500;
    const quantity = Math.round(
      Math.min(largestQuantity, (width * height) / areaPerStar),
    );

    /** @type {MODEL["Data"]["Star"][]} */
    const stars = Array.from({ length: quantity }, () => {
      const depth = Math.random();
      /** @type {MODEL["Data"]["Star"]} */
      const star = {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.3 + depth * 1.3,
        depth,
        color: colors[Math.floor(Math.random() * colors.length)],
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 1.6,
        sparkle: depth > 0.93,
      };

      return star;
    });

    return stars;
  },

  createShootingStar(width, height) {
    const fromLeft = Math.random() < 0.5;
    const firstX = fromLeft ? 0 : width * 0.5;

    /** @type {MODEL["Data"]["ShootingStar"]} */
    const shootingStar = {
      x: firstX + Math.random() * width * 0.5,
      y: Math.random() * height * 0.4,
      speedX: (fromLeft ? 1 : -1) * (7 + Math.random() * 4),
      speedY: 3 + Math.random() * 2,
      age: 0,
      lifetime: 55 + Math.random() * 25,
    };

    return shootingStar;
  },

  drawStar(context, star, sky) {
    const twinkle = sky.still
      ? 0.8
      : 0.55 + 0.45 * Math.sin((sky.time / 1000) * star.speed + star.phase);
    const scrolledY =
      (star.y - sky.scroll * (0.03 + star.depth * 0.12)) % sky.height;
    const y = scrolledY < 0 ? scrolledY + sky.height : scrolledY;

    context.beginPath();

    if (star.sparkle) {
      const size = star.radius * 3.4 * (0.8 + twinkle * 0.4);

      context.fillStyle = `rgba(${star.color},${twinkle})`;
      context.moveTo(star.x, y - size);
      context.quadraticCurveTo(star.x, y, star.x + size, y);
      context.quadraticCurveTo(star.x, y, star.x, y + size);
      context.quadraticCurveTo(star.x, y, star.x - size, y);
      context.quadraticCurveTo(star.x, y, star.x, y - size);
    } else {
      context.fillStyle = `rgba(${star.color},${twinkle * (0.35 + star.depth * 0.6)})`;
      context.arc(star.x, y, star.radius, 0, Math.PI * 2);
    }

    context.fill();

    return true;
  },

  drawShootingStar(context, shootingStar) {
    const { x, y, speedX, speedY, age, lifetime } = shootingStar;
    const tailLength = 14;
    const tailX = x - speedX * tailLength;
    const tailY = y - speedY * tailLength;
    const brightness = Math.sin((age / lifetime) * Math.PI);
    const gradient = context.createLinearGradient(x, y, tailX, tailY);

    gradient.addColorStop(0, `rgba(244,233,247,${brightness})`);
    gradient.addColorStop(1, "rgba(226,169,241,0)");
    context.strokeStyle = gradient;
    context.lineWidth = 1.6;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(tailX, tailY);
    context.stroke();

    return true;
  },

  drawSky(document, sky) {
    const view = document.defaultView;
    const canvasElement = document.getElementById("starfield");
    const context = canvasElement.getContext("2d");
    const { innerWidth: width, innerHeight: height, scrollY: scroll } = view;
    const isResized = sky.width != width || sky.height != height;
    const largestPixelRatio = 2;

    if (isResized) {
      const pixelRatio = Math.min(
        view.devicePixelRatio || 1,
        largestPixelRatio,
      );

      canvasElement.width = width * pixelRatio;
      canvasElement.height = height * pixelRatio;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    const stars = isResized ? this.createStar(width, height) : sky.stars;
    /** @type {MODEL["Data"]["Sky"]} */
    const drawnSky = { ...sky, width, height, scroll, stars };

    context.clearRect(0, 0, width, height);
    stars.map((star) => this.drawStar(context, star, drawnSky));

    if (sky.still) {
      return drawnSky;
    }

    if (sky.shootingStars.length == 0 && sky.time > sky.nextShootingTime) {
      /** @type {MODEL["Data"]["Sky"]} */
      const startedSky = {
        ...drawnSky,
        shootingStars: [this.createShootingStar(width, height)],
        nextShootingTime: sky.time + 7000 + Math.random() * 9000,
      };

      return startedSky;
    }

    /** @type {MODEL["Data"]["ShootingStar"][]} */
    const shootingStars = sky.shootingStars.map((shootingStar) => {
      /** @type {MODEL["Data"]["ShootingStar"]} */
      const movedShootingStar = {
        ...shootingStar,
        x: shootingStar.x + shootingStar.speedX,
        y: shootingStar.y + shootingStar.speedY,
        age: shootingStar.age + 1,
      };

      return movedShootingStar;
    });

    shootingStars.map((shootingStar) =>
      this.drawShootingStar(context, shootingStar),
    );

    /** @type {MODEL["Data"]["Sky"]} */
    const movedSky = {
      ...drawnSky,
      shootingStars: shootingStars.filter(
        ({ age, lifetime }) => age < lifetime,
      ),
    };

    return movedSky;
  },

  animateSky(document, sky) {
    return document.defaultView.requestAnimationFrame((time) =>
      this.animateSky(document, this.drawSky(document, { ...sky, time })),
    );
  },

  renderIndicator(document) {
    const indicatorElement = document.querySelector(".nav__indicator");
    const activeLink = document.querySelector(".nav__link.is-active");

    if (!activeLink) {
      indicatorElement.style.opacity = "0";

      return indicatorElement;
    }

    const { left, width } = activeLink.getBoundingClientRect();
    const inner = document.querySelector(".nav__inner").getBoundingClientRect();

    indicatorElement.style.width = `${width}px`;
    indicatorElement.style.transform = `translateX(${left - inner.left}px)`;
    indicatorElement.style.opacity = "1";

    return indicatorElement;
  },

  renderNavigation(document) {
    const readingLine = document.defaultView.innerHeight * 0.4;
    const linkElements = [...document.querySelectorAll(".nav__link")];
    const [currentLink] = linkElements
      .filter(
        (linkElement) =>
          document
            .querySelector(linkElement.getAttribute("href"))
            .getBoundingClientRect().top <= readingLine,
      )
      .slice(-1);

    linkElements.map((linkElement) => {
      linkElement.classList.toggle("is-active", linkElement == currentLink);

      if (linkElement == currentLink) {
        linkElement.setAttribute("aria-current", "true");
      } else {
        linkElement.removeAttribute("aria-current");
      }
    });

    return this.renderIndicator(document);
  },

  listenNavigation(document) {
    const view = document.defaultView;
    const navElement = document.getElementById("nav");
    const revealElements = [...document.querySelectorAll(".reveal")];
    let waitingForFrame = false;

    document.documentElement.classList.remove("no-js");

    new view.IntersectionObserver(
      ([{ isIntersecting }]) =>
        navElement.classList.toggle("is-stuck", !isIntersecting),
      { rootMargin: `-${navElement.offsetHeight}px 0px 0px 0px` },
    ).observe(document.querySelector(".hero"));

    view.addEventListener(
      "scroll",
      () => {
        if (waitingForFrame) {
          return;
        }

        waitingForFrame = true;
        view.requestAnimationFrame(() => {
          waitingForFrame = false;
          this.renderNavigation(document);
        });
      },
      { passive: true },
    );
    view.addEventListener("resize", () => this.renderIndicator(document));
    navElement.addEventListener("transitionend", () =>
      this.renderIndicator(document),
    );
    this.renderNavigation(document);

    const revealObserver = new view.IntersectionObserver(
      (entries, observer) =>
        entries
          .filter(({ isIntersecting }) => isIntersecting)
          .map(({ target }) => {
            target.classList.add("is-visible");
            observer.unobserve(target);
          }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    revealElements.map((revealElement) => {
      const siblings = [...revealElement.parentElement.children].filter(
        (sibling) => sibling.classList.contains("reveal"),
      );

      revealElement.style.setProperty(
        "--delay",
        `${siblings.indexOf(revealElement) * 0.09}s`,
      );
      revealObserver.observe(revealElement);
    });

    return true;
  },

  listenSky(document) {
    const view = document.defaultView;
    const still = view.matchMedia("(prefers-reduced-motion: reduce)").matches;
    /** @type {MODEL["Data"]["Sky"]} */
    const emptySky = {
      width: 0,
      height: 0,
      scroll: 0,
      time: 0,
      still,
      stars: [],
      shootingStars: [],
      nextShootingTime: 4000,
    };
    let sky = this.drawSky(document, emptySky);

    if (!still) {
      this.animateSky(document, sky);

      return true;
    }

    ["resize", "scroll"].map((change) =>
      view.addEventListener(
        change,
        () => {
          sky = this.drawSky(document, sky);
        },
        { passive: true },
      ),
    );

    return true;
  },

  listenCalendar(document) {
    const gridElement = document.getElementById("cal-grid");
    const stepElements = [
      { step: -1, element: document.getElementById("cal-prev") },
      { step: 1, element: document.getElementById("cal-next") },
    ];
    let touches = [];

    stepElements.map(({ step, element }) =>
      element.addEventListener("click", () =>
        this.moveCalendar(document, step),
      ),
    );

    gridElement.addEventListener("click", ({ target }) => {
      const dayElement = target.closest(".day--free");

      if (dayElement) {
        this.selectDay(document, dayElement.dataset.key);
      }
    });

    gridElement.addEventListener("keydown", (event) => {
      const steps = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -7,
        ArrowDown: 7,
      };
      const step = steps[event.key];
      const focusedDay = event.target.closest(".day")?.dataset.key;

      if (!step || !focusedDay) {
        return;
      }

      event.preventDefault();

      const wantedDay = PROCEDURE.conversion.moveDay(focusedDay, step);
      const dayElements = [...gridElement.querySelectorAll(".day--free")];
      const nextElements =
        step > 0
          ? dayElements.filter(({ dataset }) => dataset.key > focusedDay)
          : dayElements
              .filter(({ dataset }) => dataset.key < focusedDay)
              .reverse();
      const nextElement =
        nextElements.find(({ dataset }) =>
          step > 0 ? dataset.key >= wantedDay : dataset.key <= wantedDay,
        ) ?? nextElements[0];

      nextElement?.focus();
    });

    gridElement.addEventListener(
      "touchstart",
      (event) => {
        touches = [event.touches[0].clientX];
      },
      { passive: true },
    );
    gridElement.addEventListener("touchend", (event) => {
      const shortestSwipe = 50;
      const [firstX = event.changedTouches[0].clientX] = touches;
      const distance = event.changedTouches[0].clientX - firstX;
      const step = distance < 0 ? 1 : -1;
      const { element } = stepElements.find((item) => item.step == step);

      touches = [];

      if (Math.abs(distance) >= shortestSwipe && !element.disabled) {
        this.moveCalendar(document, step);
      }
    });

    document.getElementById("slots").addEventListener("click", ({ target }) => {
      const timeElement = target.closest(".slot[data-time]");

      if (timeElement) {
        this.openModal(document, timeElement.dataset.time);
      }
    });

    return true;
  },

  listenModal(document) {
    const modalElement = document.getElementById("booking-modal");
    const formElement = document.getElementById("booking-form");
    const phoneElement = document.getElementById("f-phone");
    const checkedFields = ["name", "phone", "email"];

    modalElement.addEventListener("cancel", (event) => {
      event.preventDefault();
      this.closeModal(document);
    });
    modalElement.addEventListener("click", ({ target }) => {
      if (target == modalElement || target.closest("[data-close]")) {
        this.closeModal(document);
      }
    });

    phoneElement.addEventListener("input", () => {
      phoneElement.value = PROCEDURE.conversion.textToPhone(phoneElement.value);
    });
    formElement.addEventListener("focusout", ({ target }) => {
      if (checkedFields.includes(target.name) && target.value) {
        this.checkField(document, target.name);
      }
    });
    formElement.addEventListener("input", ({ target }) => {
      if (target.closest(".field.has-error")) {
        this.checkField(document, target.name);
      }
    });
    formElement.addEventListener("submit", (event) => {
      event.preventDefault();
      this.sendBooking(document);
    });

    return true;
  },

  async listen(document) {
    await this.renderInformation(document);
    this.listenSky(document);
    this.listenCalendar(document);
    this.listenModal(document);
    this.listenNavigation(document);

    return this.loadDay(document);
  },
};

export default web;

if (typeof window != "undefined") {
  INSTRUMENT.memory.setContext({
    env: "web",
    mode: "dev",
    server: process.env.SERVER,
    clockOffset: 0,
  });
  OPERATION.agenda
    .updateInformation(information)
    .then(() => web.listen(document));
}
