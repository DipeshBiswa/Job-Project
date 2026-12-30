//Input types the user can't type into, so they're never filled.
const SKIP_TYPES = ["hidden", "submit", "button", "reset", "image"];

const SITE_LABELS = [
    //Lever
    {container: ".application-question", label: ".application-label"},

    //Greenhouse
    {container: ".file-upload", label: ".upload-label"},

    {container: '[data-automation-id^="formField-"]' , label: "label"}
]

//Is this one element something we could fill in?
//Is this one element something we could fill in?
function isFillable(element){
    if(element.tagName === "INPUT" && SKIP_TYPES.includes(element.type)){
        return false;
    }
    if(element.disabled){
        return false;
    }
    if(element.closest("header, nav, footer, [role='banner'], [role='navigation']")){
        return false;
    }
    if(element.closest('[role="listbox"], [role="menu"], [role="option"]')){
        return false;
    }

    //File inputs are often hidden behind a styled "Upload" button,
    //so they're allowed even when invisible.
    if(element.type !== "file"){
        const isToggle = element.type === "radio" || element.type === "checkbox";

        if(!element.checkVisibility({opacityProperty: !isToggle, visibilityProperty: true})){
            return false;
        }
        //Hidden from screen readers means it's for the site's own use, not a question.
        if(element.closest('[aria-hidden="true"]')){
            return false;
        }
    }
    return true;
}

// DOes this page look like a job application form?
function getFillableFields(){
    const elements = document.querySelectorAll('input, textarea, select, button[aria-haspopup="listbox"]');
    return Array.from(elements).filter(isFillable);
}

//Does this page look like a job application form?
function isApplicationForm(){
    const fields = getFillableFields();

    //sign-in and create-account pages have a password field. 
    const hasPassword = fields.some((field) => field.type === "password");
    if(hasPassword){
        return false;
    }
    const hasResumeUpload = fields.some((field) => field.type === "file");

    const hasEmail = fields.some((field) => {
        const hints = `${field.type} ${field.name} ${field.id} ${field.autocomplete}`;
        return /email/i.test(hints)
    })
    const hasName = fields.some((field) =>{
        const hints = `${field.name} ${field.id} ${field.autocomplete}`;

        return /first.?name|last.?name|full.?name|given-name|family-name/i.test(hints);
    });

    return fields.length >= 3 && (hasResumeUpload || hasEmail || hasName);
}

//collapse whitespace and drop required markers like "*" or "*"
function cleanText(text){
    return (text || "").replace(/[*✱]/g, "").replace(/\s+/g, " ").trim();
}

