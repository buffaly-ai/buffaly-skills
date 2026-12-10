"use strict";
// Selection belongs to each document URL, never shared server state or browser credentials.
window.EmailDispatchAccounts=(()=>{
 const {$,text,escape,date,request,dialog,confirmation,run,notify,PagedGrid,SingleGridSelection}=EmailDispatchUi;
 const key=window.EmailFF?.key??new URL(location.href).searchParams.get("account")??"";
 const accountDialog=dialog("account-dialog"),disconnectDialog=dialog("disconnect-dialog");
 const rebuildConfirm=confirmation("rebuild-history-dialog");
  let values=[],reconnect=null,disconnect=null,saving=false,selected=null;
  const awareness=new EmailMailAwareness.AccountController(()=>request(EmailSyncAccounts,"GetMailboxSummaries",{}),renderIndicators);
  function renderIndicators(){
   for(const option of $("mailbox-select").options){const account=values.find(a=>a.AccountKey===option.value);if(account)option.textContent=awareness.label(account);}
   const count=values.filter(account=>account.Connected&&account.AccountKey!==key&&awareness.hasNew(account.AccountKey)).length;
   const notice=$("account-new-mail"),message=count?`New mail in ${count} other ${count===1?"account":"accounts"}`:"";notice.hidden=count===0;if(notice.textContent!==message)notice.textContent=message;
  }
  // Capture the known boundary BEFORE the existing list read. A later summary must not acknowledge
  // arrivals absent from that rendered snapshot. No list refresh is forced during another task.
  function watchInbox(grid,eligible){
   const read=grid.load,complete=grid.OnComplete;
   grid.load=async args=>{const arrival=document.hidden?null:awareness.capture(key);return {...await read(args),Arrival:arrival};};
   grid.OnComplete=()=>{complete();if(eligible(grid.loadedArgs)&&grid.loadedArgs?.SkipRows===0&&!grid.loadedArgs.Search)awareness.acknowledge(grid.page.Arrival);};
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
 function openMailbox(account){location.assign(mailboxUrl(account));}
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
 function connection(account){return account.Connected?account.Available?["Connected","success"]:["Reconnect needed","warning"]:["Disconnected","neutral"];}
 const grid=new PagedGrid("accounts","account-pager","account-search",args=>request(EmailSyncAccounts,"GetAccountPage",args),items=>`<table class="ed-grid Grid"><thead><tr><th>Email</th><th>Provider</th><th>Connection</th><th>Last synchronized</th></tr></thead><tbody>${items.map(account=>{const [label,kind]=connection(account);const url=mailboxUrl(account);return `<tr><td>${account.Connected?`<a href="${escape(url.pathname+url.search+url.hash)}">${escape(account.Email)}</a>`:escape(account.Email)}</td><td>${escape(account.Provider)}</td><td><span class="ed-status ed-status-${kind}">${escape(label)}</span></td><td>${account.LastSuccessUtc?escape(date(account.LastSuccessUtc)):"Not checked yet"}</td></tr>`;}).join("")}</tbody></table>`,"No accounts match. Choose Add account to connect a mailbox.");
 new SingleGridSelection(grid,account=>account.AccountKey,account=>account.Email,commands);
  async function load(){const prior=JSON.stringify(values.map(a=>[a.AccountKey,a.Connected,a.Available]));values=await request(EmailSyncAccounts,"GetAccounts",{});render();const changed=prior!==JSON.stringify(values.map(a=>[a.AccountKey,a.Connected,a.Available]));if(changed&&awareness.flight)await awareness.flight;await awareness.refresh(changed);return values;}
 function render(){
  const select=$("mailbox-select");select.replaceChildren();
  const placeholder=text("option","Choose account");placeholder.value="";placeholder.disabled=true;select.append(placeholder);
  for(const account of values.filter(a=>a.Connected)){const option=text("option",account.Email);option.value=account.AccountKey;select.append(option);}
   select.value=values.some(a=>a.AccountKey===key&&a.Connected)?key:"";
   renderIndicators();
   grid.Refresh(true);
  }
  $("account-search-form").addEventListener("submit",event=>{event.preventDefault();grid.reset();});
   $("account-check").addEventListener("click",event=>{const account=selected;if(!account)return;run(event.currentTarget,async()=>{await request(EmailSyncAccounts,"Synchronize",{AccountKey:account.AccountKey});await load();document.dispatchEvent(new Event("email-accounts"));notify("Mailbox check completed.");});});
    $("account-rebuild-history").addEventListener("click",event=>{const account=selected,control=event.currentTarget;if(!account)return;run(control,async()=>{
    if(!await rebuildConfirm("Rebuild mail history?",account.Email,"Refresh stored messages from this mailbox. Existing dispatch decisions are retained.","Rebuild history",control))return;
    await request(EmailSyncAccounts,"RebuildIfMailHistory",{AccountKey:account.AccountKey});await load();document.dispatchEvent(new Event("email-accounts"));notify("Mailbox history refresh started.");
   });});
  $("account-reconnect").addEventListener("click",event=>{if(selected)run(event.currentTarget,()=>open(event.currentTarget,selected));});
  $("account-disconnect").addEventListener("click",event=>{if(!selected)return;disconnect=selected;$("disconnect-email").textContent=selected.Email;disconnectDialog.open(event.currentTarget);});
 $("mailbox-select").addEventListener("change",()=>{const account=values.find(a=>a.AccountKey===$("mailbox-select").value&&a.Connected);if(account)openMailbox(account);});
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
   return {key,load,render,watchInbox,refreshAwareness:()=>awareness.refresh(true),get current(){return values.find(a=>a.AccountKey===key);},get canOpen(){return values.some(a=>a.AccountKey===key&&a.Connected);}};
})();
