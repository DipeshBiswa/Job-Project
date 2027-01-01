import { getFillableFields } from "./detect.js";
import { cleanText, getLabel, getGroupLabel, getFieldLabel, getSection } from "./labels.js";
import { getType, isRequired, getValue } from "./fieldInfo.js";

// Describe every fillable field on the page, one entry per question.
export function scanFields() {
    const fields = [];
    const seenGroups = new Set();

    for (const element of getFillableFields()) {
        const type = getType(element);

        // Radios (and checkboxes) sharing a name are ONE question with several options.
        if ((type === "radio" || type === "checkbox") && element.name) {
            const section = getSection(element);

            // Same name AND same section: Workday reuses names across
            // "Work Experience 1" and "Work Experience 2".
            const group = Array.from(document.getElementsByName(element.name))
                .filter((option) => getSection(option) === section);
            const groupKey = `${element.name}|${section}`;

            if (group.length > 1) {
                if (seenGroups.has(groupKey)) {
                    continue;
                }
                seenGroups.add(groupKey);

                fields.push({
                    label: getGroupLabel(element),
                    section,
                    type,
                    name: element.name,
                    required: group.some(isRequired),
                    options: group.map(getLabel),
                    value: group.filter((option) => option.checked).map(getLabel).join(", "),
                    elements: group,
                });
                continue;
            }
        }

        fields.push({
            label: getFieldLabel(element),
            section: getSection(element),
            type,
            name: element.name,
            id: element.id,
            required: isRequired(element),
            options: type === "select" ? Array.from(element.options).map((o) => cleanText(o.text)) : [],
            value: getValue(element),
            elements: [element],
        });
    }
    return fields;
}

// A short string that changes when the set of fields changes.
// Used to tell "same page, nothing new" apart from "new step, new fields".
export function getSignature(fields) {
    return fields.map((field) => `${field.type}:${field.id || field.name}:${field.label}`).join("|");
}