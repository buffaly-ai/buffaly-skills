"use strict";
// The operator WebModule shares Buffaly's origin and authenticated voice services.
// Standalone and embedded mail must not request operator assets or require a voice service.
(() => {
 if (window.EmailFF || !location.pathname.startsWith("/web-modules/EmailDispatch/")) return;
 const {text,button,notify}=EmailDispatchUi;
 function script(src){
  return new Promise((resolve,reject)=>{
   const asset=document.createElement("script");asset.src=src;
   asset.onload=resolve;asset.onerror=()=>reject(new Error("Could not load "+src));
   document.head.append(asset);
  });
 }
 function attach(id){
  const field=document.getElementById(id),modal=field.closest("dialog"),label=field.labels[0];
  const tools=text("div","","ed-note-tools");
  const mic=button("Start Recording",()=>{},false,"fa-microphone",false,true);
  mic.id=id+"-scribe";mic.setAttribute("aria-keyshortcuts","Control+r");
  mic.append(text("span","Start Recording","visually-hidden"));
  label.before(tools);tools.append(label,mic);
  const available=()=>modal.open&&!field.closest("[hidden]")&&!field.disabled;
  const finishFirst="Finish recording and review the note first.";
  const scribe=window.initScribe({button:mic,target:field,beforeStart:available,
   onIdle:()=>{
    const message=modal.querySelector(".ed-dialog-message");
    if(message.textContent===finishFirst)message.hidden=true;
   },
   onLog:message=>{
    console.error("Dispatch note dictation",message);
    if(!available())return;
    const recovery=modal.querySelector(".scribe-recovery:not([hidden]) .scribe-recovery-status");
    if(recovery)recovery.textContent="Transcription failed. Retry or use your current text.";
    else notify("Could not record the note. Check microphone access or type your note.","Error");
   }
  });
  // Keep the shared retry/download controls with their own note, inside the scrollable body.
  const recovery=modal.querySelector(".scribe-recovery");field.after(recovery);
  function reset(){
   scribe.cancel();recovery.hidden=true;
   tools.querySelector(".scribe-review-actions").hidden=true;
   if(scribe.retainedRecording)scribe.retainedRecording.canApplyReview=false;
  }
  modal.addEventListener("beforetoggle",event=>{if(event.newState==="closed")reset();});
  modal.addEventListener("close",()=>{if(!modal.open)reset();});
  window.addEventListener("pagehide",reset);
  modal.addEventListener("keydown",event=>{
   if(!available()||event.isComposing)return;
   const toggle=event.ctrlKey&&!event.shiftKey&&!event.altKey&&!event.metaKey&&event.key.toLowerCase()==="r";
   const cancel=event.key==="Escape"&&scribe.active;
   const finish=scribe.active&&event.target===field&&["Enter","Tab"].includes(event.key)&&!event.shiftKey&&!event.ctrlKey&&!event.metaKey&&!event.altKey;
   if(!toggle&&!cancel&&!finish)return;
   event.preventDefault();event.stopImmediatePropagation();
   if(event.repeat)return;
   if(cancel)scribe.cancel();else if(toggle||scribe.recording)mic.click();
  },true);
  // Never convert finishing a recording into a send. The original handlers remain the
  // only owners of explicit dispatch, archive and analysis commands.
  function guard(event){
   if(!available())return;
   let message;
   if(scribe.active)message=finishFirst;
   else if(!recovery.hidden){
    event.preventDefault();event.stopImmediatePropagation();
    recovery.querySelector("button:not([hidden])")?.focus();return;
   }
   else if(field.value.length>field.maxLength)message=`Shorten the note to ${field.maxLength.toLocaleString()} characters before continuing.`;
   if(!message)return;
   event.preventDefault();event.stopImmediatePropagation();notify(message,"Warning");
  }
  if(id==="pick-note")modal.querySelector("#pick-confirm").addEventListener("click",guard,true);
  else modal.addEventListener("submit",guard,true);
 }
 async function install(){
  await Promise.all([
   window.BuffalyAgentSettingsService || script("/JsonWs/Buffaly.Agent.Web.BuffalyAgentSettingsService.ashx.js"),
   window.initScribe || script("/js/scribe.js?v=dispatch-1")
  ]);
  if(typeof window.initScribe!=="function"||!window.BuffalyAgentSettingsService?.GetVoiceSettingsObjectAsync)throw new Error("Buffaly Scribe is unavailable.");
  for(const id of ["confirm-note","note-text","create-note","pick-note"])attach(id);
 }
 install().catch(error=>console.error("Dispatch voice controls unavailable; typed notes remain enabled.",error));
})();
