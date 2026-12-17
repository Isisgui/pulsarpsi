import type { MODEL } from "../1-MODEL/index.ts";
import INSTRUMENT from "../4-INSTRUMENT/index.ts";

const office: MODEL["COMPONENT"]["office"] = {
  updateInformation(information) {
    const [savedInformation]: MODEL["Data"]["Office"][] =
      INSTRUMENT.memory.setMemory("office", [information]);

    return savedInformation;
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
    const booking: MODEL["Data"]["Booking"] = {
      date: "",
      time: "",
      name: "",
      phone: "",
      email: "",
      notes: "",
      website: "",
    };

    return booking;
  },
  getInconsistency(booking) {
    const phoneLength = booking.phone.replace(/\D/g, "").length;
    const fields: (MODEL["Data"]["Inconsistency"] & { valid: boolean })[] = [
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

    const inconsistencies: MODEL["Data"]["Inconsistency"][] = fields
      .filter(({ valid }) => !valid)
      .map(({ id, text }) => ({ id, text }));

    return inconsistencies;
  },
};

export default office;
