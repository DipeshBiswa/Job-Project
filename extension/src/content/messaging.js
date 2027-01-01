
//Fields without thier DOM elements. Messages are copied as JSON,
//and DOM elements can't be copied
function toPlainFields(fields){
    return fields.map(({elements, ...field}) => field);
}

//Push: tell the side panel the fields changed
export function sendScan(isForm, fields){
    const message = {type: "SCAN_RESULT", isForm, url: location.href, fields: toPlainFields(fields)};

    try{
        chrome.runtime.sendMessage(message).catch(() =>{});
    }catch{

    }

}
//Pull: answer when the side panel asks "whats on this page?"
//scanPage is passed in, so this file doesn't need to know how scanning works

export function listenForScanRequests(scanPage){
    chrome.runtime.onMessage.addListener((message,sender, sendResponse) =>{
        if(message.type !== "GET_SCAN"){
            return;
        }
        const {isForm, fields} = scanPage();

        if(!isForm){
            return;
        }
        sendResponse({isForm, url: location.href, fields: toPlainFields(fields)});
    })
}