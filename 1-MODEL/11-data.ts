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
  Args: {
    [key: string]: boolean | string | string[];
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
  Backend: {
    script: Data["Script"];
    close: () => void;
  };
  Office: {
    daysAhead: number;
    sessionMinutes: number;
    whatsapp: string;
  };
  Day: {
    id: string;
    times: string[];
    state: "loading" | "free" | "off";
    today: boolean;
    selected: boolean;
  };
  Calendar: {
    month: Data["Day"]["id"];
    day: Data["Day"]["id"];
    time: string;
    loading: boolean;
    slots: { [day: string]: Data["Day"]["times"] };
  };
  Booking: {
    date: Data["Day"]["id"];
    time: string;
    name: string;
    phone: string;
    email: string;
    notes: string;
    website: string;
  };
  Inconsistency: {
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
