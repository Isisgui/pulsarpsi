import type { MODEL } from "../1-MODEL/index.ts";
import practice from "./51-practice.ts";
import day from "./52-day.ts";
import calendar from "./53-calendar.ts";
import booking from "./54-booking.ts";
import star from "./55-star.ts";

const COMPONENT: MODEL["COMPONENT"] = {
  practice,
  day,
  calendar,
  booking,
  star,
};

export default COMPONENT;
