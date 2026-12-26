"use client";

import { useId, useRef, type FormEvent } from "react";
import { projectTypeOptions } from "@/content";
import type { ContactFormValues } from "./types";
import { useContactForm } from "./useContactForm";

type Field = Exclude<keyof ContactFormValues, "botField">;
const ORDER: Field[] = ["name", "projectType", "message", "email"];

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
        <p>Thank you, {values.name.trim() || "friend"}. Your message is on its way to us.</p>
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
    "aria-describedby": touched[name] && errors[name] ? `${id}-${name}-error` : undefined,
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
      </div>

      <div className="letter-foot">
        <button type="submit" className="button button-dawn" disabled={sending} aria-busy={sending}>
          <span>{sending ? "Sending" : "Send it"}</span>
        </button>
        <div className="letter-errors" aria-live="polite">
          {status === "error" && <p>{statusMessage}</p>}
          {problems.map((name) => (
            <p key={name} id={`${id}-${name}-error`}>
              {errors[name]}
            </p>
          ))}
        </div>
      </div>
    </form>
  );
}
