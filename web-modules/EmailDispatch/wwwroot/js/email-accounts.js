"use strict";
// Selection belongs to each document URL, never shared server state or browser credentials.
window.EmailDispatchAccounts=(()=>{
 const {$,text,escape,date,syncStatus,request,dialog,confirmation,run,notify,PagedGrid,SingleGridSelection}=EmailDispatchUi;
 const key=window.EmailFF?.key??new URL(location.href).searchParams.get("account")??"";
 const accountDialog=dialog("account-dialog"),disconnectDialog=dialog("disconnect-dialog");
 // A scope is not an account key. Never pass the combined option to a provider.
 const combinedOption=text("option","All IF.Mail");
 combinedOption.value="#all-ifmail";
 const rebuildConfirm=confirmation("rebuild-history-dialog");
  let values=[],reconnect=null,disconnect=null,saving=false,selected=null;
  const viewingAccounts=()=>location.hash==="#accounts"&&!$("view-accounts").hidden&&!document.hidden;
  const awareness=new EmailMailAwareness.AccountController(()=>{
   // Recheck the current page on the existing summary cadence, only while Accounts is visible.
   if(viewingAccounts())void grid.refreshQuietly(()=>viewingAccounts()&&!document.querySelector("dialog[open]"));
   return request(EmailSyncAccounts,"GetMailboxSummaries",{});
  },renderIndicators);
  function renderIndicators(){
   // Counts arrive separately from the paged accounts. Only update the count, not the row or selection.
   const rows=$("accounts").querySelectorAll("[data-unread-key]");
   if(rows.length){
    const byKey=new Map(grid.page.Items.map(account=>[account.AccountKey,account]));
    for(const cell of rows){const account=byKey.get(cell.dataset.unreadKey);if(account)showUnread(cell,account);}
   }
   for(const option of $("mailbox-select").options){const account=values.find(a=>a.AccountKey===option.value);if(account){const label=awareness.label(account);if(option.textContent!==label)option.textContent=label;}}
   const count=values.filter(account=>account.Connected&&account.AccountKey!==key&&awareness.hasNew(account.AccountKey)).length;
   const notice=$("account-new-mail"),message=count?`New mail in ${count} other ${count===1?"account":"accounts"}`:"";notice.hidden=count===0;if(notice.textContent!==message)notice.textContent=message;
  }
  // Capture the known boundary BEFORE the existing list read. A later summary must not acknowledge
  // arrivals absent from that rendered snapshot. No list refresh is forced during another task.
  function watchInbox(grid,eligible){
   const read=grid.load,complete=grid.OnComplete;
   grid.load=async args=>{const arrival=document.hidden?null:awareness.capture(key);return {...await read(args),Arrival:arrival};};
   const acknowledge=()=>{if(eligible(grid.loadedArgs)&&grid.loadedArgs?.SkipRows===0&&!grid.loadedArgs.Search)awareness.acknowledge(grid.page.Arrival);};
   grid.OnComplete=()=>{complete();acknowledge();};
   grid.onUnchanged=acknowledge;
  }
  document.addEventListener("visibilitychange",()=>awareness.visibility());
  window.addEventListener("focus",()=>awareness.visibility());
  window.addEventListener("storage",()=>renderIndicators());
  let commandRefresh=0;
  const afterCommand=()=>{clearTimeout(commandRefresh);commandRefresh=setTimeout(()=>awareness.refresh(true),1000);};
  document.addEventListener("email-mail-state",afterCommand);
  document.addEventListener("email-archive",afterCommand);
  $("mailbox-select").addEventListener("focus",()=>awareness.visibility());
  $("mailbox-select").addEventListener("pointerdown",()=>awareness.visibility());
 function mailboxUrl(account){const url=new URL(location.href);url.searchParams.set("account",account.AccountKey);url.hash=account.Provider==="IF.Mail"?"mail/Inbox":"inbox";return url;}
 function threadUrl(accountKey,id,folder="Inbox",mailboxID){
  const url=mailboxUrl({AccountKey:accountKey,Provider:"IF.Mail"});
  const kind=folder==="Drafts"?"mail-draft":"mail-thread";
  url.hash=kind+"/"+encodeURIComponent(id)+"/all-ifmail"+(folder==="Inbox"?"":"/"+folder+"/"+mailboxID);
  return url.pathname+url.search+url.hash;
 }
 function combinedFolder(){
  if(window.EmailFF)return null;
  const [, ,origin,folder]=location.hash.split("/");
  if(origin==="all-ifmail"&&(folder==="Sent"||folder==="Drafts"))return folder;
  return ({"#all-ifmail":"Inbox","#all-ifmail/Sent":"Sent","#all-ifmail/Drafts":"Drafts"})[location.hash]??null;
 }
 function openMailbox(account){
  const url=mailboxUrl(account);
  // Keep the selector on the actual mailbox while its last read choice saves.
  if(EmailMail.deferMailboxNavigation(url)){showScope(!!combinedFolder());return;}
  location.assign(url);
 }
 function fields(){const google=$("account-provider").value==="Gmail";$("account-ifmail").hidden=google;$("account-google").hidden=!google;$("account-email").disabled=google;$("account-password").disabled=google;$("google-account").disabled=!google||!!reconnect;}
 async function open(control,account=null){
  const options=await request(EmailSyncAccounts,"GetConnectionOptions",{});reconnect=account;
  $("account-title").textContent=account?"Reconnect account":"Add account";
  $("account-provider").value=account?.Provider??(options.IfMailEnabled?"IF.Mail":"Gmail");$("account-provider").disabled=!!account;
  $("account-email").value=account?.Email??"";$("account-email").readOnly=!!account;$("account-password").value="";$("account-progress").textContent="";
  const ifmail=$("account-provider").querySelector('option[value="IF.Mail"]');ifmail.hidden=ifmail.disabled=!options.IfMailEnabled;
  $("google-account").replaceChildren(new Option("Choose a Google registration", ""),...options.GoogleAccounts.map(value=>new Option(value.Email,value.AccountKey)));
  $("google-account").value=account?.Provider==="Gmail"?account.AccountKey:"";
  fields();accountDialog.open(control);if(account?.Provider==="Gmail")$("account-connect").focus();
 }
  function commands(account){selected=account;$("account-check").hidden=!account?.Connected||!account?.Available;$("account-rebuild-history").hidden=!account?.Connected||!account.Available||account.Provider!=="IF.Mail"||!account.Error;$("account-disconnect").hidden=!account?.Connected;$("account-reconnect").hidden=!account||account.Connected&&account.Available;}
 function showUnread(cell,account){
  const {count,reason}=account.Connected?awareness.unread(account):{reason:"Disconnected"};
  const label=reason?(reason==="Checking…"?"…":"—"):count.toLocaleString();
  if(cell.textContent!==label)cell.textContent=label;
  cell.classList.toggle("ed-has-unread",count>0);
  cell.title=reason||`${label} unread Inbox ${count===1?"conversation":"conversations"}`;
  cell.setAttribute("aria-label",cell.title);
 }
 function accountRow(account){
  const url=mailboxUrl(account),email=escape(account.Email);
  const address=account.Connected?`<a href="${escape(url.pathname+url.search+url.hash)}">${email}</a>`:email;
  const last=account.LastSuccessUtc?`<time title="${escape(date(account.LastSuccessUtc))}">${escape(DateUtil.ToShortDateTime(DateUtil.UTCToLocal(account.LastSuccessUtc)))}</time>`:"Never";
  return `<tr><td class="ed-account-address">${address}<span class="ed-cell-secondary">${escape(account.Provider)}</span></td>
   <td class="ed-account-count"><span data-unread-key="${escape(account.AccountKey)}" role="img"></span></td>
   <td class="ed-account-status">${syncStatus(account).outerHTML}</td>
   <td class="ed-account-time">${last}</td></tr>`;
 }
 const grid=new PagedGrid("accounts","account-pager","account-search",args=>request(EmailSyncAccounts,"GetAccountPage",args),items=>`<table class="ed-grid Grid"><thead><tr><th>Account</th><th class="ed-account-count">Unread</th><th class="ed-account-status">Status</th><th class="ed-account-time">Last successful sync</th></tr></thead><tbody>${items.map(accountRow).join("")}</tbody></table>`,"No accounts match. Choose Add account to connect a mailbox.");
 new SingleGridSelection(grid,account=>account.AccountKey,account=>account.Email,commands);
 const complete=grid.OnComplete;
 grid.OnComplete=()=>{complete();renderIndicators();};
 async function load(){
  const bindings=()=>JSON.stringify(values.map(a=>[a.AccountKey,a.Connected,a.Available]));
  const prior=bindings();values=await request(EmailSyncAccounts,"GetAccounts",{});
  const changed=prior!==bindings();
  render();
  if(changed&&awareness.flight)await awareness.flight;
  const refresh=awareness.refresh(changed);
  // Inbox snapshots need an arrival boundary. Accounts can show the rows before counts arrive.
  if(location.hash!=="#accounts"&&!combinedFolder())await refresh;
  return values;
 }
 function render(){
  const select=$("mailbox-select"),connected=values.filter(a=>a.Connected);
  const aggregate=!window.EmailFF&&connected.some(a=>a.Provider==="IF.Mail");
  if(aggregate!==combinedOption.isConnected||select.options.length!==connected.length+1+Number(aggregate)||connected.some((a,i)=>select.options[i+1].value!==a.AccountKey)){
   const placeholder=text("option","Choose account");placeholder.value="";placeholder.disabled=true;select.replaceChildren(placeholder);
   for(const account of connected){const option=text("option",account.Email);option.value=account.AccountKey;select.append(option);}
   if(aggregate)select.append(combinedOption);
  }
  showScope(!!combinedFolder());
  renderIndicators();
  if(!$("view-accounts").hidden&&location.hash==="#accounts")grid.Refresh(true);
  }
  $("account-search-form").addEventListener("submit",event=>{event.preventDefault();grid.reset();});
   async function checkAccount(method,account){
    try{await request(EmailSyncAccounts,method,{AccountKey:account.AccountKey});}
    catch(error){if(viewingAccounts())void grid.refreshQuietly(viewingAccounts);throw error;}
    await load();document.dispatchEvent(new Event("email-accounts"));
   }
   $("account-check").addEventListener("click",event=>{const account=selected;if(!account)return;run(event.currentTarget,async()=>{await checkAccount("Synchronize",account);notify("Mailbox check completed.");});});
    $("account-rebuild-history").addEventListener("click",event=>{const account=selected,control=event.currentTarget;if(!account)return;run(control,async()=>{
    if(!await rebuildConfirm("Rebuild mail history?",account.Email,"Refresh stored messages from this mailbox. Existing dispatch decisions are retained.","Rebuild history",control))return;
    await checkAccount("RebuildIfMailHistory",account);notify("Mailbox history refresh started.");
   });});
  $("account-reconnect").addEventListener("click",event=>{if(selected)run(event.currentTarget,()=>open(event.currentTarget,selected));});
  $("account-disconnect").addEventListener("click",event=>{if(!selected)return;disconnect=selected;$("disconnect-email").textContent=selected.Email;disconnectDialog.open(event.currentTarget);});
 function showScope(combined){
  const select=$("mailbox-select"),nav=$("mail-nav");
  const current=values.find(a=>a.AccountKey===key&&a.Connected);
  if(combined&&combinedOption.isConnected)combinedOption.selected=true;
  else select.value=current?key:"";
  nav.hidden=!current&&!combinedOption.isConnected;
  nav.href=combined||!current||location.hash.includes("/all-ifmail")?"#all-ifmail":current.Provider==="IF.Mail"?"#mail/Inbox":"#inbox";
 }
 $("mailbox-select").addEventListener("change",()=>{
  const select=$("mailbox-select");
  if(select.selectedOptions[0]===combinedOption){location.hash="#all-ifmail";return;}
  const account=values.find(a=>a.AccountKey===select.value&&a.Connected);if(account)openMailbox(account);
 });
 $("add-account").addEventListener("click",event=>run(event.currentTarget,()=>open(event.currentTarget)));
 $("account-provider").addEventListener("change",fields);
 $("account-dialog").addEventListener("cancel",event=>{if(saving)event.preventDefault();});
 $("account-dialog").addEventListener("close",()=>{$("account-password").value="";});
 $("account-form").addEventListener("submit",event=>{event.preventDefault();if(saving)return;
  run($("account-connect"),async()=>{
   saving=true;$("account-cancel").disabled=true;$("account-progress").textContent="Connecting…";
   try{
    const google=$("account-provider").value==="Gmail";
    const method=google?"ConnectGoogle":reconnect?"ReconnectIfMail":"ConnectIfMail";
     const args=google?{AccountKey:reconnect?reconnect.AccountKey:$("google-account").value}:{Email:$("account-email").value,Password:$("account-password").value};
    if(reconnect&&!google)args.AccountKey=reconnect.AccountKey;
    const saved=await request(EmailSyncAccounts,method,args);
    // The same account key only changes the fragment, so refresh this document before routing.
    if(saved.AccountKey===key){await load();document.dispatchEvent(new Event("email-accounts"));}
    accountDialog.close();openMailbox(saved);
   }finally{saving=false;$("account-password").value="";$("account-cancel").disabled=false;$("account-progress").textContent="";}
  });
 });
 $("disconnect-form").addEventListener("submit",event=>{event.preventDefault();run($("disconnect-confirm"),async()=>{
  await request(EmailSyncAccounts,"DisconnectAccount",{AccountKey:disconnect.AccountKey});disconnectDialog.close();await load();document.dispatchEvent(new Event("email-accounts"));
  if(disconnect.AccountKey===key)location.hash="#accounts";notify("Account disconnected. Stored and remote mail were not deleted.");
 });});
  const inboxCount=(count,pending)=>awareness.projectInbox(key,count,pending);
  return {key,load,render,watchInbox,inboxCount,threadUrl,combinedFolder,showScope,mailboxUrl,get inboxes(){return values.filter(a=>a.Connected&&a.Provider==="IF.Mail");},refreshAwareness:()=>awareness.refresh(true),get current(){return values.find(a=>a.AccountKey===key);},get canOpen(){return values.some(a=>a.AccountKey===key&&a.Connected);}};
})();
