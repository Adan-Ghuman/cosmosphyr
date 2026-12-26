"use client";

import { useId, useRef, type FormEvent } from "react";
import { projectTypeOptions } from "@/content";
import { BlankHints } from "./BlankHints";
import type { ContactFormValues } from "./types";
import { useContactForm } from "./useContactForm";

type Field = Exclude<keyof ContactFormValues, "botField">;
const ORDER: Field[] = ["name", "projectType", "message", "email"];
const BLANKS: Record<Field, string> = {
  name: "your name",
  projectType: "what you need help with",
  message: "the idea",
  email: "your email",
};

/** ["a", "b", "c"] becomes "a, b and c". */
const inWords = (items: string[]) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/** The contact form, written as a short letter with blanks to fill in. */
export function ContactSentence() {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const { values, errors, touched, status, statusMessage, handleChange, handleBlur, handleSubmit, resetForm } =
    useContactForm();
  const sending = status === "submitting";

  if (status === "success") {
    return (
      <div className="letter letter-sent" role="status">
        <p>Thank you, {values.name.trim() || "friend"}. Your message is on its way, and we&apos;ll write back soon.</p>
        <button type="button" className="button button-line" onClick={resetForm}>
          <span>Write another</span>
        </button>
      </div>
    );
  }

  const field = (name: Field) => ({
    id: `${id}-${name}`,
    name,
    value: values[name],
    disabled: sending,
    required: true,
    "aria-invalid": Boolean(touched[name] && errors[name]),
    "aria-describedby": touched[name] && errors[name] ? `${id}-help` : undefined,
    onBlur: () => handleBlur(name),
    onChange: (event: { target: { value: string } }) => handleChange(name, event.target.value),
  });

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    await handleSubmit(event);
    requestAnimationFrame(() => {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
    });
  };

  const problems = ORDER.filter((name) => touched[name] && errors[name]);
  const blank = problems.filter((name) => values[name].trim() === "");
  const wrong = problems.filter((name) => values[name].trim() !== "");
  const help =
    status === "error"
      ? statusMessage
      : blank.length === ORDER.length
        ? "Fill in the glowing blanks and it's ready to go."
        : blank.length > 0
          ? `Almost there. We still need ${inWords(blank.map((name) => BLANKS[name]))}.`
          : wrong.length > 0
            ? errors[wrong[0]]
            : "";

  return (
    <form ref={formRef} className="letter" noValidate onSubmit={submit}>
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`${id}-bot`}>Leave this field empty</label>
        <input
          id={`${id}-bot`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.botField}
          onChange={(event) => handleChange("botField", event.target.value)}
        />
      </div>

      <div className="letter-text">
        <span>Hello, I&apos;m </span>
        <input {...field("name")} aria-label="Your name" type="text" autoComplete="name" placeholder="your name" maxLength={80} />
        <span>, and I need help with </span>
        <select {...field("projectType")} aria-label="Kind of project" data-empty={!values.projectType}>
          <option value="" disabled>
            pick one
          </option>
          {projectTypeOptions.map((option) => (
            <option key={option} value={option}>
              {option === "Other" ? "something else" : option}
            </option>
          ))}
        </select>
        <span>. Here is the idea: </span>
        <textarea {...field("message")} aria-label="Your idea" rows={1} maxLength={2000} placeholder="a few lines is plenty" />
        <span className="letter-close">
          Write back to me at{" "}
          <input {...field("email")} aria-label="Your email" type="email" autoComplete="email" inputMode="email" placeholder="you@company.com" />
        </span>
        <BlankHints />
      </div>

      <div className="letter-foot">
        <button type="submit" className="button button-dawn" disabled={sending} aria-busy={sending}>
          <span>{sending ? "Sending" : "Send it"}</span>
        </button>
        <p id={`${id}-help`} className="letter-help" aria-live="polite" data-shown={Boolean(help)}>
          {help}
        </p>
      </div>
    </form>
  );
}
