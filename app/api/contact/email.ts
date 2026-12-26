import fs from "fs/promises";
import path from "path";
import type { ProjectTypeOption } from "@/content";

type Inquiry = {
  name: string;
  email: string;
  category: ProjectTypeOption;
  message: string;
  receivedAt: string;
};

/* Same palette as the site. Mail clients need plain hex values. */
const VOID = "#02040b";
const PANEL = "#081022";
const STAR = "#eef3fb";
const ICE = "#a9ccf2";
const DAWN = "#ffb884";
const FONT = "'Mona Sans', 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const IMAGES = [
  { file: "email-horizon.jpg", contentId: "cosmosphyr-horizon" },
  { file: "logo-email.png", contentId: "cosmosphyr-logo" },
];

/** Inline images. A missing one is skipped so the message itself still goes out. */
export async function loadEmailImages() {
  const loaded = await Promise.all(
    IMAGES.map(async ({ file, contentId }) => {
      try {
        const content = await fs.readFile(path.join(process.cwd(), "public", file));
        return [{ filename: file, content, contentId }];
      } catch (error) {
        console.warn(`[Cosmosphyr Contact API] Could not load ${file} for the email:`, error);
        return [];
      }
    }),
  );
  return loaded.flat();
}

const stripTags = (value: string) => value.replace(/<[a-zA-Z/][^>]*>/g, "");

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

/** The inquiry, laid out as the same letter the visitor filled in on the site. */
export function buildInquiryEmail({ name, email, category, message, receivedAt }: Inquiry) {
  const plainName = (stripTags(name).trim() || name).replace(/\s+/g, " ");
  const plainMessage = stripTags(message);
  const topic = category === "Other" ? "something else" : category;
  const subject = `${plainName} needs help with ${topic}`;

  const safe = {
    name: escapeHtml(plainName),
    email: escapeHtml(email),
    topic: escapeHtml(topic),
    message: escapeHtml(plainMessage).replace(/\r?\n/g, "<br>"),
    preview: escapeHtml(plainMessage.replace(/\s+/g, " ").slice(0, 110)),
    receivedAt: escapeHtml(receivedAt),
  };
  const reply = `mailto:${escapeHtml(encodeURI(email))}?subject=${encodeURIComponent(`Your project with Cosmosphyr`)}`;
  const answer = (value: string) =>
    `<span style="color:${DAWN};border-bottom:2px solid #8a6349;">${value}</span>`;

  const text = [
    `Hello, I'm ${plainName}, and I need help with ${topic}.`,
    "",
    "Here is the idea:",
    plainMessage,
    "",
    `Write back to me at ${email}`,
    "",
    `Sent from the Cosmosphyr site, ${receivedAt}. Replying to this email answers ${plainName} directly.`,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>${escapeHtml(subject)}</title>
  <style>
    :root { color-scheme: dark; supported-color-schemes: dark; }
    @media (max-width: 520px) {
      .pad { padding-left: 24px !important; padding-right: 24px !important; }
      .letter { font-size: 22px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:${VOID};" bgcolor="${VOID}">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${safe.preview}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${VOID}" style="background-color:${VOID};">
    <tr>
      <td align="center" style="padding:0 0 40px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;font-family:${FONT};color:${STAR};">
          <tr>
            <td class="pad" style="padding:28px 40px 20px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding-right:10px;"><img src="cid:cosmosphyr-logo" width="36" height="36" alt="" style="display:block;border:0;"></td>
                  <td style="font-family:${FONT};font-size:18px;font-weight:600;letter-spacing:-0.02em;color:${STAR};">cosmosphyr</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="font-size:0;line-height:0;"><img src="cid:cosmosphyr-horizon" width="600" alt="" style="display:block;width:100%;max-width:600px;height:auto;border:0;"></td>
          </tr>
          <tr>
            <td class="pad letter" style="padding:32px 40px 0;font-family:${FONT};font-size:27px;line-height:1.5;font-weight:500;letter-spacing:-0.02em;color:${STAR};">
              Hello, I&#039;m ${answer(safe.name)}, and I need help with ${answer(safe.topic)}. Here is the idea:
            </td>
          </tr>
          <tr>
            <td class="pad" style="padding:22px 40px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td bgcolor="${PANEL}" style="background-color:${PANEL};border-radius:16px;padding:22px 24px;font-family:${FONT};font-size:17px;line-height:1.6;color:${STAR};word-break:break-word;">${safe.message}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="pad letter" style="padding:24px 40px 0;font-family:${FONT};font-size:27px;line-height:1.5;font-weight:500;letter-spacing:-0.02em;color:${STAR};word-break:break-word;">
              Write back to me at <a href="${reply}" style="color:${DAWN};text-decoration:none;border-bottom:2px solid #8a6349;">${safe.email}</a>
            </td>
          </tr>
          <tr>
            <td class="pad" style="padding:32px 40px 0;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td bgcolor="${DAWN}" style="background-color:${DAWN};border-radius:999px;">
                    <a href="${reply}" style="display:inline-block;padding:15px 28px;font-family:${FONT};font-size:16px;font-weight:600;color:#2a1206;text-decoration:none;">Reply to ${safe.name}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="pad" style="padding:36px 40px 0;font-family:${FONT};font-size:14px;line-height:1.6;color:${ICE};">
              Sent from the contact form on ${safe.receivedAt}.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
}
