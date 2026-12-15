"use strict";
// Shared controls for all standalone task views. Transport stays in generated ObjectAsync clients.
window.EmailDispatchUi = (() => {
 const setKeyboard = enabled => document.documentElement.dataset.keyboard = String(enabled);
 setKeyboard(false);
 document.addEventListener("keydown", event => { if (!event.altKey && !event.ctrlKey && !event.metaKey) setKeyboard(true); }, true);
 document.addEventListener("pointerdown", () => setKeyboard(false), true);
 // Row navigation extends the existing link target without stealing inner controls or text selection.
 document.addEventListener("click", event => {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const row = event.target.closest("tr[data-row-href]");
  if (!row || event.target.closest("a,button,input,select,textarea,label,[contenteditable]")) return;
  if (window.getSelection()?.toString()) return;
  const destination=row.querySelector('a[href]');
  if(destination && destination.getAttribute("href")===row.dataset.rowHref){destination.click();return;}
  location.hash = row.dataset.rowHref;
 });
  const notify = (message, kind = "Success") => { UserMessages._CurrentMessageCount = 0; UserMessages.DisplayNow(message, kind, false); };
  // Unexpected diagnostics belong in the developer console, never in the task's feedback.
  // Opt-in for callers that cannot treat arbitrary transport/server messages as user-readable validation.
  function unexpectedError(error) {
   console.error("Email Dispatch action failed", error);
   notify("The action could not be completed. Try again.", "Error");
  }
 // A message raised while a dialog is open is shown inside that dialog: showModal() makes #status inert and the backdrop covers it.
 const hideMessage = element => { element.hidden = true; element.textContent = ""; };
 const clearNotice = () => { UserMessages._CurrentMessageCount = 0; document.querySelectorAll("#status,.ed-dialog-message").forEach(hideMessage); };
 const controls=IFMailWorkspaceControls.create({root:document,stripeDetails:true,notify,clearNotice,status:(...args)=>status(...args)});
 const {$,text,escape,link,run,request,button,dropdown,dialog,confirmation,UserError,date,details,mailParticipants,recipientHeader,PagedGrid,GridSelection}=controls;
  function facts(values) { const list = document.createElement("dl"); list.className = "ed-facts"; for (const [label,value] of values) if (value !== null && value !== undefined && value !== "") list.append(text("dt", label),text("dd", value)); return list; }
 UserMessages.OnFulfillMessage = message => { const target = document.querySelector("dialog[open] .ed-dialog-message") ?? $("status"); target.hidden = false; target.className = (target.id === "status" ? "ed-message " : "ed-message ed-dialog-message ") + message.Class; target.textContent = message.Message; };
 // Busy and failure states use the shared owners (UI-STD-01 Rule 8): ControlUtil's spinner on the command, cleared in finally,
  // and Page.HandleUnexpectedError, which shows the server's plain message (for example "The decision changed. Reload before
  // acting."). Inputs are never cleared on failure. The action receives its control so a dialog can return focus to it.
  // Expected local validation refusals use the same plain-message owner, not development stack/error reporting.
  // One sandbox sizing/identity owner for Review and Conversations.
   function bindEmailFrame(frame, plain) {
     let token=null, ready=false, textOnly=false, compact=false;
    // Local representation choice is synchronous; a spinner would restore the old button label after display().
    const toggle=button("Show captured text",()=>{textOnly=!textOnly;display();},false,"fa-file-alt",false);
    toggle.hidden=true;
    function display(){
     const formatted=ready&&!textOnly;
     frame.classList.toggle("ed-email-frame-pending",!formatted);
     plain.hidden=formatted;
      const label=formatted?"Show captured text":"Show formatted email";
      toggle.hidden=!ready;toggle.lastChild.textContent=compact?"":label;
      if(compact){toggle.title=label;toggle.setAttribute("aria-label",label);}
    }
    const receive=event=>{
     const data=event.data;
     if(event.source!==frame.contentWindow||event.origin!=="null"||!token||data?.kind!=="email-body-size"||data.token!==token||!Number.isFinite(data.height)||data.height<=16)return;
     const height=Math.max(120,Math.min(2400,Math.ceil(data.height)+2))+"px";
     if(frame.style.height!==height)frame.style.height=height;
     ready=true;display();
     };window.addEventListener("message",receive);
    return {
      dispose(){window.removeEventListener("message",receive);token=null;ready=false;frame.removeAttribute("srcdoc");},
      mount(commands,iconOnly=false){compact=iconOnly;toggle.classList.toggle("ed-icon-button",compact);commands.append(toggle);display();},
     reset(){token=null;ready=false;textOnly=false;frame.hidden=true;frame.removeAttribute("srcdoc");display();},
     show(body){if(!body?.HtmlDocument)return;token=body.ResizeToken;ready=false;textOnly=false;display();frame.style.height="600px";frame.srcdoc=body.HtmlDocument;frame.hidden=false;}
    };
   }
  const stateNames = {
    Editable:["Editable","info"], Submitted:["Submitted","neutral"], Discarded:["Discarded","neutral"],
    // Delivery receipt and learning-step states shown on the evidence view (EmailDeliveryOwner, EmailDispatchLearning.Step).
   Sending:["Sending","info"], WakeAlreadyRunning:["Already running · not woken again","neutral"], WakeFailed:["Wake failed","danger"], Done:["Done","success"], Started:["Not confirmed · checked again on retry","warning"],
   GuidedDispatchReady:["Dispatch requested — sending","info"],
   Dispatched:["Dispatched","success"], NotDispatched:["Not dispatched","warning"], DispatchReady:["Ready to dispatch","warning"], DispatchUncertain:["Dispatch uncertain · check delivery","danger"], DispatchRejected:["Dispatch rejected","danger"], DispatchNeedsReview:["Needs dispatch review","warning"], DispatchPriorEvidence:["Prior email found · held","neutral"], DispatchReviewed:["Reviewed · not dispatched","neutral"], DispatchNoAction:["No dispatch needed","neutral"],
   Replied:["You replied","success"], AwaitingReply:["No reply yet","neutral"], Draft:["Draft reply","warning"],
   ProjectionFailed:["Email could not be read","danger"], Spam:["Spam · not dispatched","neutral"], Trash:["In Trash","neutral"],
  NotReviewed:["Not yet reviewed","neutral"], ReviewedLocally:["Reviewed locally","neutral"], Pending:["Review pending","info"], Suggested:["Ready to send","warning"], AutomaticReady:["Processor ready to send","warning"], NeedsDestination:["Not sent - choose a destination","warning"], AgentEvaluationRequired:["Not analyzed","warning"], PreparationFailed:["Not decided yet","warning"], Prepared:["Suggestions ready","info"], NeedsReview:["Needs routing review","warning"], PreviouslyHandled:["Prior email found · held","neutral"], DeliveryUnknown:["Delivery uncertain · held","danger"], Accepted:["Accepted by destination","success"], Rejected:["Rejected by destination","danger"], Unclassified:["Not analyzed","warning"], Disabled:["Not analyzed","warning"], Superseded:["Replaced by a newer decision","neutral"], NoAction:["No action needed","neutral"], Notice:["Notice only","neutral"], WakeRecorded:["Wake recorded","info"], Conflict:["Conflicting rules · held","danger"], Error:["The dispatch agent could not decide","danger"], Failed:["Review needs retry","danger"], Archived:["Archived","neutral"], Dismissed:["Dismissed locally","neutral"], SenderIgnored:["Sender ignored","neutral"]
 };
  const state = (value,destination) => {
   const result=stateNames[value] ?? ["Needs inspection", "warning"];
   if(destination&&["Suggested","AutomaticReady"].includes(value)) return [result[0]+" to "+destination,result[1]];
    if(destination&&value==="Accepted") return ["Accepted by "+destination,result[1]];
    if(destination&&value==="Dispatched") return ["Dispatched to "+destination,result[1]];
    if(destination&&value==="DispatchReady") return ["Ready to dispatch to "+destination,result[1]];
   return result;
  };
 const status = (value,destination) => { const [name, kind] = state(value,destination); return text("span", name, "ed-status ed-status-" + kind); };
  // Accounts, Inbox and Evidence share this answer. Error can contain private exception text.
  // A previous success can survive a new baseline or catch-up, so check the current phase first.
  function syncState(account) {
   if(!account)return ["Choose a mailbox","warning"];
   if(!account.Connected)return ["Disconnected","neutral"];
   if(!account.Available)return ["Reconnect needed","warning"];
   if(account.Error)return ["Sync failed","danger"];
   switch(account.Phase){
    case "Baseline":return ["Loading history","info"];
    case "CatchUp":return ["Catching up","info"];
    case "Current":return account.LastSuccessUtc?["Mail synchronized","success"]:["Not yet synced","neutral"];
    case "NotStarted":return ["Not yet synced","neutral"];
    default:return ["Needs inspection","warning"];
   }
  }
  const syncStatus = account => { const [name, kind] = syncState(account); return text("span", name, "ed-status ed-status-" + kind); };
  // Evidence vocabularies (UI-STD-01 Principle 4): the page shows these labels, never the sync phase, decision outcome,
  // tree-change kind or learning action tokens. An unmapped token reads as the shared "Needs inspection".
  const vocabularies = {
   syncPhase:{NotStarted:"Not started",Baseline:"Reading recent mail",CatchUp:"Catching up on new mail",Current:"New mail checks"},
   decisionOutcome:{Route:"Send to a session",NeedsDestination:"No suitable session",Notice:"Notice only",NoAction:"No action needed"},
   routingChange:{None:"Uses an existing category",AddChild:"Adds a new category",AddCommonParent:"Groups existing categories under a new one"},
   learningStep:{ToAddDispatchChild:"Add the new category",ToAddDispatchCommonParent:"Group categories under the new one",ToSetDispatchAttachment:"Route the category to the destination",ToRecordHistoricalDispatch:"Record this email as an example"}
    ,decidedBy:{Rule:"A rule",Agent:"The dispatch agent",Operator:"You"}
    ,learningState:{Pending:"Waiting to learn from this decision",Learned:"Learned from this decision",Uncertain:"Not learned · the agent was unsure",Failed:"Learning failed"}
   };
  const describe = (vocabulary, value) => value ? vocabularies[vocabulary][value] ?? "Needs inspection" : null;
 // Local time with relative age (UI-STD-01 Principle 4). DateUtil owns the UTC-to-local conversion.
   // A reader retains one bounded list page and its exact server query, never a client-side mailbox filter.
   class RecordNavigation {
    constructor(host,load,key,href,select){this.host=document.getElementById(host);this.load=load;this.key=key;this.href=href;this.select=select;this.version=0;this.pages=new Map();}
    capture(query,page){this.pages.clear();return {Query:{...query},Keys:page.Items.map(this.key),HasMore:page.HasMore};}
    clear(){this.version++;this.host.replaceChildren();this.host.hidden=true;}
    async adjacent(position,key,direction){
     const index=position.Keys.indexOf(key),local=index+direction;
     if(local>=0&&local<position.Keys.length)return {key:position.Keys[local],position};
     const query={...position.Query,SkipRows:position.Query.SkipRows+direction*position.Query.NumRows};
     if(query.SkipRows<0||(direction>0&&!position.HasMore))return null;
     const cacheKey=JSON.stringify(query);let page=this.pages.get(cacheKey);
     if(!page){page=await this.load(query);this.pages.set(cacheKey,page);if(this.pages.size>3)this.pages.delete(this.pages.keys().next().value);}
     const keys=page.Items.map(this.key),anchor=keys.indexOf(key);
     // A new arrival can move the anchor into the adjacent page; never navigate back to that same email.
     const target=anchor<0?(direction>0?0:keys.length-1):anchor+direction;
     if(target<0||target>=keys.length)return null;
     return {key:keys[target],position:{Query:query,Keys:keys,HasMore:page.HasMore}};
    }
    async show(position,key){
     this.clear();if(!position?.Keys.includes(key))return;
     const version=this.version;this.host.hidden=false;this.host.append(text("span","Loading navigation…","ed-meta"));
     try{
      const targets=await Promise.all([-1,1].map(direction=>this.adjacent(position,key,direction)));
      if(version!==this.version)return;
      this.host.replaceChildren();
      targets.forEach((target,index)=>{if(!target)return;const anchor=link(index?"Next":"Previous",this.href(target.key),"ed-back");anchor.id=index?"email-next":"email-previous";anchor.setAttribute("aria-label",index?"Next email":"Previous email");const icon=text("i","","fas "+(index?"fa-chevron-right":"fa-chevron-left"));icon.setAttribute("aria-hidden","true");index?anchor.append(icon):anchor.prepend(icon);anchor.addEventListener("click",event=>{if(event.button===0&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)this.select(target.position);});this.host.append(anchor);});
      this.host.hidden=!this.host.childElementCount;
     }catch(error){
      if(version!==this.version)return;
      console.error("Could not load adjacent records",error);this.host.replaceChildren(button("Retry navigation",()=>{clearNotice();return this.show(position,key);},false,"fa-sync-alt"));notify("Could not load the next or previous email. Retry navigation.","Error");
     }
    }
   }
   // Gmail's opaque cursors are adapted here, not translated into guessed offsets or downloaded whole-mailbox rows.
  class CursorGrid extends PagedGrid {
   constructor(content,pager,search,load,render,empty) {
    const state={tokens:new Map([[0,""]]),version:0};
    super(content,pager,search,args=>{const version=state.version;return load({Search:args.Search??"",PageToken:state.tokens.get(args.SkipRows),NumRows:args.NumRows}).then(page=>{if(version===state.version){if(page.NextPageToken)state.tokens.set(args.SkipRows+args.NumRows,page.NextPageToken);else state.tokens.delete(args.SkipRows+args.NumRows);}return {...page,HasMore:!!page.NextPageToken};});},render,empty);
    this.cursorState=state;
   }
    reset(){this.cursorState.version++;this.cursorState.tokens.clear();this.cursorState.tokens.set(0,"");super.reset();}
    position(){return {skip:this.skip,tokens:[...this.cursorState.tokens]};}
    restore(position){
     ++this.cursorState.version;
     this.cursorState.tokens=new Map(position.tokens);
     this.skip=position.skip;
     this.Refresh(true);
    }
    BindCount(){super.BindCount();const count=document.getElementById(this.PagingControlID).querySelector(".ed-page-range");if(count)count.textContent=`${this.page.Items.length} ${this.itemLabel??"conversations"} on this page`;}
  }
   // Opt-in page selection, owned beside paging so no view copies checkbox or lifecycle handling.
     // Single-record command selection shares the same grid targets and refresh ownership.
     class SingleGridSelection {
      constructor(grid,key,label,changed,selectLabel="Select account"){
       this.key=key;this.selectedKey=null;this.item=null;
       const before=grid.OnBeforeRefresh,complete=grid.OnComplete;
       grid.OnBeforeRefresh=()=>{this.item=null;changed(null);before();};
       grid.OnComplete=()=>{
        complete();const host=document.getElementById(grid.ContentControlID),table=host.querySelector("table");
        this.item=grid.page.Items.find(item=>key(item)===this.selectedKey)??null;
        if(!this.item)this.selectedKey=null;
        if(table){
         const heading=text("th","","ed-pick-cell");heading.setAttribute("aria-label",selectLabel);table.tHead.rows[0].prepend(heading);
         [...table.tBodies[0].rows].forEach((row,index)=>{
          const item=grid.page.Items[index],cell=text("td","","ed-pick-cell"),target=text("label","","ed-select-target"),input=document.createElement("input");
          input.type="radio";input.name=grid.ContentControlID+"-selection";input.dataset.gridSelect=key(item);input.checked=key(item)===this.selectedKey;input.setAttribute("aria-label","Select "+label(item));
          input.addEventListener("change",()=>{this.selectedKey=key(item);this.item=item;changed(item);});target.append(input);cell.append(target);row.prepend(cell);
         });
        }
        changed(this.item);
       };
      }
     }
      // Inbox and Conversations both write the same account document, including the older-mail cutoff.
      const archiveQueues=new Map();
      function archiveSelection(accountKey,grid,commands,key,active,afterArchive=async()=>{},invalidate=()=>{},ownerKey=item=>item.AccountKey){
      if(!archiveQueues.has(accountKey))archiveQueues.set(accountKey,{tail:Promise.resolve(),views:[]});
      const queue=archiveQueues.get(accountKey);
      function enqueue(method,args){
       const write=queue.tail.then(()=>request(EmailObservations,method,{AccountKey:accountKey,...args}));
       queue.tail=write.catch(()=>{}); // Each caller handles its own rejection; the next write can still run.
       return write;
      }
      function requireAccount(){
       // The Accounts page also constructs shared controls before a mailbox has been connected.
       // Require the exact account at the write boundary, not while building an inert shell.
       if(typeof accountKey!=="string"||accountKey.length===0)throw new UserError("Choose an authorized mailbox before archiving.");
      }
      const selection=new GridSelection(grid,commands,key,item=>item.Subject||"No subject","Archive selected",items=>startArchive(items,"batch"),"fa-archive");
      // Keep a snapshot of this rendered page only. Detached nodes retain their handlers.
      const hidden=new Map(),errors=[];
      let rows=[],body,empty,version=0,boundary=null;
      function project(){
       if(!body?.isConnected)return;
       const visible=[];
       for(const {item,row} of rows){
         if(hidden.has(item.ThreadId)||boundary&&DateUtil.UTCToLocal(item.ReceivedUtc).getTime()<boundary.before){
         selection.selected.delete(key(item));row.remove();continue;
        }
        if(!row.isConnected){
         row.querySelector("input[data-grid-select]").checked=selection.selected.has(key(item));
         body.insertBefore(row,body.rows[visible.length]??null);
        }
        visible.push(item);
       }
       grid.page.Items=visible;
       body.parentElement.hidden=!visible.length;
       empty.hidden=!!visible.length;
       selection.update();grid.BindCount();
      }
      selection.bindArchiveRows=()=>{
       // A read issued before the archive completed may still contain the old row.
       // A newer read is authoritative, including new arrivals on that same thread.
        for(const [thread,through] of hidden)if(grid.request>through)hidden.delete(thread);
        if(boundary&&grid.request>boundary.through)boundary=null;
       body=document.getElementById(grid.ContentControlID).querySelector("tbody");
       rows=grid.page.Items.map((item,i)=>({item,row:body.rows[i]}));
       if(!body)return;
       empty=text("div",grid.empty,"ed-empty");empty.hidden=true;body.parentElement.after(empty);
        if(hidden.size||boundary)project();
      };
      selection.reportArchiveErrors=()=>{
       if(errors.length&&active()&&!document.querySelector("dialog[open]"))notify(errors.splice(0).join(" "),"Error");
      };
      selection.archiving=()=>boundary?.through===Infinity||[...hidden.values()].includes(Infinity);
      // Request numbers are local to each grid. Project a shared write through each
      // grid's last outstanding read; the next fresh page owns membership again.
      queue.views.push({
       start(threads,before){
        ++version;grid.markStale();
        if(before)boundary={before,through:Infinity};
        for(const thread of threads)hidden.set(thread,Infinity);
        project();
       },
       finish(thread,saved){
        if(thread){if(saved)hidden.set(thread,grid.request);else hidden.delete(thread);}
        else if(saved)boundary.through=grid.request;else boundary=null;
        if(!saved)project();
        grid.markStale();
       }
      });
      function refill(){
       const latest=version;
       return grid.refreshQuietly(()=>latest===version&&!selection.archiving()&&active()&&!selection.running&&!selection.loading&&!selection.selected.size&&
         !document.querySelector("dialog[open]"));
      }
      selection.archiveOlder=async before=>{
       requireAccount();
       if(boundary?.through===Infinity)return;
       ++choices;
       for(const view of queue.views)view.start([],before);
       let saved=false;
       try{await enqueue("ArchiveOlderEmails",{BeforeUnixMs:before});saved=true;}
       catch(error){console.error("Older mail archive failed",error);errors.push("Could not archive older emails. Try again.");}
       for(const view of queue.views)view.finish(null,saved);
       if(saved){invalidate();if(active())notify("Older emails archived in the dispatcher. New emails remain visible.","Success");}
       else selection.reportArchiveErrors();
       if(saved)await refill();
      };
      let choices=0;
      const owner=document.getElementById(grid.ContentControlID);
      owner.addEventListener("change",()=>++choices);
      const before=grid.OnBeforeRefresh;
      grid.OnBeforeRefresh=()=>{++choices;before();};
      // All three entry points share the same account queue. The reader only archives;
      // the list also applies review dispositions for each selected observation.
      function startArchive(items,mode){
       requireAccount();
       const groups=new Map();
       for(const item of items){
        if(!item.ThreadId||ownerKey(item)!==accountKey)throw new UserError("Reopen this mailbox before archiving.");
        if(hidden.has(item.ThreadId))continue;
        if(!groups.has(item.ThreadId))groups.set(item.ThreadId,[]);
        groups.get(item.ThreadId).push(item);
       }
       if(!groups.size)return;
       const batch=mode==="batch",choice=++choices;
        for(const view of queue.views)view.start(groups.keys());
       if(mode==="reader")location.hash="#inbox";
       // Enqueue every thread synchronously so a later click cannot overtake the batch.
       const writes=[...groups].map(async([thread,members])=>{
         try{await enqueue("ArchiveConversation",{ThreadId:thread});}
         catch(error){
          console.error("Inbox archive failed",error);
         const retry=batch&&choice===choices&&active();
         if(retry)for(const item of members)selection.selected.set(key(item),item);
          for(const view of queue.views)view.finish(thread,false);
          errors.push(`Could not archive: ${members.map(item=>item.Subject||"No subject").join("; ")}. ${retry?"Those emails remain selected. Try Archive selected again.":"Try again."}`);
         return false;
        }
        if(mode!=="reader")for(const item of members){
         try{await afterArchive(item);}
         catch(error){console.error("Review status update failed",error);errors.push(`Archived “${item.Subject||"No subject"}”, but could not update its review status.`);}
        }
         for(const view of queue.views)view.finish(thread,true);
         return true;
       });
       void run(null,async()=>{
        const saved=await Promise.all(writes);
        invalidate();grid.markStale();
        if(mode==="reader"&&saved[0])document.dispatchEvent(new Event("email-archive"));
        if(batch&&choice===choices&&active()&&!errors.length)notify(`${items.length} ${items.length===1?"email archived":"emails archived"}.`,"Success");
        selection.reportArchiveErrors();
         if(grid.page.HasMore||!grid.page.Items.length||grid.loadedArgs?.State==="Reviewed")await refill();
       });
      }
      selection.archiveReader=item=>startArchive([item],"reader");
      selection.archiveRow=item=>{
       if(!active()||selection.running||selection.loading||!grid.page.Items.includes(item))return;
       startArchive([item],"row");
      };
      return selection;
     }
      return {$,text,escape,link,notify,unexpectedError,clearNotice,run,request:(...args)=>window.EmailFF?EmailFF.request(...args):request(...args),button,dropdown,dialog,confirmation,UserError,state,status,syncState,syncStatus,describe,date,facts,details,mailParticipants,recipientHeader,PagedGrid,RecordNavigation,CursorGrid,GridSelection,SingleGridSelection,archiveSelection,bindEmailFrame};
})();
