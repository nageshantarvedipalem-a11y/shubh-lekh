// ===== Store config: change brand name, WhatsApp number, prices here =====
const STORE = {
  name: "Shubh Lekh",
  tagline: "Animated wedding invitations — Website, Video & PDF",
  whatsapp: "919999999999", // <- put your WhatsApp number (country code, no +)
};

// Each theme = one template sold in 3 formats.
// canva: paste the Canva "template link" (Share → Template link) so buyers get their own copy.
const THEMES = {
  pearl: {
    id: "pearl", name: "Ivory Pearl", tag: "ROYALE", premium: "pearl", page: "pearl.html", img: "assets/pearl-envelope.jpg", sample: "samples/ivory-pearl-video.mp4", samplePdf: "samples/ivory-pearl-invite.pdf",
    desc: "Embossed envelope with your monogram seal that opens in a burst of light, scratch-to-reveal date & cinematic video.",
    bg1: "#f6f0e4", bg2: "#efe6d6", primary: "#b48a3c", accent: "#d9b866", text: "#4b3b28", soft: "#fffaf0",
    petals: ["#ffffff"], motif: "pearl",
    price: { website: 1999, video: 1299, pdf: 599, combo: 2999 }, mrp: { website: 3999, video: 2499, pdf: 1199, combo: 5999 },
    canva: "",
  },
  mandir: {
    id: "mandir", name: "Mandir Sunset", tag: "ROYALE", premium: "temple", page: "temple.html", img: "assets/temple-hero.jpg", sample: "samples/mandir-sunset-video.mp4", samplePdf: "samples/mandir-sunset-invite.pdf",
    desc: "Carved temple doors swing open onto a painted sunset temple, with swinging bells, banana leaves, brass lamps & falling petals.",
    bg1: "#561020", bg2: "#2c050c", primary: "#e3c36f", accent: "#f6dc93", text: "#fbeed2", soft: "#fff3d6",
    petals: ["#f29a1d", "#f7c948", "#ffffff"], motif: "temple",
    price: { website: 1999, video: 1299, pdf: 599, combo: 2999 }, mrp: { website: 3999, video: 2499, pdf: 1199, combo: 5999 },
    canva: "",
  },
  royal: {
    id: "royal", name: "Royal Maroon", tag: "SIGNATURE",
    desc: "Palace jharokha, swinging golden bells, marigold garlands & a glowing diya.",
    bg1: "#4a0f1c", bg2: "#7a1f33", primary: "#d9b45a", accent: "#f3d98b", text: "#fbf1dc", soft: "#f8e7c4",
    petals: ["#f29a1d", "#f7c948", "#e4572e"], motif: "palace",
    price: { website: 1499, video: 999, pdf: 499, combo: 2499 }, mrp: { website: 2999, video: 1999, pdf: 999, combo: 4999 },
    canva: "",
  },
  blush: {
    id: "blush", name: "Blush Garden", tag: "CLASSIC",
    desc: "Soft blush florals, drifting rose petals and delicate gold linework.",
    bg1: "#f7e3df", bg2: "#efc9c3", primary: "#a8794a", accent: "#7f9a7a", text: "#4a3434", soft: "#fff8f4",
    petals: ["#e89aa6", "#f4c2c2", "#ffffff"], motif: "garden",
    price: { website: 1299, video: 899, pdf: 399, combo: 1999 }, mrp: { website: 2499, video: 1799, pdf: 799, combo: 3999 },
    canva: "",
  },
  temple: {
    id: "temple", name: "Temple Gold", tag: "SIGNATURE",
    desc: "South Indian gopuram, brass lamps, jasmine strings & kolam borders.",
    bg1: "#06291f", bg2: "#0f4c3a", primary: "#d4af37", accent: "#f5de8a", text: "#fff7e6", soft: "#fff3d6",
    petals: ["#ffffff", "#f5de8a", "#f29a1d"], motif: "temple",
    price: { website: 1499, video: 999, pdf: 499, combo: 2499 }, mrp: { website: 2999, video: 1999, pdf: 999, combo: 4999 },
    canva: "",
  },
};

const SAMPLE = {
  theme: "royal",
  groom: "Aarav", bride: "Meera",
  date: "2027-02-14", time: "19:00",
  blessing: "॥ श्री गणेशाय नमः ॥",
  family: "With the blessings of Smt. & Shri Sharma and Smt. & Shri Iyer",
  invite: "joyfully invite you and your family to celebrate the wedding of",
  venue: "The Grand Palace", city: "Jaipur, Rajasthan",
  map: "",
  story: "From a chance meeting to forever — we can't wait to celebrate with you!",
  phone: "",
  events: [
    { name: "Haldi & Mehendi", date: "2027-02-12", time: "11:00", place: "Palace Gardens" },
    { name: "Sangeet Night", date: "2027-02-13", time: "19:00", place: "Darbar Hall" },
    { name: "Wedding", date: "2027-02-14", time: "19:00", place: "The Grand Palace" },
    { name: "Reception", date: "2027-02-15", time: "20:00", place: "Royal Lawns" },
  ],
};

// ---- data <-> URL (so a customised invite is just a shareable link) ----
function encodeData(d) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(d)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function decodeData(s) {
  try {
    s = s.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(decodeURIComponent(escape(atob(s))));
  } catch (e) { return null; }
}
function fmtDate(iso, opts) {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-IN", opts || { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
function fmtTime(t) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const ap = h >= 12 ? "PM" : "AM";
  return ((h % 12) || 12) + (m ? ":" + String(m).padStart(2, "0") : "") + " " + ap + " onwards";
}
function esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
