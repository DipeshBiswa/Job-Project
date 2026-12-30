import { SITE_LABELS } from "./siteRules.js";

// Collapse whitespace and drop required markers like "*" or "✱".
export function cleanText(text) {
    return (text || "").replace(/[*✱]/g, "").replace(/\s+/g, " ").trim();
}

// Text of a <label>, without the text of any field inside it.
// A label wrapped around a <select> would otherwise include every option.
function labelText(label) {
    const copy = label.cloneNode(true);
    copy.querySelectorAll("input, select, textarea").forEach((el) => el.remove());
    return copy.textContent;
}

// Joined text of the elements whose ids are listed in an attribute like aria-labelledby.
function textFromIds(ids) {
    const text = ids.split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");
    return cleanText(text);
}

// The question text from a known site structure, or "" if none matches.
function getSiteLabel(element) {
    for (const rule of SITE_LABELS) {
        const text = element.closest(rule.container)?.querySelector(rule.label)?.textContent;
        if (cleanText(text)) {
            return cleanText(text);
        }
    }
    return "";
}

// The box wrapping this field's whole question, or null on unknown sites.
function getQuestionContainer(element) {
    for (const rule of SITE_LABELS) {
        const container = element.closest(rule.container);
        if (container) {
            return container;
        }
    }
    return null;
}

// The label of one element, using the standard HTML/ARIA ways of labelling.
export function getLabel(element) {
    // 1. A real <label>, linked by for="id" or wrapping the field.
    if (element.labels && element.labels.length > 0) {
        return cleanText(labelText(element.labels[0]));
    }

    // 2. aria-label, set directly on the field.
    const ariaLabel = element.getAttribute("aria-label");
    if (ariaLabel) {
        return cleanText(ariaLabel);
    }

    // 3. aria-labelledby: ids of other elements that hold the label.
    const labelledBy = element.getAttribute("aria-labelledby");
    if (labelledBy && textFromIds(labelledBy)) {
        return textFromIds(labelledBy);
    }

    // 4. Placeholder text inside the box.
    if (element.placeholder) {
        return cleanText(element.placeholder);
    }

    // 5. Last resort: the field's name attribute.
    return element.name || "";
}

// The question for a group of radio buttons or checkboxes.
export function getGroupLabel(element) {
    const siteLabel = getSiteLabel(element);
    if (siteLabel) {
        return siteLabel;
    }

    const legend = element.closest("fieldset")?.querySelector("legend");
    if (legend) {
        return cleanText(legend.textContent);
    }

    const group = element.closest('[role="radiogroup"], [role="group"]');
    if (group) {
        const label = getLabel(group);
        if (label) {
            return label;
        }
    }
    return element.name;
}

// The question for one field. A number box holding one part of a bigger
// answer (a date's month or year) gets that part added: "From (Month)".
export function getFieldLabel(element) {
    const label = getSiteLabel(element) || getLabel(element);
    const part = element.getAttribute("aria-label");

    if (element.getAttribute("role") === "spinbutton" && part && !label.includes(part)) {
        return `${label} (${cleanText(part)})`;
    }
    return label;
}

// The section heading a field sits under (Workday: "Work Experience 2"), or "".
export function getSection(element) {
    const question = getQuestionContainer(element);
    let group = element.closest('[role="group"][aria-labelledby]');

    // Skip groups *inside* the field's own question (like the date widget's group).
    while (group && question && group !== question && question.contains(group)) {
        group = group.parentElement?.closest('[role="group"][aria-labelledby]');
    }

    if (!group) {
        return "";
    }
    return textFromIds(group.getAttribute("aria-labelledby"));
}