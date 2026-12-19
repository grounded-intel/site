/**
 * Contact form relay for grounded-intelligence.eu, deployed as a Google Apps Script web app.
 * The website posts the form as JSON (Content-Type text/plain, to avoid a CORS preflight).
 * The script checks the data and sends it by e-mail to the office address.
 *
 * Optional script properties (Project settings → Script properties):
 *   RECIPIENT     address that gets the messages (default: office@grounded-intelligence.eu)
 *   MAX_PER_HOUR  maximum messages per hour (default: 20)
 *
 * Deployment: see README.md, section "Contact form".
 */

const SITE = "grounded-intelligence.eu";
const DEFAULT_RECIPIENT = "office@grounded-intelligence.eu";
const MESSAGE_MIN = 20;
const MESSAGE_MAX = 5000;
const FIELD_MAX = 200;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (str(data.website)) return json({ success: true }); // Honeypot: pretend success, send nothing.
    const error = validate(data);
    if (error) return json({ success: false, error: error });
    if (!takeRateLimitSlot()) return json({ success: false, error: "rate_limited" });
    MailApp.sendEmail({
      to: recipient(),
      replyTo: str(data.email),
      name: SITE + " contact form",
      subject: subjectOf(data),
      body: bodyOf(data),
    });
    return json({ success: true });
  } catch (_err) {
    return json({ success: false, error: "server_error" });
  }
}

/** Health check: open the /exec URL in a browser. */
function doGet() {
  return json({ success: true, service: "contact-relay" });
}

function str(value) {
  return typeof value === "string" ? value.trim() : "";
}

function oneLine(value) {
  return str(value)
    .replace(/[\r\n]+/g, " ")
    .slice(0, FIELD_MAX);
}

function validate(data) {
  const name = str(data.name);
  const email = str(data.email);
  const message = str(data.message);
  if (name.length < 2 || name.length > FIELD_MAX) return "invalid_name";
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return "invalid_email";
  if (message.length < MESSAGE_MIN || message.length > MESSAGE_MAX) return "invalid_message";
  if (str(data.company).length > FIELD_MAX || str(data.topic).length > FIELD_MAX) return "invalid_field";
  return null;
}

function subjectOf(data) {
  return "[" + SITE + "] " + (oneLine(data.topic) || "General enquiry") + ": " + oneLine(data.name);
}

function bodyOf(data) {
  return [
    "Name:     " + oneLine(data.name),
    "E-mail:   " + oneLine(data.email),
    "Company:  " + (oneLine(data.company) || "—"),
    "Topic:    " + (oneLine(data.topic) || "General enquiry"),
    "Language: " + (oneLine(data.language) || "—"),
    "",
    str(data.message),
    "",
    "— Sent from the contact form on " + SITE + ". Reply to this e-mail to answer the sender.",
  ].join("\n");
}

function recipient() {
  const configured = PropertiesService.getScriptProperties().getProperty("RECIPIENT");
  return configured || DEFAULT_RECIPIENT;
}

/** Simple global limit per clock hour, so a bot cannot use up the daily mail quota. */
function takeRateLimitSlot() {
  const max = Number(PropertiesService.getScriptProperties().getProperty("MAX_PER_HOUR")) || 20;
  const cache = CacheService.getScriptCache();
  const key = "count-" + Math.floor(Date.now() / 3600000);
  const count = Number(cache.get(key) || 0);
  if (count >= max) return false;
  cache.put(key, String(count + 1), 3600);
  return true;
}

function json(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
