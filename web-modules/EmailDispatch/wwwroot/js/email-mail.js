"use strict";
window.EmailMail=(()=>{
 const key=EmailDispatchAccounts.key,root=document.getElementById("mail-workspace-host");
 const frame=root.querySelector("#mail-html");frame.setAttribute("sandbox","allow-scripts allow-popups allow-popups-to-escape-sandbox");
 const awarenessControllers=[];
 const local=window.EmailFF?.local===true;
 const call=(method,args={})=>local?EmailFF.mail(method,args):EmailDispatchUi.request(EmailObservations,method,{AccountKey:key,...args});
 return IFMailWorkspace.create({root,ui:EmailDispatchUi,compose:EmailComposeControls,directSend:true,
 accountKey:key,pendingKey:"EmailDispatch.Mail.Pending."+key,call,combinedInbox:!window.EmailFF,
 matchesMailbox:mailbox=>EmailDispatchAccounts.inboxes.some(row=>row.AccountKey===key&&row.Email===mailbox.Address),
 account:()=>{if(local)return Promise.resolve(EmailFF.mailbox);if(EmailDispatchAccounts.current?.Provider!=="IF.Mail"||!EmailDispatchAccounts.current?.Connected)throw new EmailDispatchUi.UserError("Choose a connected IF.Mail account in Accounts.");return call("GetMailAccount");},
  stateChanged:()=>document.dispatchEvent(new Event("email-mail-state")),
  inboxCount:EmailDispatchAccounts.inboxCount,
 bindFrame:local?EmailFF.bindFrame:EmailDispatchUi.bindEmailFrame,formattedBody:message=>local?Promise.resolve({Html:message.Html}):call("GetMailFormattedBody",{MessageID:message.MessageID}),
 clearReview:()=>EmailDispatchReview.clearMail(),renderReview:()=>{if(!window.EmailFF||EmailFF.canReview)EmailDispatchReview.renderMail();},openReview:(...args)=>{if(!window.EmailFF||EmailFF.canReview)return EmailDispatchReview.openMail(...args);},
 watchInbox:(...args)=>EmailDispatchAccounts.watchInbox(...args),
 awareness:(load,open)=>{const controller=new EmailMailAwareness.Controller(key,load,open),host=EmailDispatchUi.text("div","","ed-secondary-actions");host.id="mail-notification-settings";document.getElementById("view-accounts").append(host);controller.mount(host);awarenessControllers.push(host);return controller;},
 dispose:()=>awarenessControllers.forEach(host=>host.remove())
 });
})();
