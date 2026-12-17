/* EverWest Reggae Fest: form handler.
   Receives every website form and emails it to the festival inbox through Gmail.
   Needs three settings in Vercel (Project > Settings > Environment Variables):
     EMAIL_USER  the Gmail address that sends and receives (everwestreggaefest@gmail.com)
     EMAIL_PASS  the 16 letter Google app password for that Gmail
     EMAIL_TO    optional, where messages are delivered (defaults to EMAIL_USER)
*/
const nodemailer = require("nodemailer");

const MAX_FIELDS = 40;
const MAX_LEN = 5000;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_MAX = 12;
const hits = new Map(); // best effort, resets when the function restarts

function clean(v) {
  return String(v == null ? "" : v).replace(/\r/g, "").slice(0, MAX_LEN).trim();
}
function oneLine(v) {
  return clean(v).replace(/[\r\n]+/g, " ").slice(0, 200);
}
function allowedOrigin(req) {
  var src = req.headers.origin || req.headers.referer || "";
  if (!src) { return true; }
  try {
    var host = new URL(src).hostname.toLowerCase();
    return host === "everwestreggaefest.com" || host === "www.everwestreggaefest.com" || host.endsWith(".vercel.app") || host === "localhost";
  } catch (e) {
    return false;
  }
}
function rateLimited(ip) {
  var now = Date.now();
  var list = (hits.get(ip) || []).filter(function (t) { return now - t < RATE_WINDOW_MS; });
  list.push(now);
  hits.set(ip, list);
  return list.length > RATE_MAX;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  if (!allowedOrigin(req)) {
    return res.status(403).json({ ok: false, error: "Not allowed" });
  }

  var body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ ok: false, error: "Bad request" });
  }

  // Hidden trap field: real people leave it empty, bots fill it in. Pretend it worked.
  if (clean(body._gotcha)) {
    return res.status(200).json({ ok: true });
  }

  var ip = String((req.headers["x-forwarded-for"] || "")).split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) {
    return res.status(429).json({ ok: false, error: "Too many requests" });
  }

  var user = process.env.EMAIL_USER;
  var pass = process.env.EMAIL_PASS;
  var to = process.env.EMAIL_TO || user;
  if (!user || !pass) {
    console.error("EMAIL_USER or EMAIL_PASS is not set in Vercel");
    return res.status(500).json({ ok: false, error: "Mail is not set up" });
  }

  var keys = Object.keys(body).filter(function (k) { return k !== "_gotcha" && k !== "_subject"; });
  if (!keys.length || keys.length > MAX_FIELDS) {
    return res.status(400).json({ ok: false, error: "Bad request" });
  }

  var lines = [];
  keys.forEach(function (k) {
    var v = body[k];
    if (Array.isArray(v)) { v = v.map(clean).join(", "); } else { v = clean(v); }
    if (!v) { return; }
    lines.push(oneLine(k).replace(/_/g, " ") + ": " + v);
  });
  if (!lines.length) {
    return res.status(400).json({ ok: false, error: "Empty form" });
  }

  var subject = oneLine(body._subject) || "EverWest: New website form";
  var email = oneLine(body.email);
  var replyTo = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) ? email : undefined;

  var transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: user, pass: pass }
  });

  try {
    await transporter.sendMail({
      from: '"EverWest Website" <' + user + ">",
      to: to,
      replyTo: replyTo,
      subject: subject,
      text: lines.join("\n\n") + "\n\n--\nSent from the form on everwestreggaefest.com"
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Mail send failed:", err && err.message);
    return res.status(502).json({ ok: false, error: "Could not send" });
  }
};
