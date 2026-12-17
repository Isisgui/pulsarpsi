export type Data = {
  Test: {
    [layer: string]: {
      [slice: string]: {
        [method: string]: () => Promise<
          | {
              [assertion: string]: boolean;
            }
          | {}
        >;
      };
    };
  };
  Context: {
    env: "web" | "";
    mode: "test" | "dev" | "";
    server: string;
    clockOffset: number;
  };
  Memory: {
    [type: string]: any[];
  };
  Timer: {
    id: string;
    time: number;
    timeout: number;
  };
  Sheet: {
    name: string;
    timeZone: string;
    rows: any[][];
    textColumns: number[];
  };
  Script: {
    sheets: Data["Sheet"][];
    mails: { to: string; subject: string; body: string }[];
    logs: { level: "log" | "error"; text: string }[];
    cache: { [key: string]: string };
    locked: boolean;
    mailFails: boolean;
    google: any;
  };
  Practice: {
    daysAhead: number;
    sessionMinutes: number;
    whatsapp: string;
  };
  Day: {
    id: string;
    times: string[];
  };
  Calendar: {
    month: Data["Day"]["id"];
    day: Data["Day"]["id"];
    time: string;
    loading: boolean;
  };
  MonthDay: {
    id: Data["Day"]["id"];
    times: string[];
    state: "loading" | "free" | "off";
    today: boolean;
    selected: boolean;
  };
  Booking: {
    date: Data["Day"]["id"];
    time: string;
    name: string;
    phone: string;
    email: string;
    mode: "Online";
    notes: string;
    website: string;
  };
  Problem: {
    id: "name" | "phone" | "email";
    text: string;
  };
  Star: {
    x: number;
    y: number;
    radius: number;
    depth: number;
    color: string;
    phase: number;
    speed: number;
    sparkle: boolean;
  };
  ShootingStar: {
    x: number;
    y: number;
    speedX: number;
    speedY: number;
    age: number;
    lifetime: number;
  };
  Sky: {
    width: number;
    height: number;
    scroll: number;
    time: number;
    still: boolean;
    stars: Data["Star"][];
    shootingStars: Data["ShootingStar"][];
    nextShootingTime: number;
  };
};
