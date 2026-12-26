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

/*
 * Light is written inline, because some mail apps (Gmail among them) ignore
 * dark mode styles. The dark set is applied by the classes in the style block.
 */
const LIGHT = { page: "#eef3fb", card: "#ffffff", line: "#d5e0f0", panel: "#f1f6fd", text: "#0a1a3a", soft: "#4a5b7c", link: "#2450b8" };
const DARK: typeof LIGHT = { page: "#02040b", card: "#081022", line: "#1b2a4a", panel: "#101c36", text: "#eef3fb", soft: "#a9ccf2", link: "#a9ccf2" };
const COBALT = "#2f63d6";
const FONT = "'Mona Sans', 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const IMAGES = [{ file: "logo-email.png", contentId: "cosmosphyr-logo" }];

/** The dark rules. Outlook on the web marks dark mode with attributes, everyone else with a media query. */
const darkRules = (text = "", fill = text) => `
      ${fill}.page { background-color: ${DARK.page} !important; }
      ${fill}.card { background-color: ${DARK.card} !important; border-color: ${DARK.line} !important; }
      ${fill}.panel { background-color: ${DARK.panel} !important; }
      ${text}.text { color: ${DARK.text} !important; }
      ${text}.soft { color: ${DARK.soft} !important; }
      ${text}.link { color: ${DARK.link} !important; }`;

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

/** The inquiry: who it is, what they need, their message, and one button to answer. */
export function buildInquiryEmail({ name, email, category, message, receivedAt }: Inquiry) {
  const plainName = (stripTags(name).trim() || name).replace(/\s+/g, " ");
  const plainMessage = stripTags(message);
  const topic = category === "Other" ? "something else" : category;
  const subject = `${plainName} needs help with ${topic}`;

  const safe = {
    name: escapeHtml(plainName),
    email: escapeHtml(email),
    topic: escapeHtml(topic).replace(" &amp; ", "&nbsp;&amp;&nbsp;"),
    message: escapeHtml(plainMessage).replace(/\r?\n/g, "<br>"),
    preview: escapeHtml(plainMessage.replace(/\s+/g, " ").slice(0, 110)),
    receivedAt: escapeHtml(receivedAt),
  };
  const reply = `mailto:${escapeHtml(encodeURI(email))}?subject=${encodeURIComponent(`Your project with Cosmosphyr`)}`;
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
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>${escapeHtml(subject)}</title>
  <style>
    @media (max-width: 520px) {
      .outer { padding: 16px 12px 32px !important; }
      .pad { padding-left: 22px !important; padding-right: 22px !important; }
      .title { font-size: 23px !important; }
    }
  </style>
  <style>
    :root { color-scheme: light dark; supported-color-schemes: light dark; }
    @media (prefers-color-scheme: dark) {${darkRules()}
    }
  </style>
  <style>${darkRules("[data-ogsc] ", "[data-ogsb] ")}
  </style>
</head>
<body class="page" style="margin:0;padding:0;background-color:${LIGHT.page};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${safe.preview}</div>
  <table role="presentation" class="page" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${LIGHT.page};">
    <tr>
      <td class="outer" align="center" style="padding:36px 16px 48px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px;">
          <tr>
            <td style="padding:0 0 18px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding-right:12px;"><img src="cid:cosmosphyr-logo" width="40" height="40" alt="" style="display:block;border:0;"></td>
                  <td class="text" style="font-family:${FONT};font-size:18px;font-weight:600;letter-spacing:-0.02em;color:${LIGHT.text};">cosmosphyr</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="card" style="background-color:${LIGHT.card};border:1px solid ${LIGHT.line};border-radius:20px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td class="pad title text" style="padding:34px 36px 0;font-family:${FONT};font-size:27px;line-height:1.3;font-weight:600;letter-spacing:-0.02em;color:${LIGHT.text};word-break:break-word;">
                    ${safe.name} needs help with ${safe.topic}
                  </td>
                </tr>
                <tr>
                  <td class="pad" style="padding:22px 36px 0;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td class="panel text" style="background-color:${LIGHT.panel};border-radius:14px;padding:20px 22px;font-family:${FONT};font-size:17px;line-height:1.6;color:${LIGHT.text};word-break:break-word;">${safe.message}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td class="pad soft" style="padding:22px 36px 0;font-family:${FONT};font-size:16px;line-height:1.6;color:${LIGHT.soft};word-break:break-word;">
                    Their email: <a class="link" href="${reply}" style="color:${LIGHT.link};font-weight:600;text-decoration:underline;">${safe.email}</a>
                  </td>
                </tr>
                <tr>
                  <td class="pad" style="padding:24px 36px 36px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td bgcolor="${COBALT}" style="background-color:${COBALT};border-radius:999px;">
                          <a href="${reply}" style="display:inline-block;padding:14px 28px;font-family:${FONT};font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;">Reply to ${safe.name}</a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="soft" style="padding:18px 4px 0;font-family:${FONT};font-size:14px;line-height:1.6;color:${LIGHT.soft};">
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
