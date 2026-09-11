// User-supplied key is memory-only. Never write it to local/session storage or exports.
let sessionKey='';
export const getPaperKey=()=>sessionKey;
export const setPaperKey=(value:string)=>{sessionKey=value;window.dispatchEvent(new Event('paper-key-change'));};
