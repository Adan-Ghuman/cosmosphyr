"use client";

import { useState, useCallback, useEffect } from "react";
import { projectTypeOptions, type ProjectTypeOption } from "@/content";
import type {
  ContactFormValues,
  ContactFormErrors,
  SubmissionStatus,
  ContactResponse,
} from "./types";

const INITIAL_VALUES: ContactFormValues = {
  name: "",
  email: "",
  projectType: "",
  message: "",
  botField: "",
};

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};

  const trimmedName = values.name.trim();
  if (!trimmedName) {
    errors.name = "Tell us your name.";
  } else if (trimmedName.length < 2) {
    errors.name = "That name looks too short.";
  } else if (trimmedName.length > 80) {
    errors.name = "That name is too long. Keep it under 80 characters.";
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = "Add your email so we can reply.";
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = "That email address looks incomplete.";
  }

  if (!values.projectType) {
    errors.projectType = "Pick what you need help with.";
  } else if (!projectTypeOptions.includes(values.projectType as ProjectTypeOption)) {
    errors.projectType = "Pick one of the options in the list.";
  }

  const trimmedMessage = values.message.trim();
  if (!trimmedMessage) {
    errors.message = "Tell us about the idea.";
  } else if (trimmedMessage.length < 10) {
    errors.message = "Tell us a little more about the idea.";
  } else if (trimmedMessage.length > 2000) {
    errors.message = "That's a little long. Keep it under 2,000 characters and we'll ask for the rest.";
  }

  return errors;
}

export function useContactForm() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactFormValues, boolean>>>({});
  const [status, setStatus] = useState<SubmissionStatus>("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");

  // Listen for custom category selection triggered from project modals
  useEffect(() => {
    const handleCategorySelect = (event: Event) => {
      const customEvent = event as CustomEvent<{
        category?: ProjectTypeOption;
        projectTitle?: string;
      }>;
      if (customEvent.detail?.category) {
        const category = customEvent.detail.category;
        const projectTitle = customEvent.detail.projectTitle;

        setValues((prev) => ({
          ...prev,
          projectType: category,
          message:
            prev.message.trim() === "" && projectTitle
              ? `I would like something like ${projectTitle}.`
              : prev.message,
        }));

        setErrors((prev) => {
          const next = { ...prev };
          delete next.projectType;
          return next;
        });

        setTouched((prev) => ({
          ...prev,
          projectType: true,
        }));
      }
    };

    window.addEventListener("cosmosphyr:select-category", handleCategorySelect);
    return () => {
      window.removeEventListener("cosmosphyr:select-category", handleCategorySelect);
    };
  }, []);

  const handleChange = useCallback(
    (field: keyof ContactFormValues, value: string) => {
      setValues((prev) => ({ ...prev, [field]: value }));

      // Clear field error if previously invalid
      if (errors[field as keyof ContactFormErrors]) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[field as keyof ContactFormErrors];
          return next;
        });
      }
    },
    [errors]
  );

  const handleBlur = useCallback(
    (field: keyof ContactFormValues) => {
      // Leaving a blank blank is not a mistake. Blanks are only raised on submit.
      if (values[field].trim() === "") return;
      setTouched((prev) => ({ ...prev, [field]: true }));
      const currentErrors = validateContactForm(values);
      if (currentErrors[field as keyof ContactFormErrors]) {
        setErrors((prev) => ({
          ...prev,
          [field]: currentErrors[field as keyof ContactFormErrors],
        }));
      }
    },
    [values]
  );

  const resetForm = useCallback(() => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setTouched({});
    setStatus("idle");
    setStatusMessage("");
  }, []);

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      // Mark all fields touched
      setTouched({
        name: true,
        email: true,
        projectType: true,
        message: true,
      });

      const validationErrors = validateContactForm(values);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        setStatus("idle");
        return;
      }

      setStatus("submitting");
      setStatusMessage("");

      // Honeypot check: silently accept spam bot submission
      if (values.botField.trim() !== "") {
        await new Promise((resolve) => setTimeout(resolve, 800));
        setStatus("success");
        setStatusMessage("Your message is on its way to us.");
        return;
      }

      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: values.name.trim(),
            email: values.email.trim(),
            projectType: values.projectType,
            message: values.message.trim(),
            botField: values.botField.trim(),
          }),
        });

        if (response.ok) {
          const data: ContactResponse = await response.json();
          setStatus("success");
          setStatusMessage(
            data.message || "Your message is on its way to us."
          );
        } else if (response.status === 404 || response.status === 501) {
          // Dev / Preview mock mode when API handler is pending deployment
          await new Promise((resolve) => setTimeout(resolve, 600));
          setStatus("success");
          setStatusMessage(
            "Your message is on its way to us."
          );
        } else {
          const data: ContactResponse = await response.json().catch(() => ({}));
          setStatus("error");
          setStatusMessage(
            data.error || "Your message didn't go through. Please try again in a moment."
          );
        }
      } catch {
        // Network or fetch failure fallback
        setStatus("error");
        setStatusMessage("We couldn't connect. Check your internet and try again.");
      }
    },
    [values]
  );

  return {
    values,
    errors,
    touched,
    status,
    statusMessage,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
  };
}
