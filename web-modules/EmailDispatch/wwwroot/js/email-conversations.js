"use strict";
// Conversation navigation shares the application shell and its exact-message dispatch owner.
window.EmailConversations = (() => {
 const {$,text,escape,request,date,status,PagedGrid,CursorGrid,run,button,notify}=EmailDispatchUi;
 const preferences=new LocalStorage2(), filterKey="EmailDispatch."+EmailDispatchAccounts.key+".Conversations.Show", filter=$("conversation-state");
 const savedFilter=preferences.get(filterKey);
 if([...filter.options].some(option=>option.value===savedFilter))filter.value=savedFilter;
 function conversationStatus(item){const host=text("div","");host.append(status(item.DispatchState,item.DispatchDestination),text("span",EmailDispatchUi.state(item.ReplyState)[0],"ed-cell-secondary"));return host;}
  let threadId="", loadedThread="", selectedMessage="", version=0, canArchive=false, pendingOpen=false;
 function appendArchive(commands){
  if(!canArchive)return;
  const id=threadId;
  commands.append(button("Archive",()=>{
   if(canArchive&&threadId===id&&(location.hash==="#thread/"+encodeURIComponent(id)||location.hash.startsWith("#message/"+encodeURIComponent(id)+"/")))
    EmailDispatchReview.archiveThread({AccountKey:EmailDispatchAccounts.key,ThreadId:id,Subject:$("thread-subject").textContent});
  },!commands.querySelector(".btn-primary"),"fa-archive"));
 }
 const readers=[document.getElementById("view-email"),document.getElementById("view-message")];
 const homes=readers.map(reader=>{const marker=document.createComment("Shared message reader home");reader.before(marker);return marker;});
 function mountReaders(){readers.forEach(reader=>document.getElementById("conversation-reader").append(reader));}
 function parkReader(){document.getElementById("view-conversation").append(document.getElementById("conversation-reader"));}
 function restoreReaders(){parkReader();readers.forEach((reader,index)=>homes[index].after(reader));}
 const conversationGrid=new CursorGrid("conversations","conversation-pager","conversation-search",args=>request(EmailObservations,"GetConversations",{AccountKey:EmailDispatchAccounts.key,State:filter.value,...args}),items=>`<table class="ed-grid Grid"><thead><tr><th class="ed-sender-cell">From</th><th>Conversation</th><th class="ed-time-cell">Latest incoming</th><th class="ed-state-cell">Latest incoming status</th></tr></thead><tbody>${items.map(item=>`<tr data-row-href="#thread/${encodeURIComponent(item.ThreadId)}"><td class="ed-sender-cell"><span class="ed-cell-secondary" title="${escape(item.Sender)}">${escape(item.Sender)}</span></td><td><a href="#thread/${encodeURIComponent(item.ThreadId)}" title="${escape(item.Subject||"No subject")}">${escape(item.Subject||"No subject")}</a><span class="ed-cell-secondary">${item.MessageCount} ${item.MessageCount===1?"message":"messages"}</span><span class="ed-cell-secondary ed-mobile-meta">${escape(item.Sender)} · ${escape(date(item.ReceivedUtc,true))}</span></td><td class="ed-time-cell" title="${escape(date(item.ReceivedUtc))}">${escape(date(item.ReceivedUtc,true))}</td><td class="ed-state-cell">${conversationStatus(item).outerHTML}</td></tr>`).join("")}</tbody></table>`,"No conversations match. Change the search or filter.");
 // This projection has no AccountKey field; the account is fixed by GetConversations above.
 const selection=EmailDispatchUi.archiveSelection(EmailDispatchAccounts.key,conversationGrid,document.getElementById("conversation-commands"),item=>item.ThreadId,()=>location.hash==="#conversations",async()=>{},()=>document.dispatchEvent(new Event("email-archive")),()=>EmailDispatchAccounts.key);
 const completeConversations=conversationGrid.OnComplete;
 conversationGrid.OnComplete=()=>{completeConversations();selection.bindArchiveRows();selection.reportArchiveErrors();};
 conversationGrid.extraKey=()=>filter.value;
 filter.addEventListener("change",()=>run(null,async()=>{preferences.set(filterKey,filter.value);conversationGrid.reset();}));
 const messagesGrid=new PagedGrid("thread-messages","thread-pager","conversation-search",async args=>{
  const id=threadId, current=version;
  let page=await request(EmailObservations,"GetConversation",{AccountKey:EmailDispatchAccounts.key,ThreadId:id,SkipRows:args.SkipRows,NumRows:args.NumRows});
  if(current===version&&messagesGrid.skip===args.SkipRows){
   // Keep immediate newest-message opening while the server pages context oldest-first.
   if(!selectedMessage&&args.SkipRows===0&&page.HasMore){messagesGrid.skip=Math.floor((page.Conversation.MessageCount-1)/args.NumRows)*args.NumRows;page=await request(EmailObservations,"GetConversation",{AccountKey:EmailDispatchAccounts.key,ThreadId:id,SkipRows:messagesGrid.skip,NumRows:args.NumRows});}
   if(current===version){canArchive=page.Conversation.CanArchive;$("thread-subject").textContent=page.Conversation.Subject||"No subject";$("thread-status").replaceChildren(conversationStatus(page.Conversation));$("thread-context").hidden=page.Conversation.MessageCount===1;}
  }
  return page;
 },items=>`<table class="ed-grid Grid"><thead><tr><th>Messages in this conversation</th><th class="ed-time-cell">When</th></tr></thead><tbody>${items.map(item=>`<tr data-row-href="#message/${encodeURIComponent(threadId)}/${encodeURIComponent(item.MessageId)}"><td><a href="#message/${encodeURIComponent(threadId)}/${encodeURIComponent(item.MessageId)}" data-message-id="${escape(item.MessageId)}">${escape(item.Direction==="Sent"?"You sent this":item.Direction==="Draft"?"Your draft":item.Sender)}</a><span class="ed-cell-secondary">${escape(item.Subject||"No subject")}</span><span class="ed-cell-secondary ed-mobile-meta">${escape(date(item.ReceivedUtc,true))}</span></td><td class="ed-time-cell" title="${escape(date(item.ReceivedUtc))}">${escape(date(item.ReceivedUtc,true))}</td></tr>`).join("")}</tbody></table>`,"No messages on this page. Return to conversations.");
  // Message links select the shared details view; the paged grid never contains an expanding reader row.
  function markSelected(){document.querySelectorAll("#thread-messages a[data-message-id]").forEach(link=>{if(link.dataset.messageId===selectedMessage)link.setAttribute("aria-current","true");else link.removeAttribute("aria-current");});}
 messagesGrid.OnBeforeRefresh=()=>{loadedThread="";parkReader();messagesGrid.busy(true);};
 messagesGrid.OnComplete=()=>{loadedThread=threadId;messagesGrid.busy(false);markSelected();if(!selectedMessage&&messagesGrid.page.Items.length){selectedMessage=messagesGrid.page.Items.at(-1).MessageId;pendingOpen=true;markSelected();}if(pendingOpen&&selectedMessage){pendingOpen=false;const current=version;run(null,()=>openMessage(threadId,selectedMessage,current));}};
  let show,openReview;
  const messageBody=EmailDispatchUi.bindEmailFrame($("message-html"),$("message-text"));
 function showPendingIntake(result,messageId,host){
  if(result.PendingIntake!==true)return false;
  if(result.Message.MessageId!==messageId||result.ObservationKey||result.CanPrepare)throw new EmailDispatchUi.UserError("The dispatch source changed. Reopen this email.");
  host.textContent="Dispatch status is waiting for the mailbox check.";
  return true;
 }
 async function openMessage(id,messageId,current){
    show("message");$("back-thread").href="#inbox";$("back-thread").textContent="Back to inbox";$("message-subject").textContent="Message";$("message-facts").replaceChildren();$("message-commands").replaceChildren();
   $("message-loading").textContent="Loading email…";messageBody.reset();$("message-text").textContent="";
  const result=await request(EmailObservations,"GetConversationBody",{AccountKey:EmailDispatchAccounts.key,ThreadId:id,MessageId:messageId});
  if(current!==version)return;
  if(showPendingIntake(result,messageId,$("message-loading")))return;
   if(result.ObservationKey){await openReview(result.ObservationKey,id,current,result);return;}
  const metadata=result.Message;$("message-subject").textContent=metadata.Subject||"No subject";$("message-facts").append(EmailDispatchUi.details([["From",metadata.Sender],["To",metadata.To],["When",date(metadata.ReceivedUtc)],["Message",metadata.Direction==="Sent"?"Sent":metadata.Direction==="Draft"?"Draft":"Received"]]));
  if(result.CanPrepare){
   const prepare=async action=>{
    const key=await request(EmailObservations,"PrepareConversationMessage",{AccountKey:EmailDispatchAccounts.key,ThreadId:id,MessageId:messageId});
    if(current!==version)return;
    await openReview(key,id,current,result,action);
   };
   $("message-commands").append(button("Choose destination and send",()=>prepare("pick"),true,"fa-check"),button("Ask the agent to reconsider",()=>prepare("note"),false,"fa-comment"));
  }
   appendArchive($("message-commands"));
   messageBody.mount($("message-commands"));
  $("message-loading").textContent="";$("message-text").textContent=result.Text||"This message has no readable text.";
   messageBody.show(result.Body);
 }
  async function route(showView,openDispatch){
   show=showView;openReview=openDispatch;
    const current=++version;conversationGrid.cancelSearch();messagesGrid.cancelSearch();
  selection.clear();
  const [name,id,messageId]=location.hash.slice(1).split("/");
  if((name==="thread"||name==="message")&&id){threadId=decodeURIComponent(id);selectedMessage=name==="message"&&messageId?decodeURIComponent(messageId):"";pendingOpen=!!selectedMessage;mountReaders();show("conversation");if(name==="message"&&loadedThread===threadId){pendingOpen=false;markSelected();await openMessage(threadId,selectedMessage,current);}else{loadedThread="";canArchive=false;$("thread-subject").textContent="Conversation";$("thread-status").replaceChildren();$("thread-context").hidden=false;$("thread-messages").replaceChildren(text("p","Loading conversation…","ed-empty"));messagesGrid.reset();}}
  else{show("conversations");conversationGrid.activate(30000);}
 }
 $("conversation-search-form").addEventListener("submit",event=>{event.preventDefault();conversationGrid.reset();});
  document.addEventListener("email-archive",()=>conversationGrid.invalidate());
  return {route,appendArchive,showPendingIntake,invalidate:()=>conversationGrid.invalidate(),cancel:()=>{++version;if(!location.hash.startsWith("#message/"+encodeURIComponent(threadId)+"/"))loadedThread="";conversationGrid.cancelSearch();messagesGrid.cancelSearch();restoreReaders();},isCurrent:current=>current===version};
})();
