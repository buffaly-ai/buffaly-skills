"use strict";
// Email review: shows what a rule or the dispatch agent decided for each email and gives Matt three ways to act on it.
// Confirm sends the decision, Add a note returns the email to the dispatch agent, and Pick a session sends it to a session
// he chooses. Every call goes through the generated JsonWs clients; the server owns every guard and state change.
(() => {
 const {$,text,escape,link,notify,run,request,button,status,date,facts,details,PagedGrid,dialog}=EmailDispatchUi;
    let selectedEmail=null, selectedRule=null, ruleSession="", actingWork=null, confirmMethod="ConfirmDispatch", confirmSourceRevision="", pickMode="send", picked=null, pollTimer=0, inboxTimer=0, syncBusy=false, syncAvailable=false, bodyRequest=0;
 // Mirrors EmailDispatchActions.OpenStates and Confirm's state check, so a command is shown only where the server accepts it.
 const openStates=["Pending","Suggested","AutomaticReady","NeedsDestination","Notice","NoAction","Unclassified","Conflict","NeedsReview","Error","PreviouslyHandled","Prepared","AgentEvaluationRequired","PreparationFailed","Disabled"];
  const submissions=new Set(), failedInstructions=new Map();
   let emailHash=null,conversationThread=null,mailReview=null;
   const isCurrentEmail=key=>location.hash===emailHash&&selectedEmail?.Email.ObservationKey===key&&(!mailReview||mailReview.IsCurrent());
 const isOpen=work=>!submissions.has(work.WorkKey)&&!work.MessageKey&&!work.LocalDisposition&&openStates.includes(work.State);
  const readyStates=["Suggested","AutomaticReady"];
  const isConfirmable=work=>isOpen(work)&&readyStates.includes(work.State)&&!!work.Destination;
  const analysisNote="Choose the best existing destination session for this email. If it contains multiple issues, select the primary owner and scope the assignment. Do not send.";
  const behaviors={Route:rule=>"Suggest "+(rule.WorkSession||"its session"),Processor:()=>"Run its processor",Agent:()=>"Offer agent analysis",Notice:()=>"Record as a notice",Disabled:()=>"Off",Archive:()=>"Archive in Email Dispatch",AutoDispatch:()=>"Auto-dispatch to a verified session"};
 const behavior=rule=>(behaviors[rule.Outcome]??behaviors.Agent)(rule);
   const testLabels={RouteSelected:"A rule suggests a session",ProcessorSelected:"A processor rule matched",AgentEvaluationRequired:"Agent analysis available",Notice:"Notice only",Disabled:"The matching rule is off",Unclassified:"No rule matched",NeedsReview:"Needs review",Conflict:"Two rules matched",Error:"The rule check failed"};
   // Evidence shows the typed records (EmailAccountView, EmailDecisionView, EmailLearningStep, EmailDeliveryView) as human facts in
   // the shared Inputs table and Grid (UI-STD-01 Principles 4 and 13): shared labels and status elements and local times. Keys,
   // revisions, prototype names, raw tokens, exception text, raw receipts and serialized delivery results are not shown; opaque
   // keys stay only in routes and commands. Empty values are left out, as facts() does.
   const filled=rows=>rows.filter(([,value])=>value!==null&&value!==undefined&&value!=="");
   const when=value=>value?date(value):null;
   const {describe,syncStatus}=EmailDispatchUi;
   function evidenceBlock(title,rows,className){const block=document.createElement("div");block.className=className;block.append(text("p",title,"ed-meta"),details(filled(rows)));return block;}
   const routingChange=d=>{const change=describe("routingChange",d.NodeChange),moved=d.MovedChildren?.length??0;return change&&moved?change+" · moves "+moved+" existing "+(moved===1?"category":"categories"):change;};
   const decisionRows=d=>[["Outcome",describe("decisionOutcome",d.Outcome)],["Destination",d.Destination],["Rationale",d.Rationale],["Routing change",routingChange(d)]];
   const accountRows=a=>[["Mailbox",a.Email],["Provider",a.Provider],["Status",syncStatus(a)],["Progress",describe("syncPhase",a.Phase)],["Window start",when(a.WindowStartUtc)],["Window end",when(a.WindowEndUtc)],["Messages read",a.EnumeratedCount],["Pages read",a.PageCount],["Last success",when(a.LastSuccessUtc)]];
   const deliveryRows=d=>[["Status",status(d.Status,d.Destination)],["Destination",d.Destination]];
   function replayGrid(steps){const host=document.createElement("div");host.className="ed-grid-host ed-replay-evidence";const table=text("table","","ed-grid Grid"),head=document.createElement("thead"),heading=document.createElement("tr"),body=document.createElement("tbody");for(const name of ["Step","Status","When"])heading.append(text("th",name));head.append(heading);for(const step of steps){const row=document.createElement("tr"),state=document.createElement("td");state.append(status(step.Status));row.append(text("td",describe("learningStep",step.Action)??""),state,text("td",when(step.Utc)??""));body.append(row);}table.append(head,body);host.append(table);return host;}
  const confirmDialog=dialog("confirm-dialog"), noteDialog=dialog("note-dialog"), pickDialog=dialog("pick-dialog"), createDialog=dialog("create-dialog"), clearDialog=dialog("clear-dialog");
  const arrivalDialog=dialog("arrival-dialog");
  let arrivalSource=null;
  testLabels.Archive="Would archive in Email Dispatch";
  testLabels.AutoDispatch="Would check the session before dispatch";
  function show(name) { document.querySelectorAll(".ed-view").forEach(view=>view.hidden=view.id!=="view-"+name); const nativeMail=name==="all-ifmail"||name==="mail"||name.startsWith("mail-");$("mail-workspace").hidden=!nativeMail; const view=document.getElementById("view-"+name);if(view.closest("#conversation-reader"))$("view-conversation").hidden=false; const mail=nativeMail||["conversation","conversations","message","email","inbox","evidence"].includes(name); document.querySelectorAll(".ed-nav a").forEach(a=>a.toggleAttribute("aria-current",mail?a.id==="mail-nav":a.hash==="#"+(name==="rule"?"rules":name))); document.querySelectorAll('.ed-nav a[aria-current]').forEach(a=>a.setAttribute("aria-current","page")); window.scrollTo(0,0); const heading=$("view-"+name).querySelector("h1"); heading?.focus({preventScroll:true,focusVisible:false}); }
  const inboxGrid=new PagedGrid("inbox","inbox-pager","search", args=>request(EmailObservations,"GetInbox",{AccountKey:EmailDispatchAccounts.key,State:$("state").value,...args}), items=>`<table class="ed-grid Grid"><thead><tr><th class="ed-sender-cell">From</th><th>Email</th><th class="ed-time-cell">Received</th><th class="ed-state-cell">Status</th></tr></thead><tbody>${items.map(item=>{const [name,kind]=EmailDispatchUi.state(item.ReviewState);return `<tr data-row-href="#email/${encodeURIComponent(item.ObservationKey)}"><td class="ed-sender-cell"><span class="ed-cell-secondary" title="${escape(item.Sender)}">${escape(item.Sender)}</span></td><td><a href="#email/${encodeURIComponent(item.ObservationKey)}" title="${escape(item.Subject)}">${escape(item.Subject||"No subject")}</a><span class="ed-cell-secondary ed-mobile-meta">${escape(item.Sender)} · ${escape(date(item.ReceivedUtc))}</span></td><td class="ed-time-cell" title="${escape(date(item.ReceivedUtc))}">${escape(date(item.ReceivedUtc,true))}</td><td class="ed-state-cell"><span class="ed-status ed-status-${kind}">${escape(name)}</span></td></tr>`;}).join("")}</tbody></table>`,"No emails match. Change the search or filter.");
   let reviewPosition=null;
   const emailNavigation=new EmailDispatchUi.RecordNavigation("email-navigation",args=>request(EmailObservations,"GetInbox",args),item=>item.ObservationKey,key=>"#email/"+encodeURIComponent(key),position=>{reviewPosition=position;});
   const reviewPreferences=new LocalStorage2(), reviewFilterKey="EmailDispatch."+EmailDispatchAccounts.key+".Review.Show";
  function restoreReviewFilter(){
   const saved=reviewPreferences.get(reviewFilterKey);
   if([...$("state").options].some(option=>option.value===saved)&&$("state").value!==saved){$("state").value=saved;inboxGrid.skip=0;}
  }
 // Rule nodes come from the published rule snapshot, so the list never waits on the dispatch agent's session.
 const rulesGrid=new PagedGrid("program","rule-pager","rule-search",args=>request(EmailObservations,"GetRuleNodes",{...args,Search:args.Search??""}),items=>`<table class="ed-grid ed-grid-rules Grid"><thead><tr><th class="ed-rule-name">Rule</th><th>What happens</th><th class="ed-rule-state">Status</th></tr></thead><tbody>${items.map(rule=>`<tr><td><a href="#rule/${encodeURIComponent(rule.PrototypeName)}" title="${escape(rule.EntityName)}">${escape(rule.EntityName)}</a>${["Archive","AutoDispatch"].includes(rule.Outcome)?`<span class="ed-cell-secondary">${escape(rule.ContextSummary)}</span>`:""}</td><td class="ed-rule-behavior">${escape(behavior(rule))}</td><td><span class="ed-status ed-status-${rule.Outcome==="Disabled"?"neutral":"success"}">${rule.Outcome==="Disabled"?"Off":"Active"}</span></td></tr>`).join("")}</tbody></table>`,"No rules match. To add one, open an email and choose Buffaly → Create rule.");
 // Pick a session: Buffaly's recent sessions, server-searched and paged; archived sessions and the dispatch agent are excluded by the server.
 const pickGrid=new PagedGrid("pick-grid","pick-pager","pick-search",args=>request(EmailObservations,"GetRecentSessions",{...args,Search:args.Search??""}),items=>`<table class="ed-grid Grid"><thead><tr><th class="ed-pick-cell"><span class="visually-hidden">Select</span></th><th>Session</th><th class="ed-time-cell">Last active</th></tr></thead><tbody>${items.map((session,index)=>`<tr><td class="ed-pick-cell"><input type="radio" name="pick-session" id="pick-${index}" value="${escape(session.SessionKey)}" data-name="${escape(session.Name)}"${picked?.SessionKey===session.SessionKey?" checked":""}></td><td><label for="pick-${index}" class="ed-pick-label">${escape(session.Name)}</label><span class="ed-cell-secondary">${escape(session.Purpose)}</span></td><td class="ed-time-cell">${escape(date(session.LastUpdated))}</td></tr>`).join("")}</tbody></table>`,"No sessions match. Change the search.");
 pickGrid.SkipSize=10;
 pickGrid.liveSearch(()=>{picked=null;pickSelection();},()=>$("pick-dialog").open);
 $("pick-dialog").addEventListener("close",()=>pickGrid.cancelSearch());
   inboxGrid.rememberRowOnReturn();
   inboxGrid.extraKey=()=>$('state').value;
   inboxGrid.parameters=()=>({State:$("state").value});
  const inboxSelection=EmailDispatchUi.archiveSelection(EmailDispatchAccounts.key,inboxGrid,document.getElementById("review-commands"),item=>item.ObservationKey,()=>!$("view-inbox").hidden&&(!location.hash||location.hash==="#inbox"),async item=>{
     const email=await readEmail(item.ObservationKey);
     if(email.Email.ObservationKey!==item.ObservationKey||email.Email.ThreadId!==item.ThreadId)throw new EmailDispatchUi.UserError("The email changed. Reopen it to review its status.");
   for(const work of email.Works)if(!work.LocalDisposition&&work.State!=="Superseded")await request(EmailWorks,"SetDisposition",{WorkKey:work.WorkKey,Disposition:"Archived"});
   },()=>EmailConversations.invalidate());
    const inboxAnalyze=inboxSelection.addAction("Analyze selected",async(items,control)=>{
    let requested=0,pending=0;const failed=[];
    for(const item of items){try{
      const email=await readEmail(item.ObservationKey);
     const works=email.Works.filter(isOpen);
     if(!email.Frame||["Spam","Trash"].includes(email.Email.ReviewState)||!works.length)throw new Error("This email is not available for analysis.");
     let queued=false;
     for(const work of works){
      // A pending analysis already has an owning worker; repeated clicks must not append another note.
      if(work.State==="Pending"){pending++;continue;}
      submissions.add(work.WorkKey);
      try{await request(EmailWorks,"AddDispatchNote",{WorkKey:work.WorkKey,ExpectedDecisionRevision:work.DecisionRevision,Note:analysisNote});queued=true;}
      finally{submissions.delete(work.WorkKey);}
     }
     if(queued)requested++;
     control.selected.delete(item.ObservationKey);
     }catch(error){control.selected.set(item.ObservationKey,item);failed.push(item.Subject||"No subject");console.error("Email analysis request failed",error);}}
    inboxGrid.invalidate();EmailConversations.invalidate();
    if(!$('view-inbox').hidden){
     notify(`${requested} ${requested===1?"email queued":"emails queued"} for analysis.${pending?" "+pending+" already waiting for analysis.":""}${failed.length?" Could not request analysis: "+failed.join("; ")+". Those emails remain selected.":""}`,failed.length?"Warning":"Success");
     control.refresh();
    }else control.clear();
    },"fa-search",true);
    // Analyze keeps the batch lock. Inline Archive only removes its own conversation.
    // Current email/revision/mailbox checks remain in those operations, not in the rendered status.
    const inboxComplete=inboxGrid.OnComplete;
    inboxGrid.OnComplete=()=>{
     inboxComplete();
     const rows=document.querySelectorAll("#inbox tbody tr");
     inboxGrid.page.Items.forEach((item,index)=>{
      const cell=rows[index].querySelector(".ed-state-cell"),state=item.ReviewState;
      const group=document.createElement("div");group.className="ed-row-state";
      group.append(...cell.childNodes);cell.append(group);
      const actions=document.createElement("span");actions.className="ed-row-actions";
      if(["Unclassified","AgentEvaluationRequired","Disabled"].includes(state))
       actions.append(button("Analyze email",()=>inboxSelection.executeCommand(inboxAnalyze,[item]),true,"fa-search",true,true));
      else if(readyStates.includes(state))
       actions.append(button("Review and send",control=>confirmFromInbox(item,control),true,"fa-arrow-right",true,true));
      else if(openStates.includes(state)&&state!=="Pending"){
       const choose=["NeedsDestination","NeedsReview","Conflict","Error","PreparationFailed"].includes(state);
       const label=choose?"Select destination":"Review and send",anchor=link("","#email/"+encodeURIComponent(item.ObservationKey)+(choose?"/pick":""));
       anchor.title=label;anchor.setAttribute("aria-label",label);const icon=text("i","","fas "+(choose?"fa-location-arrow":"fa-arrow-right"));icon.setAttribute("aria-hidden","true");anchor.append(icon);actions.append(anchor);
      }
      if(!["Archived","Dismissed","Trash","Spam"].includes(state))
       actions.append(button("Archive",()=>inboxSelection.archiveRow(item),false,"fa-archive",true,true));
      group.append(actions);
     });
     inboxSelection.bindArchiveRows();
     inboxSelection.reportArchiveErrors();
    };
   // Gmail's existing inbox is the stored Email review list; IF.Mail acknowledges only its native Inbox.
   EmailDispatchAccounts.watchInbox(inboxGrid,args=>EmailDispatchAccounts.current?.Provider==="Gmail"&&!$("view-inbox").hidden&&(location.hash==="#inbox"||!location.hash)&&args.State==="");
   document.addEventListener("email-archive",()=>inboxGrid.markStale());
   window.addEventListener("beforeunload",event=>{if(inboxSelection.archiving()){event.preventDefault();event.returnValue="";}});
   const archiveOlderDialog=dialog("archive-older-dialog");let archiveBefore=0;
   const archiveOlder=button("Archive older emails",control=>{
    const before=new Date();before.setHours(0,0,0,0);archiveBefore=before.getTime();
    $("archive-older-sentence").textContent="Archive all emails received before today ("+before.toLocaleDateString()+") in the dispatcher only? Remote mail and delivery history will not change.";
    archiveOlderDialog.open(control);
   },false,"fa-archive");
   document.getElementById("review-commands").append(archiveOlder);
   $("archive-older-form").addEventListener("submit",event=>{
    event.preventDefault();
    if(archiveOlder.disabled)return;
    archiveOlderDialog.close();
    void run(archiveOlder,()=>inboxSelection.archiveOlder(archiveBefore));
   });
   let accountsAt=0;
  async function accounts() {
     const values=await EmailDispatchAccounts.load();
   const account=EmailDispatchAccounts.current;
    accountsAt=Date.now();syncAvailable=!!account?.Available;

   const [syncName,syncKind]=EmailDispatchUi.syncState(account);
   $("sync-status").textContent=syncName; $("sync-status").className="ed-status ed-status-"+syncKind;
    if(!$("view-evidence").hidden)$("sync-evidence").replaceChildren(...values.map(value=>details(filled(accountRows(value)))));
    syncControls();
   if(!EmailDispatchAccounts.canOpen&&location.hash!=="#accounts"&&!combinedRoute())location.hash="#accounts";
  }
  function combinedRoute(){return location.hash.startsWith("#all-ifmail")&&!!EmailDispatchAccounts.combinedFolder();}
  let combinedFolder="Inbox";
  // Keep the same mailbox color across pages and filters, independent of row order.
  function inboxLabel(accountKey,email){
   let hash=0;
   for(let i=0;i<accountKey.length;i++)hash=(Math.imul(hash,31)+accountKey.charCodeAt(i))>>>0;
   return `<span class="ed-recipient-chip ed-inbox-label" data-tone="${hash%10}"><span><span class="ed-inbox-prefix">${combinedFolder==="Inbox"?"Inbox":"Mailbox"}: </span>${escape(email)}</span></span>`;
  }
  // Each reader owns one account for its entire document lifetime, including drafts and reply credentials.
  const combinedView=document.getElementById("view-all-ifmail");
  document.querySelector("#mail-workspace .ed-workspace-content").append(combinedView);
  combinedView.insertAdjacentHTML("afterbegin",IFMailWorkspaceMarkup.listHeader("combined"));
  const combinedUnread=EmailMail.unreadToggle(document.getElementById("combined-filter-commands"),value=>{
   if(combinedSelection.running||combinedSelection.loading)return;
   combinedUnread.setPressed(value);checkCombined();
  });
  combinedUnread.id="combined-unread";
  function combinedRows(items){
   const drafts=combinedFolder==="Drafts";
   return EmailMail.mailRows(items,drafts,row=>({
    href:EmailDispatchAccounts.threadUrl(row.AccountKey,drafts?row.DraftID:row.Conversation.ConversationID,combinedFolder,drafts?row.MailboxID:row.Conversation.MailboxID),
    mailbox:{Address:row.Email,Addresses:[]},label:inboxLabel(row.AccountKey,row.Email)
   }),combinedFolder==="Inbox"?"Inbox":"Mailbox");
  }
  let combinedSearch="";
  function loadCombined({PageToken,NumRows}){
   const page={PageToken,NumRows};
   if(combinedFolder==="Drafts")return request(EmailObservations,"GetCombinedDrafts",page);
   if(combinedFolder==="Sent")return request(EmailObservations,"GetCombinedSent",{...page,Search:combinedSearch});
   return request(EmailObservations,"GetCombinedInbox",{...page,Search:combinedSearch,UnreadOnly:combinedUnread.getAttribute("aria-pressed")==="true"});
  }
  const combined=new EmailDispatchUi.CursorGrid("combined-list","combined-pager","combined-search",
   loadCombined,combinedRows,"No conversations match. Change the search or check mail again.");
  combined.extraKey=()=>[combinedFolder,combinedSearch,combinedUnread.getAttribute("aria-pressed")];
  // The account is immutable per document. Hand only the server query and cursor to the
  // matching reader in this tab. Browser Back also works without a cached document.
  const returnKey="EmailDispatch.AllIFMail."+location.pathname;
  let returnPosition=null,restoreTop=null;
  $("combined-list").addEventListener("click",event=>{
   const anchor=event.target.closest("a[href]");
   if(!anchor||!anchor.closest("tr[data-row-href]")||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   const position={folder:combinedFolder,search:combinedSearch,unread:combinedUnread.getAttribute("aria-pressed")==="true",page:combined.position(),top:scrollY};
   history.replaceState({...history.state,combinedInbox:position},"");
   if(anchor.search===location.search)returnPosition=position;
   else sessionStorage.setItem(returnKey,JSON.stringify({reader:anchor.href,position}));
  });
  if(!window.EmailFF&&location.hash.includes("/all-ifmail")){
   const saved=JSON.parse(sessionStorage.getItem(returnKey));
   sessionStorage.removeItem(returnKey);
   if(saved?.reader===location.href)returnPosition=saved.position;
  }
  function openCombined(){
   const saved=history.state?.combinedInbox??returnPosition;
   returnPosition=null;
   const folder=EmailDispatchAccounts.combinedFolder(),drafts=folder==="Drafts";
   const position=saved?.folder===folder?saved:null;
   if(folder!==combinedFolder){
    combined.cancelSearch();combinedSelection.clear();$("combined-list").replaceChildren();
    $("combined-search").value=combinedSearch="";combinedUnread.setPressed(false);
   }
   combinedFolder=folder;combined.itemLabel=drafts?"drafts":"conversations";
   $("combined-title").textContent=folder;
   $("combined-form").hidden=drafts;
   $("combined-commands").hidden=folder!=="Inbox";
   combinedUnread.hidden=folder!=="Inbox";
   const actions=combinedView.querySelector(drafts?"#combined-filter-commands":"#combined-form .ed-search");
   actions.appendChild(document.getElementById("combined-refresh"));
   if(!position){checkCombined();return;}
   $("combined-search").value=combinedSearch=position.search;
   combinedUnread.setPressed(position.unread);
   if(folder==="Inbox"&&combined.skip===position.page.skip&&combined.loadedKey===combined.viewKey()&&
      JSON.stringify(combined.position().tokens)===JSON.stringify(position.page.tokens)&&combinedSelection.moving()){
    window.scrollTo({top:position.top,behavior:"instant"});return;
   }
   restoreTop=position.top;
   combined.restore(position.page);
  }
  window.addEventListener("pageshow",event=>{if(event.persisted&&combinedRoute())openCombined();});
  const combinedBusy=combined.busy.bind(combined),combinedComplete=combined.OnComplete;
  combined.busy=value=>{
   combinedBusy(value);
   $("combined-count").textContent=value?"Checking inboxes…":"";
   $("combined-issues").hidden=true;
   $("combined-form").inert=value;
   if(value)$("combined-pager").hidden=true;
  };
  combined.OnComplete=()=>{
   combinedComplete();
   const {AccountCount,Unavailable,Items}=combined.page,issues=$("combined-issues");
   $("combined-count").textContent=AccountCount?`${AccountCount-Unavailable.length} of ${AccountCount} ${combinedFolder==="Inbox"?"inboxes":"mailboxes"} checked`:"";
   issues.hidden=!Unavailable.length;
   issues.textContent=Unavailable.length?`Could not check ${Unavailable.join(", ")}. Choose Check mail to retry or reconnect in Accounts.`:"";
   if(!AccountCount)$("combined-list").replaceChildren(link("Connect an IF.Mail mailbox in Accounts","#accounts"));
   else if(!Items.length&&Unavailable.length===AccountCount)$("combined-list").replaceChildren();
   else if(!Items.length&&combinedFolder==="Drafts")$("combined-list").querySelector(".ed-empty").textContent="No drafts here. Check mail again.";
   if(restoreTop!==null&&combinedRoute()){
    window.scrollTo({top:restoreTop,behavior:"instant"});restoreTop=null;
   }
  };
  // Native IDs repeat across accounts. Bind every read and write to the selected row, never the header account.
  async function combinedSource(item){
   const {AccountKey,Email,Conversation:{MailboxID,ConversationID}}=item;
   const mismatch=()=>new EmailDispatchUi.UserError("The mailbox or conversation changed. Check mail and select it again.");
   if(!AccountKey||!Email||!Number.isInteger(MailboxID)||MailboxID<=0||!Number.isInteger(ConversationID)||ConversationID<=0)throw mismatch();
   const mailbox=await request(EmailObservations,"GetMailAccount",{AccountKey});
   if(mailbox.MailboxID!==MailboxID||mailbox.Address!==Email)throw mismatch();
   async function call(method,args){
    const result=await request(EmailObservations,method,{...args,AccountKey});
    if(method==="GetMailMessage"&&(result.MessageID!==args.MessageID||result.MailboxID!==MailboxID||result.ConversationID!==ConversationID))throw mismatch();
    if(method==="SaveMailState")document.dispatchEvent(new Event("email-mail-state"));
    return result;
   }
   return {call,MailboxID,ConversationID};
  }
  const combinedKey=item=>JSON.stringify([item.AccountKey,item.Conversation.MailboxID,item.Conversation.ConversationID]);
  const combinedName=item=>`${item.Email} · ${item.Conversation.Subject||"No subject"}`;
  const combinedSelection=EmailMail.bindBulk(combined,document.getElementById("combined-commands"),{
   key:combinedKey,label:combinedName,currentFolder:()=>combinedFolder,compact:true,combined:true,
   unreadOnly:()=>combinedUnread.getAttribute("aria-pressed")==="true",isVisible:()=>combinedRoute()&&combinedFolder==="Inbox"&&!combinedView.hidden,
   resolve:combinedSource,afterChange:()=>{inboxGrid.invalidate();EmailConversations.invalidate();}
  });
  combinedSelection.canSelect=()=>combinedFolder==="Inbox";
  for(const id of ["combined-unread","combined-refresh","combined-search"])combinedSelection.addBusyControl(document.getElementById(id));
  const reviewHost=document.getElementById("combined-decisions");
  let reviewItem=null,reviewSource=null,reviewVersion=0;
  function resetCombinedReview(){
   ++reviewVersion;
   if(mailReview?.Combined)clearMailReview();
   reviewHost.replaceChildren();
  }
  function closeCombinedReview(){
   resetCombinedReview();reviewItem=null;reviewSource=null;
   reviewMessages.cancelSearch();$("combined-review").hidden=true;
  }
  async function reviewMessage(row){
   resetCombinedReview();
   if(!row)return;
   const version=reviewVersion,item=reviewItem;
   const current=()=>version===reviewVersion&&combinedRoute()&&reviewItem===item;
   reviewHost.textContent="Checking message…";
   try{
    const message=await reviewSource.call("GetMailMessage",{MessageID:row.MessageID});
    if(!current())return;
    if(message.Direction!=="Incoming"||message.IsTrashed||message.IsSpam||message.IsArchived){
     reviewHost.textContent="Choose an incoming message that is still in the inbox.";return;
    }
    await openMailReview(message,current,item);
   }catch(error){if(current()){reviewHost.textContent="Could not review this message. Check mail and try again.";throw error;}}
  }
  const reviewMessages=new PagedGrid("combined-messages","combined-messages-pager","combined-search",
   ({SkipRows,NumRows})=>reviewSource.call("GetMailConversation",{ConversationID:reviewSource.ConversationID,SkipRows,NumRows}),
   rows=>`<table class="ed-grid Grid"><thead><tr><th>Message</th><th>From</th><th>When</th></tr></thead><tbody>${rows.map(row=>`<tr><td>${escape(row.Subject||"No subject")}</td><td>${escape(row.From.join(", "))}</td><td>${escape(date(row.EmailDateUtc))}</td></tr>`).join("")}</tbody></table>`,
   "No messages available. Check mail and select another conversation.");
  const messageChoice=new EmailDispatchUi.SingleGridSelection(reviewMessages,row=>row.MessageID,row=>row.Subject||"No subject",row=>run(null,()=>reviewMessage(row)),"Choose message");
  const messagesComplete=reviewMessages.OnComplete;
  reviewMessages.OnComplete=()=>{
   messagesComplete();
   const single=!reviewMessages.skip&&!reviewMessages.page.HasMore&&reviewMessages.page.Items.length===1;
   $("combined-messages").hidden=single;
   if(single)run(null,()=>reviewMessage(reviewMessages.page.Items[0]));
   else if(!messageChoice.item&&reviewMessages.page.Items.length)reviewHost.textContent="Choose the message to dispatch.";
  };
  const dispatchSelection=combinedSelection.addAction("Dispatch",async ([item])=>{
   const source=await combinedSource(item);
   if(!combinedRoute())return;
   reviewItem=item;reviewSource=source;messageChoice.selectedKey=null;
   $("combined-review-title").textContent=combinedName(item);
   $("combined-review").hidden=false;$("combined-messages").hidden=false;
   reviewMessages.reset();$("combined-review-title").focus();
  },"fa-share-square",false,false);
  combinedSelection.command.before(dispatchSelection);
  const bulkAvailable=combinedSelection.isAvailable,updateSelection=combinedSelection.update.bind(combinedSelection);
  combinedSelection.isAvailable=command=>command===dispatchSelection?combinedSelection.selected.size===1&&combined.page.Items.some(item=>combinedSelection.selected.has(combinedKey(item))):bulkAvailable(command);
  combinedSelection.update=()=>{
   if(reviewItem&&(combinedSelection.running||combinedSelection.loading||combinedSelection.selected.size!==1||!combinedSelection.selected.has(combinedKey(reviewItem))))closeCombinedReview();
   updateSelection();
  };
  window.addEventListener("beforeunload",event=>{if(combinedSelection.running){event.preventDefault();event.returnValue="";}});
  function checkCombined(){if(combinedSelection.running)return;combinedSearch=$("combined-search").value;combined.reset();}
function syncControls() { $("check-now").disabled=syncBusy||!syncAvailable; }
 async function checkGmail() {
  if(syncBusy||!syncAvailable) return;
  syncBusy=true; syncControls();
  try {
   notify("Checking mailbox…");
   await request(EmailSyncAccounts,"Synchronize",{AccountKey:EmailDispatchAccounts.key});
    EmailConversations.invalidate();inboxGrid.markStale();
    await Promise.all([accounts(),inboxGrid.refreshQuietly(inboxIdle)]);
   notify("Mailbox check completed.");
  } finally { syncBusy=false; syncControls(); }
 }
  // Keyed server reads authorize the workspace, not the selected mailbox. Every review response
  // passes this one check before becoming state, evidence, rendered body or actionable work.
  function selectedMailboxEmail(email,accountKey=EmailDispatchAccounts.key) {
   if(email.Email.AccountKey!==accountKey)throw new EmailDispatchUi.UserError("This email belongs to another mailbox. Open that mailbox from Accounts.");
   return email;
  }
   async function readEmail(key,accountKey=EmailDispatchAccounts.key) {
    const review=mailReview&&isCurrentEmail(key)?mailReview:null;
    const email=await request(EmailObservations,"GetEmail",{ObservationKey:key});
    try{
     selectedMailboxEmail(email,review?review.AccountKey:accountKey);
     if(email.Email.ObservationKey!==key)throw new EmailDispatchUi.UserError("The email changed. Reopen it before acting.");
     if(review)validateMailEmail(email,review.Source,review.AccountKey);
     return email;
    }catch(error){
     if(review&&review===mailReview){clearMailReview();review.Host.textContent="The dispatch source changed. Reopen this email before acting.";}
     throw error;
    }
   }
  async function load(key) { selectedEmail=await readEmail(key); }
     async function openEmail(key,thread=null,conversationVersion=null,presentation=null,action=null) {
    const expectedHash=location.hash;
    selectedEmail=null;
     $("subject").textContent="Loading email…";$("works").replaceChildren();$("email-commands").replaceChildren();
     $("sender").textContent="";$("received").textContent="";$("body").textContent="";
     $("email-recipients").replaceChildren();
    const bodyVersion=++bodyRequest; emailBody.reset(); $("body-loading").hidden=true;
    const updated=await request(EmailObservations,"GetEmail",{ObservationKey:key});
    if(location.hash!==expectedHash||bodyVersion!==bodyRequest||(conversationVersion!==null&&!EmailConversations.isCurrent(conversationVersion)))return;
    try { selectedEmail=selectedMailboxEmail(updated); }
    catch(error) { $("subject").textContent="Email unavailable";throw error; }
    emailHash=expectedHash;conversationThread=thread;
    $("email-back").href="#inbox";$("email-back").setAttribute("aria-label","Back to inbox");show("email");
    if(!thread&&reviewPosition?.Keys.includes(key)){
     // Per-history-entry context survives reload/back without changing the email URL or another tab's list.
     history.replaceState({...history.state,emailReview:reviewPosition},"",location.href);
     void emailNavigation.show(reviewPosition,key);
    }
  $("subject").textContent=selectedEmail.Email.Subject||"No subject"; $("sender").textContent=selectedEmail.Email.Sender; $("received").textContent=date(selectedEmail.Email.ReceivedUtc); $("body").textContent=selectedEmail.Frame?selectedEmail.Frame.BodyText||"This message has no readable text.":"This email could not be read. View evidence for details."; $("test").hidden=!selectedEmail.Frame||selectedEmail.Email.ReviewState==="Spam"; $("test-result").textContent="";
    const recipients=selectedEmail.Recipients??selectedEmail.Frame??{};
    $("email-recipients").replaceChildren(EmailDispatchUi.recipientHeader(recipients));
    const commands=$("email-commands"),source=selectedEmail;
    if(EmailDispatchAccounts.current?.Provider==="Gmail"&&source.Frame&&source.Email.ReviewState!=="Spam")commands.append(button("Reply",control=>EmailGmailReply.open(source,control,()=>isCurrentEmail(key)),true,"fa-reply"));
   commands.append(button("Archive in Email Dispatch",()=>{if(isCurrentEmail(key))inboxSelection.archiveReader(source.Email);},false,"fa-archive",true,false,"Archive"));
    const more=EmailDispatchUi.dropdown("email-more-menu","More");
    if(!thread&&source.Email.ThreadId)more.items.append(link("Messages in this conversation","#thread/"+encodeURIComponent(source.Email.ThreadId)));
    emailBody.mount(more.items);commands.append(more.element);
    works(); schedule(); $("subject").focus({preventScroll:true,focusVisible:false});
    if(action){const work=selectedEmail.Works.find(isOpen);if(!work)throw new EmailDispatchUi.UserError("This email's decision changed. Review its current status before acting.");if(action==="pick")openPick("send",work);else if(action==="note")openNote(work);}
   if(selectedEmail.Frame){if(presentation)emailBody.show(presentation.Body);else void formattedBody(key,bodyVersion);}
 }
 // Presentation is fetched once per open, not by the decision poll. A late response cannot replace another email.
 async function formattedBody(key,version) {
  const loading=$("body-loading"); loading.textContent="Loading formatted email…"; loading.hidden=false;
  try {
   const body=await request(EmailObservations,"GetFormattedBody",{ObservationKey:key});
    if(version!==bodyRequest||!isCurrentEmail(key)) return;
   emailBody.show(body);
   loading.hidden=true;
  } catch(error) {
    if(version!==bodyRequest||!isCurrentEmail(key)) return;
   loading.textContent="Formatted email could not be loaded. Showing the captured text.";
  }
 }
 // Bound auto-expansion: retained vh/percentage CSS can otherwise grow with every parent resize.
 // Larger mail scrolls inside the frame; saturation ends the feedback without discarding content.
 // The opaque-origin frame can report its size only, never commands or arbitrary DOM mutations.
  const emailBody=EmailDispatchUi.bindEmailFrame($("body-html"),$("body"));
    async function reload(focus) { const key=selectedEmail.Email.ObservationKey,hash=emailHash,review=mailReview; const updated=await readEmail(key); if(mailReview!==review||emailHash!==hash||!isCurrentEmail(key))return; selectedEmail=updated;works(); schedule(); if(focus) (mailReview?.Host??$("works")).querySelector(".ed-decision")?.focus({preventScroll:true}); }
  // The feed worker and other tabs can change an open decision. While it is actionable or learning is pending the email
 // is re-read every 10 seconds (one bounded GetEmail read), never while a dialog is open, so no Refresh command is needed.
 function schedule() {
  clearTimeout(pollTimer);
    if(!selectedEmail.Works.some(work=>isOpen(work)||work.State==="GuidedDispatchReady"||work.LearningState==="Pending")) return;
  const key=selectedEmail.Email.ObservationKey;
   pollTimer=setTimeout(()=>run(null,async()=>{ if(!isCurrentEmail(key)) return; if(document.querySelector("dialog[open],[popover]:popover-open")) { schedule(); return; } await reload(false); }),10000);
 }
  function works() {
     const host=mailReview?.Host??$("works");
     host.replaceChildren();
     const commands=mailReview?mailReview.Commands:$("email-commands");
     let menu;
     if(commands){
      commands.querySelectorAll(".ed-dispatch-command").forEach(command=>command.remove());
      menu=EmailDispatchUi.dropdown(mailReview?"mail-buffaly-menu":"email-buffaly-menu","Buffaly");menu.element.classList.add("ed-dispatch-command");commands.append(menu.element);
      if(mailReview)mailReview.Menu=menu;
     }
  // Only current decisions. A decision the requeue replaced (Superseded) is history: the evidence view shows it with what
  // it held, never as a second "Send to" beside the new decision (UI-STD-01 Principle 13).
   const current=selectedEmail.Works.filter(work=>work.State!=="Superseded");
   const reviewActions=[];
    if(!selectedEmail.Frame||selectedEmail.Email.ReviewState==="Spam"||(mailReview?.Combined&&selectedEmail.Email.ReviewState==="Trash")||!current.length) host.append(status(selectedEmail.Email.ReviewState));
    else for(const work of current) host.append(decision(work,reviewActions));
    if(mailReview?.Combined){
     const review=mailReview,source=selectedEmail;
     combinedSelection.setContextActions(dispatchSelection,reviewActions,()=>
      mailReview===review&&selectedEmail===source&&isCurrentEmail(source.Email.ObservationKey)&&
      combinedSelection.selected.get(combinedKey(reviewItem))===reviewItem);
     // Account settings stay in the owning reader. Evidence also opens under that account, not the header account.
     const url=new URL(location.href);url.searchParams.set("account",mailReview.AccountKey);
     url.hash="evidence/"+encodeURIComponent(selectedEmail.Email.ObservationKey);
     const evidence=link("Dispatch details",url.href);evidence.target="_blank";evidence.rel="noopener";host.append(evidence);
     return;
    }
  // The exact text a destination receives quotes the whole email twice inside the dispatch envelope, so it is not printed
  // under the message. Each decision links to it in the evidence view instead (UI-STD-01 Principle 4).
    // Ignore sender belongs with the grouped Buffaly commands for a readable received email whose sender is not ignored.
    const source=selectedEmail;
    if(source.Frame&&!source.SenderIgnored&&source.Email.ReviewState!=="Spam"&&!source.Frame.Labels.some(label=>["SENT","DRAFT","OUTGOING"].includes(label))){
     if(source.Frame.Subject?.trim()&&source.Frame.Sender&&!source.Frame.Labels.some(label=>["SPAM","TRASH"].includes(label))){
      const create=button("Create rule",control=>openArrival(source,control),false,"fa-filter",false);
      if(mailReview)create.classList.replace("btn-outline-secondary","btn-light");
      menu.items.append(create);
     }
     const ignore=button("Ignore sender",control=>run(null,()=>ignoreSender(source,control)),false,"fa-ban",false);
     if(mailReview)ignore.classList.replace("btn-outline-secondary","btn-light");
     ignore.id=mailReview?"mail-ignore-sender":"email-ignore-sender";menu.items.append(ignore);
    }
    const evidenceHash="#evidence/"+encodeURIComponent(selectedEmail.Email.ObservationKey);
    const evidence=link("Dispatch details",evidenceHash);evidence.id=mailReview?"mail-evidence":"email-evidence";const icon=text("i","","fas fa-history");icon.setAttribute("aria-hidden","true");evidence.prepend(icon);menu.items.append(evidence);
 }
 // The account owner saves the exclusion; the current reader reloads so withdrawn decisions lose their commands.
 async function ignoreSender(source,control){
  const key=source.Email.ObservationKey,revision=source.SourceRevision;
  if(!await EmailSenderExclusionsUi.ignoreEmailSender(source,control,()=>isCurrentEmail(key)&&selectedEmail?.SourceRevision===revision))return;
  inboxGrid.invalidate();EmailConversations.invalidate();
  if(isCurrentEmail(key))await reload(false);
 }
 // Show the saved session and human decision rationale before the email; technical evidence stays separate.
 function decision(work,reviewActions) {
  // An ignored sender withdraws unsent decisions. Sent, uncertain and locally reviewed work keep their own state.
  const withdrawn=selectedEmail.SenderIgnored&&isOpen(work);
  const state=withdrawn?"SenderIgnored":work.LocalDisposition||work.State, section=document.createElement("section");
   section.className="ed-decision"; section.tabIndex=-1; section.setAttribute("aria-label",EmailDispatchUi.state(state,work.Destination)[0]);
    const head=document.createElement("div"); head.className="ed-decision-head"; head.append(submissions.has(work.WorkKey)?text("span","Submitting instructions…","ed-status ed-status-info"):status(state,work.Destination));
    section.append(head);
    const reason=work.Source==="Agent"&&!["Pending","GuidedDispatchReady"].includes(work.State)?work.Decision?.Rationale:work.Reason;
    const summary=EmailDispatchUi.details([["Identified session",work.Destination],["Decision reason",reason]].filter(([,value])=>value!==null&&value!==undefined&&value!==""));
    if(summary.rows.length)section.append(summary);
    if(submissions.has(work.WorkKey)||withdrawn) return section;
  const actions=document.createElement("div"); actions.className="ed-actions";
    if(isConfirmable(work)) actions.append(button("Send to "+work.Destination,control=>openConfirm(work,control),true,"fa-check"));
    if(work.CanSendAgain&&!selectedEmail.SenderIgnored) actions.append(button("Send again to "+work.Destination,control=>openConfirm(work,control,true),true,"fa-check"));
   const processed=!work.LocalDisposition&&["Accepted","NoAction","Notice","WakeRecorded","PreviouslyHandled"].includes(work.State);
    if(isOpen(work)) {
       const unanalyzed=["Unclassified","AgentEvaluationRequired","Disabled"].includes(work.State);
        if(unanalyzed) actions.append(button("Analyze email",()=>{actingWork=work;return submitInstructions(null,"AddDispatchNote",{WorkKey:work.WorkKey,ExpectedDecisionRevision:work.DecisionRevision,Note:analysisNote},current=>openNote(current));},true,"fa-search",true,false,"Analyze"));
       actions.append(button("Choose destination and send",control=>openPick("send",work,control),!unanalyzed&&!isConfirmable(work)&&!work.CanSendAgain&&work.State!=="Error","fa-share-square",true,false,"Send to session"));
      actions.append(button(work.Creation?"Continue session creation":"Create session and send",control=>openCreate(work,control),false,"fa-plus",true,false,work.Creation?"Continue creation":"New session"));
     if(!unanalyzed&&work.State!=="Pending"){
      const retry=!work.Decision&&["Error","PreparationFailed"].includes(work.State);
      actions.append(button(retry?"Retry analysis":"Ask the agent to reconsider",control=>openNote(work,control),work.State==="Error","fa-redo",true,false,retry?"Retry analysis":"Reconsider"));
     }
   }
   if(work.LocalDisposition) actions.append(button("Restore to review",()=>setDisposition(work,null),true,"fa-undo"));
   if(work.LearningState) section.append(text("p",describe("learningState",work.LearningState),"ed-meta"));
    if(mailReview?.Combined)reviewActions.push(...actions.children);
    else if(mailReview){
     // Mail keeps Reply as primary and its native Archive. Dispatch uses the same guarded handlers.
     for(const command of [...actions.children]){command.classList.replace("btn-primary","btn-light");command.classList.replace("btn-outline-secondary","btn-light");mailReview.Menu.items.append(command);}
    }else for(const command of [...actions.children]){$("email-buffaly-menu").append(command);}
   return section;
  }
 function clearMailReview(){
  if(mailReview?.Combined)combinedSelection.clearContextActions();
  if(mailReview){clearTimeout(pollTimer);selectedEmail=null;emailHash=null;mailReview.Commands?.querySelectorAll(".ed-dispatch-command").forEach(command=>command.remove());mailReview.Host.replaceChildren();mailReview=null;for(const control of [confirmDialog,noteDialog,pickDialog,createDialog])control.close();}
   document.getElementById("mail-message-dispatch").replaceChildren();
  }
  function validateMailEmail(email,message,accountKey){
   if(email.Email.ThreadId!==String(message.ConversationID)||email.SourceRevision!==message.ContentRevision||(email.Frame&&(email.Frame.AccountKey!==accountKey||email.Frame.MessageId!==String(message.MessageID)||email.Frame.ThreadId!==String(message.ConversationID))))throw new EmailDispatchUi.UserError("The dispatch source changed. Check the mailbox and reopen this email before acting.");
  }
  async function openMailReview(message,isCurrent,combinedItem=null){
   clearMailReview();
   $("works").replaceChildren();
   const host=combinedItem?reviewHost:document.getElementById("mail-message-dispatch");
   const accountKey=combinedItem?combinedItem.AccountKey:EmailDispatchAccounts.key;
   host.textContent="Loading dispatch status…";
   try{
    // Resolve the exact account/message/conversation through the existing server owner. Reading never captures or dispatches it.
    const body=await request(EmailObservations,"GetConversationBody",{AccountKey:accountKey,ThreadId:String(message.ConversationID),MessageId:String(message.MessageID)});
    if(!isCurrent())return;
    if(EmailConversations.showPendingIntake(body,String(message.MessageID),host))return;
    if(body.Message.MessageId!==String(message.MessageID)||body.Message.Direction!=="Received")throw new EmailDispatchUi.UserError("The dispatch source does not match this email. Reopen it before acting.");
    if(!body.ObservationKey){host.textContent="Dispatch status is waiting for the mailbox check.";return;}
    const updated=await readEmail(body.ObservationKey,accountKey);
    if(!isCurrent())return;
    validateMailEmail(updated,message,accountKey);
    selectedEmail=updated;emailHash=location.hash;conversationThread=null;
    mailReview={Source:message,IsCurrent:isCurrent,AccountKey:accountKey,Host:host,Combined:!!combinedItem,Commands:combinedItem?null:document.getElementById("mail-message-commands")};works();schedule();
   }catch(error){if(isCurrent()){host.textContent="Dispatch status could not be loaded. Check the mailbox and reopen this email.";throw error;}}
  }
  // Both readers share decisions, dialogs and guarded submission; native Mail retains its own body and draft editor.
  window.EmailDispatchReview={archiveThread:inboxSelection.archiveReader,openMail:openMailReview,clearMail:clearMailReview,renderMail:()=>{if(mailReview){if(mailReview.IsCurrent())works();else clearMailReview();}}};
  async function setDisposition(work,disposition) {
   await request(EmailWorks,"SetDisposition",{WorkKey:work.WorkKey,Disposition:disposition});
   inboxGrid.invalidate();
    if(disposition) { if(conversationThread){location.hash="#thread/"+encodeURIComponent(conversationThread);return;} location.hash="#inbox"; }
   else { await reload(true); notify("Restored to review."); }
  }
   // A row is a summary, not authority to send. Resolve one current decision without
   // mounting the reader, changing its selection or borrowing its active email.
   let inboxRequest=0,confirmRow=null;
   const onInbox=row=>!$("view-inbox").hidden&&(!location.hash||location.hash==="#inbox")&&row.AccountKey===EmailDispatchAccounts.key;
   async function confirmFromInbox(item,control){
    const ticket=++inboxRequest;
    const current=()=>ticket===inboxRequest&&onInbox(item)&&control.isConnected&&!inboxSelection.running&&!inboxSelection.loading&&!document.querySelector("dialog[open]");
    if(!current())return;
    const detail=await readEmail(item.ObservationKey);
    if(!current())return;
    const {Email:row,Frame:frame}=detail, choices=detail.Works.filter(isConfirmable);
    if(row.ObservationKey!==item.ObservationKey||row.ThreadId!==item.ThreadId||row.Subject!==item.Subject||row.ReviewState!==item.ReviewState||
       detail.SenderIgnored||!frame||frame.AccountKey!==row.AccountKey||frame.ThreadId!==row.ThreadId||
       choices.length!==1||choices[0].State!==row.ReviewState||!choices[0].DecisionRevision){
     inboxSelection.refresh();
     throw new EmailDispatchUi.UserError("Open the email to review its current dispatch options.");
    }
    openConfirm(choices[0],control,false,row);
   }
   $("confirm-dialog").addEventListener("close",()=>{if(!$("confirm-dialog").open)confirmRow=null;});
   function openConfirm(work,control,repeat=false,row=null) {
    confirmRow=row;
    $("confirm-send-archive").hidden=!!mailReview;
    $("confirm-send").classList.toggle("btn-primary",!!mailReview);
    $("confirm-send").classList.toggle("btn-outline-secondary",!mailReview);
    actingWork=work;confirmMethod=repeat?"SendAgain":"ConfirmDispatch";
    confirmSourceRevision=repeat?selectedEmail.SourceRevision:"";
    $("confirm-title").textContent=repeat?"Send again":"Confirm dispatch";
    $("confirm-send").lastChild.textContent=repeat?"Send again":"Send";
    $("confirm-send-archive").lastChild.textContent=repeat?"Send again and archive":"Send and archive";
    $("confirm-subject").textContent=(row??selectedEmail.Email).Subject||"No subject";
    $("confirm-sentence").replaceChildren(repeat?"Sends your follow-up and this email to ":"Sends this email to ",text("strong",work.Destination),".");
    document.querySelector('label[for="confirm-note"]').textContent=repeat?"Follow-up instructions":"Note to the agent (optional)";
    $("confirm-note").value=failedInstructions.get(confirmMethod+":"+work.WorkKey)?.Note??"";
    confirmDialog.open(control);
   }
   function openNote(work,control) { actingWork=work; $("note-text").value=failedInstructions.get("DispatchWithGuidance:"+work.WorkKey)?.Note??failedInstructions.get("AddDispatchNote:"+work.WorkKey)?.Note??""; $("note-subject").textContent=selectedEmail.Email.Subject||"No subject"; noteDialog.open(control); }
  function openPick(mode,work,control) { const failed=mode==="send"?failedInstructions.get("PickSession:"+work.WorkKey):null; pickMode=mode; actingWork=work; picked=failed?.Selection??null; $("pick-title").textContent=mode==="send"?"Choose destination and send":"Choose the rule's session"; $("pick-subject").textContent=mode==="send"?(selectedEmail.Email.Subject||"No subject"):selectedRule.EntityName; $("pick-note-field").hidden=mode!=="send"; $("pick-note").value=failed?.Note??""; $("pick-search").value=""; $("pick-confirm").lastChild.textContent=mode==="send"?"Send to selected session":"Use this session"; pickSelection(); pickDialog.open(control); pickGrid.reset(); }
  function pickSelection() { $("pick-count").textContent=picked?"Selected: "+picked.Name:"No session selected"; $("pick-confirm").disabled=!picked; }
  function openCreate(work,control) { actingWork=work;const failed=failedInstructions.get("CreateSessionAndSend:"+work.WorkKey);$("create-subject").textContent=selectedEmail.Email.Subject||"No subject";$("create-name").value=work.Creation?.Name??failed?.SessionName??"";$("create-name").readOnly=!!work.Creation;$("create-note").value=failed?.Note??"";createDialog.open(control); }
 // Reports the work's new state, so a send the destination did not accept is never described as sent.
   async function submitInstructions(control,method,values,restore,archiveAfterSend=false,row=null) {
    const source=row??selectedEmail.Email;
    const work=actingWork, key=source.ObservationKey, subject=source.Subject||"No subject", selection=method==="PickSession"?picked:null;
   let accepted=false;
   if(submissions.has(work.WorkKey)) return;
   // Capture the exact command before closing: another email/dialog may become active while it runs.
     submissions.add(work.WorkKey); control?.close(); if(!row)works();
    if(archiveAfterSend&&!row) location.hash="#inbox";
   else notify("Submitting instructions…","Info");
   try {
      const result=await request(EmailWorks,method,values);
      if(archiveAfterSend) {
       // Never hide uncertain/rejected/prior-evidence work. The existing archive owner runs only after admission.
       accepted=result.Accepted===true;
       if(!accepted) {
        failedInstructions.set(method+":"+work.WorkKey,{...values});
        if(result.Status==="PreviouslyHandled"&&values.Note)failedInstructions.set("SendAgain:"+work.WorkKey,{Note:values.Note});
        notify(`Not archived: “${subject}”. ${EmailDispatchUi.state(result.Status)[0]}. Open the email to review it.`,"Warning");
       } else {
        failedInstructions.delete(method+":"+work.WorkKey);
         await request(EmailWorks,"SetDisposition",{WorkKey:work.WorkKey,Disposition:"Archived"});
         if(row&&onInbox(row))inboxSelection.selected.delete(key);
         EmailConversations.invalidate();
        notify(`Sent and archived: “${subject}”.`,"Success");
       }
       submissions.delete(work.WorkKey);
       inboxGrid.invalidate();
        if(!row&&!$('view-inbox').hidden)inboxGrid.Refresh(true);
        if(isCurrentEmail(key)&&!document.querySelector("dialog[open]"))await run(null,()=>reload(false));
       return;
      }
      inboxGrid.invalidate();
     if(result.Status==="PreviouslyHandled"&&values.Note)failedInstructions.set("SendAgain:"+work.WorkKey,{Note:values.Note});
    failedInstructions.delete(method+":"+work.WorkKey);
    submissions.delete(work.WorkKey);
    // Never let a late command completion reload, focus or overwrite a different email/view.
     if(isCurrentEmail(key)&&!document.querySelector("dialog[open]")) await run(null,async()=>{
       const updated=await readEmail(key);
      if(isCurrentEmail(key)&&!document.querySelector("dialog[open]")) { selectedEmail=updated; works(); schedule(); }
    });
     if(method==="DispatchWithGuidance") notify("Dispatch requested. Waiting for a verified destination.");
     else if(method==="AddDispatchNote") notify("Analysis requested. Nothing will be sent.");
    else notify(result.Status==="PreviouslyHandled"?"Prior email evidence found. Review the updated decision before sending again.":EmailDispatchUi.state(result.Status)[0]+".",result.Accepted===true?"Success":"Warning");
   } catch(error) {
    submissions.delete(work.WorkKey);
    if(archiveAfterSend) {
     // A failed archive must never offer to resend an already accepted delivery; keep the two outcomes distinct.
     if(!accepted)failedInstructions.set(method+":"+work.WorkKey,{...values});
     inboxGrid.invalidate();
      if(!row&&!$('view-inbox').hidden)inboxGrid.Refresh(true);
      console.error("Send and archive failed",error);
     notify(accepted?`Sent, but not archived: “${subject}”. Open the email and choose Archive; do not send it again.`:`Send could not be confirmed: “${subject}”. Not archived. Open the email to check delivery before trying again.`,"Error");
     if(isCurrentEmail(key)&&!document.querySelector("dialog[open]"))await run(null,()=>reload(false));
     return;
    }
     failedInstructions.set(method+":"+work.WorkKey,{...values,Selection:selection});
     if(isCurrentEmail(key)&&!document.querySelector("dialog[open]")) {
      // A refused command may have changed durable state. Read it before restoring any command.
       const updated=await readEmail(key);
      if(isCurrentEmail(key)&&!document.querySelector("dialog[open]")) {
       selectedEmail=updated;works();schedule();
       const current=updated.Works.find(item=>item.WorkKey===work.WorkKey);
       // A lost confirmation response may leave only explicit repeat available; keep its proposed note reachable.
       if(method==="ConfirmDispatch"&&current?.CanSendAgain&&values.Note)failedInstructions.set("SendAgain:"+work.WorkKey,{Note:values.Note});
       if(current?.DecisionRevision===work.DecisionRevision){restore(current);failedInstructions.delete(method+":"+work.WorkKey);}
     }
    }
     // The shared error owner reports the failure; retained fields allow correction, never automatic retry.
     throw error;
    }finally{
     // Refresh the current page without discarding unrelated checkbox selections.
     if(row){inboxGrid.invalidate();if(onInbox(row))inboxSelection.refresh();}
    }
  }
 // Listed rules come from the published snapshot (GetRuleNodes), which never waits on the agent session. Only a node that is
 // not yet a rule ("Make this a rule") is read from the tree (GetRuleNode), which fails fast while a classification pass runs.
 // Creation and editing use the same match operators, labels and input limits.
 function addSubjectCondition(after,prefix){
  const fields=document.getElementById("subject-condition").content.cloneNode(true);
  for(const field of fields.querySelectorAll("[id]")){
   const label=fields.querySelector(`label[for="${field.id}"]`);
   label.htmlFor=field.id=field.id.replace("arrival-",prefix+"-");
  }
  document.getElementById(after).after(fields);
 }
 addSubjectCondition("arrival-source","arrival");
 addSubjectCondition("edit-sender","edit");
 function openArrival(source,control){
  const account=EmailDispatchAccounts.current;
  if(!account||account.AccountKey!==source.Email.AccountKey||source.Frame.AccountKey!==source.Email.AccountKey){
   notify("Open this email in its own mailbox before creating a rule.","Warning");return;
  }
  arrivalSource=source;
  const {Sender,Subject}=source.Frame;
  const shared=Sender.toLowerCase()==="drive-shares-dm-noreply@google.com"&&Subject.startsWith("Document shared with you:");
  const play=Sender.toLowerCase()==="googleplay-noreply@google.com"&&Subject.startsWith("Upcoming changes to Google Play purchase");
  $("arrival-source").replaceChildren(details([["Account",account.Email],["From",Sender],["This email",Subject]]));
  $("arrival-match").value=shared?"Prefix":"Exact";
  $("arrival-subject").value=shared?"Document shared with you:":Subject;
  $("arrival-action").value=shared?"AutoDispatch":play?"Archive":"";
  setOptions("new-dispatch-settings",null);
  arrivalEffect();arrivalDialog.open(control);
 }
 function arrivalEffect(){
  const action=$("arrival-action").value;
  $("new-dispatch-settings").hidden=action!=="AutoDispatch";
  const targets=[...new Set(arrivalSource.Works.filter(work=>["Accepted","Suggested","AutomaticReady"].includes(work.State)&&work.Destination).map(work=>work.Destination))];
  const example=targets.length===1?`Session shown for this email: ${targets[0]}. `:"";
  $("arrival-effect").textContent=action==="Archive"?"When a new email matches, the conversation goes straight to the Email Dispatch archive.":
   action==="AutoDispatch"?example+"Email Dispatch sends new matches only when the agent and the saved route point to the same session. Other matches stay for review.":"";
 }
 $("arrival-action").addEventListener("change",arrivalEffect);
 $("arrival-match").addEventListener("change",()=>{if($("arrival-match").value==="Exact")$("arrival-subject").value=arrivalSource.Frame.Subject;});
 submit("arrival-form","arrival-install",async()=>{
  const {Email,SourceRevision,Frame}=arrivalSource;
  if(!isCurrentEmail(Email.ObservationKey)||SourceRevision!==selectedEmail.SourceRevision||Email.AccountKey!==EmailDispatchAccounts.key)
   throw new EmailDispatchUi.UserError("Reopen this email before installing a rule.");
  const Match=$("arrival-match").value,Subject=$("arrival-subject").value,Outcome=$("arrival-action").value;
  if(!Subject.trim()||!(Match==="Exact"?Frame.Subject===Subject:Match==="Contains"?Frame.Subject.includes(Subject):Frame.Subject.startsWith(Subject)))
   throw new EmailDispatchUi.UserError("Enter text that matches the subject of this email.");
  const saved=await request(EmailObservations,"InstallArrivalRule",{AccountKey:Email.AccountKey,ObservationKey:Email.ObservationKey,ExpectedSourceRevision:SourceRevision,Match,Subject,Outcome,...options("new-dispatch-settings")});
  rulesGrid.invalidate();arrivalDialog.close();notify(`Rule installed: ${behavior(saved)}. Manage it in Rules.`,"Success");
 });
 function setOptions(id,rule){
  const host=document.getElementById(id);
  host.replaceChildren(document.getElementById("dispatch-options").content.cloneNode(true));
  host.querySelector("textarea").value=rule?.DispatchMessage??"";
  host.querySelector("input").checked=rule?.ArchiveAfterDispatch===true;
 }
 function options(id){
  const host=document.getElementById(id);
  return {DispatchMessage:host.hidden?"":host.querySelector("textarea").value,ArchiveAfterDispatch:!host.hidden&&host.querySelector("input").checked};
 }
 const ruleArgs=rule=>({PrototypeName:rule.PrototypeName,ExpectedRulesRevision:rule.RulesRevision});
 const confirmRun=EmailDispatchUi.confirmation("run-rule-dialog");
 const archivePending="Dispatched — archive pending";
 const matchGrid=new EmailDispatchUi.CursorGrid("match-grid","match-pager",null,
  ({PageToken,NumRows})=>request(EmailObservations,"GetArrivalMatches",{...ruleArgs(selectedRule),PageToken,NumRows}),
  items=>`<table class="ed-grid Grid"><thead><tr><th>Subject</th><th class="ed-time-cell">Received</th><th>Status</th></tr></thead><tbody>${items.map(({Email,CanRun,AccountEmail})=>{
   const [label,kind]=Email.ReviewState==="ArchivePending"?[archivePending,"warning"]:CanRun?["Ready to run","info"]:EmailDispatchUi.state(Email.ReviewState);
   const url=EmailDispatchAccounts.mailboxUrl(Email);url.hash="email/"+encodeURIComponent(Email.ObservationKey);
   return `<tr><td><a class="text-wrap text-break" href="${escape(url.pathname+url.search+url.hash)}">${escape(Email.Subject||"No subject")}</a>${selectedRule.AllAccounts||selectedRule.AnySender?`<span class="ed-cell-secondary">${escape([Email.Sender,AccountEmail].filter(Boolean).join(" · "))}</span>`:""}<span class="ed-cell-secondary ed-mobile-meta">${escape(date(Email.ReceivedUtc,true))}</span></td><td class="ed-time-cell" title="${escape(date(Email.ReceivedUtc))}">${escape(date(Email.ReceivedUtc,true))}</td><td><span class="ed-status ed-status-${kind}">${escape(label)}</span></td></tr>`;
  }).join("")}</tbody></table>`,"No matches on this page. Check the filter or refresh after new mail arrives.");
 matchGrid.itemLabel="matches";
  const matches=new EmailDispatchUi.GridSelection(matchGrid,document.getElementById("rule-commands"),item=>item.Email.ObservationKey,item=>item.Email.Subject,"Run rule on selected",runSelected,"fa-play",true);
 matches.canSelectItem=item=>item.CanRun;
 matches.isAvailable=()=>$("dispatch-settings").hidden;
 const updateMatches=matches.update.bind(matches);
 matches.update=()=>{
  updateMatches();
  if(!$("matching-mail").hidden){
   const selected=matches.selected.size>0;
   $("refresh-matches").hidden=$("rule-danger").hidden=selected;
   // The matches response supplies the account identity shown in the editor.
   $("edit-options").hidden=selected||matches.loading||!matchGrid.loadedAt||!["Archive","AutoDispatch"].includes(selectedRule.Outcome);
   const count=matches.loading||!matchGrid.loadedAt||matchGrid.skip||matchGrid.page.HasMore?null:matchGrid.page.Items.length;
   $("match-title").textContent=count===null?"Matching messages":`${count} matching ${count===1?"message":"messages"}`;
  }
 };
 const completeMatches=matchGrid.OnComplete;
 matchGrid.OnComplete=()=>{
  completeMatches();
  renderSummary();
 };
 function renderSummary(){
  const rule=selectedRule,account=matchGrid.page.AccountEmail;
  const summary=$("arrival-summary");
  summary.replaceChildren(text("span",rule.SubjectMatch==="Prefix"?"Subject prefix":rule.SubjectMatch==="Contains"?"Subject contains":"Exact subject"),
   text("span",rule.AnySender?"Any sender":`From ${rule.Sender}`),text("span",`In ${account}`));
  if(rule.ArchiveAfterDispatch)summary.append(text("span","Archive in Email Dispatch after acceptance"));
  if(rule.DispatchMessage)summary.append(text("p",`Message: ${rule.DispatchMessage}`,"ed-rule-note"));
  $("rule-details").replaceChildren(details([["Account",account]]));
 }
 function editArrival(editing){
  $("editor-title").textContent=editing?"Edit rule":selectedRule.Subject;
  $("dispatch-settings").hidden=$("rule-details").hidden=$("cancel-rule").hidden=!editing;
  $("matching-mail").hidden=$("match-title").hidden=$("arrival-summary").hidden=editing;
  $("edit-options").hidden=$("refresh-matches").hidden=$("rule-danger").hidden=editing;
  $("save-options").hidden=true;
  $("edit-all-accounts").checked=!!selectedRule.AllAccounts;
  $("edit-any-sender").checked=!!selectedRule.AnySender;
  $("edit-sender").value=selectedRule.Sender;
  updateScope();
  $("edit-match").value=selectedRule.SubjectMatch;
  $("edit-subject").value=selectedRule.Subject;
  $("edit-dispatch-options").hidden=selectedRule.Outcome!=="AutoDispatch";
  setOptions("edit-dispatch-options",selectedRule);
  matches.update();
  if(editing)$("edit-all-accounts").focus();
  else $("edit-options").focus();
 }
 click("edit-options",()=>{if(!matches.running&&!matches.loading&&!matches.selected.size)editArrival(true);});
 function updateScope(){
  $("rule-details").hidden=$("dispatch-settings").hidden||$("edit-all-accounts").checked;
  if(!$("rule-details").hidden)$("rule-details").replaceChildren(details([["Account",selectedRule.OriginalMailbox||matchGrid.page.AccountEmail]]));
  $("edit-sender").disabled=$("edit-sender").hidden=$("edit-sender").labels[0].hidden=$("edit-any-sender").checked;
 }
 const conditionsChanged=rule=>$("edit-all-accounts").checked!==!!rule.AllAccounts||$("edit-any-sender").checked!==!!rule.AnySender||(!$("edit-any-sender").checked&&$("edit-sender").value!==rule.Sender)||$("edit-match").value!==rule.SubjectMatch||$("edit-subject").value!==rule.Subject;
 function editedOptions(){
  updateScope();
  const current=options("edit-dispatch-options");
  const dirty=conditionsChanged(selectedRule)||current.DispatchMessage!==selectedRule.DispatchMessage||current.ArchiveAfterDispatch!==selectedRule.ArchiveAfterDispatch;
  $("save-options").hidden=!dirty;
  matches.update();
 }
 $("dispatch-settings").addEventListener("input",editedOptions);
 $("dispatch-settings").addEventListener("change",editedOptions);
 submit("dispatch-settings","save-options",async()=>{
  const rule=selectedRule,hash=location.hash;
  if($("save-options").hidden||$("dispatch-settings").hidden||$("dispatch-settings").inert||matches.running)return;
  const Sender=$("edit-sender").value,Match=$("edit-match").value,Subject=$("edit-subject").value;
  const AllAccounts=$("edit-all-accounts").checked,AnySender=$("edit-any-sender").checked;
  if((!AnySender&&!Sender.trim())||!Subject.trim())throw new EmailDispatchUi.UserError("Enter a sender and subject text. Your edits are still here.");
  $("dispatch-settings").inert=$("cancel-rule").inert=true;
  try{
   const args={...ruleArgs(rule),...options("edit-dispatch-options")};
   const saved=conditionsChanged(rule)
    ?await request(EmailObservations,"SaveArrivalRule",{...args,Sender,Match,Subject,AllAccounts,AnySender})
    :await request(EmailObservations,"SaveDispatchOptions",args);
   rulesGrid.invalidate();
   if(selectedRule!==rule||location.hash!==hash)return;
   selectedRule=saved;renderRule();notify("Rule saved.","Success");
  }catch(error){
   if(selectedRule!==rule||location.hash!==hash)throw error;
   console.error("Rule save failed",error);
   throw new EmailDispatchUi.UserError("Could not confirm the save. Your edits are still here. Check the sender and subject, or reopen the rule to check for changes.");
  }finally{$("dispatch-settings").inert=$("cancel-rule").inert=false;}
 });
 click("refresh-matches",()=>{if(!matches.running){$("run-results").hidden=true;matchGrid.reset();}});
 async function runSelected(items,selection){
  const rule=selectedRule,hash=location.hash;
  if(!$("dispatch-settings").hidden||items.some(item=>!item.CanRun))return;
  const subject=items.length===1?items[0].Email.Subject:`${items.length} selected messages`;
   const pending=items.filter(item=>item.Email.ReviewState==="ArchivePending").length;
   const archiveOnly=pending===items.length;
   const effect=archiveOnly?"The selected messages were already dispatched. Finish archiving them in Email Dispatch.":
    pending?`Dispatch only the remaining ${items.length-pending} of ${items.length} messages. Archive each conversation in Email Dispatch once accepted.`:
    rule.Outcome==="Archive"?"Archive the selected conversations in Email Dispatch.":
    `Dispatch each message to its verified session${rule.ArchiveAfterDispatch?" and archive the conversation in Email Dispatch after acceptance":""}.`;
   const current=()=>selectedRule===rule&&location.hash===hash;
   if(!await confirmRun(archiveOnly?"Finish archiving?":"Run this rule now?",subject,effect,archiveOnly?"Finish archive":"Run rule",selection.command)||!current())return;
   const labels={Accepted:"Dispatched",DispatchedAndArchived:"Dispatched and archived",ArchivePending:archivePending,AwaitingDecision:"Waiting for a decision",Superseded:"Changed — review again"};
  const counts=new Map(),failed=[];
  $("dispatch-settings").inert=$("rule-danger").inert=true;
  try{
   for(const item of items){
    try{
     const {State}=await request(EmailObservations,"RunArrivalRule",{...ruleArgs(rule),ObservationKey:item.Email.ObservationKey,ExpectedSourceRevision:item.SourceRevision,ExpectedDecisionRevision:item.DecisionRevision});
     const label=labels[State]??EmailDispatchUi.state(State)[0];
     counts.set(label,(counts.get(label)??0)+1);
     selection.selected.delete(item.Email.ObservationKey);
    }catch(error){console.error("Rule run failed",error);failed.push(item.Email.Subject);}
   }
   inboxGrid.invalidate();EmailConversations.invalidate();
   if(!current())return;
   const result=[...counts].map(([label,n])=>`${label}: ${n}`);
   if(failed.length)result.push(`Check these messages before trying again: ${failed.join(", ")}`);
   $("run-results").textContent=result.join(" · ");$("run-results").hidden=false;
   if(failed.length)selection.refresh();else matchGrid.reset();
  }finally{$("dispatch-settings").inert=$("rule-danger").inert=false;}
 }
 async function openRule(name) {
  const hash=location.hash;
  const page=await request(EmailObservations,"GetRuleNodes",{Search:name,SkipRows:0,NumRows:25});
  const rule=page.Items.find(rule=>rule.PrototypeName===name)??await request(EmailObservations,"GetRuleNode",{PrototypeName:name});
  if(hash!==location.hash)return;
  selectedRule=rule;
  show("rule"); renderRule();
 }
 function renderRule() {
  $("editor-title").textContent=selectedRule.IsRule?selectedRule.EntityName:"Make "+selectedRule.EntityName+" a rule";
  $("rule-context").textContent=selectedRule.ContextSummary; $("rule-matches").value=selectedRule.Rule;
  const installed=["Archive","AutoDispatch"].includes(selectedRule.Outcome);
  matchGrid.cancelSearch();matches.clear();
  $("save-rule").hidden=$("rule-form").hidden=$("rule-test").hidden=$("cancel-rule").hidden=$("rule-context").hidden=installed;
  $("save-options").hidden=$("run-results").hidden=true;
  $("arrival-summary").hidden=$("refresh-matches").hidden=$("matching-mail").hidden=$("match-title").hidden=$("rule-kind").hidden=!installed;
  $("dispatch-settings").hidden=$("rule-details").hidden=$("edit-options").hidden=true;
  if(installed){
   $("editor-title").textContent=selectedRule.Subject;
   $("rule-kind").textContent=selectedRule.Outcome==="Archive"?"Archive in Email Dispatch":"Auto-dispatch to a verified session";
   $("arrival-summary").textContent=selectedRule.ContextSummary;
   $("rule-details").replaceChildren();
   $("match-grid").replaceChildren(text("p","Finding matches…","ed-empty"));$("match-pager").replaceChildren();
   matchGrid.reset();
  }
  // Processors are registered owners: the editor keeps a node's existing processor but cannot invent one (ValidateBinding).
  const processor=$("rule-outcome").querySelector("option[value=Processor]"); processor.hidden=processor.disabled=!selectedRule.Processor;
  $("rule-outcome").value=selectedRule.IsRule?selectedRule.Outcome:(selectedRule.WorkSession?"Route":"Agent");
  ruleSession=selectedRule.WorkSession; sessionField();
  $("rule-danger").hidden=!selectedRule.IsRule; $("rule-test-form").hidden=true; $("rule-test-result").textContent="";
 }
 function sessionField() { $("rule-session-field").hidden=$("rule-outcome").value!=="Route"; $("rule-session").textContent=ruleSession||"No session chosen"; }
 async function testRules(key,target) { const result=await request(EmailObservations,"TestRules",{ObservationKey:key}); $(target).textContent=`${testLabels[result.Status]||"Rule check completed"}${result.Status==="RouteSelected"&&result.WorkSession?" ("+result.WorkSession+")":""}. Nothing was sent.`; }
 async function evidence() {
  await accounts(); const summary=await request(EmailWorks,"GetReviewSummary",{AccountKey:EmailDispatchAccounts.key}); $("outcomes").replaceChildren();
  const list=document.createElement("dl"); list.className="ed-facts"; for(const outcome of summary.Outcomes) list.append(text("dt",EmailDispatchUi.state(outcome.Outcome)[0]),text("dd",outcome.Count)); $("outcomes").append(list);
  $("receipt-results").replaceChildren(); $("evidence-empty").hidden=!!selectedEmail;
  if(!selectedEmail) return;
   // Human facts only (UI-STD-01 Principle 4). ProjectionError holds an exception type and message (EmailSyncPersistence), so
   // only the shared "Email could not be read" status is shown for it.
   $("receipt-results").append(text("h3",selectedEmail.Email.Subject));
   if(selectedEmail.ProjectionError) $("receipt-results").append(status("ProjectionFailed"));
  for(const work of selectedEmail.Works) {
   const region=document.createElement("section"); region.className="ed-region";
    region.append(facts([["Decided by",describe("decidedBy",work.Source)],["Why",work.Source==="Agent"?work.Decision?.Rationale:null],["Learning",describe("learningState",work.LearningState)]]));
   const commands=document.createElement("div"); commands.className="ed-secondary-actions";
   const node=work.LearnedDecision?.TerminalPrototypeName||work.Decision?.TerminalPrototypeName;
   if(work.Source==="Rule"&&work.RuleNode) commands.append(link("Open rule","#rule/"+encodeURIComponent(work.RuleNode)));
   else if(node) commands.append(link("Make this a rule","#rule/"+encodeURIComponent(node)));
   if(["Failed","Uncertain"].includes(work.LearningState)) commands.append(button("Retry learning",async()=>{await request(EmailWorks,"RetryLearning",{WorkKey:work.WorkKey});await load(selectedEmail.Email.ObservationKey);await evidence();notify("Learning runs again on the next pass.");}));
   region.append(commands);
   if(work.Notes.length) { const list=document.createElement("ul"); list.className="ed-notes"; for(const note of work.Notes) list.append(text("li",note.Text+" · "+date(note.Utc))); region.append(text("p","Your instructions","ed-notes-label"),list); }
   // Decided by and Learning are shown above in user words; rule nodes and paths are reached through Open rule.
   region.append(status(work.State),facts([["Reason",work.Reason],["Destination",work.Destination],["Local disposition",work.LocalDisposition&&EmailDispatchUi.state(work.LocalDisposition)[0]],
    // What the legacy requeue replaced (EmailLegacyRequeue): the row's earlier state, destination and reason.
    ["Requeued",work.Requeue&&date(work.Requeue.AtUtc)],["Before the requeue",work.Requeue&&EmailDispatchUi.state(work.Requeue.State)[0]],["Destination before the requeue",work.Requeue?.Destination],["Reason before the requeue",work.Requeue?.Reason]]));
   if(work.Requeue?.Instruction) region.append(text("p","Instruction before the requeue","ed-meta"),text("pre",work.Requeue.Instruction,"ed-evidence"));
    if(work.Decision) region.append(evidenceBlock("Agent decision",decisionRows(work.Decision),"ed-decision-evidence"));
    if(work.LearnedDecision) region.append(evidenceBlock("Learned decision",decisionRows(work.LearnedDecision),"ed-decision-evidence"));
    if(work.Replay?.length) region.append(text("p","Learning steps","ed-meta"),replayGrid(work.Replay));
   // The exact instruction (what Confirm sends), labelled; the decision's "See exactly" link lands on this label.
   if(work.Instruction) { const label=text("p","What "+(work.Destination||"the destination")+(work.MessageKey?" received":work.State==="Superseded"?" would have received":" receives"),"ed-meta"); label.id="instruction-"+work.WorkKey; label.tabIndex=-1; region.append(label,text("pre",work.Instruction,"ed-evidence")); }
    if(work.Delivery) region.append(evidenceBlock("Delivery receipt",deliveryRows(work.Delivery),"ed-delivery-evidence")); else region.append(text("p","No delivery receipt.","ed-meta"));
   $("receipt-results").append(region);
  }
 }
 // Refresh only the current server-paged inbox. Keep its search, filter and page, and never
 // replace a focused row or overlap a pending read. Detail polling remains separate.
 function inboxIdle(){
  return (!location.hash||location.hash==="#inbox")&&!$("view-inbox").hidden&&!document.hidden&&
   !inboxSelection.archiving()&&!inboxSelection.running&&!inboxSelection.loading&&!inboxSelection.selected.size&&!document.querySelector("dialog[open]");
 }
 function scheduleInbox() {
  clearTimeout(inboxTimer);
  inboxTimer=setTimeout(async()=>{
   if($("view-inbox").hidden) return;
    inboxSelection.reportArchiveErrors();
    if(inboxIdle()) {
     void inboxGrid.refreshQuietly(inboxIdle);
     await run(null,accounts);
   }
   if(!$("view-inbox").hidden) scheduleInbox();
  },10000);
 }
 // #evidence/<ObservationKey>/<WorkKey> opens that email's evidence at the exact instruction of that work, also after a
 // reload. Plain #evidence keeps showing the email opened last.
 async function openEvidence(key,workKey) {
  if(key&&selectedEmail?.Email.ObservationKey!==key) await load(key);
  show("evidence"); await evidence();
  const label=workKey&&document.getElementById("instruction-"+workKey);
  if(label) { label.scrollIntoView({block:"start"}); label.focus({preventScroll:true,focusVisible:false}); }
 }
   function restoreReviewPosition(){
    if(!reviewPosition)return;
    $("search").value=reviewPosition.Query.Search;$("state").value=reviewPosition.Query.State;inboxGrid.skip=reviewPosition.Query.SkipRows;
    reviewPosition=null;
   }
  async function route() {
   if(combinedSelection.running){history.replaceState(history.state,"","#all-ifmail");notify("Wait for the selected conversations to finish.","Warning");return;}
   if(reviewItem)closeCombinedReview();
      ++inboxRequest;
      if(window.EmailFF&&!EmailFF.active)return;
      if(window.EmailFF&&!EmailFF.canDispatch&&!location.hash.startsWith("#mail")){location.hash="#mail/Inbox";return;}
      if(!accountsAt)await accounts();
      if(!EmailDispatchAccounts.canOpen&&location.hash!=="#accounts"&&!combinedRoute()){location.hash="#accounts";return;}
      if((!location.hash||location.hash==="#inbox")&&EmailDispatchAccounts.current?.Provider==="IF.Mail"){location.hash="#mail/Inbox";return;}
      if(location.hash==="#mail/Inbox"&&EmailDispatchAccounts.current?.Provider==="Gmail"){location.hash="#inbox";return;}
      if(!EmailMail.canLeave())return;
     EmailDispatchUi.clearNotice(); clearTimeout(pollTimer); clearTimeout(inboxTimer);
    emailNavigation.clear();
   if(!inboxSelection.running)inboxSelection.clear();
     emailHash=null;conversationThread=null;EmailConversations.cancel();EmailMail.cancel();EmailGmailReply.cancel();++bodyRequest;
  for(const open of document.querySelectorAll("dialog[open]")) open.close();
   const [name,id,part]=location.hash.slice(1).split("/");
    const aggregate=EmailDispatchAccounts.combinedFolder();
    EmailDispatchAccounts.showScope(!!aggregate);
    EmailMail.showInboxes(aggregate?EmailDispatchAccounts.inboxes:null,EmailDispatchAccounts.mailboxUrl,aggregate);
    if(combinedRoute()){show("all-ifmail");openCombined();}
    else if(["mail","mail-thread","mail-message","mail-draft","mail-reply","mail-file"].includes(name)) await EmailMail.route(show);
     else if(name==="conversations"){history.replaceState(history.state,"","#inbox");await route();return;}
     else if(["thread","message"].includes(name)) await EmailConversations.route(show,openEmail);
    else if(name==="email"&&id){
     const key=decodeURIComponent(id),saved=history.state?.emailReview;
     if(!$("view-inbox").hidden&&$("inbox").getAttribute("aria-busy")==="false"&&inboxGrid.loadedArgs&&inboxGrid.page.Items.some(item=>item.ObservationKey===key)){
      reviewPosition=emailNavigation.capture({AccountKey:EmailDispatchAccounts.key,...inboxGrid.loadedArgs},inboxGrid.page);
     }else if(saved?.Query.AccountKey===EmailDispatchAccounts.key&&saved.Keys.includes(key))reviewPosition=saved;
     else if(!reviewPosition?.Keys.includes(key))reviewPosition=null;
      await openEmail(key,null,null,null,part==="pick"?"pick":null);
    }
   else if(name==="rules"){show("rules");rulesGrid.activate(30000);}
  else if(name==="rule"&&id) await openRule(decodeURIComponent(id));
  else if(name==="evidence") await openEvidence(id&&decodeURIComponent(id),part&&decodeURIComponent(part));
  else if(name==="accounts"){show("accounts");await accounts();EmailSenderExclusionsUi.show();}
      else {restoreReviewPosition();restoreReviewFilter();show("inbox");inboxGrid.resume(inboxIdle,10000);inboxSelection.reportArchiveErrors();scheduleInbox();if(Date.now()-accountsAt>=10000)await accounts();}
 }
 function submit(id,control,action,background=false){$(id).addEventListener("submit",event=>{event.preventDefault();run(background?null:$(control),action);});}
  function click(id,action,background=false){$(id).addEventListener("click",()=>run(background?null:$(id),action));}
  submit("combined-form","combined-form",checkCombined);
  click("combined-refresh",checkCombined);

  submit("search-form","search-form",()=>inboxGrid.reset());$("state").addEventListener("change",()=>run(null,async()=>{reviewPreferences.set(reviewFilterKey,$("state").value);await inboxGrid.reset();}));submit("rule-search-form","rule-search-form",()=>rulesGrid.reset());
  $("confirm-form").addEventListener("submit",event=>{
   event.preventDefault();
   if(!$("confirm-dialog").open)return;
   const row=confirmRow;
   if(row&&!onInbox(row)){confirmDialog.close();return;}
   const archive=event.submitter?.id==="confirm-send-archive",note=$("confirm-note").value,method=confirmMethod;
   const values={WorkKey:actingWork.WorkKey,ExpectedDecisionRevision:actingWork.DecisionRevision,Note:note};
   if(method==="SendAgain")values.ExpectedSourceRevision=confirmSourceRevision;
   const submitDecision=()=>submitInstructions(confirmDialog,method,values,work=>{openConfirm(work,null,method==="SendAgain");$("confirm-note").value=note;},archive,row);
   run(null,()=>row?inboxSelection.execute(submitDecision,[row]):submitDecision());
  });
    $("note-form").addEventListener("submit",event=>{event.preventDefault();const note=$("note-text").value,method=event.submitter?.id==="note-dispatch"?"DispatchWithGuidance":"AddDispatchNote";run(null,()=>submitInstructions(noteDialog,method,{WorkKey:actingWork.WorkKey,ExpectedDecisionRevision:actingWork.DecisionRevision,Note:note},work=>{openNote(work);$("note-text").value=note;}));});
   submit("create-form","create-send",()=>{const name=$("create-name").value,note=$("create-note").value;return submitInstructions(createDialog,"CreateSessionAndSend",{WorkKey:actingWork.WorkKey,ExpectedDecisionRevision:actingWork.DecisionRevision,SessionName:name,Note:note},work=>{openCreate(work);$("create-note").value=note;});},true);
 $("pick-grid").addEventListener("change",event=>{const input=event.target.closest("input[name=pick-session]");if(!input)return;picked={SessionKey:input.value,Name:input.dataset.name};pickSelection();});
 submit("pick-search-form","pick-search-form",()=>{picked=null;pickSelection();pickGrid.reset();});
 click("pick-confirm",async()=>{
  if(pickMode==="rule"){ruleSession=picked.SessionKey;sessionField();pickDialog.close();return;}
   const session=picked, note=$("pick-note").value;
   await submitInstructions(pickDialog,"PickSession",{WorkKey:actingWork.WorkKey,ExpectedDecisionRevision:actingWork.DecisionRevision,SessionKey:session.SessionKey,Note:note},work=>{openPick("send",work);picked=session;$("pick-note").value=note;pickSelection();});
  },true);
  $("rule-outcome").addEventListener("change",sessionField);
 click("rule-session-pick",control=>openPick("rule",null,control));
 submit("rule-form","save-rule",async()=>{
  const outcome=$("rule-outcome").value;
  // EmailRuleTree.ValidateBinding: only Processor and Disabled nodes name a processor, only Agent names an anchor, and
  // Agent and Notice nodes carry no WorkSession. Everything is validated on the server before the first tree write.
  selectedRule=await request(EmailObservations,"SaveRuleNode",{PrototypeName:selectedRule.PrototypeName,ExpectedRulesRevision:selectedRule.RulesRevision,Rule:$("rule-matches").value,Outcome:outcome,Processor:["Processor","Disabled"].includes(outcome)?selectedRule.Processor:"",WorkSession:["Agent","Notice"].includes(outcome)?"":ruleSession,Anchor:outcome==="Agent"?selectedRule.Anchor:""});
   rulesGrid.invalidate();renderRule(); notify("Rule saved.");
 });
 click("cancel-rule",()=>{if(!$("dispatch-settings").hidden){editArrival(false);return;}location.hash="#rules";});
 click("rule-clear",control=>{$("clear-subject").textContent=selectedRule.EntityName;clearDialog.open(control);});
  submit("clear-form","clear-confirm",async()=>{selectedRule=await request(EmailObservations,"ClearRule",{PrototypeName:selectedRule.PrototypeName,ExpectedRulesRevision:selectedRule.RulesRevision});rulesGrid.invalidate();clearDialog.close();renderRule();notify("This node is no longer a rule. It stays in the dispatch tree.");});
 click("test",()=>testRules(selectedEmail.Email.ObservationKey,"test-result"));click("rule-test",()=>{$("rule-test-form").hidden=false;$("rule-email-search").focus();});
 submit("rule-test-form","rule-test",async()=>{const page=await request(EmailObservations,"GetInbox",{AccountKey:EmailDispatchAccounts.key,State:"",Search:$("rule-email-search").value,SkipRows:0,NumRows:10});$("rule-email-results").replaceChildren();for(const email of page.Items)$("rule-email-results").append(button(email.Subject,()=>testRules(email.ObservationKey,"rule-test-result")));if(!page.Items.length)$("rule-email-results").append(text("p","No matching email.","ed-empty"));});
 click("check-now",checkGmail);
 document.addEventListener("email-accounts",()=>run(null,async()=>{await accounts();inboxGrid.invalidate();EmailConversations.invalidate();}));
  window.addEventListener("hashchange",()=>run(null,route));run(null,route);
})();
