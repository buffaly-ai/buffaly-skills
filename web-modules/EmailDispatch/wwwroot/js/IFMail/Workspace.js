"use strict";
// Native mail stays in IF.Mail. This workspace owns navigation and unsaved editor fields only.
window.IFMailWorkspace={create(host){
 const root=host.root, life=new AbortController();let disposed=false;
 const find=id=>root.querySelector("#"+CSS.escape(id));
 const EmailDispatchUi=host.ui,EmailComposeControls=host.compose;
  const {$,text,escape,link,request,date,details,status,PagedGrid,run,notify,UserError}=EmailDispatchUi;
 let commandBusy=false;
 async function command(action,control){if(commandBusy)return;commandBusy=true;try{return await action(control);}finally{commandBusy=false;}}
  function button(label,action,primary=false,icon="",busy=true,compact=false,caption=label){return EmailDispatchUi.button(label,control=>command(action,control),primary,icon,busy,compact,caption);}
 const call=async(method,args={})=>{if(disposed)throw new UserError("This mail view is closed.");const result=await host.call(method,args);if(disposed)throw new UserError("This mail view is closed.");if(method==="SaveMailState")host.stateChanged();return result;};
 let account=null,folder="Inbox",conversation=0,message=null,draft=null,version=0,readerGeneration=0,showView=null;
 // The list that opened a conversation is independent of the mailbox used for every request.
 let fromCombined=false,outgoing=null;
 const returnRoute=()=>outgoing?"#all-ifmail/"+outgoing:fromCombined?"#all-ifmail":"#mail/"+folder;
 let timer=0,paused=false,editing=false,baseline="",converted=false,saveFlight=null,attachmentBusy=false,pending=null;
   const storage=new LocalStorage2(),pendingKey=host.pendingKey;
   const navigationKey="IFMail.Navigation.Compact";let compactNavigation=storage.get(navigationKey)===true;
    const confirm=EmailComposeControls.confirm;
   const optionsDialog=EmailDispatchUi.dialog("mail-options-dialog"),labelDialog=EmailDispatchUi.dialog("mail-bulk-label-dialog");
   let labelChoice=null,labelValue=null,filterFields={Label:"",From:"",Before:""};
   function chooseLabel(){labelValue=null;labelDialog.open();return new Promise(resolve=>{labelChoice=resolve;});}
   find("mail-bulk-label-dialog").addEventListener("close",()=>{labelChoice?.(labelValue);labelChoice=null;});
   find("mail-bulk-label-form").addEventListener("submit",event=>{event.preventDefault();run(event.submitter,()=>{const value=$("mail-bulk-label").value;if(!value||value!==value.trim()||value.length>64)throw new UserError("Enter a label without leading or trailing spaces.");labelValue=value;labelDialog.close();});});
  const lines=value=>value.split("\n").filter(line=>line.length>0);
   const composer=new EmailComposeControls.Composer("mail-draft",find("view-mail-draft"),schedule,Search=>call("GetMailRecipientSuggestions",{Search,NumRows:10}));
    const {rich,recipients,sender}=composer;
    rich.onModeChange=draftCommands;
  const frame=host.bindFrame(find("mail-html"),find("mail-text"));
  const preview=new EmailComposeControls.AttachmentPreview(document.createElement("section"));
 function active(token){return token===version;}
 function readerActive(token,generation){return active(token)&&generation===readerGeneration;}
 function fields(){
  if(!draft)throw new UserError("Open a draft first.");
   const content=rich.value();
   return {MailboxAddressID:sender.value(),To:recipients.to.value(),Cc:recipients.cc.value(),Bcc:recipients.bcc.value(),Subject:$("mail-draft-subject").value,...content,AttachmentIDs:[...draft.Content.AttachmentIDs]};
 }
  function dirty(){if(!draft)return false;const edited=fields(),saved=draft.Content;return ["MailboxAddressID","Subject","Text","Html"].some(key=>edited[key]!==saved[key])||["To","Cc","Bcc","AttachmentIDs"].some(key=>edited[key].length!==saved[key].length||edited[key].some((value,index)=>value!==saved[key][index]));}
    function mountDraft(inline){composer.mount(inline?find("view-mail-message"):root.querySelector(".ed-workspace-content"),inline);}
   function canLeave(){if(disposed)return false;if(selection.running){history.replaceState(history.state,"","#mail/"+folder);notify("Wait for the selected mail changes to finish.","Warning");return false;}if(!draft||(!dirty()&&!saveFlight&&!attachmentBusy))return true;history.replaceState(history.state,"","#mail-draft/"+draft.DraftID);mountDraft(false);showView("mail-draft");schedule();notify("Save your draft before leaving. Your edits are still here.","Warning");return false;}
    function cancel(){++version;++readerGeneration;host.clearReview();clearTimeout(timer);optionsDialog.close();labelDialog.close();list.cancelSearch();threads.cancelSearch();attachments.cancelSearch();Object.values(recipients).forEach(control=>control.clearSuggestions());preview.reset();}
  function schedule(){clearTimeout(timer);if(!draft||paused||pending||draft.State!=="Editable")return;timer=setTimeout(()=>{if(saveFlight||attachmentBusy||commandBusy){schedule();return;}if(Object.values(recipients).some(control=>control.input.value.length>0))return;if(dirty())run(null,()=>save(true));},1000);}
 async function save(automatic=false){
  if(pending)throw new UserError("Check the pending send before editing.");
  if(saveFlight){await saveFlight;if(dirty())return save(automatic);return draft;}
  if(!draft||draft.State!=="Editable")throw new UserError("This draft is no longer editable.");
   const original=draft,display=$("mail-draft-text").value,content=fields();
   $("mail-draft-status").textContent="Saving…";
  saveFlight=(async()=>{
   try{const saved=await call("SaveMailDraft",{Request:{MailboxID:account.MailboxID,DraftID:original.DraftID,DraftVersion:original.DraftVersion,Content:content}});
     if(draft===original){draft=saved;rich.saved(saved.Content,display);baseline=display;converted=false;paused=false;$("mail-draft-status").textContent="Draft saved";draftCommands();if(dirty())schedule();}return saved;
   }catch(error){paused=true;$("mail-draft-status").textContent=error.Error==="StaleDraftRevision"?"This draft changed. Your edits are still here. Reload the saved draft to continue.":"Draft could not be saved. Your edits are still here.";draftCommands();throw error;}
  })();try{return await saveFlight;}finally{saveFlight=null;}
 }
  // Only submitting Search applies these fields. A bulk label edit must not change the loaded query.
   let appliedFilters={Search:"",Label:null,FromUtc:null,BeforeUtc:null,UnreadOnly:false};
  const list=new PagedGrid("mail-list","mail-pager","mail-search",async args=>{
  if(folder==="Drafts")return call("GetMailDrafts",{SkipRows:args.SkipRows,NumRows:args.NumRows});
    const page=await call("GetMailFolderOverview",{Folder:folder,Label:args.Label,Search:args.Search,FromUtc:args.FromUtc,BeforeUtc:args.BeforeUtc,SkipRows:args.SkipRows,NumRows:args.NumRows,UnreadOnly:args.UnreadOnly});
  return {...page,HasMore:args.SkipRows+page.Items.length<page.Total};
  },items=>folder==="Drafts"?mailRows(items,true):mailRows(items,false),"No messages match. Compose an email or change the search.");
    // A conversation is read in order: people, subject, preview. Initials are decorative, never fetched contact photos.
    function mailRows(items,isDraft,source=null,column="Inbox"){
     const inbox=source?`<th class="ed-inbox-cell"><span class="visually-hidden">${escape(column)}</span></th>`:"";
     return `<table class="ed-grid Grid ed-mail-list"><thead><tr><th><span class="visually-hidden">Conversation</span></th>${inbox}<th><span class="visually-hidden">${isDraft?"Status":"Last active"}</span></th></tr></thead><tbody>${items.map(row=>{
     const binding=source?.(row),item=binding&&!isDraft?row.Conversation:row;
     const content=isDraft&&!binding?item.Content:item;
     const href=binding?escape(binding.href):isDraft?`#mail-draft/${item.DraftID}`:`#mail-thread/${item.ConversationID}`;
     const people=EmailDispatchUi.mailParticipants(isDraft?content.To:item.Participants?.split(", ")??[],isDraft?null:item.ReplyAddress,binding?binding.mailbox:account);
     const subject=content.Subject||"No subject",unread=!isDraft&&item.UnreadCount>0;
     const mobile=binding?`<span class="ed-mobile-meta ed-inbox-address">${binding.label}</span>`:"";
     const address=binding?`<td class="ed-inbox-cell ed-inbox-address">${binding.label}</td>`:"";
     return `<tr kcs:RowKey="${binding?href:isDraft?item.DraftID:item.ConversationID}" data-row-href="${href}"${unread?' class="ed-mail-unread"':''}><td class="ed-mail-main"><div class="ed-mail-conversation"><span class="ed-mail-avatar" aria-hidden="true">${escape(people.initial)}</span><div class="ed-mail-people"><span title="${escape(people.label)}">${escape(people.label)}</span>${!isDraft&&item.ThreadCount>1?`<span class="ed-mail-count" aria-label="${item.ThreadCount} messages">${item.ThreadCount}</span>`:''}</div><div class="ed-mail-subject"><a href="${href}" title="${escape(subject)}">${escape(subject)}</a>${!isDraft&&item.HasAttachments?'<i class="fas fa-paperclip" aria-label="Attachments" role="img"></i>':''}</div>${isDraft?'':`<div class="ed-mail-snippet">${escape(item.Snippet)}</div>`}${mobile}</div></td>${address}${isDraft?`<td class="ed-mail-state">${status(item.State).outerHTML}</td>`:`<td class="ed-mail-time" title="${escape(date(item.LatestMessageUtc))}">${escape(date(item.LatestMessageUtc,true))}${unread?`<span class="ed-mail-unread-dot" role="img" aria-label="${item.UnreadCount} unread"></span>`:''}</td>`}</tr>`;
    }).join("")}</tbody></table>`;}
  list.rememberRowOnReturn();
  list.parameters=()=>appliedFilters;
  list.extraKey=()=>[folder,appliedFilters];
 function table(head,rows,keys){return `<table class="ed-grid Grid"><thead><tr>${head.map(value=>`<th>${escape(value)}</th>`).join("")}</tr></thead><tbody>${rows.map((row,index)=>`<tr kcs:RowKey="${keys[index]}">${row.map(cell=>`<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table>`;}
 function dateBound(id){const value=$(id).value;return value?new Date(value+"T00:00:00").toISOString():null;}
  const messageRoute=id=>`#mail-message/${id}`+(outgoing==="Sent"?`/all-ifmail/Sent/${account.MailboxID}/${conversation}`:"");
  const threads=new PagedGrid("mail-thread-messages","mail-thread-pager","mail-search",async args=>{
   const thread=conversation,page=await call("GetMailConversation",{ConversationID:thread,SkipRows:args.SkipRows,NumRows:args.NumRows});
   if(outgoing==="Sent"&&page.Items.some(item=>item.MailboxID!==account.MailboxID||item.ConversationID!==thread))throw new UserError("The conversation changed. Reopen Sent.");
   return page;
  },items=>table(["Message","From","When"],items.map(item=>[`<a href="${messageRoute(item.MessageID)}">${escape(item.Subject||"No subject")}</a>`,escape(item.From.join(", ")),escape(date(item.EmailDateUtc))]),items.map(item=>item.MessageID)),"No messages on this page. Return to mail.");
  // The bounded conversation page and its permanent reader share one view, never an expanding row.
   let threadToken=0;
   const beforeThreads=threads.OnBeforeRefresh;
   // A manual message link changes routes without replacing the thread grid; paging adopts that current route.
   threads.OnBeforeRefresh=()=>{threadToken=version;beginReader("Loading conversation…");beforeThreads();};
   const completeThreads=threads.OnComplete;
  threads.OnComplete=()=>{
   completeThreads();if(!active(threadToken))return;
   const items=threads.page.Items;
   context.hidden=items.length===1&&!threads.page.HasMore&&threads.skip===0;
   const current=outgoing==="Sent"?items.findLast(item=>item.Direction==="Outgoing"):items.at(-1);
   if(current)run(null,()=>openMessage(current.MessageID,threadToken));
   else $("mail-text").textContent=items.length?"Choose a message or another page to review this conversation.":"No messages on this page. Choose the previous page or return to mail.";
  };
  const context=find("mail-thread-context");context.append(text("h2","Messages in this conversation"),find("mail-thread-messages"),find("mail-thread-pager"));find("view-mail-message").append(context);
 const attachments=new PagedGrid("mail-attachments","mail-attachment-pager","mail-search",args=>call("GetMailAttachments",{MessageID:message.MessageID,SkipRows:args.SkipRows,NumRows:args.NumRows}),items=>table(["File","Size"],items.map(item=>[`<a href="#mail-file/${message.MessageID}/${item.AttachmentID}">${escape(item.FileName)}</a>`,escape(item.ByteLength.toLocaleString()+" bytes")]),items.map(item=>item.AttachmentID)),"No attachments.");
  function beginReader(loading){
   const back=find("mail-message-back"),label="Back to "+(outgoing?"All IF.Mail "+outgoing:fromCombined?"All IF.Mail":folder);
   back.href=returnRoute();back.title=label;back.setAttribute("aria-label",label);
   const generation=++readerGeneration;host.clearReview();message=null;frame.reset();attachments.cancelSearch();
   $("mail-message-title").textContent="Conversation";$("mail-text").textContent=loading;
     $("mail-message-facts").replaceChildren();$("mail-message-commands").replaceChildren();$("mail-attachments").replaceChildren();
   $("mail-attachment-pager").replaceChildren();$("mail-attachment-pager").hidden=true;
   return generation;
  }
  async function ensureAccount(){if(!account)account=await host.account();return account;}
 function listCommands(){const commands=$("mail-commands");commands.replaceChildren();if(account.CanDraft)commands.append(button("Compose",()=>create("New"),true,"fa-plus",true,compactNavigation));}
   const bulkHost=find("mail-bulk-commands");
    // GridSelection owns this query control's lock through both bulk work and the asynchronous list refresh.
    function unreadToggle(container,change){
     const control=button("Unread only",()=>change(control.getAttribute("aria-pressed")!=="true"),false,"fa-envelope",false);
     control.setPressed=value=>{control.setAttribute("aria-pressed",String(value));control.classList.toggle("active",value);};
     control.classList.add("ed-mail-toggle");control.setPressed(false);container.append(control);return control;
    }
    const unreadButton=unreadToggle(find("mail-filter-commands"),value=>{if(selection.running||selection.loading)return;appliedFilters={...appliedFilters,UnreadOnly:value};unreadButton.setPressed(value);list.reset();});
    const clearSearch=button("Clear search",()=>{if(selection.running||selection.loading)return;appliedFilters={Search:"",Label:null,FromUtc:null,BeforeUtc:null,UnreadOnly:false};filterFields={Label:"",From:"",Before:""};$("mail-search").value="";unreadButton.setPressed(false);showFilters();list.reset();},false,"fa-times",false);
    clearSearch.classList.add("ed-mail-toggle");find("mail-filter-commands").append(clearSearch);
    function showFilters(){const summary=$("mail-filter-summary"),parts=[];if(filterFields.Label)parts.push("Label: "+filterFields.Label);if(filterFields.From)parts.push("From "+date(new Date(filterFields.From+"T12:00:00").toISOString(),true));if(filterFields.Before)parts.push("Before "+date(new Date(filterFields.Before+"T12:00:00").toISOString(),true));summary.textContent=parts.join(" · ");summary.hidden=!parts.length;clearSearch.hidden=!appliedFilters.Search&&!parts.length&&!appliedFilters.UnreadOnly;$("mail-options").setAttribute("aria-label",parts.length?`Search options (${parts.length} applied)`:"Search options");}
    $("mail-options").addEventListener("click",()=>{if(selection.running||selection.loading)return;$("mail-label").value=filterFields.Label;$("mail-from").value=filterFields.From;$("mail-before").value=filterFields.Before;optionsDialog.open();});
    $("mail-options-form").addEventListener("submit",event=>{event.preventDefault();if(selection.running||selection.loading)return;filterFields={Label:$("mail-label").value,From:$("mail-from").value,Before:$("mail-before").value};appliedFilters={Search:$("mail-search").value,Label:filterFields.Label||null,FromUtc:dateBound("mail-from"),BeforeUtc:dateBound("mail-before"),UnreadOnly:appliedFilters.UnreadOnly};showFilters();optionsDialog.close();list.reset();});
    unreadButton.addEventListener("click",showFilters);showFilters();
   let countsGeneration=0;
   async function refreshCounts(){const generation=++countsGeneration;let counts;try{counts=await call("GetMailFolderUnreadCounts");}catch(error){if(generation===countsGeneration)host.folderCounts?.(null,error);throw error;}if(generation!==countsGeneration)return;host.folderCounts?.(counts,null);for(const count of counts){const anchor=root.querySelector(`#mail-folders a[href="#mail/${count.Folder}"]`);if(!anchor)continue;let badge=anchor.querySelector(".ed-unread-count");if(!badge){badge=text("span","","ed-unread-count");badge.setAttribute("aria-hidden","true");anchor.append(badge);}badge.textContent=count.UnreadTotal>0?String(count.UnreadTotal):"";anchor.title=`${count.Folder}: ${count.UnreadTotal} unread conversations`;anchor.setAttribute("aria-description",`${count.UnreadTotal} unread conversations`);}}
  // The owning list supplies the mailbox for each conversation. Never switch the open reader to run a batch.
  function bindBulk(grid,commands,{key,label,currentFolder,resolve,afterChange,compact}){
  async function bulk(items,selection,changes){
   const failed=[],failedIDs=[];let completed=0;
   for(const item of items){try{
    const {call,MailboxID,ConversationID}=await resolve(item);
    let skip=0,more=true;
    while(more){
     const page=await call("GetMailConversation",{ConversationID,SkipRows:skip,NumRows:100});
     if(!page.Items.length||page.HasMore&&(!Number.isInteger(page.NextOffset)||page.NextOffset<=skip))throw new UserError("Reopen the conversation before trying again.");
     for(const row of page.Items){
      // Reload authoritative complete state, never replace unrelated labels or preferences from a list snapshot.
      const current=await call("GetMailMessage",{MessageID:row.MessageID});
      const updated=typeof changes==="function"?changes(current):changes;
      await call("SaveMailState",{Request:{MailboxID,MessageID:current.MessageID,IsRead:current.IsRead,IsArchived:current.IsArchived,IsTrashed:current.IsTrashed,IsSpam:current.IsSpam,IsStarred:current.IsStarred,Labels:current.Labels,...updated}});
     }
     more=page.HasMore;skip=page.NextOffset;
    }
    selection.selected.delete(key(item));completed++;
    }catch(error){console.error("Mailbox bulk action failed",error);failed.push(label(item));failedIDs.push(key(item));}}
     notify(failed.length?`${completed} conversations updated. Could not finish: ${failed.join("; ")}. These remain selected; retry to finish.`:`${completed} ${completed===1?"conversation":"conversations"} updated.`,failed.length?"Error":"Success");selection.refresh(failedIDs);
     await afterChange();
  }
  const selection=new EmailDispatchUi.GridSelection(grid,commands,key,label,"Archive",(items,control)=>bulk(items,control,{IsArchived:true}),"fa-archive",compact);
  const bulkFolders=new Map([[selection.command,["Inbox","Sent","All"]]]);
  [["Mark read",{IsRead:true},"fa-envelope-open",null],["Mark unread",{IsRead:false},"fa-envelope",null],["Move to trash",{IsTrashed:true},"fa-trash",["Inbox","Sent","Spam","Archive","All"]],["Restore",{IsTrashed:false},"fa-undo",["Trash"]],["Mark spam",{IsSpam:true},"fa-ban",["Inbox","Sent","Archive","All"]],["Not spam",{IsSpam:false},"fa-inbox",["Spam"]],["Move to inbox",{IsArchived:false},"fa-inbox",["Archive"]]].forEach(([label,changes,icon,folders])=>bulkFolders.set(selection.addAction(label,(items,control)=>bulk(items,control,changes),icon),folders));
  selection.isAvailable=control=>currentFolder()!=="Drafts"&&(!bulkFolders.get(control)||bulkFolders.get(control).includes(currentFolder()));
    selection.addAction("Apply label",async(items,control)=>{const label=await chooseLabel();if(label===null)return;await bulk(items,control,current=>({Labels:current.Labels.includes(label)?current.Labels:[...current.Labels,label]}));},"fa-tag");
  return selection;
  }
  const selection=bindBulk(list,bulkHost,{
   key:item=>item.ConversationID,label:item=>item.Subject||"No subject",currentFolder:()=>folder,compact:true,
   resolve:item=>({call,MailboxID:account.MailboxID,ConversationID:item.ConversationID}),afterChange:refreshCounts
  });
  selection.addBusyControl(unreadButton);
  selection.addBusyControl(find("mail-options"));selection.addBusyControl(clearSearch);
  const awareness=host.awareness(()=>call("GetMailFolderConversations",{Folder:"Inbox",Label:null,Search:"",FromUtc:null,BeforeUtc:null,SkipRows:0,NumRows:25}),()=>{if(canLeave())location.hash="#mail/Inbox";});
const completeList=list.OnComplete;list.OnComplete=()=>{completeList();if(folder==="Drafts"){bulkHost.hidden=true;find("mail-list").querySelectorAll("[data-selection-cell]").forEach(cell=>cell.remove());}else bulkHost.hidden=false;};
  // Refresh only the current bounded page. Never replace an editor, an active selection or a filter being entered.
  function listIdle(){
   return !disposed&&!root.hidden&&!find("view-mail").hidden&&location.hash==="#mail/"+folder&&folder!=="Drafts"&&!document.hidden&&
    !selection.running&&!selection.loading&&!selection.selected.size&&!commandBusy&&!document.querySelector("dialog[open]")&&!document.activeElement?.closest("#mail-search-form");
  }
   host.watchInbox(list,args=>location.hash==="#mail/Inbox"&&!find("view-mail").hidden&&folder==="Inbox"&&!args.Label&&!args.FromUtc&&!args.BeforeUtc&&!args.UnreadOnly);
    let checking=false;
    async function checkMail(){
     if(checking||disposed||document.hidden||root.hidden||!account||!location.hash.startsWith("#mail"))return;
     checking=true;
     try{await Promise.all([awareness.check(),refreshCounts(),list.refreshQuietly(listIdle)]);}
     finally{checking=false;}
    }
   const poll=setInterval(()=>run(null,checkMail),30000);
   document.addEventListener("visibilitychange",()=>{if(!document.hidden)run(null,checkMail);},{signal:life.signal});
  async function create(mode){
   if(selection.running)throw new UserError("Wait for the selected mail changes to finish.");
  if(pending)throw new UserError("Check the pending send before starting another email.");
  if(draft&&dirty())throw new UserError("Save your changes before starting another email.");
  const sender=account.Addresses.find(address=>address.CanSend);if(!sender)throw new UserError("No sender address is available.");
   const created=await call("CreateMailDraft",{Request:{MailboxID:account.MailboxID,Mode:mode,SourceMessageID:mode==="New"?null:message.MessageID,Content:mode==="New"?{MailboxAddressID:sender.MailboxAddressID,To:[],Cc:[],Bcc:[],Subject:"",Text:"",Html:null,AttachmentIDs:[]}:null,ReplacesSubmissionID:null}});
   location.hash="#mail-draft/"+created.DraftID;
  }
  async function quickReply(){
   if(pending||draft&&dirty())throw new UserError("Save your open draft before replying.");
   const original=message,token=version;
   const created=await call("CreateMailDraft",{Request:{MailboxID:account.MailboxID,Mode:"Reply",SourceMessageID:original.MessageID,Content:null,ReplacesSubmissionID:null}});
   if(active(token)&&message===original)location.hash=`#mail-reply/${original.MessageID}/${created.DraftID}`;
  }
  async function state(changes,returnToList=false){
   const original=message,token=version;
   await call("SaveMailState",{Request:{MailboxID:account.MailboxID,MessageID:original.MessageID,IsRead:original.IsRead,IsArchived:original.IsArchived,IsTrashed:original.IsTrashed,IsSpam:original.IsSpam,IsStarred:original.IsStarred,Labels:original.Labels,...changes}});
   // Flag changes can reuse the page. Moves change folder membership; never expose
   // an actionable copy of a moved message while fetching the new page.
   if(returnToList)list.invalidate();else list.markStale();
   if(!active(token)||message!==original){if(listIdle())void list.refreshQuietly(listIdle);return;}
   message={...original,...changes};messageCommands();
    if(returnToList)location.hash=returnRoute();
   else void run(null,refreshCounts);
  }
    // Matt requested one Reply mode picker and named archive/delete actions, with secondary mail controls grouped.
    function messageCommands(){
     const commands=$("mail-message-commands");commands.replaceChildren();
      if(account.CanDraft)commands.append(EmailDispatchUi.dropdown("mail-reply-menu","Reply",[button("Reply",quickReply,false,"fa-reply"),button("Reply all",()=>create("ReplyAll"),false,"fa-reply-all"),button("Forward",()=>create("Forward"),false,"fa-share")],true,"fa-reply").element);
      commands.append(button(message.IsArchived?"Move to inbox":"Archive",()=>state({IsArchived:!message.IsArchived},true),false,"fa-archive"),button(message.IsTrashed?"Restore":"Move to trash",()=>state({IsTrashed:!message.IsTrashed},true),false,message.IsTrashed?"fa-undo":"fa-trash",true,false,message.IsTrashed?"Restore":"Delete"));
      const more=EmailDispatchUi.dropdown("mail-more-menu","More",[button(message.IsRead?"Mark unread":"Mark read",()=>state({IsRead:!message.IsRead}),false,"fa-envelope"),button(message.IsSpam?"Not spam":"Mark spam",()=>state({IsSpam:!message.IsSpam},true),false,"fa-ban")]);
      frame.mount(more.items);commands.append(more.element);host.renderReview();
    }
    // Reuse the approved compact mail envelope owner; full addresses remain visible and safely wrapped.
    function messageHeader(result){
     const meta=text("div","","ed-message-meta"),sender=text("p",result.From.join(", "),"ed-sender"),received=text("p",date(result.EmailDateUtc),"ed-meta");
     meta.append(sender,received);$("mail-message-facts").replaceChildren(meta,EmailDispatchUi.recipientHeader(result));
   }
  async function openMessage(id,token){
   if(!active(token))return;
   const generation=beginReader("Loading email…");showView("mail-message");
   const result=await call("GetMailMessage",{MessageID:id});if(!readerActive(token,generation))return;
   if(outgoing&&(!Number.isInteger(id)||result.MessageID!==id||result.MailboxID!==account.MailboxID||result.ConversationID!==conversation))throw new UserError("The message changed. Reopen Sent.");
   if(conversation!==result.ConversationID)context.hidden=true;
    message=result;conversation=result.ConversationID;$("mail-message-title").textContent=result.Subject||"No subject";
   context.querySelectorAll("a").forEach(anchor=>{if(anchor.hash===messageRoute(id))anchor.setAttribute("aria-current","true");else anchor.removeAttribute("aria-current");});
   messageHeader(result);$("mail-text").textContent=result.Text??"No text alternative.";attachments.reset();
   if(!outgoing){
    messageCommands();
    if(result.Direction==="Incoming"&&!result.IsTrashed&&!result.IsSpam&&!result.IsArchived)run(null,()=>host.openReview(result,()=>readerActive(token,generation)&&message?.MessageID===result.MessageID&&!message.IsTrashed&&!message.IsSpam&&!message.IsArchived));
    if(!result.IsRead){await state({IsRead:true});if(!readerActive(token,generation))return;}
   }
   if(result.Html!==null){const body=await host.formattedBody(result);if(readerActive(token,generation))frame.show(body);}
 }
 // Reviewing a combined draft never binds the editor, arms autosave or offers submission.
 async function reviewDraft(id,token){
  const generation=beginReader("Loading draft…");context.hidden=true;showView("mail-message");
  const value=await call("GetMailDraft",{DraftID:id});if(!readerActive(token,generation))return;
  if(value.MailboxID!==account.MailboxID||value.DraftID!==id)throw new UserError("The draft changed. Reopen Drafts.");
  const content=value.Content,sender=account.Addresses.find(a=>a.MailboxAddressID===content.MailboxAddressID);
  $("mail-message-title").textContent=content.Subject||"No subject";
  const fields=[["Mailbox",account.Address],["Status",status(value.State)]];
  if(sender&&sender.Address!==account.Address)fields.push(["From",sender.Address]);
  $("mail-message-facts").replaceChildren(details(fields),EmailDispatchUi.recipientHeader(content));
  if(content.Html!==null)$("mail-text").innerHTML=EmailComposeControls.safeHtml(content.Html);
  else $("mail-text").textContent=content.Text??"";
  if(value.Attachments.length)$("mail-attachments").innerHTML=table(["Attachment","Size"],value.Attachments.map(file=>[escape(file.FileName),escape(file.ByteLength.toLocaleString()+" bytes")]),value.Attachments.map(file=>file.AttachmentID));
 }
 function bindDraft(value){
  clearTimeout(timer);draft=value;paused=false;converted=false;editing=true;
    composer.bind(value.Content,account.Addresses,value.State==="Editable"&&!pending);baseline=$("mail-draft-text").value;
     draftTitle();
  $("mail-draft-status").textContent=value.SubmissionID?"This draft has been submitted.":value.State==="Editable"?"Draft saved":"Draft closed";
  root.querySelectorAll("#mail-draft-form input,#mail-draft-form textarea").forEach(input=>input.disabled=value.State!=="Editable"||!!pending);
    renderDraftFiles();draftCommands();
    if(value.State==="Editable"&&!pending)(value.Content.To.length?(rich.rich?rich.editor:$("mail-draft-text")):$("mail-draft-to")).focus();
  }
  function draftTitle(){$("mail-draft-title").textContent=draft.State==="Editable"?$("mail-draft-subject").value||"New message":draft.State+" draft";}
  function renderDraftFiles(){const editable=draft.State==="Editable"&&!pending;$("mail-draft-files").innerHTML=draft.Attachments.length?table(["Attachment","Size",...(editable?["Actions"]:[])],draft.Attachments.map(item=>[escape(item.FileName),escape(item.ByteLength.toLocaleString()+" bytes"),...(editable?[`<button type="button" class="btn btn-outline-secondary ed-icon-button" data-remove-attachment="${item.AttachmentID}" aria-label="${escape("Remove "+item.FileName)}" title="${escape("Remove "+item.FileName)}"><i class="fas fa-times" aria-hidden="true"></i></button>`]:[])]),draft.Attachments.map(item=>item.AttachmentID)):"";$("mail-draft-files-help").hidden=!draft.Attachments.length||!editable;}
 function draftCommands(){
   const host=$("mail-draft-commands");host.replaceChildren();rich.modeCommands.replaceChildren();if(!draft)return;
   if(pending)renderDraftFiles();
  if(pending){host.append(button("Check pending send",recover,true,"fa-search"));return;}
  if(draft.SubmissionID){host.append(button("Check send status",()=>submission(draft.SubmissionID),true,"fa-search"));return;}
  if(draft.State!=="Editable")return;
     composer.commands({send:account.CanSend&&!paused?send:null,attach:()=>{$("mail-draft-file").value="";$("mail-draft-file").click();},save:()=>save(),close:async()=>{await save();if(dirty())throw new UserError("Your latest edits are still saving. Keep this draft open.");draft=null;editing=false;list.invalidate();location.hash=fromCombined?returnRoute():"#mail/Drafts";},primary:!account.CanSend||paused?"save":"send",control:button});
    host.append(button("Discard draft",async control=>{const original=draft,token=version;if(!await confirm("Discard draft",original.Content.Subject||"No subject","Discard this draft and its unsaved changes?","Discard draft",control)||!active(token)||draft!==original)return;await call("DiscardMailDraft",{DraftID:original.DraftID,DraftVersion:original.DraftVersion});draft=null;editing=false;list.invalidate();location.hash=fromCombined?returnRoute():"#mail/Drafts";},false,"fa-trash",true,true));
   if(paused)host.append(button("Reload saved draft",async control=>{const original=draft,token=version;if(!await confirm("Reload saved draft",original.Content.Subject||"No subject","Replace your unsaved changes with the saved draft?","Reload saved draft",control)||!active(token)||draft!==original)return;const saved=await call("GetMailDraft",{DraftID:original.DraftID});if(active(token)&&draft===original)bindDraft(saved);},false,"fa-sync-alt"));
      if(rich.rich)host.append(button("Edit as plain text",async control=>{const original=draft,token=version;if(!await confirm("Edit as plain text",original.Content.Subject||"No subject","Replace formatted content with plain text when saving?","Edit as plain text",control)||!active(token)||draft!==original)return;converted=true;rich.plain();draftCommands();schedule();},false,"fa-cogs"));
 }
 async function upload(){
  const file=$("mail-draft-file").files[0];if(!file||file.size>10000000)throw new UserError("Choose a file of at most 10 MB.");
  if(attachmentBusy)return;attachmentBusy=true;try{await save();if(dirty())throw new UserError("Save your latest changes before attaching the file.");const original=draft,bytes=new Uint8Array(await file.arrayBuffer()),chunks=[];for(let i=0;i<bytes.length;i+=32768)chunks.push(String.fromCharCode(...bytes.subarray(i,i+32768)));
   const saved=await call("UploadMailAttachment",{Request:{MailboxID:account.MailboxID,DraftID:original.DraftID,DraftVersion:original.DraftVersion,FileName:file.name,ContentType:file.type||"application/octet-stream",DataBase64:btoa(chunks.join(""))}});
   if(draft===original){draft=saved;renderDraftFiles();draftCommands();$("mail-draft-file").value="";if(dirty())schedule();}
  }finally{attachmentBusy=false;}
 }
  async function removeAttachment(attachmentID){if(attachmentBusy)return;attachmentBusy=true;try{await save();const original=draft,display=$("mail-draft-text").value,content=fields();content.AttachmentIDs=content.AttachmentIDs.filter(id=>id!==attachmentID);const saved=await call("SaveMailDraft",{Request:{MailboxID:account.MailboxID,DraftID:original.DraftID,DraftVersion:original.DraftVersion,Content:content}});if(draft===original){draft=saved;baseline=display;converted=false;renderDraftFiles();draftCommands();if(dirty())schedule();}}finally{attachmentBusy=false;}}
 async function submission(id){const result=await call("GetMailSubmission",{SubmissionID:id});$("mail-draft-status").textContent=({Queued:"Email queued",Dispatching:"Sending email",Accepted:"Email accepted for delivery",Failed:"Email delivery failed",OutcomeUnknown:"Delivery uncertain. Do not resend.",Cancelled:"Send cancelled"})[result.State]||"Check send status";
 const commands=$("mail-draft-commands");commands.replaceChildren();commands.append(button("Refresh status",()=>submission(id),true,"fa-sync-alt"));
 if(result.State==="Queued"&&host.cancelSubmission)commands.append(button("Cancel queued send",async()=>{await host.cancelSubmission(account.MailboxID,id);return submission(id);},false,"fa-times"));
 return result;}
  async function recover(control){
   if(!pending)return;const original=pending,token=version,saved=await call("GetMailDraft",{DraftID:original.DraftID});
   if(!active(token)||pending!==original)return;
  if(saved.SubmissionID){pending=null;storage.set(pendingKey,null);bindDraft(saved);await submission(saved.SubmissionID);return;}
  // Repeating the exact frozen revision and idempotency key is an explicit recovery action only.
   if(!await confirm("Check pending send",saved.Content.Subject||"No subject","Check the original send using its existing request?","Check pending send",control)||!active(token)||pending!==original)return;await submitPending();
 }
 async function submitPending(){
  try{const result=await call("SubmitMailDraft",{Request:pending});pending=null;storage.set(pendingKey,null);draft=await call("GetMailDraft",{DraftID:result.DraftID});bindDraft(draft);await submission(result.SubmissionID);list.invalidate();}
  catch(error){$("mail-draft-status").textContent="Send could not be confirmed. Check the pending send before trying again.";draftCommands();throw error;}
 }
  async function send(control){
   if(attachmentBusy)throw new UserError("Wait for the attachment change to finish.");
   if(!account.CanSend||paused||pending||draft?.State!=="Editable")throw new UserError("Reopen your saved draft before sending.");
   const original=draft,token=version;
   if(!host.directSend&&!await confirm("Send email",fields().Subject||"No subject","Send this email to the recipients shown?","Send",control))return;
   if(!active(token)||draft!==original)return;
   const requested=JSON.stringify(fields());
   await save();
   if(!active(token)||draft?.DraftID!==original.DraftID||draft.MailboxID!==account.MailboxID)return;
   if(pending||paused||attachmentBusy||draft.State!=="Editable"||dirty()||JSON.stringify(fields())!==requested)
    throw new UserError("Save your latest changes and review them before sending.");
   pending={MailboxID:account.MailboxID,DraftID:draft.DraftID,DraftVersion:draft.DraftVersion,IdempotencyKey:crypto.randomUUID()};storage.set(pendingKey,pending);root.querySelectorAll("#mail-draft-form input,#mail-draft-form textarea,#mail-draft-form select,#mail-draft-form .ed-recipient-chip button").forEach(input=>input.disabled=true);rich.lock(false);draftCommands();await submitPending();
 }
 async function route(show){
  showView=show;const token=++version;clearTimeout(timer);await ensureAccount();if(!active(token))return;
  if(!pending){const saved=storage.get(pendingKey);if(saved){if(saved.MailboxID!==account.MailboxID||!Number.isInteger(saved.DraftID)||typeof saved.DraftVersion!=="string"||typeof saved.IdempotencyKey!=="string")throw new UserError("The saved pending send does not match this mailbox.");pending=saved;}}
    const [name,id,part,origin,mailbox,thread]=location.hash.slice(1).split("/");
    outgoing=host.combinedInbox&&part==="all-ifmail"&&origin?origin:null;
    if(outgoing){
     const valid=outgoing==="Drafts"?name==="mail-draft":outgoing==="Sent"&&(name==="mail-thread"||name==="mail-message");
     if(!valid||Number(mailbox)!==account.MailboxID||!host.matchesMailbox(account)||!Number.isSafeInteger(Number(id))||Number(id)<=0)
      throw new UserError("The mailbox changed. Return to All IF.Mail and check mail again.");
     mountDraft(false);editing=false;fromCombined=true;
     if(outgoing==="Drafts")await reviewDraft(Number(id),token);
     else if(name==="mail-thread"){conversation=Number(id);threadToken=token;show("mail-message");context.hidden=false;threads.reset();}
     else{conversation=Number(thread);await openMessage(Number(id),token);}
     return;
    }
    if(name==="mail-thread")fromCombined=!!host.combinedInbox&&part==="all-ifmail";
    if(name==="mail")fromCombined=false;
    if(host.combinedInbox){
     const first=fromCombined?combinedFolder:personalFolders[0];
     if(folders.firstElementChild!==first)folders.firstElementChild.replaceWith(first);
     first.querySelector(".ed-folder-label").classList.toggle("visually-hidden",compactNavigation);
    }
    mountDraft(false);
    listCommands();run(null,refreshCounts);
   const selectedFolder=name==="mail-draft"?"Drafts":name==="mail"?(id||"Inbox"):folder;
    const selectedRoute=fromCombined?"#all-ifmail":"#mail/"+selectedFolder;
    root.querySelectorAll("#mail-folders a").forEach(anchor=>{const selected=anchor.hash===selectedRoute;anchor.classList.toggle("active",selected);if(selected)anchor.setAttribute("aria-current","page");else anchor.removeAttribute("aria-current");});
    revealCurrentFolder();
  if(editing&&draft&&dirty()&&name!=="mail-draft"){show("mail-draft");schedule();notify("Your unsaved draft is still open. Save or discard it before leaving.","Warning");return;}
  editing=false;
  if(pending){show("mail-draft");const value=await call("GetMailDraft",{DraftID:pending.DraftID});if(active(token)){bindDraft(value);$("mail-draft-status").textContent="Check the pending send before editing.";}return;}
   if(name==="mail-draft"){show("mail-draft");const value=await call("GetMailDraft",{DraftID:Number(id)});if(active(token))bindDraft(value);}
   else if(name==="mail-reply"){await openMessage(Number(id),token);if(!active(token))return;const value=await call("GetMailDraft",{DraftID:Number(part)});if(active(token)){bindDraft(value);mountDraft(true);$("mail-draft-title").textContent="Reply";find("view-mail-draft").scrollIntoView({block:"start"});}}
    else if(name==="mail-thread"){conversation=Number(id);threadToken=token;show("mail-message");context.hidden=false;threads.reset();}
  else if(name==="mail-message")await openMessage(Number(id),token);
   else if(name==="mail-file"){show("mail-attachment");const file=await call("GetMailAttachment",{MessageID:Number(id),AttachmentID:Number(part)});if(!active(token))return;preview.show(file,Number(id));}
    else{
     const previous=folder;folder=id||"Inbox";
     if(!["Inbox","Sent","Drafts","Spam","Trash","Archive","All"].includes(folder))throw new UserError("Choose a mail folder.");
     show("mail");$("mail-title").textContent=folder==="All"?"All mail":folder;
     $("mail-search-form").hidden=folder==="Drafts";$("mail-filter-commands").hidden=folder==="Drafts";$("mail-filter-summary").hidden=folder==="Drafts"||!$("mail-filter-summary").textContent;
     if(previous===folder&&folder!=="Drafts")list.resume(listIdle);else list.reset();
    }
 }
   function folderLink(name,icon,href){
    const anchor=link("",href,"nav-link"),glyph=text("i","","fas "+icon);
    glyph.setAttribute("aria-hidden","true");anchor.title=name;
    anchor.append(glyph,text("span",name,"ed-folder-label"));return anchor;
   }
   const folders=find("mail-folders");
   const combinedFolder=folderLink("All IF.Mail","fa-inbox","#all-ifmail");
   const personalFolders=[["Inbox","fa-inbox"],["Sent","fa-paper-plane"],["Drafts","fa-file-alt"],["Archive","fa-archive"],["Spam","fa-ban"],["Trash","fa-trash"],["All","fa-envelope"]].map(([name,icon])=>folderLink(name,icon,"#mail/"+name));
   folders.append(...personalFolders);
   const combinedFolders=[combinedFolder,folderLink("Sent","fa-paper-plane","#all-ifmail/Sent"),folderLink("Drafts","fa-file-alt","#all-ifmail/Drafts")];
   function showInboxes(inboxes,mailboxUrl,selected){
    if(!host.combinedInbox)return;
    find("mail-commands").hidden=!!inboxes;
    if(inboxes){
     const target=selected==="Inbox"?"#all-ifmail":"#all-ifmail/"+selected;
     for(const entry of combinedFolders){
      entry.classList.toggle("active",entry.hash===target);
      if(entry.hash===target)entry.setAttribute("aria-current","page");else entry.removeAttribute("aria-current");
     }
     folders.replaceChildren(...combinedFolders,...inboxes.map(item=>folderLink(item.Email,"fa-envelope",mailboxUrl(item))));
    }else if(folders.firstElementChild!==personalFolders[0])folders.replaceChildren(...personalFolders);
    renderNavigation();
   }
   // This preference only changes presentation. Keep routes, drafts and account state untouched.
   const navigationToggle=EmailDispatchUi.button("Collapse sidebar",()=>{compactNavigation=!compactNavigation;storage.set(navigationKey,compactNavigation);renderNavigation();if(account)listCommands();},false,"fa-bars",false,true);
   navigationToggle.id="mail-navigation-toggle";navigationToggle.setAttribute("aria-controls","mail-folders");find("mail-navigation-controls").append(navigationToggle);
   // Only scroll the folder strip, including after its labels change width; never scroll the message or page.
   function revealCurrentFolder(){requestAnimationFrame(()=>{const current=root.querySelector("#mail-folders a[aria-current=page]");if(!current?.getClientRects().length)return;const rail=current.parentElement,box=current.getBoundingClientRect(),bounds=rail.getBoundingClientRect();if(box.left<bounds.left)rail.scrollLeft+=box.left-bounds.left;else if(box.right>bounds.right)rail.scrollLeft+=box.right-bounds.right;});}
   function renderNavigation(){find("mail-workspace").classList.toggle("ed-navigation-compact",compactNavigation);navigationToggle.setAttribute("aria-expanded",String(!compactNavigation));const label=compactNavigation?"Expand sidebar":"Collapse sidebar";navigationToggle.title=label;navigationToggle.setAttribute("aria-label",label);root.querySelectorAll(".ed-folder-label").forEach(label=>label.classList.toggle("visually-hidden",compactNavigation));revealCurrentFolder();}
   renderNavigation();
   $("mail-search-form").addEventListener("submit",event=>{event.preventDefault();if(selection.running||selection.loading)return;appliedFilters={...appliedFilters,Search:$("mail-search").value};showFilters();list.reset();});
 $("mail-draft-form").addEventListener("submit",event=>{event.preventDefault();run(null,()=>command(()=>save()));});
 $("mail-draft-form").addEventListener("input",schedule);
  $("mail-draft-subject").addEventListener("input",draftTitle);
  $("mail-draft-file").addEventListener("change",()=>{if($("mail-draft-file").files.length)run(null,()=>command(upload));});
  $("mail-draft-files").addEventListener("mousedown",event=>{if(event.target.closest("[data-remove-attachment]"))event.stopPropagation();});
  $("mail-draft-files").addEventListener("click",event=>{const control=event.target.closest("[data-remove-attachment]");if(!control)return;event.preventDefault();event.stopPropagation();if(draft?.State!=="Editable"||pending)return;run(control,()=>command(()=>removeAttachment(Number(control.dataset.removeAttachment))));});
  window.addEventListener("beforeunload",event=>{if(selection.running||draft&&dirty()){event.preventDefault();event.returnValue="";}},{signal:life.signal});
 // A site/account form is a full identity change; do not navigate away while an edit or bulk action is active.
 document.addEventListener("submit",event=>{if(!root.contains(event.target)&&!canLeave())event.preventDefault();},{capture:true,signal:life.signal});
 document.addEventListener("click",event=>{const anchor=event.target.closest("a[href]");if(anchor&&!root.contains(anchor)&&!anchor.hash.startsWith("#mail")&&!canLeave())event.preventDefault();},{capture:true,signal:life.signal});
  function dispose(){if(disposed)return;cancel();disposed=true;life.abort();clearInterval(poll);awareness.dispose?.();frame.dispose?.();host.dispose?.();root.replaceChildren();}
 return {route,cancel,canLeave,dispose,bindBulk,mailRows,unreadToggle,showInboxes};
}};