//Text of a <label>, without the text of any field inside it
// wrapping label around a <select> would otherwise include every option. 
function labelText(label){
    const copy = label.cloneNode(true);
    copy.querySelectorAll("input, select, textarea").forEach((el) => el.remove());
    return copy.textContent;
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

function getLabel(element){

    //1. A real <label>, linked by for="id" or wrapping the field. 
    if (element.labels && element.labels.length > 0){
        return cleanText(labelText(element.labels[0]));
    }

    //2. aria-label, set directly on the field. 
    const ariaLabel = element.getAttribute("aria-label");
    if(ariaLabel){
        return cleanText(ariaLabel);
    }

    // 3. aria-labelledby: ids of other elements that hold the label
    const labelledBy = element.getAttribute("aria-labelledby");
    if(labelledBy){
        const text = labelledBy.split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");

        if(cleanText(text)){
            return cleanText(text);
        }
    }
    //4. placeholder text inside the box
    if(element.placeholder){
        return cleanText(element.placeholder);
    }


    //5 last resort: the field's name attribute. 
    return element.name || ""; 
}

//The question for a group of radio butons or checkboxes
function getGroupLabel(element){
    const siteLabel = getSiteLabel(element);
    if(siteLabel){
        return siteLabel;
    }

    const legend = element.closest("fieldset")?.querySelector("legend");
    
    if(legend){
        return cleanText(legend.textContent);
    }
    const group = element.closest('[role="radiogroup"] , [role="group"]');

    if(group){
        const label = getLabel(group);
        if(label){
            return label;
        }
    }
    return element.name;
}
// IS the field required? checks the attributes, then a "*" in its label
function isRequired(element){
    if(element.required || element.getAttribute("aria-required") === "true"){
        return true;
    }
    if(element.closest('[aria-required="true"]')){
        return true;
    }
    const label = element.labels?.[0];
    return label ? /[*✱]/.test(label.textContent) : false;
}

// The field's current value, so we know if its already filled
function getValue(element){
    if(element.tagName === "BUTTON"){
        return cleanText(element.textContent);
    }

    if(element.type === "checkbox" || element.type === "radio"){
        return element.checked ? "checked" : "";
    }

    if(element.type === "file"){
        return element.files.length > 0 ? element.files[0].name : "";
    }
    return element.value;
}

function getType(element){
    if(element.tagName === "BUTTON"){
        return "dropdown";
    }
    if(element.getAttribute("role") === "combobox"){
        return "combobox";
    }
    if(element.getAttribute("role") === "spinbutton"){
        return "spinbutton";
    }
    return element.tagName === "INPUT" ? element.type : element.tagName.toLowerCase();
}

function getQuestionContainer(element){
    for(const rule of SITE_LABELS){
        const container = element.closest(rule.container);
        if(container){
            return container;
        }
    }
    return null;
}



function getSection(element){
    const question = getQuestionContainer(element);
    let group = element.closest('[role="group"][aria-labelledby]');
    
    while(group && question && group !== question && question.contains(group)){
        group = group.parentElement?.closest('[role="group"][aria-labelledby]');
    }


    if(!group){
        return "";
    }
    const text = group.getAttribute("aria-labelledby").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");
    return cleanText(text);
}
//The question for one field. A number box that holds one part of a bigger 
//answer (a date's month or year) gets that part added: "From (month)"
function getFieldLabel(element){
    const label = getSiteLabel(element) || getLabel(element);
    const part = element.getAttribute("aria-label");

    if(element.getAttribute("role") === "spinbutton" && part && !label.includes(part)){
        return `${label} (${cleanText(part)})`;
    }
    return label; 
}

// Describe every fillable field on the page.
function scanFields(){
    const fields = [];
    const seenGroups = new Set();

    for(const element of getFillableFields()){
        const type = getType(element);

        // Radios (and checkboxes) sharing a name are ONE question with several options.
        if((type === "radio" || type === "checkbox") && element.name){
            const section = getSection(element);

            // Same name AND same section. Repeated sections (Work Experience 1 and 2)
            // reuse names, but their fields are separate questions.
            const group = Array.from(document.getElementsByName(element.name))
                .filter((option) => getSection(option) === section);
            const groupKey = `${element.name}|${section}`;

            if(group.length > 1){
                if(seenGroups.has(groupKey)){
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







//Remembers the last result, so we only log when it changes. 
let wasApplicationForm = false;
let checkTimer = null;

let currentFields = []

function getSignature(fields){
    return fields.map((field) => `${field.type}:${field.id || field.name}:${field.label}`).join("|");
}

let lastSignature = "";



//chekc the page, and report only when the answer changes. 
function checkPage(){
    const isForm = isApplicationForm();
    const fields = isForm ? scanFields() : [];
    const signature = getSignature(fields);

    // Same answer and the same fields as last time: nothing to do.
    if(isForm === wasApplicationForm && signature === lastSignature){
        return;
    }
    wasApplicationForm = isForm;
    lastSignature = signature;
    currentFields = fields;

    console.log(
        "Prefill: application form =", isForm, "| fields =", fields.length, "|", location.href
    );
    if(isForm){
        console.table(
            fields.map(({elements, options, ...field}) => ({
                ...field,
                options: options.join(" | "),
            }))
        );
    }
}

//Debounce: wait until the page stops changing for 500ms, then chekc once. 
function scheduleCheck(){
    clearTimeout(checkTimer);
    checkTimer = setTimeout(checkPage, 500);
}

//Re-check whenever elements are added to or removed from the page
const observer = new MutationObserver(scheduleCheck);
observer.observe(document.body, {childList: true, subtree: true});

//First check when the script loads 
checkPage();
