//Input types the user can't type into, so they're never filled.
const SKIP_TYPES = ["hidden", "submit", "button", "reset", "image"];


//Is this one element something we could fill in?
function isFillable(element){
    if(element.tagName === "INPUT" && SKIP_TYPES.includes(element.type)){
        return false;
    }
    if(element.disabled){
        return false;
    }

    //File inputs are often hidden behid a styled "Upload" button
    //so they're allowed even when invisible
    if(element.type !== "file" && !element.checkVisibility()){
        return false;
    }
    return true;
}

// DOes this page look like a job application form?
function getFillableFields(){
    const elements = document.querySelectorAll("input, textarea, select");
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

    return fields.length >= 3 && (hasResumeUpload || hasEmail);
}

//Remembers the last result, so we only log when it changes. 
let wasApplicationForm = false;
let checkTimer = null;

//chekc the page, and report only when the answer changes. 
function checkPage(){
    const isForm = isApplicationForm();
    if( isForm !== wasApplicationForm){
        wasApplicationForm = isForm;

        console.log(
            "Prefill: application form =", isForm, "| fields =", getFillableFields().length, "|", location.href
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
