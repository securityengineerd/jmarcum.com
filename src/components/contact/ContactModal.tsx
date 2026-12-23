"use client";

/**
 * Contact form modal.
 *
 * Any "Email" trigger on the site (homepage contact section, /career, footer)
 * calls openContact() from useContactModal(); the single <ContactModal /> is
 * mounted once by <ContactProvider> in the root layout.
 *
 * The form POSTs JSON to NEXT_PUBLIC_CONTACT_ENDPOINT (default "/api/contact",
 * same origin, served by the Cloudflare Worker in workers/contact/). Joshua's
 * email address never appears in the page or the client bundle.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type FormEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "@once-ui-system/core";

type ContactContextValue = { openContact: () => void };

const ContactContext = createContext<ContactContextValue | null>(null);

export function useContactModal(): ContactContextValue {
  const ctx = useContext(ContactContext);
  if (!ctx) throw new Error("useContactModal must be used inside <ContactProvider>");
  return ctx;
}

export function ContactProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);

  const openContact = useCallback(() => {
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    // Return focus to the button that opened the dialog.
    requestAnimationFrame(() => openerRef.current?.focus());
  }, []);

  return (
    <ContactContext.Provider value={{ openContact }}>
      {children}
      {open && <ContactModal onClose={close} />}
    </ContactContext.Provider>
  );
}

type TriggerProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Visual style: "link" (contact meta line), "pill" (career buttons) or "icon" (footer). */
  look?: "link" | "pill" | "pill-ghost" | "icon";
};

/** Button that opens the contact modal. Renders the label "Email" by default. */
export function EmailTrigger({ look = "link", className, children, ...rest }: TriggerProps) {
  const { openContact } = useContactModal();
  const cls = [
    look === "link" ? "cy-contact-email-trigger" : "",
    look === "pill" ? "cy-pill cy-pill-solid" : "",
    look === "pill-ghost" ? "cy-pill cy-pill-ghost" : "",
    look === "icon" ? "cy-footer-email-trigger" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <button type="button" className={cls} onClick={openContact} aria-haspopup="dialog" {...rest}>
      {children ?? (
        <>
          {look !== "icon" && <Icon name="email" size="xs" />}
          Email
        </>
      )}
    </button>
  );
}

const LIMITS = { name: 100, email: 254, subject: 150, message: 5000 };
const EMAIL_RE = /^[^\s@<>"'(),;:\\]+@[^\s@<>"'(),;:\\]+\.[^\s@<>"'(),;:\\]{2,}$/;
const ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || "/api/contact";

type Status = "idle" | "sending" | "sent" | "error";
type Errors = Partial<Record<"name" | "email" | "subject" | "message", string>>;

