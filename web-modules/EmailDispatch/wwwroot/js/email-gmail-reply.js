"use strict";
// Gmail UI uses the existing source-bound reply owner, never IF.Mail's numeric mailbox/draft API.
window.EmailGmailReply=(()=>{
  const {$,request,UserError,run,link}=EmailDispatchUi;
  const element=document.createElement("section");element.id="view-gmail-reply";element.className="ed-view";element.hidden=true;
  document.getElementById("view-email").append(element);
  const composer=new EmailComposeControls.Composer("gmail-reply",element,changed);
  let current=null,busy=false,sourceCurrent=()=>false;
 const key=s=>"EmailDispatch.GmailReply."+s.AccountKey+"."+s.ObservationKey;
 function save(s){sessionStorage.setItem(key(s),JSON.stringify(s));}
  function active(s){return current===s&&!element.hidden&&EmailDispatchAccounts.key===s.AccountKey&&sourceCurrent();}
  function cancel(){element.hidden=true;current=null;sourceCurrent=()=>false;}
   function changed(){if(current?.Phase==="Editing"&&active(current)){current.Text=composer.get("text").value;save(current);}}
 function identity(view,s){if(view.From!==s.From||view.Provider!=="Gmail")throw new UserError("The reply account changed. Reopen the original email.");}
 function render(s){
  if(!active(s))return;
   const prepared=s.Review,editing=s.Phase==="Editing"&&!!s.SourceReference;
    composer.bind({MailboxAddressID:s.From,To:prepared?.To??s.Envelope?.To??[],Cc:prepared?.Cc??[],Bcc:[],Subject:prepared?.Subject??s.Envelope?.Subject??s.Subject,Text:s.Text,Html:null},[{MailboxAddressID:s.From,Address:s.From,CanSend:true}],editing,{envelope:false,formatted:false,attachments:false});
   composer.get("title").textContent="Reply";
   composer.get("status").textContent=({Editing:"",Preparing:"Saving draft…",Prepared:"Draft saved",Sending:"Sending email",Accepted:"Email accepted for delivery",Refused:"Email delivery failed",OutcomeUnknown:"Delivery uncertain. Do not resend.",PrepareUnknown:"Draft could not be verified. Inspect the saved draft before trying again."})[s.Phase];
   const extra=s.Phase==="Editing"?[]:[link("Open saved draft","https://mail.google.com/mail/u/?authuser="+encodeURIComponent(s.From)+"#drafts")];
   for(const anchor of extra){anchor.target="_blank";anchor.rel="noopener";}
    composer.commands({
     send:editing||s.Phase==="Prepared"?()=>operation(send):null,
     save:editing?()=>operation(prepare):null,
     close:()=>{if(busy)throw new UserError("Wait for the draft operation to finish.");cancel();},
     check:s.PreparedReference&&["Prepared","Sending","OutcomeUnknown","Refused"].includes(s.Phase)?()=>operation(check):null,extra
    });
   element.querySelectorAll("#gmail-reply-commands button").forEach(button=>button.disabled=busy);
 }
 async function operation(action){
  if(busy)return;
  const s=current;if(!s||!active(s))return;
  busy=true;
   element.querySelectorAll("#gmail-reply-commands button").forEach(button=>button.disabled=true);
   try{await action(s);}finally{busy=false;if(active(s))render(s);}
 }
  function validateReview(view,s){
   identity(view,s);
   // MIME serializes CRLF and may terminate a plain-text body with one final newline.
   const saved=typeof view.Text==="string"?view.Text.replace(/\r\n/g,"\n"):null,input=s.Text.replace(/\r\n/g,"\n");
    if(!view.PreparedReplyReference||!Array.isArray(view.To)||!view.To.length||!Array.isArray(view.Cc)||!view.InReplyTo||(saved!==input&&saved!==input+"\n"))throw new UserError("The saved draft differs from your reply. Inspect it in Gmail before sending.");
    // A changed Reply-To must never silently redirect a one-click reply. Previously saved
    // drafts also have a displayed envelope, even if opened before this UI change.
    const shown=s.Envelope??s.Review;
    if(!shown||view.To.length!==1||view.To[0]!==shown.To[0]||view.Cc.length||view.Subject!==shown.Subject||view.InReplyTo!==shown.InReplyTo)
     throw new UserError("The saved recipient, subject or conversation changed. Inspect the draft in Gmail.");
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
   if(s.Phase==="Editing"){s.SourceReference=null;s.Envelope=null;}
   current=s;sourceCurrent=isCurrent;composer.mount(document.getElementById("view-email"),true);render(s);element.scrollIntoView({block:"start"});
  await operation(async()=>{
    // Once submitted, the original draft may be gone. Only status checks can resolve
    // that attempt; a transient draft lookup failure must never re-enable Send.
    if(["Accepted","OutcomeUnknown","Refused"].includes(s.Phase))return;
    if(s.PreparedReference){try{await review(s);if(s.Phase==="PrepareUnknown"){s.Phase="Prepared";save(s);}render(s);}catch(error){s.Phase="PrepareUnknown";save(s);throw error;}return;}
   if(s.Phase!=="Editing")return;
   const source=await request(EmailObservations,"GetEmailReplySource",{ObservationKey:s.ObservationKey,ExpectedSourceRevision:s.SourceRevision});
   identity(source,s);if(!source.ReplySourceReference)throw new UserError("Reply source is unavailable. Reopen this email.");
   if(!isCurrent()||!active(s))return;
    if(!Array.isArray(source.To)||source.To.length!==1||!source.To[0]||!source.ReplySubject||!source.InReplyTo)
     throw new UserError("The reply address could not be verified. Reopen the message in Gmail.");
    s.Envelope={To:source.To,Subject:source.ReplySubject,InReplyTo:source.InReplyTo};
    s.SourceReference=source.ReplySourceReference;save(s);render(s);$("gmail-reply-text").focus();
  });
 }
  composer.get("form").addEventListener("input",changed);
  composer.get("form").addEventListener("submit",event=>{event.preventDefault();run(null,()=>operation(prepare));});
  async function prepare(s){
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
  }
  async function send(s){
   // Only the shared Send command reaches this function. Form submit and Save draft stop at prepare.
   if(s.Phase==="Editing")await prepare(s);
   else await review(s);
   if(!active(s))return;
   if(s.Phase!=="Prepared"||!s.PreparedReference)throw new UserError("Review the saved draft before sending.");
  // Persist before the side effect. Closing/reloading or losing a receipt cannot enable another Send.
  s.Phase="Sending";save(s);render(s);
  try{
   const receipt=await request(EmailObservations,"SendPreparedEmailReply",{PreparedReplyReference:s.PreparedReference});identity(receipt,s);
   if(!["Accepted","Refused","OutcomeUnknown","InspectStatus"].includes(receipt.Status))throw new UserError("Check Gmail Sent to establish the send result.");
   s.Phase=receipt.Status==="InspectStatus"?"OutcomeUnknown":receipt.Status;save(s);render(s);
  }catch(error){s.Phase="OutcomeUnknown";save(s);render(s);throw error;}
  }
  async function check(s){
  const receipt=await request(EmailObservations,"GetEmailReplyStatus",{PreparedReplyReference:s.PreparedReference});identity(receipt,s);
  if(receipt.Status==="Accepted")s.Phase="Accepted";
  else if(receipt.Status==="OutcomeUnknown")s.Phase="OutcomeUnknown";
  // A surviving draft does not prove that a prior submission failed; never restore Send after an attempt.
  save(s);render(s);
  }
  return {open,cancel};
})();
