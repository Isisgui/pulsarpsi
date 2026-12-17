import type { MODEL } from "../1-MODEL/index.ts";
import INSTRUMENT from "../4-INSTRUMENT/index.ts";

const office: MODEL["COMPONENT"]["office"] = {
  updateInformation(information) {
    return INSTRUMENT.memory.setMemory("office", [information])[0];
  },
  getInformation() {
    const [information]: MODEL["Data"]["Office"][] =
      INSTRUMENT.memory.getMemory("office");

    if (!information) {
      throw new Error(
        "the office information is not set: call updateInformation first",
      );
    }

    return information;
  },
  createBooking() {
    return {
      date: "",
      time: "",
      name: "",
      phone: "",
      email: "",
      mode: "Online",
      notes: "",
      website: "",
    };
  },
  getProblem(booking) {
    const phoneLength = booking.phone.replace(/\D/g, "").length;
    const fields: (MODEL["Data"]["Problem"] & { valid: boolean })[] = [
      {
        id: "name",
        text: "Conte como você se chama.",
        valid: booking.name.trim().length >= 3,
      },
      {
        id: "phone",
        text: "Informe um WhatsApp com DDD.",
        valid: phoneLength >= 10 && phoneLength <= 13,
      },
      {
        id: "email",
        text: "Informe um e-mail válido.",
        valid: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(booking.email.trim()),
      },
    ];

    return fields
      .filter(({ valid }) => !valid)
      .map(({ id, text }) => ({ id, text }));
  },
};

export default office;
