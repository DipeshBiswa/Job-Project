import { SKIP_TYPES } from "./siteRules.js";

// Is this one element something we could fill in?
export function isFillable(element) {
    if (element.tagName === "INPUT" && SKIP_TYPES.includes(element.type)) {
        return false;
    }
    if (element.disabled) {
        return false;
    }
    // Site chrome (language pickers, search boxes) is not part of the application.
    if (element.closest("header, nav, footer, [role='banner'], [role='navigation']")) {
        return false;
    }
    // Options inside an open dropdown popup are not questions.
    if (element.closest('[role="listbox"], [role="menu"], [role="option"]')) {
        return false;
    }

    // File inputs are often hidden behind a styled "Upload" button,
    // so they're allowed even when invisible.
    if (element.type !== "file") {
        // Workday styles radios/checkboxes with opacity 0, so skip the opacity check for them.
        const isToggle = element.type === "radio" || element.type === "checkbox";
        if (!element.checkVisibility({ opacityProperty: !isToggle, visibilityProperty: true })) {
            return false;
        }
        // Hidden from screen readers means it's for the site's own use, not a question.
        if (element.closest('[aria-hidden="true"]')) {
            return false;
        }
    }
    return true;
}

// Every element on the page we could fill in.
export function getFillableFields() {
    const elements = document.querySelectorAll('input, textarea, select, button[aria-haspopup="listbox"]');
    return Array.from(elements).filter(isFillable);
}

// Does this page look like a job application form?
export function isApplicationForm() {
    const fields = getFillableFields();

    // Sign-in and create-account pages have a password field.
    const hasPassword = fields.some((field) => field.type === "password");
    if (hasPassword) {
        return false;
    }

    const hasResumeUpload = fields.some((field) => field.type === "file");

    const hasEmail = fields.some((field) => {
        const hints = `${field.type} ${field.name} ${field.id} ${field.autocomplete}`;
        return /email/i.test(hints);
    });

    const hasName = fields.some((field) => {
        const hints = `${field.name} ${field.id} ${field.autocomplete}`;
        return /first.?name|last.?name|full.?name|given-name|family-name/i.test(hints);
    });

    return fields.length >= 3 && (hasResumeUpload || hasEmail || hasName);
}