"use strict";
// Ignored senders of the selected account (server owner: EmailSenderExclusions). Ignoring stops new dispatch suggestions
// and every send for that exact address; restoring lets new email receive suggestions again. Neither command changes
// stored or remote mail. Accounts lists and changes the setting; the reader's grouped Buffaly menu calls ignoreEmailSender.
window.EmailSenderExclusionsUi=(()=>{
 const {$,escape,request,dialog,confirmation,run,notify,UserError,PagedGrid,SingleGridSelection}=EmailDispatchUi;
 const key=EmailDispatchAccounts.key,confirm=confirmation("sender-confirm-dialog"),senderDialog=dialog("sender-dialog");
 let selected=null;
 const grid=new PagedGrid("ignored-senders-grid","ignored-sender-pager","ignored-sender-search",args=>request(EmailSyncAccounts,"GetIgnoredSenders",{AccountKey:key,Search:args.Search??"",SkipRows:args.SkipRows,NumRows:args.NumRows}),items=>`<table class="ed-grid Grid"><thead><tr><th>Sender</th></tr></thead><tbody>${items.map(sender=>`<tr><td>${escape(sender)}</td></tr>`).join("")}</tbody></table>`,"No ignored senders. Choose Ignore a sender, or open an email and choose Ignore sender.");
 new SingleGridSelection(grid,sender=>sender,sender=>sender,sender=>{selected=sender;$("sender-restore").hidden=!sender||!account();},"Select sender");
 const account=()=>EmailDispatchAccounts.current?.Connected?EmailDispatchAccounts.current:null;
 // Called after Accounts loads its account list; only the selected connected account has a section.
 function show(){
  // Its commands sit in the Accounts command row with the account commands; they show only with this section.
  const current=account();$("ignored-senders").hidden=!current;$("sender-ignore").hidden=!current;
  if(!current){selected=null;$("sender-restore").hidden=true;return;}
  $("ignored-senders-title").textContent="Ignored senders for "+current.Email;
  grid.activate();
 }
 function changed(){grid.invalidate();if(!$("view-accounts").hidden&&!$("ignored-senders").hidden)grid.Refresh(true);}
 // The server binds the exact parsed sender to this mailbox and the displayed source revision.
 async function ignoreEmailSender(email,control,isCurrent){
  const current=account();
  if(!current||email.Email.AccountKey!==key)throw new UserError("This email belongs to another mailbox. Open that mailbox from Accounts.");
  if(!await confirm("Ignore sender?",email.Frame.Sender,"Email Dispatch stops suggesting and sending email from this sender for "+current.Email+". You can restore it in Accounts.","Ignore sender",control))return false;
  if(!isCurrent())throw new UserError("This email changed. Reopen it before ignoring its sender.");
  const sender=await request(EmailSyncAccounts,"IgnoreEmailSender",{AccountKey:key,ObservationKey:email.Email.ObservationKey,ExpectedSourceRevision:email.SourceRevision});
  changed();notify(sender+" is ignored. Restore it in Accounts.");
  return true;
 }
 $("ignored-sender-search-form").addEventListener("submit",event=>{event.preventDefault();grid.reset();});
 $("sender-ignore").addEventListener("click",event=>{const current=account();if(!current)return;$("sender-account").textContent=current.Email;$("sender-email").value="";senderDialog.open(event.currentTarget);});
 $("sender-form").addEventListener("submit",event=>{event.preventDefault();run($("sender-save"),async()=>{
  const sender=await request(EmailSyncAccounts,"IgnoreSender",{AccountKey:key,Sender:$("sender-email").value});
  senderDialog.close();changed();notify(sender+" is ignored.");
 });});
 $("sender-restore").addEventListener("click",event=>{const sender=selected,control=event.currentTarget;if(!sender)return;run(null,async()=>{
  if(!await confirm("Restore sender?",sender,"New email from this sender can receive dispatch suggestions again.","Restore sender",control))return;
  await request(EmailSyncAccounts,"RestoreSender",{AccountKey:key,Sender:sender});
  changed();notify(sender+" is restored.");
 });});
 return {show,ignoreEmailSender};
})();
