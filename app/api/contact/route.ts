import { NextResponse } from "next/server";
import { Resend } from "resend";
import { projectTypeOptions, type ProjectTypeOption } from "@/content";
import { buildInquiryEmail, loadEmailImages } from "./email";

// Best-effort in-memory rate limiter for serverless environments (5 submissions / 10 minutes per IP)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();

  // Prune expired entries if the cache grows
  if (rateLimitMap.size > 500) {
    for (const [key, val] of rateLimitMap.entries()) {
      if (now > val.resetAt) {
        rateLimitMap.delete(key);
      }
    }
  }

  const entry = rateLimitMap.get(ip);

  // Clean expired entry
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return true;
  }

  entry.count += 1;
  return false;
}

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export async function POST(req: Request) {
  try {
    // 1. IP extraction & rate limiting
    const forwardedHeader = req.headers.get("x-forwarded-for");
    const ip = forwardedHeader ? forwardedHeader.split(",")[0].trim() : "127.0.0.1";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        {
          success: false,
          error: "That's a lot of messages in a short time. Please wait ten minutes and try again.",
        },
        { status: 429 }
      );
    }

    // 2. Parse payload safely
    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "We couldn't read that message. Please try again." },
        { status: 400 }
      );
    }

    const { name, email, projectType, message, botField } = body;

    // 3. Silent Honeypot Acceptance (trap bots without alerting them)
    if (typeof botField === "string" && botField.trim() !== "") {
      await new Promise((resolve) => setTimeout(resolve, 600));
      return NextResponse.json({
        success: true,
        message: "Your message is on its way to us.",
      });
    }

    // 4. Server-side Field Validation & Sanitization
    const trimmedName = typeof name === "string" ? name.trim() : "";
    const trimmedEmail = typeof email === "string" ? email.trim() : "";
    const trimmedMessage = typeof message === "string" ? message.trim() : "";
    const selectedCategory = typeof projectType === "string" ? (projectType.trim() as ProjectTypeOption) : "";

    if (!trimmedName || trimmedName.length < 2 || trimmedName.length > 80) {
      return NextResponse.json(
        { success: false, error: "Add your name, between 2 and 80 characters." },
        { status: 400 }
      );
    }

    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      return NextResponse.json(
        { success: false, error: "That email address looks incomplete." },
        { status: 400 }
      );
    }

    if (!selectedCategory || !projectTypeOptions.includes(selectedCategory)) {
      return NextResponse.json(
        { success: false, error: "Pick what you need help with." },
        { status: 400 }
      );
    }

    if (!trimmedMessage || trimmedMessage.length < 10 || trimmedMessage.length > 2000) {
      return NextResponse.json(
        { success: false, error: "Tell us about the idea in 10 to 2,000 characters." },
        { status: 400 }
      );
    }

    // 5. Environment & Credentials Verification
    const apiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL || "adanghuman23@gmail.com";
    const fromEmail = process.env.CONTACT_FROM_EMAIL || "contact@cosmosphyr.tech";

    if (!apiKey || !toEmail) {
      // Never tell a real visitor their message was sent when it can't be.
      if (process.env.NODE_ENV === "production") {
        console.error("[Cosmosphyr Contact API] RESEND_API_KEY is missing, so messages cannot be sent.");
        return NextResponse.json(
          { success: false, error: "Your message didn't go through. Please try again in a moment." },
          { status: 503 }
        );
      }

      // Local development works without a key
      console.warn(
        "[Cosmosphyr Contact API] Missing RESEND_API_KEY or CONTACT_TO_EMAIL in environment. Logging submission in development mode:",
        { name: trimmedName, email: trimmedEmail, projectType: selectedCategory, messageLength: trimmedMessage.length }
      );

      return NextResponse.json({
        success: true,
        message: "Your message is on its way to us.",
      });
    }

    // 6. Dispatch Email via Resend SDK
    const resend = new Resend(apiKey);
    const dateFormatted = new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
      timeZoneName: "short",
    }).format(new Date());

    const fromAddress = fromEmail.includes("<")
      ? fromEmail
      : `Cosmosphyr <${fromEmail}>`;

    const { error: resendError } = await resend.emails.send({
      from: fromAddress,
      to: [toEmail],
      replyTo: trimmedEmail,
      ...buildInquiryEmail({
        name: trimmedName,
        email: trimmedEmail,
        category: selectedCategory,
        message: trimmedMessage,
        receivedAt: dateFormatted,
      }),
      attachments: await loadEmailImages(),
    });

    if (resendError) {
      console.error("[Cosmosphyr Contact API] Resend dispatch error:", resendError);
      return NextResponse.json(
        {
          success: false,
          error: "Your message didn't go through. Please try again in a moment.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Your message is on its way to us.",
    });
  } catch (error) {
    console.error("[Cosmosphyr Contact API] Unexpected error handling request:", error);
    return NextResponse.json(
      { success: false, error: "Something went wrong on our side. Please try again in a moment." },
      { status: 500 }
    );
  }
}
