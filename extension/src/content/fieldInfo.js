import { cleanText } from "./labels.js";

// What kind of field this is, in words the rest of the code can switch on.
export function getType(element) {
    // Workday dropdowns are <button aria-haspopup="listbox">.
    if (element.tagName === "BUTTON") {
        return "dropdown";
    }
    // Greenhouse react-select boxes.
    if (element.getAttribute("role") === "combobox") {
        return "combobox";
    }
    // Workday date parts (Month / Year boxes).
    if (element.getAttribute("role") === "spinbutton") {
        return "spinbutton";
    }
    return element.tagName === "INPUT" ? element.type : element.tagName.toLowerCase();
}

// Is the field required? Checks the attributes, then a "*" in its label.
export function isRequired(element) {
    if (element.required || element.getAttribute("aria-required") === "true") {
        return true;
    }
    // Greenhouse puts aria-required on a wrapper, not the input.
    if (element.closest('[aria-required="true"]')) {
        return true;
    }
    const label = element.labels?.[0];
    return label ? /[*✱]/.test(label.textContent) : false;
}

// The field's current value, so we know if it's already filled.
export function getValue(element) {
    // A dropdown button shows its chosen option as its text.
    if (element.tagName === "BUTTON") {
        return cleanText(element.textContent);
    }
    if (element.type === "checkbox" || element.type === "radio") {
        return element.checked ? "checked" : "";
    }
    if (element.type === "file") {
        return element.files.length > 0 ? element.files[0].name : "";
    }
    return element.value;
}