import { isApplicationForm, getFillableFields } from "./detect.js";
import { getFieldLabel, getSection } from "./labels.js";

console.log("Prefill: bundled content script loaded on", location.href);
console.log("Prefill: application form =", isApplicationForm(), "| fillable =", getFillableFields().length);

// TEMP: print every field's label and section.
console.table(getFillableFields().map((el) => ({ label: getFieldLabel(el), section: getSection(el) })));