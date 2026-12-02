"use strict";
// Shared controls for all standalone task views. Transport stays in generated ObjectAsync clients.
window.EmailDispatchUi = (() => {
 const setKeyboard = enabled => document.documentElement.dataset.keyboard = String(enabled);
 setKeyboard(false);
 document.addEventListener("keydown", event => { if (!event.altKey && !event.ctrlKey && !event.metaKey) setKeyboard(true); }, true);
 document.addEventListener("pointerdown", () => setKeyboard(false), true);
 const $ = id => _$(id);
 const text = (tag, value, className = "") => { const element = document.createElement(tag); element.textContent = value ?? ""; element.className = className; return element; };
 const escape = value => { const element = text("span", value); return element.innerHTML.replaceAll('"', "&quot;"); };
 const link = (label, href, className = "") => { const element = text("a", label, className); element.href = href; return element; };
 // Row navigation extends the existing link target without stealing inner controls or text selection.
 document.addEventListener("click", event => {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const row = event.target.closest("tr[data-row-href]");
  if (!row || event.target.closest("a,button,input,select,textarea,label,[contenteditable]")) return;
  if (window.getSelection()?.toString()) return;
  location.hash = row.dataset.rowHref;
 });
 const notify = (message, kind = "Success") => { UserMessages._CurrentMessageCount = 0; UserMessages.DisplayNow(message, kind, false); };
 // A message raised while a dialog is open is shown inside that dialog: showModal() makes #status inert and the backdrop covers it.
 const hideMessage = element => { element.hidden = true; element.textContent = ""; };
 const clearNotice = () => { UserMessages._CurrentMessageCount = 0; document.querySelectorAll("#status,.ed-dialog-message").forEach(hideMessage); };
 UserMessages.OnFulfillMessage = message => { const target = document.querySelector("dialog[open] .ed-dialog-message") ?? $("status"); target.hidden = false; target.className = (target.id === "status" ? "ed-message " : "ed-message ed-dialog-message ") + message.Class; target.textContent = message.Message; };
 // Busy and failure states use the shared owners (UI-STD-01 Rule 8): ControlUtil's spinner on the command, cleared in finally,
  // and Page.HandleUnexpectedError, which shows the server's plain message (for example "The decision changed. Reload before
  // acting."). Inputs are never cleared on failure. The action receives its control so a dialog can return focus to it.
  // Expected local validation refusals use the same plain-message owner, not development stack/error reporting.
  class UserError extends Error {}
  async function run(control, action) {
  // $() returns the foundation's SafeElement Proxy. It is never === document.activeElement and never instanceof
  // HTMLButtonElement, so the focus check and the spinner check both use the real element. Before this, commands
  // passed through submit() and click() were disabled but never showed their spinner.
   const element = control?.__isSafeElement === true ? control.element : control;
  const spinner = element instanceof HTMLButtonElement;
  // Disabling the focused command drops focus to <body>, so a refused command (for example a Send the server rejects)
  // left keyboard users nowhere. Focus goes back only if it is still lost and the command is still on screen; a dialog
  // that closed on success hides its button (no client rects), so the dialog's own return to its trigger still wins.
  const focused = element != null && document.activeElement === element;
  if (spinner) ControlUtil.ToggleSpinnerOn(element); else if (element) element.disabled = true;
  try { return await action(control); }
   catch (error) { if(error instanceof UserError)notify(error.message,"Error");else {console.error("Email Dispatch operation failed", error);Page.HandleUnexpectedError(error);} return undefined; }
  finally {
   if (spinner) ControlUtil.ToggleSpinnerOff(element); else if (element) element.disabled = false;
   const lost = document.activeElement === null || document.activeElement === document.body;
   if (focused && lost && element.isConnected) commandTrigger(element)?.focus();
  }
 }
 // The generated ObjectAsync wrapper sets an error handler on FooObject, while
 // its generated _invoke reads Foo's handler. Supply the already-supported
 // per-callback handler so rejected saves settle promptly without changing core
 // or hand-maintaining transport. ObjectUtil still owns Promise/error lifetime.
 function request(client, method, values) {
  const invoke = function(parameters, callback) {
   callback.onErrorReceived = invoke.onErrorReceived;
   return client[method + "Object"](parameters, callback);
  };
  return ObjectUtil.Promisify(client, invoke, [values]);
 }
 // icon is a Font Awesome 5 Free class from the UI-STD-01 Rule 3 list (for example fa-check for Confirm).
 function button(label, action, primary = false, icon = "", busy = true, compact = false, caption = label) { const element = text("button", compact && icon ? "" : caption, "btn " + (primary ? "btn-primary" : "btn-outline-secondary")); element.type = "button"; if (icon) { const glyph = text("i", "", "fas " + icon); glyph.setAttribute("aria-hidden", "true"); element.prepend(glyph); } if(compact && icon)element.classList.add("ed-icon-button");if(compact && icon || caption!==label){element.title=label;element.setAttribute("aria-label",label);} element.addEventListener("click", () => busy ? run(element, action) : action(element)); return element; }
  // Native popovers supply light-dismiss/Escape without another framework or per-page listener lifetime.
  // Matt explicitly requested grouped reader commands. Menu choices still use the existing guarded action buttons.
  const commandTrigger = element => document.getElementById(element?.closest('[data-command-trigger]')?.dataset.commandTrigger) ?? (element?.getClientRects().length ? element : null);
  function dropdown(id, label, commands = [], primary = false, icon = "") {
   const element=text("div","","ed-dropdown"),trigger=button(label,()=>{},primary,icon,false),items=text("div","","ed-command-menu");
   trigger.id=id+"-toggle";trigger.setAttribute("popovertarget",id);trigger.setAttribute("aria-expanded","false");
   trigger.style.anchorName="--"+id;items.style.positionAnchor="--"+id;
   const caret=text("i","","fas fa-chevron-down ed-dropdown-caret");caret.setAttribute("aria-hidden","true");trigger.append(caret);
   items.id=id;items.setAttribute("popover","auto");items.setAttribute("aria-label",label+" actions");items.dataset.commandTrigger=trigger.id;
   items.addEventListener("toggle",event=>trigger.setAttribute("aria-expanded",String(event.newState==="open")));
   items.addEventListener("click",event=>{if(event.target.closest("button,a"))items.hidePopover();},true);
   items.addEventListener("keydown",event=>{
    if(!["ArrowDown","ArrowUp","Home","End"].includes(event.key))return;
    const choices=[...items.querySelectorAll("button:not([disabled]),a[href]")].filter(item=>!item.hidden),index=choices.indexOf(document.activeElement);
    if(!choices.length)return;event.preventDefault();choices[event.key==="Home"?0:event.key==="End"?choices.length-1:(index+(event.key==="ArrowUp"?-1:1)+choices.length)%choices.length].focus();
   });
   trigger.addEventListener("keydown",event=>{if(event.key==="ArrowDown"||event.key==="ArrowUp"){event.preventDefault();items.showPopover();const choices=[...items.querySelectorAll("button:not([disabled]),a[href]")].filter(item=>!item.hidden);(event.key==="ArrowUp"?choices.at(-1):choices[0])?.focus();}});
   items.append(...commands);element.append(trigger,items);return {element,trigger,items};
  }
  // One owner for every dialog (UI-STD-01 Rules 1 and 7). MasterPage's ModalControl needs MasterPage, jQuery and Bootstrap's
 // JavaScript, which the standalone foundation deliberately excludes, so the native <dialog> is used. showModal() makes the
 // page inert and Escape closes it; Tab is kept inside explicitly. Focus moves to the dialog's [autofocus] field, or its first
 // footer command (Cancel), and returns to the command that opened it.
 function dialog(id) {
  const element = $(id); let trigger = null;
  element.addEventListener("click", event => { if (event.target.closest("[data-dialog-close]")) element.close(); });
  element.addEventListener("close", () => { const back = trigger; trigger = null; if (back?.isConnected) back.focus(); });
  element.addEventListener("keydown", event => {
   if (event.key !== "Tab") return;
   const items = [...element.querySelectorAll("button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),a[href]")].filter(item => item.offsetParent !== null);
   if (!items.length) return;
   const first = items[0], last = items.at(-1);
   if (event.shiftKey && document.activeElement === first) { last.focus(); event.preventDefault(); }
   else if (!event.shiftKey && document.activeElement === last) { first.focus(); event.preventDefault(); }
  });
 return {
    open(from) { trigger = commandTrigger(from ?? document.activeElement); const message = element.querySelector(".ed-dialog-message"); if (message) hideMessage(message); element.showModal(); (element.querySelector("[autofocus]") ?? element.querySelector(".ed-dialog-footer button"))?.focus(); },
    close() { if (element.open) element.close(); }
   };
  }
 // Awaitable confirmation uses the same dialog lifecycle, focus trap and shell markup as sibling commands.
 // Only form submission accepts. Cancel, Escape and route teardown all resolve false on close.
 function confirmation(id) {
  const modal=dialog(id),element=document.getElementById(id),form=element.querySelector("form");
  let finish=null,accepted=false;
  form.addEventListener("submit",event=>{event.preventDefault();if(!finish)return;accepted=true;modal.close();});
  element.addEventListener("close",()=>{const resolve=finish;finish=null;const result=accepted;accepted=false;resolve?.(result);});
  return (title,subject,message,label,from)=>{
   if(finish)throw new UserError("Finish the open confirmation first.");
   element.querySelector(".ed-dialog-title").textContent=title;
   element.querySelector("[data-confirm-subject]").textContent=subject;
   element.querySelector("[data-confirm-message]").textContent=message;
   element.querySelector("[data-confirm-label]").textContent=label;
   accepted=false;
   return new Promise((resolve,reject)=>{finish=resolve;try{modal.open(from);}catch(error){finish=null;reject(error);}});
  };
 }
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
    window.addEventListener("message",event=>{
     const data=event.data;
     if(event.source!==frame.contentWindow||event.origin!=="null"||!token||data?.kind!=="email-body-size"||data.token!==token||!Number.isFinite(data.height)||data.height<=16)return;
     const height=Math.max(120,Math.min(2400,Math.ceil(data.height)+2))+"px";
     if(frame.style.height!==height)frame.style.height=height;
     ready=true;display();
    });
    return {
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
  NotReviewed:["Not yet reviewed","neutral"], ReviewedLocally:["Reviewed locally","neutral"], Pending:["Review pending","info"], Suggested:["Ready to send","warning"], AutomaticReady:["Processor ready to send","warning"], NeedsDestination:["Not sent - choose a destination","warning"], AgentEvaluationRequired:["Not analyzed","warning"], PreparationFailed:["Not decided yet","warning"], Prepared:["Suggestions ready","info"], NeedsReview:["Needs routing review","warning"], PreviouslyHandled:["Prior email found · held","neutral"], DeliveryUnknown:["Delivery uncertain · held","danger"], Accepted:["Accepted by destination","success"], Rejected:["Rejected by destination","danger"], Unclassified:["Not analyzed","warning"], Disabled:["Not analyzed","warning"], Superseded:["Replaced by a newer decision","neutral"], NoAction:["No action needed","neutral"], Notice:["Notice only","neutral"], WakeRecorded:["Wake recorded","info"], Conflict:["Conflicting rules · held","danger"], Error:["The dispatch agent could not decide","danger"], Failed:["Review needs retry","danger"], Archived:["Archived","neutral"], Dismissed:["Dismissed locally","neutral"]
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
  // Mailbox sync answer used by the page header and the evidence table (UI-STD-01 Principle 13). EmailAccountView.Error can
  // hold an exception type and message (EmailDispatchApplication.Synchronize), so only its presence is used, never its text.
  const syncState = account => !account?["Choose a mailbox","warning"]:!account.Connected?["Account disconnected","warning"]:!account.Available?["Needs reauthorization","warning"]:account.Error?["Mailbox check interrupted","warning"]:account.Phase==="Current"?["Stored mailbox synchronized","success"]:["Updating stored mailbox","warning"];
  const syncStatus = account => { const [name, kind] = syncState(account); return text("span", name, "ed-status ed-status-" + kind); };
  // Evidence vocabularies (UI-STD-01 Principle 4): the page shows these labels, never the sync phase, decision outcome,
  // tree-change kind or learning action tokens. An unmapped token reads as the shared "Needs inspection".
  const vocabularies = {
   syncPhase:{NotStarted:"Not started",Baseline:"Reading recent mail",CatchUp:"Catching up on new mail",Current:"Up to date"},
   decisionOutcome:{Route:"Send to a session",NeedsDestination:"No suitable session",Notice:"Notice only",NoAction:"No action needed"},
   routingChange:{None:"Uses an existing category",AddChild:"Adds a new category",AddCommonParent:"Groups existing categories under a new one"},
   learningStep:{ToAddDispatchChild:"Add the new category",ToAddDispatchCommonParent:"Group categories under the new one",ToSetDispatchAttachment:"Route the category to the destination",ToRecordHistoricalDispatch:"Record this email as an example"}
    ,decidedBy:{Rule:"A rule",Agent:"The dispatch agent",Operator:"You"}
    ,learningState:{Pending:"Waiting to learn from this decision",Learned:"Learned from this decision",Uncertain:"Not learned · the agent was unsure",Failed:"Learning failed"}
   };
  const describe = (vocabulary, value) => value ? vocabularies[vocabulary][value] ?? "Needs inspection" : null;
 // Local time with relative age (UI-STD-01 Principle 4). DateUtil owns the UTC-to-local conversion.
 function age(local) { const minutes = Math.round((Date.now() - local.getTime()) / 60000); if (minutes < 1) return "just now"; if (minutes < 60) return minutes + " min ago"; const hours = Math.round(minutes / 60); if (hours < 24) return hours + (hours === 1 ? " hour ago" : " hours ago"); const days = Math.round(hours / 24); return days + (days === 1 ? " day ago" : " days ago"); }
 const date = (value, compact = false) => { const local = DateUtil.UTCToLocal(value); if(compact){const now=new Date();return local.toDateString()===now.toDateString()?local.toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"}):local.toLocaleDateString(undefined,{month:"short",day:"numeric",...(local.getFullYear()===now.getFullYear()?{}:{year:"numeric"})});} return DateUtil.ToShortDateTime(local) + " · " + age(local); };
  function facts(values) { const list = document.createElement("dl"); list.className = "ed-facts"; for (const [label,value] of values) if (value !== null && value !== undefined && value !== "") list.append(text("dt", label),text("dd", value)); return list; }
  // Shared read-only record details use the standard Inputs table, not a page-specific facts layout.
  // A value may be a DOM node, such as the shared status element, which is appended as-is; any other value is written as text.
  function details(values) { const table = text("table", "", "Inputs table table-condensed"); const body = document.createElement("tbody"); for (const [label,value] of values) { const row = document.createElement("tr"); if (body.childElementCount % 2 === 0) row.className = "table-light"; const cell = document.createElement("td"); if (value instanceof Node) cell.append(value); else cell.textContent = value; row.append(text("td",label,"InputLabel"),cell); body.append(row); } table.append(body); return table; }
  // IF.Mail's summary producer joins visible address identities with ", ". Its explicit ReplyAddress is
  // a conversation route, not a person. Only exact native metadata matches are changed for display;
  // other reply+ addresses, original envelopes and every command payload remain untouched.
  function mailParticipants(values,replyAddress,mailbox) {
   const own=new Set([mailbox.Address,...mailbox.Addresses.map(value=>value.Address)].map(value=>value.toLowerCase()));
   const route=replyAddress?.toLowerCase(),labels=[];let hasSelf=false,firstOther=null;
   for(const address of values){
    const identity=address.toLowerCase();if(identity===route)continue;
    if(own.has(identity)){if(!hasSelf)labels.push("me");hasSelf=true;}
    else{labels.push(address);if(firstOther===null)firstOther=address;}
   }
   return {label:labels.join(", ")||"No participants",initial:Array.from(firstOther??mailbox.DisplayName??mailbox.Address)[0]?.toUpperCase()||"?"};
  }
  // Matt requested Gmail's compact envelope header rather than a striped record-details table.
  // Keep every captured role visible; header text is never parsed into HTML or inferred from mailbox ownership.
  function recipientHeader(recipients) {
   const list=text("dl","","ed-recipient-header");
   for(const role of ["To","Cc","Bcc"])if(recipients[role]?.length){
    const group=text("div","","ed-recipient-group");
    group.append(text("dt",role.toLowerCase()),text("dd",recipients[role].join(", ")));
    list.append(group);
   }
   return list;
  }
 // JsonWsGrid3 owns search/request ordering/row rendering. Its exact-total span pager is not
 // applicable to the existing HasMore DTO; this single shared adapter uses honest ranges
 // and native keyboard buttons, without fabricating counts or downloading all records.
 class PagedGrid extends JsonWsGrid3 {
  constructor(content, pager, search, load, render, empty) { super(); this.ContentControlID=content; this.PagingControlID=pager; this.SearchControlID=search; this.SkipSize=25; this.load=load; this.render=render; this.empty=empty; this.request=0; this.page={Items:[],HasMore:false}; this.OnBeforeRefresh=()=>this.busy(true); this.OnDataReceived=page=>{this.page=page;return page.Items.length?render(page.Items):`<div class="ed-empty">${empty}</div>`;}; this.OnComplete=()=>this.busy(false); }
  busy(value) { $(this.ContentControlID).setAttribute("aria-busy",String(value));$(this.ContentControlID).inert=value;$(this.PagingControlID).inert=value; }
   MakeDataRequest(callback) { const request=++this.request,args={Search:this.search,SkipRows:this.skip,NumRows:this.SkipSize,...this.parameters?.()}; this.m_iConcurrentCalls++; this.load(args).then(page=>{if(request!==this.request){this.m_iConcurrentCalls--;return;}this.loadedArgs=args;this.loadedAt=Date.now();this.loadedKey=this.viewKey();callback(page,request);}).catch(error=>{this.m_iConcurrentCalls--;if(request!==this.request)return;this.loadedAt=0;this.busy(false);$(this.ContentControlID).replaceChildren(text("p","Could not load this list.","ed-empty"),button("Try again",()=>this.Refresh(true))); notify("Could not load this list. Try again.","Error"); console.error(error);}); }
  viewKey(){return JSON.stringify([document.getElementById(this.SearchControlID)?.value??"",this.skip,this.extraKey?.()??""]);}
  activate(maxAge=10000){if(!this.loadedAt||document.getElementById(this.ContentControlID).getAttribute("aria-busy")==="true"||this.loadedKey!==this.viewKey()||Date.now()-this.loadedAt>=maxAge)this.Refresh(true);}
  invalidate(){this.loadedAt=0;}
  RefreshCount() { this.BindCount(); }
  BindCount() { const pager=$(this.PagingControlID); pager.replaceChildren(); pager.hidden=this.skip===0&&!this.page.HasMore; const count=this.page.Items.length; pager.append(text("span",count?`${this.skip+1}–${this.skip+count}`:"No results","ed-page-range")); const previous=button("Previous",()=>{this.skip=Math.max(0,this.skip-this.SkipSize);this.Refresh(true);}); previous.disabled=this.skip===0; const next=button("Next",()=>{this.skip+=this.SkipSize;this.Refresh(true);}); next.disabled=!this.page.HasMore; pager.append(previous,next); }
  // Opt-in live search retains bounded server paging and never filters downloaded rows.
  liveSearch(onChange,isActive=()=>true) { const schedule=()=>{this.cancelSearch();if(!isActive())return;onChange();this.busy(true);this.searchTimer=setTimeout(()=>{if(isActive())this.reset();},250);}; $(this.SearchControlID).addEventListener("input",event=>{if(event.isComposing){this.cancelSearch();onChange();this.busy(true);return;}schedule();});$(this.SearchControlID).addEventListener("compositionend",schedule); }
  cancelSearch() { clearTimeout(this.searchTimer);this.searchTimer=0;this.request++; }
  reset() { this.cancelSearch();this.skip=0; this.Refresh(true); }
 }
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
    super(content,pager,search,args=>{const version=state.version;return load({Search:args.Search??"",PageToken:state.tokens.get(args.SkipRows),NumRows:args.NumRows}).then(page=>{if(version===state.version){if(page.NextPageToken)state.tokens.set(args.SkipRows+args.NumRows,page.NextPageToken);else state.tokens.delete(args.SkipRows+args.NumRows);}return {Items:page.Items,HasMore:!!page.NextPageToken};});},render,empty);
    this.cursorState=state;
   }
    reset(){this.cursorState.version++;this.cursorState.tokens.clear();this.cursorState.tokens.set(0,"");super.reset();}
    BindCount(){super.BindCount();const count=document.getElementById(this.PagingControlID).querySelector(".ed-page-range");if(count)count.textContent=`${this.page.Items.length} conversations on this page`;}
  }
   // Opt-in page selection, owned beside paging so no view copies checkbox or lifecycle handling.
    class GridSelection {
     constructor(grid,commands,key,label,actionLabel,action,icon="",compact=false){
      this.grid=grid;this.key=key;this.label=label;this.compact=compact;this.selected=new Map();this.running=false;this.loading=true;this.retain=false;this.retained=new Set();
       this.commands=commands;this.actions=[];this.handlers=new Map();this.busyControls=[];this.count=text("span","","ed-page-range");commands.append(this.count);this.command=this.addAction(actionLabel,action,icon,true);
      this.clearCommand=button("Clear selection",()=>this.clear(),false,"fa-times",true,compact);commands.append(this.clearCommand);
     const before=grid.OnBeforeRefresh,complete=grid.OnComplete,busy=grid.busy.bind(grid);
     grid.busy=value=>{busy(value);this.loading=value;this.update();};
      grid.OnBeforeRefresh=()=>{if(!this.retain){this.selected.clear();this.retained.clear();}this.retain=false;before();this.update();};
     grid.OnComplete=()=>{complete();this.render();};
      this.update();
     }
     addAction(label,action,icon="",primary=false){
      if(primary)for(const command of this.actions){command.classList.remove("btn-primary");command.classList.add("btn-outline-secondary");}
       const command=button(label,()=>this.execute(action),primary,icon,true,this.compact&&!primary);this.actions.push(command);this.handlers.set(command,action);this.commands.append(command);this.update();return command;
     }
      // Query controls stay visible without a selection but share the owning grid/action busy lock.
      addBusyControl(control){this.busyControls.push(control);this.update();return control;}
      clear(){this.selected.clear();this.retained.clear();document.getElementById(this.grid.ContentControlID).querySelectorAll("input[data-grid-select]").forEach(input=>input.checked=false);this.update();}
     update(){
      this.count.textContent=this.selected.size?`${this.selected.size} selected`:"";
       for(const command of this.actions){command.hidden=!this.selected.size||!!this.isAvailable&&!this.isAvailable(command);command.disabled=this.running||this.loading;}
       for(const control of this.busyControls)control.disabled=this.running||this.loading;
       if(this.clearCommand){this.clearCommand.hidden=!this.selected.size;this.clearCommand.disabled=this.running||this.loading;}
     const host=document.getElementById(this.grid.ContentControlID);
     host.inert=this.running||this.loading;document.getElementById(this.grid.PagingControlID).inert=this.running||this.loading;
     const search=document.getElementById(this.grid.SearchControlID)?.closest("form");if(search)search.inert=this.running;
     host.querySelectorAll("input[data-grid-select]").forEach(input=>{input.disabled=this.running||this.loading;});
     const all=host.querySelector("input[data-grid-select-all]");
     if(all){const count=this.grid.page.Items.filter(item=>this.selected.has(this.key(item))).length;all.checked=count>0&&count===this.grid.page.Items.length;all.indeterminate=count>0&&!all.checked;all.disabled=this.running||this.loading;}
    }
    render(){
     // A failed owning command may move a row outside this page. Only explicitly retained failures survive.
     const ids=new Set(this.grid.page.Items.map(item=>this.key(item)));for(const id of this.selected.keys())if(!ids.has(id)&&!this.retained.has(id))this.selected.delete(id);
     for(const item of this.grid.page.Items)if(this.selected.has(this.key(item)))this.selected.set(this.key(item),item);
      const host=document.getElementById(this.grid.ContentControlID),table=host.querySelector("table");if(!table){this.update();return;}
      host.querySelectorAll(".ed-pick-cell[data-selection-cell]").forEach(cell=>cell.remove());
      const checkbox=(name)=>{const input=document.createElement("input");input.type="checkbox";input.setAttribute("aria-label",name);return input;};
      // The native label makes the entire padded target toggle once, without invoking row navigation.
      const target=input=>{const label=text("label","","ed-select-target");label.append(input);return label;};
       const head=document.createElement("th"),all=checkbox("Select all on this page");all.dataset.gridSelectAll="";head.dataset.selectionCell="";head.className="ed-pick-cell";head.append(target(all));table.tHead.rows[0].prepend(head);
     all.addEventListener("change",()=>{for(const item of this.grid.page.Items){const id=this.key(item);if(all.checked)this.selected.set(id,item);else this.selected.delete(id);}host.querySelectorAll("input[data-grid-select]").forEach(input=>input.checked=all.checked);this.update();});
       [...table.tBodies[0].rows].forEach((row,index)=>{const item=this.grid.page.Items[index],id=this.key(item),cell=document.createElement("td"),input=checkbox("Select "+this.label(item));cell.className="ed-pick-cell";cell.dataset.selectionCell="";input.dataset.gridSelect=id;input.checked=this.selected.has(id);input.addEventListener("change",()=>{if(input.checked)this.selected.set(id,item);else this.selected.delete(id);this.update();});cell.append(target(input));row.prepend(cell);});
     this.update();
    }
     // Inline commands reuse the registered operation and busy lock without selecting the row first.
     executeCommand(command,items){return this.execute(this.handlers.get(command),items);}
     async execute(action,items=[...this.selected.values()]){if(this.running||this.loading||!items.length)return;this.running=true;this.update();try{await action(items,this);}finally{this.running=false;this.update();}}
    refresh(failedKeys=[]){this.retained=new Set(failedKeys.filter(id=>this.selected.has(id)));this.retain=true;this.grid.Refresh(true);}
   }
     // Single-record command selection shares the same grid targets and refresh ownership.
     class SingleGridSelection {
      constructor(grid,key,label,changed){
       this.key=key;this.selectedKey=null;this.item=null;
       const before=grid.OnBeforeRefresh,complete=grid.OnComplete;
       grid.OnBeforeRefresh=()=>{this.item=null;changed(null);before();};
       grid.OnComplete=()=>{
        complete();const host=document.getElementById(grid.ContentControlID),table=host.querySelector("table");
        this.item=grid.page.Items.find(item=>key(item)===this.selectedKey)??null;
        if(!this.item)this.selectedKey=null;
        if(table){
         const heading=text("th","","ed-pick-cell");heading.setAttribute("aria-label","Select account");table.tHead.rows[0].prepend(heading);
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
     function archiveSelection(accountKey,grid,commands,key,active,afterArchive=async()=>{},invalidate=()=>{}){
     if(typeof accountKey!=="string"||accountKey.length===0)throw new Error("Choose an authorized mailbox before archiving.");
     return new GridSelection(grid,commands,key,item=>item.Subject||"No subject","Archive selected",async(items,control)=>{
      const failed=[],threads=new Set();let archived=0;
      for(const item of items){try{
       if(!item.ThreadId)throw new Error("Missing conversation identity.");
       if(!threads.has(item.ThreadId)){await request(EmailObservations,"ArchiveConversation",{AccountKey:accountKey,ThreadId:item.ThreadId});threads.add(item.ThreadId);}
       await afterArchive(item);control.selected.delete(key(item));archived++;
       }catch(error){control.selected.set(key(item),item);failed.push(item.Subject||"No subject");console.error("Email archive failed",error);}}
      invalidate();grid.invalidate();
      if(active()){notify(failed.length?`${archived} archived. Could not archive: ${failed.join("; ")}. Those emails remain selected. Try Archive selected again.`:`${archived} ${archived===1?"email archived":"emails archived"}.`,failed.length?"Error":"Success");control.refresh();}else control.clear();
     },"fa-archive");
    }
      return {$,text,escape,link,notify,clearNotice,run,request,button,dropdown,dialog,confirmation,UserError,state,status,syncState,syncStatus,describe,date,facts,details,mailParticipants,recipientHeader,PagedGrid,RecordNavigation,CursorGrid,GridSelection,SingleGridSelection,archiveSelection,bindEmailFrame};
})();
