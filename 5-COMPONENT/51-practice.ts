import type { MODEL } from "../1-MODEL/index.ts";

const practice: MODEL["COMPONENT"]["practice"] = {
  getPractice() {
    return {
      daysAhead: 60,
      sessionMinutes: 50,
      whatsapp: "5522992332096",
    };
  },
};

export default practice;
