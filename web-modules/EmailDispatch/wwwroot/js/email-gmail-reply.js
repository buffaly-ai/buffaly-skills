"use strict";
// Gmail UI uses the existing source-bound reply owner, never IF.Mail's numeric mailbox/draft API.
window.EmailGmailReply=(()=>{
 const {$,button,request,dialog,details,UserError,run}=EmailDispatchUi;
 const modal=dialog("gmail-reply-dialog"),element=$("gmail-reply-dialog");
 let current=null,busy=false;
 const key=s=>"EmailDispatch.GmailReply."+s.AccountKey+"."+s.ObservationKey;
 function save(s){sessionStorage.setItem(key(s),JSON.stringify(s));}
 function active(s){return current===s&&element.open&&EmailDispatchAccounts.key===s.AccountKey;}
 function identity(view,s){if(view.From!==s.From||view.Provider!=="Gmail")throw new UserError("The reply account changed. Reopen the original email.");}
 function render(s){
  if(!active(s))return;
  const prepared=s.Review;
  $("gmail-reply-facts").replaceChildren(details([["From",s.From],["To",prepared?.To.join(", ")],["Cc",prepared?.Cc.join(", ")],["Subject",prepared?.Subject??s.Subject]].filter(([,v])=>v)));
   $("gmail-reply-text").value=s.Text;
  $("gmail-reply-text").readOnly=s.Phase!=="Editing";
  $("gmail-reply-prepare").hidden=s.Phase!=="Editing";
  $("gmail-reply-send").hidden=s.Phase!=="Prepared";
  $("gmail-reply-check").hidden=!s.PreparedReference||!["Prepared","Sending","OutcomeUnknown","Refused"].includes(s.Phase);
  $("gmail-reply-status").textContent=({Editing:"",Preparing:"Saving draft in Gmail…",Prepared:"Draft saved in Gmail. Review your reply before sending.",Sending:"Sending reply…",Accepted:"Gmail accepted your reply.",Refused:"Gmail refused the submission. Check the saved draft before sending again.",OutcomeUnknown:"The send result is unknown. Check its status and Gmail Sent before taking another action.",PrepareUnknown:"The draft could not be verified. Inspect Gmail drafts before preparing another reply."})[s.Phase];
  const gmail=$("gmail-reply-native");gmail.href="https://mail.google.com/mail/u/?authuser="+encodeURIComponent(s.From)+"#drafts";
  gmail.hidden=s.Phase==="Editing";
 }
 async function operation(action){
  if(busy)return;
  const s=current;if(!s||!active(s))return;
  busy=true;
  for(const id of ["gmail-reply-prepare","gmail-reply-send","gmail-reply-check"])$(id).disabled=true;
  try{await action(s);}finally{busy=false;if(active(s)){for(const id of ["gmail-reply-prepare","gmail-reply-send","gmail-reply-check"])$(id).disabled=false;render(s);}}
 }
  function validateReview(view,s){
   identity(view,s);
   // MIME serializes CRLF and may terminate a plain-text body with one final newline.
   const saved=typeof view.Text==="string"?view.Text.replace(/\r\n/g,"\n"):null,input=s.Text.replace(/\r\n/g,"\n");
   if(!view.PreparedReplyReference||!Array.isArray(view.To)||!view.To.length||!Array.isArray(view.Cc)||!view.InReplyTo||(saved!==input&&saved!==input+"\n"))throw new UserError("The saved draft differs from your reply. Inspect it in Gmail before sending.");
   return view;
 }
 async function review(s){
  const view=validateReview(await request(EmailObservations,"GetPreparedEmailReply",{PreparedReplyReference:s.PreparedReference}),s);
  if(view.PreparedReplyReference!==s.PreparedReference)throw new UserError("The reviewed draft changed. Inspect it in Gmail.");
  s.Review=view;save(s);
 }
 async function open(detail,control,isCurrent){
  if(busy)throw new UserError("Wait for the current reply operation to finish.");
  const account=EmailDispatchAccounts.current;
  if(account?.Provider!=="Gmail"||detail.Email.AccountKey!==account.AccountKey||!isCurrent())throw new UserError("Reopen the email in its original Gmail account.");
  const base={AccountKey:account.AccountKey,ObservationKey:detail.Email.ObservationKey,SourceRevision:detail.SourceRevision,From:account.Email,Subject:detail.Email.Subject,Text:"",Phase:"Editing",SourceReference:null,PreparedReference:null,Review:null};
  const stored=sessionStorage.getItem(key(base)),s=stored?JSON.parse(stored):base;
  if(s.AccountKey!==base.AccountKey||s.ObservationKey!==base.ObservationKey||s.SourceRevision!==base.SourceRevision||s.From!==base.From)throw new UserError("The source email changed. Inspect your saved Gmail draft before replying.");
  if(s.Phase==="Preparing"){s.Phase="PrepareUnknown";save(s);}
  if(s.Phase==="Sending"){s.Phase="OutcomeUnknown";save(s);}
  current=s;modal.open(control);render(s);
  await operation(async()=>{
   if(s.Phase==="Accepted")return;
   if(s.PreparedReference){await review(s);if(s.Phase==="PrepareUnknown"){s.Phase="Prepared";save(s);}render(s);return;}
   if(s.Phase!=="Editing")return;
   const source=await request(EmailObservations,"GetEmailReplySource",{ObservationKey:s.ObservationKey,ExpectedSourceRevision:s.SourceRevision});
   identity(source,s);if(!source.ReplySourceReference)throw new UserError("Reply source is unavailable. Reopen this email.");
   if(!isCurrent()||!active(s))return;
   s.SourceReference=source.ReplySourceReference;save(s);render(s);$("gmail-reply-text").focus();
  });
 }
 $("gmail-reply-text").addEventListener("input",()=>{if(current?.Phase==="Editing"){current.Text=$("gmail-reply-text").value;save(current);}});
 $("gmail-reply-form").addEventListener("submit",event=>{
  event.preventDefault();run(null,()=>operation(async s=>{
   if(s.Phase!=="Editing"||!s.SourceReference)throw new UserError("Reopen this email to load its reply identity.");
   s.Text=$("gmail-reply-text").value;
   if(!s.Text.trim()||new TextEncoder().encode(s.Text).length>20000)throw new UserError("Enter a reply of at most 20,000 UTF-8 bytes.");
   s.Phase="Preparing";save(s);render(s);
   try{
    const view=await request(EmailObservations,"PrepareEmailReply",{ReplySourceReference:s.SourceReference,ReplyText:s.Text});
    // Persist the returned identity before read-back: a failed review must never create a replacement draft.
    if(view.PreparedReplyReference){s.PreparedReference=view.PreparedReplyReference;save(s);}
    s.Review=validateReview(view,s);await review(s);s.Phase="Prepared";save(s);render(s);
   }catch(error){s.Phase="PrepareUnknown";save(s);render(s);throw error;}
  }));
 });
 $("gmail-reply-send").addEventListener("click",()=>run(null,()=>operation(async s=>{
  if(s.Phase!=="Prepared"||!s.PreparedReference)throw new UserError("Review the saved draft before sending.");
  await review(s);if(!active(s))return;
  // Persist before the side effect. Closing/reloading or losing a receipt cannot enable another Send.
  s.Phase="Sending";save(s);render(s);
  try{
   const receipt=await request(EmailObservations,"SendPreparedEmailReply",{PreparedReplyReference:s.PreparedReference});identity(receipt,s);
   if(!["Accepted","Refused","OutcomeUnknown","InspectStatus"].includes(receipt.Status))throw new UserError("Check Gmail Sent to establish the send result.");
   s.Phase=receipt.Status==="InspectStatus"?"OutcomeUnknown":receipt.Status;save(s);render(s);
  }catch(error){s.Phase="OutcomeUnknown";save(s);render(s);throw error;}
 })));
 $("gmail-reply-check").addEventListener("click",()=>run(null,()=>operation(async s=>{
  const receipt=await request(EmailObservations,"GetEmailReplyStatus",{PreparedReplyReference:s.PreparedReference});identity(receipt,s);
  if(receipt.Status==="Accepted")s.Phase="Accepted";
  else if(receipt.Status==="OutcomeUnknown")s.Phase="OutcomeUnknown";
  // A surviving draft does not prove that a prior submission failed; never restore Send after an attempt.
  save(s);render(s);
 })));
 return {open};
})();
