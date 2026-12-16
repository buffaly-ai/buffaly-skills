"use strict";
window.IFMailWorkspaceControls = (()=>{
 function request(client, method, values) { return client[method+"ObjectAsync"](values); }
  function create(host) {
 const scope=host.root;
 const find=id=>scope===document?document.getElementById(id):scope.querySelector("#"+CSS.escape(id))??host.commandRoot?.querySelector("#"+CSS.escape(id));
 const $=id=>_$(find(id));
 const notify=host.notify;
 const hideMessage=element=>{element.hidden=true;element.textContent="";};
 const clearNotice=host.clearNotice;
 const text = (tag, value, className = "") => { const element = document.createElement(tag); element.textContent = value ?? ""; element.className = className; return element; };
 const escape = value => { const element = text("span", value); return element.innerHTML.replaceAll('"', "&quot;"); };
 const link = (label, href, className = "") => { const element = text("a", label, className); element.href = href; return element; };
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
   catch (error) { if(error instanceof UserError)notify(error.message,"Error");else if(host.failure)host.failure(error);else {console.error("Mail operation failed",error);Page.HandleUnexpectedError(error);} return undefined; }
  finally {
   if (spinner) ControlUtil.ToggleSpinnerOff(element); else if (element) element.disabled = false;
   const lost = document.activeElement === null || document.activeElement === document.body;
   if (focused && lost && element.isConnected) commandTrigger(element)?.focus();
  }
 }
 function button(label, action, primary = false, icon = "", busy = true, compact = false, caption = label) { const element = text("button", compact && icon ? "" : caption, "btn " + (primary ? "btn-primary" : "btn-outline-secondary")); element.type = "button"; if (icon) { const glyph = text("i", "", "fas " + icon); glyph.setAttribute("aria-hidden", "true"); element.prepend(glyph); } if(compact && icon)element.classList.add("ed-icon-button");if(compact && icon || caption!==label){element.title=label;element.setAttribute("aria-label",label);} element.addEventListener("click", () => busy ? run(element, action) : action(element)); return element; }
  // Native popovers supply light-dismiss/Escape without another framework or per-page listener lifetime.
  // Matt explicitly requested grouped reader commands. Menu choices still use the existing guarded action buttons.
  const commandTrigger = element => find(element?.closest('[data-command-trigger]')?.dataset.commandTrigger) ?? (element?.getClientRects().length ? element : null);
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
  const element = find(id); let trigger = null;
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
  const modal=(host.dialog??dialog)(id),element=find(id),form=element.querySelector("form");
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
 function age(local) { const minutes = Math.round((Date.now() - local.getTime()) / 60000); if (minutes < 1) return "just now"; if (minutes < 60) return minutes + " min ago"; const hours = Math.round(minutes / 60); if (hours < 24) return hours + (hours === 1 ? " hour ago" : " hours ago"); const days = Math.round(hours / 24); return days + (days === 1 ? " day ago" : " days ago"); }
 const date = (value, compact = false) => { const local = DateUtil.UTCToLocal(value); if(compact){const now=new Date();return local.toDateString()===now.toDateString()?local.toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"}):local.toLocaleDateString(undefined,{month:"short",day:"numeric",...(local.getFullYear()===now.getFullYear()?{}:{year:"numeric"})});} return DateUtil.ToShortDateTime(local) + " · " + age(local); };
  function facts(values) { const list = document.createElement("dl"); list.className = "ed-facts"; for (const [label,value] of values) if (value !== null && value !== undefined && value !== "") list.append(text("dt", label),text("dd", value)); return list; }
  // Shared read-only record details use the standard Inputs table, not a page-specific facts layout.
  // A value may be a DOM node, such as the shared status element, which is appended as-is; any other value is written as text.
  function details(values) { const table = text("table", "", "Inputs table table-condensed"); const body = document.createElement("tbody"); for (const [label,value] of values) { const row = document.createElement("tr"); if (host.stripeDetails && body.childElementCount % 2 === 0) row.className = "table-light"; const cell = document.createElement("td"); if (value instanceof Node) cell.append(value); else cell.textContent = value; row.append(text("td",label,"InputLabel"),cell); body.append(row); } table.append(body); return table; }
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
  constructor(content, pager, search, load, render, empty) { super(); this.ContentControlID=content; this.PagingControlID=pager; this.SearchControlID=search; this.SkipSize=25; this.load=load; this.render=render; this.empty=empty; this.request=0; this.page={Items:[],HasMore:false}; this.OnBeforeRefresh=()=>this.busy(true); this.OnDataReceived=page=>{this.page=page;return page.Items.length?render(page.Items):`<div class="ed-empty">${empty}</div>`;}; this.OnComplete=()=>{this.busy(false);host.formatGrid?.(this.ContentControlID);}; }
  busy(value) { $(this.ContentControlID).setAttribute("aria-busy",String(value));$(this.ContentControlID).inert=value;$(this.PagingControlID).inert=value; }
   MakeDataRequest(callback,stillCurrent=null) {
    const request=++this.request,key=this.viewKey(),args={Search:this.search,SkipRows:this.skip,NumRows:this.SkipSize,...this.parameters?.()};
    this.m_iConcurrentCalls++;
    return this.load(args).then(page=>{
     if(request!==this.request||stillCurrent&&!stillCurrent()){this.m_iConcurrentCalls--;return;}
     this.loadedArgs=args;this.loadedAt=Date.now();this.loadedKey=key;this.stale=false;
     // A bounded page can be confirmed without rebuilding its table, handlers and pager.
     // Arrival is read metadata, not row data. Keep the objects bound to existing controls.
     if(stillCurrent&&page.HasMore===this.page.HasMore&&JSON.stringify(page.Items)===JSON.stringify(this.page.Items)){
      this.m_iConcurrentCalls--;this.page={...page,Items:this.page.Items};this.onUnchanged?.();return;
     }
     callback(page,request);
    }).catch(error=>{
     this.m_iConcurrentCalls--;if(request!==this.request)return;
     if(stillCurrent){this.stale=true;console.error("Background list refresh failed",error);if(stillCurrent())notify("Could not refresh the list. Try again.","Error");return;}
     this.loadedAt=0;
     this.loadedKey=null;this.busy(false);$(this.ContentControlID).replaceChildren(text("p","Could not load this list.","ed-empty"),button("Try again",()=>this.Refresh(true))); notify("Could not load this list. Try again.","Error"); console.error(error);
    });
   }
   // Reconcile an already rendered server page without entering the foreground busy lifecycle.
   // Never apply a result to a different query, or replace a control while it is being used.
   refreshQuietly(eligible){
    const list=find(this.ContentControlID),pager=find(this.PagingControlID);
    const current=()=>this.loadedKey===this.viewKey()&&list.getAttribute("aria-busy")==="false"&&eligible()&&
     !list.contains(document.activeElement)&&!pager.contains(document.activeElement)&&!list.querySelector("button:disabled");
    if(!current())return;
    if(this.background?.request===this.request)return this.background.flight;
    const flight=this.MakeDataRequest(page=>{this.RefreshGrid_CB(page);this.BindCount();},current);
    this.background={request:this.request,flight};
    return flight.finally(()=>{if(this.background?.flight===flight)this.background=null;});
   }
   // Capture before hash navigation scrolls the old view. Only keyboard activation
   // restores focus; mouse navigation must not pin the list's automatic refresh.
   rememberRowOnReturn(){
    find(this.ContentControlID).addEventListener("click",event=>{
     if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
     const row=event.target.closest("tr[data-row-href]");
     if(!row||event.target.closest("button,input,label,select,textarea")||window.getSelection()?.toString())return;
     const link=event.target.closest("a");
     this.returnPoint={row,top:row.getBoundingClientRect().top,focus:event.detail===0?link:null};
    });
   }
   // Only resume the exact server query still on screen. A different folder, filter,
   // missing page or explicit invalidation still requires an authoritative first load.
   resume(eligible,maxAge=0){
    const point=this.returnPoint;this.returnPoint=null;
    if(!this.loadedAt||this.loadedKey!==this.viewKey()||find(this.ContentControlID).inert){this.Refresh(true);return;}
    if(point?.row.isConnected){
     // Override the shell's smooth scroll to the heading, even at zero distance.
     window.scrollTo({top:window.scrollY+point.row.getBoundingClientRect().top-point.top,behavior:"instant"});
     point.focus?.focus({preventScroll:true});
    }
    if(this.stale||Date.now()-this.loadedAt>=maxAge)return this.refreshQuietly(eligible);
   }
  viewKey(){return JSON.stringify([find(this.SearchControlID)?.value??"",this.skip,this.extraKey?.()??""]);}
  activate(maxAge=10000){if(!this.loadedAt||find(this.ContentControlID).getAttribute("aria-busy")==="true"||this.loadedKey!==this.viewKey()||Date.now()-this.loadedAt>=maxAge)this.Refresh(true);}
  markStale(){this.stale=true;if(this.background?.request===this.request)this.request++;}
  invalidate(){this.markStale();this.loadedAt=0;}
  RefreshCount() { this.BindCount(); }
  BindCount() { const pager=$(this.PagingControlID); pager.replaceChildren(); pager.hidden=this.skip===0&&!this.page.HasMore; const count=this.page.Items.length; pager.append(text("span",count?`${this.skip+1}–${this.skip+count}`:"No results","ed-page-range")); const previous=button("Previous",()=>{this.skip=Math.max(0,this.skip-this.SkipSize);this.Refresh(true);}); previous.disabled=this.skip===0; const next=button("Next",()=>{this.skip+=this.SkipSize;this.Refresh(true);}); next.disabled=!this.page.HasMore; pager.append(previous,next); }
  // Opt-in live search retains bounded server paging and never filters downloaded rows.
  liveSearch(onChange,isActive=()=>true) { const schedule=()=>{this.cancelSearch();if(!isActive())return;onChange();this.busy(true);this.searchTimer=setTimeout(()=>{if(isActive())this.reset();},250);}; $(this.SearchControlID).addEventListener("input",event=>{if(event.isComposing){this.cancelSearch();onChange();this.busy(true);return;}schedule();});$(this.SearchControlID).addEventListener("compositionend",schedule); }
  cancelSearch() { clearTimeout(this.searchTimer);this.searchTimer=0;this.request++; }
  reset() { this.cancelSearch();this.skip=0; this.Refresh(true); }
 }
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
     addAction(label,action,icon="",primary=false,compact=this.compact&&!primary){
      if(primary)for(const command of this.actions){command.classList.remove("btn-primary");command.classList.add("btn-outline-secondary");}
       const command=button(label,()=>this.execute(action),primary,icon,true,compact);this.actions.push(command);this.handlers.set(command,action);this.commands.append(command);this.update();return command;
     }
     // A reviewed record has its own guarded dialogs, not a bulk execute() operation.
     // Replace its opener in the same toolbar without retaining old buttons in actions/handlers.
     setContextActions(trigger,buttons,isCurrent){
      this.clearContextActions();
      if(!buttons.length||this.running||this.loading||this.selected.size!==1||!isCurrent())return;
      const primary=buttons.find(b=>b.classList.contains("btn-primary"));
      const previous=primary&&this.actions.find(b=>b.classList.contains("btn-primary"));
      previous?.classList.replace("btn-primary","btn-outline-secondary");
      const context=this.context={trigger,buttons,previous,isCurrent};
      for(const control of buttons){
       control.dataset.contextAction="";
       if(control!==primary)control.classList.replace("btn-primary","btn-outline-secondary");
       control.addEventListener("click",event=>{
        if(this.context!==context||this.running||this.loading||!isCurrent())event.stopImmediatePropagation();
       },true);
      }
      trigger.hidden=true;trigger.before(...buttons);
     }
     clearContextActions(){
      if(!this.context)return;
      const {trigger,buttons,previous}=this.context;this.context=null;
      for(const control of buttons)control.remove();
      previous?.classList.replace("btn-outline-secondary","btn-primary");
      trigger.hidden=!this.selected.size||!!this.isAvailable&&!this.isAvailable(trigger);
     }
      // Query controls stay visible without a selection but share the owning grid/action busy lock.
      addBusyControl(control){this.busyControls.push(control);this.update();return control;}
      clear(){this.selected.clear();this.retained.clear();find(this.grid.ContentControlID).querySelectorAll("input[data-grid-select]").forEach(input=>input.checked=false);this.update();}
     update(){
      this.count.textContent=this.selected.size?`${this.selected.size} selected`:"";
       if(this.context&&(this.running||this.loading||this.selected.size!==1||!this.context.isCurrent()))this.clearContextActions();
       for(const command of this.actions){command.hidden=command===this.context?.trigger||!this.selected.size||!!this.isAvailable&&!this.isAvailable(command);command.disabled=this.running||this.loading;}
       for(const control of this.busyControls)control.disabled=this.running||this.loading;
       if(this.clearCommand){this.clearCommand.hidden=!this.selected.size;this.clearCommand.disabled=this.running||this.loading;}
     const host=find(this.grid.ContentControlID);
     host.inert=this.running||this.loading;find(this.grid.PagingControlID).inert=this.running||this.loading;
     const search=find(this.grid.SearchControlID)?.closest("form");if(search)search.inert=this.running;
      host.querySelectorAll("input[data-grid-select]").forEach(input=>{input.disabled=this.running||this.loading||!!input.closest("tr[inert]");});
      const all=host.querySelector("input[data-grid-select-all]");
      if(all){const items=this.availableItems(),count=items.filter(item=>this.selected.has(this.key(item))).length;all.checked=count>0&&count===items.length;all.indeterminate=count>0&&!all.checked;all.disabled=this.running||this.loading||!items.length;}
     }
      availableItems(){return this.grid.page.Items.filter(item=>!this.pendingItem?.(item)&&(!this.canSelectItem||this.canSelectItem(item)));}
    render(){
     // Read-only folders share the list renderer, not the selection or its write commands.
     if(this.canSelect&&!this.canSelect()){this.clear();return;}
     // A failed owning command may move a row outside this page. Only explicitly retained failures survive.
     const ids=new Set(this.grid.page.Items.map(item=>this.key(item)));for(const id of this.selected.keys())if(!ids.has(id)&&!this.retained.has(id))this.selected.delete(id);
     for(const item of this.grid.page.Items)if(this.selected.has(this.key(item)))this.selected.set(this.key(item),item);
      const host=find(this.grid.ContentControlID),table=host.querySelector("table");if(!table){this.update();return;}
      host.querySelectorAll(".ed-pick-cell[data-selection-cell]").forEach(cell=>cell.remove());
      const checkbox=(name)=>{const input=document.createElement("input");input.type="checkbox";input.setAttribute("aria-label",name);return input;};
      // The native label makes the entire padded target toggle once, without invoking row navigation.
      const target=input=>{const label=text("label","","ed-select-target");label.append(input);return label;};
       const head=document.createElement("th"),all=checkbox("Select all on this page");all.dataset.gridSelectAll="";head.dataset.selectionCell="";head.className="ed-pick-cell";head.append(target(all));table.tHead.rows[0].prepend(head);
      all.addEventListener("change",()=>{for(const item of this.availableItems()){const id=this.key(item);if(all.checked)this.selected.set(id,item);else this.selected.delete(id);}host.querySelectorAll("input[data-grid-select]").forEach(input=>input.checked=!input.disabled&&all.checked);this.update();});
       [...table.tBodies[0].rows].forEach((row,index)=>{
        const item=this.grid.page.Items[index],id=this.key(item),cell=document.createElement("td");
        cell.className="ed-pick-cell";cell.dataset.selectionCell="";row.prepend(cell);
        if(this.canSelectItem&&!this.canSelectItem(item)){this.selected.delete(id);return;}
        const input=checkbox("Select "+this.label(item));input.dataset.gridSelect=id;input.checked=this.selected.has(id);
        input.addEventListener("change",()=>{if(input.checked)this.selected.set(id,item);else this.selected.delete(id);this.update();});cell.append(target(input));
       });
     this.update();
    }
     // Inline commands reuse the registered operation and busy lock without selecting the row first.
     executeCommand(command,items){return this.execute(this.handlers.get(command),items);}
     async execute(action,items=[...this.selected.values()]){if(this.running||this.loading||!items.length)return;this.running=true;this.update();try{await action(items,this);}finally{this.running=false;this.update();}}
    refresh(failedKeys=[]){this.retained=new Set(failedKeys.filter(id=>this.selected.has(id)));this.retain=true;this.grid.Refresh(true);}
   }

 const request=IFMailWorkspaceControls.request;
 const status=host.status;
 return {$,text,escape,link,notify,clearNotice,run,request,button,dropdown,dialog:host.dialog??dialog,confirmation,UserError,status,date,details,mailParticipants,recipientHeader,PagedGrid,GridSelection};
 }
 return {request,create};
})();
