import { isApplicationForm } from "./detect.js";
import { scanFields, getSignature } from "./scan.js";

// Remembers the last result, so we only log when something changed.
let wasApplicationForm = false;
let lastSignature = "";
let currentFields = [];
let checkTimer = null;

// Check the page, and report only when the answer or the fields change.
function checkPage() {
    const isForm = isApplicationForm();
    const fields = isForm ? scanFields() : [];
    const signature = getSignature(fields);

    // Same answer and the same fields as last time: nothing to do.
    if (isForm === wasApplicationForm && signature === lastSignature) {
        return;
    }
    wasApplicationForm = isForm;
    lastSignature = signature;
    currentFields = fields;

    console.log("Prefill: application form =", isForm, "| fields =", fields.length, "|", location.href);
    if (isForm) {
        console.table(fields.map(({ elements, options, ...field }) => ({ ...field, options: options.join(" | ") })));
    }
}

// Debounce: wait until the page stops changing for 500ms, then check once.
function scheduleCheck() {
    clearTimeout(checkTimer);
    checkTimer = setTimeout(checkPage, 500);
}

// Debug hook: Vite wraps everything in a function, so nothing is global anymore.
// Switch the console context to the extension, then run prefill.scan() or prefill.fields().
globalThis.prefill = {
    scan: scanFields,
    fields: () => currentFields,
    check: checkPage,
};

// Re-check whenever elements are added to or removed from the page.
const observer = new MutationObserver(scheduleCheck);
observer.observe(document.body, { childList: true, subtree: true });

// First check when the script loads.
checkPage();