function ContactModal({ onClose }: { onClose: () => void }) {
  const id = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => setMounted(true), []);

  // Lock page scroll while open, focus the first field, Escape closes,
  // and Tab is trapped inside the dialog.
  useEffect(() => {
    if (!mounted) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    firstFieldRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const visible = Array.from(focusable).filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (visible.length === 0) return;
      const first = visible[0];
      const last = visible[visible.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mounted, onClose]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      subject: String(data.get("subject") ?? "").trim(),
      message: String(data.get("message") ?? "").trim(),
      website: String(data.get("website") ?? ""), // honeypot
    };

    const next: Errors = {};
    if (!payload.name) next.name = "Please enter your name.";
    else if (payload.name.length > LIMITS.name) next.name = "Name is too long.";
    if (!payload.email) next.email = "Please enter your email address.";
    else if (!EMAIL_RE.test(payload.email) || payload.email.length > LIMITS.email)
      next.email = "Please enter a valid email address.";
    if (payload.subject.length > LIMITS.subject) next.subject = "Subject is too long.";
    if (!payload.message) next.message = "Please enter a message.";
    else if (payload.message.length > LIMITS.message) next.message = "Message is too long (5,000 characters max).";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      const firstBad = (["name", "email", "subject", "message"] as const).find((k) => next[k]);
      if (firstBad) (form.elements.namedItem(firstBad) as HTMLElement | null)?.focus();
      return;
    }

    setStatus("sending");
    setErrorMessage("");
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        let detail = "";
        try {
          detail = ((await res.json()) as { error?: string }).error ?? "";
        } catch {
          /* non-JSON error body */
        }
        throw new Error(detail || "Something went wrong. Please try again later or reach out on LinkedIn.");
      }
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error && err.message && !(err instanceof TypeError)
          ? err.message
          : "Couldn't send your message. Check your connection and try again, or reach out on LinkedIn.",
      );
    }
  }

  if (!mounted) return null;

  return createPortal(
    <div
      className="cy-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="cy-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={id + "-title"}
        aria-describedby={id + "-desc"}
      >
        <button type="button" className="cy-modal-close" onClick={onClose} aria-label="Close contact form">
          <span aria-hidden="true">×</span>
        </button>
        <p className="section-kicker">Contact</p>
        <h2 id={id + "-title"} className="font-display metal-text cy-modal-title">
          Email Joshua
        </h2>

        {status === "sent" ? (
          <div className="cy-modal-success" role="status">
            <p id={id + "-desc"}>Thanks — your message was sent. I’ll get back to you soon.</p>
            <button type="button" className="cy-pill cy-pill-solid" onClick={onClose}>
              Close
            </button>
          </div>
        ) : (
          <>
            <p id={id + "-desc"} className="cy-modal-desc">
              Send a message and it goes straight to my inbox. Your email is only used to reply.
            </p>
            <form className="cy-modal-form" onSubmit={onSubmit} noValidate>
              <div className="cy-field">
                <label htmlFor={id + "-name"}>Name</label>
                <input
                  ref={firstFieldRef}
                  id={id + "-name"}
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={LIMITS.name}
                  required
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={errors.name ? id + "-name-err" : undefined}
                />
                {errors.name && (
                  <p className="cy-field-error" id={id + "-name-err"}>
                    {errors.name}
                  </p>
                )}
              </div>
              <div className="cy-field">
                <label htmlFor={id + "-email"}>Email</label>
                <input
                  id={id + "-email"}
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  maxLength={LIMITS.email}
                  required
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={errors.email ? id + "-email-err" : undefined}
                />
                {errors.email && (
                  <p className="cy-field-error" id={id + "-email-err"}>
                    {errors.email}
                  </p>
                )}
              </div>
              <div className="cy-field">
                <label htmlFor={id + "-subject"}>
                  Subject <span className="cy-field-optional">(optional)</span>
                </label>
                <input
                  id={id + "-subject"}
                  name="subject"
                  type="text"
                  maxLength={LIMITS.subject}
                  aria-invalid={errors.subject ? true : undefined}
                  aria-describedby={errors.subject ? id + "-subject-err" : undefined}
                />
                {errors.subject && (
                  <p className="cy-field-error" id={id + "-subject-err"}>
                    {errors.subject}
                  </p>
                )}
              </div>
              <div className="cy-field">
                <label htmlFor={id + "-message"}>Message</label>
                <textarea
                  id={id + "-message"}
                  name="message"
                  rows={6}
                  maxLength={LIMITS.message}
                  required
                  aria-invalid={errors.message ? true : undefined}
                  aria-describedby={errors.message ? id + "-message-err" : undefined}
                />
                {errors.message && (
                  <p className="cy-field-error" id={id + "-message-err"}>
                    {errors.message}
                  </p>
                )}
              </div>

              {/* Honeypot: hidden from people and assistive tech; bots that fill it are dropped. */}
              <div className="cy-hp" aria-hidden="true">
                <label htmlFor={id + "-website"}>Website</label>
                <input
                  id={id + "-website"}
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  defaultValue=""
                />
              </div>

              {status === "error" && (
                <p className="cy-modal-error" role="alert">
                  {errorMessage}
                </p>
              )}

              <div className="cy-modal-actions">
                <button type="submit" className="cy-pill cy-pill-solid" disabled={status === "sending"}>
                  {status === "sending" ? "Sending…" : "Send message"}
                </button>
                <button type="button" className="cy-pill cy-pill-ghost" onClick={onClose}>
                  Cancel
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
