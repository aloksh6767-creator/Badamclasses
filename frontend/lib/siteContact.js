const email = String(process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "").trim();
const DEFAULT_SUPPORT_WHATSAPP = "919516161632";
const whatsapp = String(process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || DEFAULT_SUPPORT_WHATSAPP).replace(/\D/g, "");
const formatWhatsapp = (value) => value.startsWith("91") && value.length === 12
  ? `+91 ${value.slice(2, 7)} ${value.slice(7)}`
  : `+${value}`;
const address = String(process.env.NEXT_PUBLIC_SUPPORT_ADDRESS || "").trim();
const officeHours = String(process.env.NEXT_PUBLIC_SUPPORT_HOURS || "").trim();
const mapsUrl = String(process.env.NEXT_PUBLIC_SUPPORT_MAPS_URL || "").trim();

export const siteContact = {
  email,
  whatsapp,
  whatsappDisplay: whatsapp ? formatWhatsapp(whatsapp) : "",
  address,
  officeHours,
  mapsUrl
};

