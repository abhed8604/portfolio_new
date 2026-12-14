import { CHAPTERS } from '../config/chapters';
import { PROFILE } from '../data/portfolio';
import {
  alertIcon,
  checkIcon,
  copyIcon,
  mailIcon,
  socialIcon,
} from './icons';

export interface ContactSectionOptions {
  readonly onSignalSuccess?: () => void;
  readonly onBackToTop?: () => void;
}

export interface ContactSectionHandle {
  readonly element: HTMLElement;
  readonly dispose: () => void;
}

export function createContactSection(
  options: ContactSectionOptions = {},
): ContactSectionHandle {
  const { onSignalSuccess, onBackToTop } = options;

  const contactSection = document.createElement('section');
  contactSection.id = CHAPTERS[4].sectionId;
  contactSection.dataset.chapter = '4';
  contactSection.style.setProperty('--reveal-index', '3');
  contactSection.className =
    'short-laptop-section reveal-section pt-16 pb-32 md:pb-28 lg:pt-20 lg:pb-28';

  const contactBody = document.createElement('div');
  contactBody.dataset.chapterBody = '';

  const headingWrap = document.createElement('div');
  headingWrap.className = 'section-hdr mb-4';
  const cap = document.createElement('p');
  cap.className =
    'accent-warm-text hero-copy-shadow font-mono text-xs font-medium tracking-[0.14em] uppercase';
  cap.textContent = CHAPTERS[4].eyebrow;
  const h2 = document.createElement('h2');
  h2.className =
    'font-display type-h2 hero-copy-shadow ink-primary mt-1.5 font-semibold tracking-tight [text-wrap:balance]';
  h2.textContent = 'Get in Touch';
  headingWrap.append(cap, h2);
  contactBody.append(headingWrap);

  const contactCard = document.createElement('div');
  contactCard.className = 'surface-card short-laptop-card rounded-xl p-4 sm:p-5';

  const introLine = document.createElement('p');
  introLine.className = 'ink-secondary text-sm leading-relaxed';
  introLine.textContent =
    'Open to full-time Data Analyst, BI, and ML roles. Reach out directly by email or send a message below.';

  // Compact dark-surface email bar (email on left, inline Copy on right) + 2-col social row
  const actionStack = document.createElement('div');
  actionStack.className = 'dotted-brass-divider mt-3.5 space-y-2 pb-3.5';

  const emailBar = document.createElement('div');
  emailBar.className =
    'flex min-h-11 items-center justify-between gap-2 rounded-lg border border-[rgba(226,185,111,0.28)] bg-white/[0.04] px-3 py-1.5';

  const emailLink = document.createElement('a');
  emailLink.href = `mailto:${PROFILE.email}`;
  emailLink.className =
    'ink-primary tactile-press inline-flex min-w-0 items-center gap-2 truncate font-mono text-xs font-medium transition-colors hover:text-[#E2B96F] sm:text-sm';
  emailLink.append(
    mailIcon('accent-warm-text h-4 w-4 shrink-0'),
    document.createTextNode(PROFILE.email),
  );

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.setAttribute('aria-label', `Copy email address ${PROFILE.email}`);
  copyBtn.className =
    'ink-primary tactile-press inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[rgba(244,240,230,0.18)] bg-white/5 px-2.5 font-mono text-xs font-medium whitespace-nowrap transition-colors hover:border-[rgba(226,185,111,0.55)] hover:bg-white/10';
  const copySvg = copyIcon('accent-warm-text h-3.5 w-3.5 shrink-0');
  const checkSvg = checkIcon('accent-text h-3.5 w-3.5 shrink-0');
  const copyText = document.createElement('span');
  copyText.textContent = 'Copy';
  copyBtn.append(copySvg, copyText);

  emailBar.append(emailLink, copyBtn);

  const copyStatus = document.createElement('p');
  copyStatus.setAttribute('aria-live', 'polite');
  copyStatus.className = 'accent-text min-h-4 font-mono text-xs empty:hidden';

  let copyTimer: number | null = null;
  copyBtn.addEventListener('click', () => {
    const announceCopied = () => {
      if (copyTimer !== null) {
        window.clearTimeout(copyTimer);
      }
      copyText.textContent = 'Copied';
      copyBtn.replaceChildren(checkSvg, copyText);
      copyStatus.textContent = `Copied ${PROFILE.email} to clipboard.`;
      copyTimer = window.setTimeout(() => {
        copyTimer = null;
        copyText.textContent = 'Copy';
        copyBtn.replaceChildren(copySvg, copyText);
        if (copyStatus.textContent?.startsWith('Copied')) {
          copyStatus.textContent = '';
        }
      }, 2000);
    };

    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(PROFILE.email).then(announceCopied).catch(announceCopied);
    } else {
      announceCopied();
    }
  });

  const utilityGrid = document.createElement('div');
  utilityGrid.className = 'grid grid-cols-2 gap-2';

  for (const s of PROFILE.socials) {
    const a = document.createElement('a');
    a.href = s.href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.className =
      'ink-primary tactile-press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-[rgba(244,240,230,0.16)] bg-white/[0.04] px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors hover:border-[rgba(226,185,111,0.55)] hover:bg-white/[0.08]';
    a.append(
      socialIcon(s.id, 'accent-warm-text h-3.5 w-3.5 shrink-0'),
      document.createTextNode(`${s.label} ↗`),
    );
    utilityGrid.append(a);
  }

  const trustNote = document.createElement('p');
  trustNote.className = 'ink-secondary pt-0.5 font-mono text-xs';
  trustNote.textContent =
    'Typically replies within 24 hours · Based in India, open to relocation/remote';

  actionStack.append(emailBar, copyStatus, utilityGrid, trustNote);

  const form = document.createElement('form');
  form.noValidate = true;
  form.className = 'mt-3.5 space-y-3';

  const honeypot = document.createElement('input');
  honeypot.type = 'text';
  honeypot.name = 'website';
  honeypot.tabIndex = -1;
  honeypot.autocomplete = 'off';
  honeypot.setAttribute('aria-hidden', 'true');
  honeypot.className = 'visually-hidden pointer-events-none';

  const makeField = (opts: {
    id: string;
    name: string;
    label: string;
    type?: 'text' | 'email';
    autocomplete: string;
    placeholder: string;
    errorText: string;
    isTextarea?: boolean;
    minLength?: number;
  }) => {
    const wrap = document.createElement('div');
    wrap.className = 'flex flex-col gap-1.5';

    const label = document.createElement('label');
    label.htmlFor = opts.id;
    label.className = 'ink-primary text-xs font-semibold tracking-wide';
    label.textContent = opts.label;

    const control = opts.isTextarea
      ? document.createElement('textarea')
      : document.createElement('input');
    control.id = opts.id;
    control.name = opts.name;
    control.placeholder = opts.placeholder;
    control.required = true;
    control.setAttribute('autocomplete', opts.autocomplete);
    control.setAttribute('aria-invalid', 'false');
    control.dataset.error = `${opts.id}-error`;

    if (control instanceof HTMLInputElement) {
      control.type = opts.type ?? 'text';
      if (opts.type === 'email') {
        control.setAttribute('autocorrect', 'off');
        control.setAttribute('autocapitalize', 'none');
        control.spellcheck = false;
      }
      if (opts.minLength) control.minLength = opts.minLength;
      control.className = 'field-control min-h-10 rounded-lg px-3 py-2 text-base sm:text-sm';
    } else {
      control.rows = 3;
      if (opts.minLength) control.minLength = opts.minLength;
      control.className =
        'field-control short-laptop-textarea min-h-20 resize-none rounded-lg px-3 py-2 text-base sm:text-sm';
    }

    const err = document.createElement('p');
    err.id = `${opts.id}-error`;
    err.className = 'field-error items-center gap-1.5 text-xs';
    const errText = document.createElement('span');
    errText.textContent = opts.errorText;
    err.append(alertIcon('h-3.5 w-3.5 shrink-0'), errText);

    wrap.append(label, control, err);
    return { wrap, control };
  };

  const nameField = makeField({
    id: 'contact-name',
    name: 'name',
    label: 'Name',
    placeholder: 'Your name',
    autocomplete: 'name',
    minLength: 2,
    errorText: 'Please enter your name (at least 2 characters).',
  });

  const emailField = makeField({
    id: 'contact-email',
    name: 'email',
    label: 'Email',
    type: 'email',
    placeholder: 'you@company.com',
    autocomplete: 'email',
    errorText: 'Enter a valid email address (for example, name@domain.com).',
  });

  const topFieldsRow = document.createElement('div');
  topFieldsRow.className = 'grid grid-cols-1 gap-3 sm:grid-cols-2';
  topFieldsRow.append(nameField.wrap, emailField.wrap);

  const msgField = makeField({
    id: 'contact-message',
    name: 'message',
    label: 'Message',
    placeholder: 'Role details, interview availability, or question...',
    autocomplete: 'off',
    minLength: 10,
    isTextarea: true,
    errorText: 'Please write a short message (at least 10 characters).',
  });

  const fields = [nameField.control, emailField.control, msgField.control];
  const interacted = new WeakSet<HTMLElement>();

  const validateControl = (el: HTMLInputElement | HTMLTextAreaElement): boolean => {
    const trimmedValid =
      el.type === 'email'
        ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim())
        : el.value.trim().length >= (el.minLength > 0 ? el.minLength : 1);
    const valid = el.validity.valid && trimmedValid;
    el.classList.toggle('field-invalid', !valid);
    el.setAttribute('aria-invalid', valid ? 'false' : 'true');
    const errorId = el.dataset.error;
    if (errorId) {
      if (valid) {
        el.removeAttribute('aria-describedby');
      } else {
        el.setAttribute('aria-describedby', errorId);
      }
    }
    return valid;
  };

  for (const field of fields) {
    field.addEventListener('blur', () => {
      if (field.value.length > 0 || interacted.has(field)) {
        interacted.add(field);
        validateControl(field);
      }
    });
    field.addEventListener('input', () => {
      interacted.add(field);
      if (field.getAttribute('aria-invalid') === 'true') {
        validateControl(field);
      }
    });
  }

  const submitRow = document.createElement('div');
  submitRow.className = 'flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center sm:justify-between';

  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.className =
    'accent-cta tactile-press inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-65';
  submitBtn.textContent = 'Send Message';

  const statusWrap = document.createElement('div');
  statusWrap.setAttribute('aria-live', 'polite');
  statusWrap.className = 'flex flex-wrap items-center gap-2.5 text-xs';

  const formStatus = document.createElement('p');
  formStatus.className = 'ink-secondary leading-snug';

  const mailFallbackBtn = document.createElement('a');
  mailFallbackBtn.hidden = true;
  mailFallbackBtn.className =
    'accent-warm-text accent-border inline-flex min-h-9 items-center gap-1.5 rounded-md border bg-white/5 px-3 py-1 font-mono text-xs font-medium hover:bg-white/10';
  mailFallbackBtn.textContent = 'Open in Mail App';

  statusWrap.append(formStatus, mailFallbackBtn);
  submitRow.append(submitBtn, statusWrap);
  form.append(honeypot, topFieldsRow, msgField.wrap, submitRow);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    mailFallbackBtn.hidden = true;

    let firstInvalid: HTMLInputElement | HTMLTextAreaElement | null = null;
    for (const field of fields) {
      interacted.add(field);
      const ok = validateControl(field);
      if (!ok && !firstInvalid) {
        firstInvalid = field;
      }
    }
    if (firstInvalid) {
      firstInvalid.focus();
      formStatus.className = 'text-xs leading-snug text-[#fda4af]';
      formStatus.textContent = 'Please fix the highlighted fields above.';
      return;
    }

    const senderName = nameField.control.value.trim();
    const senderEmail = emailField.control.value.trim();
    const body = msgField.control.value.trim();
    const subject = encodeURIComponent(`Portfolio Inquiry from ${senderName}`);
    const mailBody = encodeURIComponent(
      `From: ${senderName} <${senderEmail}>\n\n${body}`,
    );
    mailFallbackBtn.href = `mailto:${PROFILE.email}?subject=${subject}&body=${mailBody}`;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    formStatus.className = 'ink-secondary text-xs leading-snug';
    formStatus.textContent = 'Dispatching message...';

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: senderName,
          email: senderEmail,
          message: body,
          website: honeypot.value,
        }),
      });

      let payload: { ok?: boolean; error?: string } | null = null;
      try {
        payload = (await response.json()) as { ok?: boolean; error?: string };
      } catch {
        payload = null;
      }

      if (!response.ok || !payload?.ok) {
        throw new Error(payload?.error || `Request failed (${response.status})`);
      }

      form.reset();
      for (const field of fields) {
        field.classList.remove('field-invalid');
        field.setAttribute('aria-invalid', 'false');
        field.removeAttribute('aria-describedby');
      }
      formStatus.className = 'accent-text text-xs font-medium leading-snug';
      formStatus.textContent =
        "Message sent — thanks for reaching out. I'll get back to you soon.";
      onSignalSuccess?.();
    } catch (error) {
      const reason =
        error instanceof Error && error.message
          ? error.message
          : 'Unable to send online right now.';
      formStatus.className = 'text-xs leading-snug text-[#fda4af]';
      formStatus.textContent = `${reason} Use your mail app instead:`;
      mailFallbackBtn.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
    }
  });

  contactCard.append(introLine, actionStack, form);

  // Low-profile dark footer bar so text stays legible over Calm Belt water sparkles
  const footer = document.createElement('footer');
  footer.className =
    'mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-[rgba(9,13,21,0.78)] px-4 py-2.5 font-mono text-xs text-[#C4BEB2]';

  const footerMeta = document.createElement('p');
  footerMeta.className = 'flex flex-wrap items-center gap-x-2.5 gap-y-1';
  footerMeta.append(document.createTextNode('© 2026 Abhed Srivastava'));
  for (const s of PROFILE.socials) {
    const dot = document.createElement('span');
    dot.setAttribute('aria-hidden', 'true');
    dot.textContent = '·';
    const link = document.createElement('a');
    link.href = s.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'transition-colors hover:text-[#F4F0E6]';
    link.textContent = s.label;
    footerMeta.append(dot, link);
  }

  const backToTopLink = document.createElement('a');
  backToTopLink.href = `#${CHAPTERS[0].sectionId}`;
  backToTopLink.className = 'accent-warm-text tactile-press transition-colors hover:text-[#F4F0E6]';
  backToTopLink.textContent = '↑ Back to Top';
  if (onBackToTop) {
    backToTopLink.addEventListener('click', (e) => {
      e.preventDefault();
      onBackToTop();
    });
  }

  footer.append(footerMeta, backToTopLink);
  contactBody.append(contactCard);
  contactSection.append(contactBody, footer);

  return {
    element: contactSection,
    dispose(): void {
      if (copyTimer !== null) {
        window.clearTimeout(copyTimer);
        copyTimer = null;
      }
    },
  };
}
