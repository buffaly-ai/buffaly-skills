"use strict";
// Notification permission and delivery are browser preferences, never mailbox state.
window.EmailMailAwareness=(()=>{
 const {text,button}=EmailDispatchUi;
 class Controller{
  constructor(key,read,open){this.storage=new LocalStorage2();this.key="EmailDispatch.Mail.Notifications."+key;this.read=read;this.open=open;this.enabled=this.storage.get(this.key)===true;this.watermark=null;this.flight=null;this.message=text("span","","ed-result");this.control=button("Enable desktop notifications",()=>this.toggle(),false,"fa-bell");this.render();}
  supported(){return typeof Notification!=="undefined"&&window.isSecureContext;}
  mount(host){this.render();host.append(this.control,this.message);}
  render(){
   this.control.hidden=!this.supported();
   if(!this.supported()){this.message.textContent="Desktop notifications unavailable";return;}
   if(Notification.permission==="denied"){this.control.hidden=true;this.message.textContent="Desktop notifications blocked in browser settings";return;}
   const icon=text("i","","fas fa-bell");icon.setAttribute("aria-hidden","true");
   this.control.replaceChildren(icon,document.createTextNode(this.enabled&&Notification.permission==="granted"?"Disable desktop notifications":"Enable desktop notifications"));
   this.message.textContent=this.enabled&&Notification.permission==="granted"?"Desktop notifications on":"";
  }
  async toggle(){
   if(this.enabled&&Notification.permission==="granted"){this.enabled=false;this.storage.set(this.key,false);this.watermark=null;this.render();return;}
   const permission=await Notification.requestPermission();
   this.enabled=permission==="granted";this.storage.set(this.key,this.enabled);this.watermark=null;this.render();
   if(this.enabled)await this.check();
  }
  async check(){
   if(!this.supported()||!this.enabled||Notification.permission!=="granted"){this.render();return;}
   if(this.flight)return this.flight;
   this.flight=(async()=>{
    const page=await this.read();
    // Last-activity changes signal Inbox updates, not a fabricated arrival or unread count.
    const times=page.Items.map(item=>Date.parse(item.LatestMessageUtc));
    if(times.some(value=>!Number.isFinite(value)))throw new EmailDispatchUi.UserError("Inbox updates could not be checked. Refresh Mail to try again.");
    const latest=Math.max(-Infinity,...times),prior=this.watermark;this.watermark=prior===null?latest:Math.max(latest,prior);
    if(!this.enabled||Notification.permission!=="granted"||prior===null||latest<=prior)return;
    const notice=new Notification("Inbox updated",{body:"Open Mail to read the updated conversations.",tag:this.key});
    notice.onclick=()=>{window.focus();this.open();notice.close();};
   })();
   try{await this.flight;}finally{this.flight=null;}
  }
 }
  // Account indicators consume only authoritative summaries; they never read mail or change read state.
  class AccountController{
   constructor(read,changed){this.read=read;this.changed=changed;this.storage=new LocalStorage2();this.items=new Map();this.flight=null;this.lastRead=0;this.failed=false;this.loaded=false;this.delay=60000;this.timer=0;}
   stateKey(arrival){return "EmailDispatch.AccountArrival."+arrival.Scope+"."+arrival.Epoch;}
   sequence(value){if(typeof value!=="string"||!/^(0|[1-9][0-9]*)$/.test(value))throw new EmailDispatchUi.UserError("Mailbox arrival information could not be read.");return BigInt(value);}
   validate(arrival){if(!arrival||!arrival.AccountKey||!arrival.Scope||!arrival.Epoch)throw new EmailDispatchUi.UserError("Mailbox arrival information is incomplete.");this.sequence(arrival.Cursor);}
   apply(items){
    const next=new Map();
    for(const item of items){
     this.validate(item.Arrival);
     if(item.AccountKey!==item.Arrival.AccountKey||item.InboxUnreadConversationCount!==null&&(!Number.isInteger(item.InboxUnreadConversationCount)||item.InboxUnreadConversationCount<0)||item.InboxUnreadConversationCount!==null&&!Number.isFinite(Date.parse(item.CountsAsOfUtc)))throw new EmailDispatchUi.UserError("Mailbox counts could not be read.");
     const key=this.stateKey(item.Arrival),prior=this.storage.get(key);
     // Establish a browser-specific baseline once, without calling historical mail New.
     if(prior===null||prior===undefined)this.storage.set(key,item.Arrival.Cursor);else this.sequence(prior);
     next.set(item.AccountKey,item);
    }
    this.items=next;this.failed=false;this.loaded=true;this.changed();
   }
   hasNew(key){const item=this.items.get(key);return !!item&&this.sequence(item.Arrival.Cursor)>this.sequence(this.storage.get(this.stateKey(item.Arrival)));}
   capture(key){const arrival=this.items.get(key)?.Arrival;return arrival?{...arrival}:null;}
   acknowledge(arrival){
    if(document.hidden||!arrival)return;
    this.validate(arrival);const current=this.items.get(arrival.AccountKey)?.Arrival;
    if(!current||current.Scope!==arrival.Scope||current.Epoch!==arrival.Epoch)return;
    const key=this.stateKey(arrival),prior=this.storage.get(key);
    if(this.sequence(arrival.Cursor)>this.sequence(prior))this.storage.set(key,arrival.Cursor);
    this.changed();
   }
   // Only the current mailbox has a reader. Never alter the summary's arrival boundary.
   projectInbox(key,count,pending){this.readerCount={key,count,pending};this.changed();}
   unread(account){
    if(!account.Available)return {reason:"Reconnect needed"};
    const item=this.items.get(account.AccountKey);
    if(!item)return {reason:this.failed?"Count unavailable":this.loaded?"Account unavailable":"Checking…"};
    if(item.ReconnectNeeded)return {reason:"Reconnect needed"};
    if(this.readerCount?.key===account.AccountKey)return {count:this.readerCount.count};
    if(item.InboxUnreadConversationCount===null)return {reason:"Count unavailable"};
    if(this.failed||Date.now()-Date.parse(item.CountsAsOfUtc)>120000)return {reason:"Count out of date"};
    return {count:item.InboxUnreadConversationCount};
   }
   label(account){
    const {count,reason}=this.unread(account);
    if(!account.Available)return account.Email+" — "+reason;
    const suffix=reason||(count>0?count+" unread":"");
    return account.Email+(suffix?" — "+suffix:"")+(this.hasNew(account.AccountKey)?" — New":"");
   }
   schedule(){clearTimeout(this.timer);if(!document.hidden)this.timer=setTimeout(()=>this.refresh(true),this.delay+Math.floor(Math.random()*3000));}
   async refresh(force=false){
    if(document.hidden){clearTimeout(this.timer);return;}
    if(this.flight)return this.flight;
    if(!force&&Date.now()-this.lastRead<55000){this.schedule();return;}
    const atStart=this.readerCount;
    this.flight=(async()=>{try{
     const items=await this.read();
     if(!atStart?.pending&&this.readerCount===atStart)this.readerCount=null;
     this.apply(items);this.lastRead=Date.now();this.delay=60000;
    }catch(error){if(!this.readerCount?.pending)this.readerCount=null;this.failed=true;this.delay=Math.min(300000,this.delay*2);this.changed();console.error("Account summaries could not be refreshed",error);}finally{this.flight=null;this.schedule();}})();
    return this.flight;
   }
   visibility(){if(document.hidden)clearTimeout(this.timer);else if(Date.now()-this.lastRead>5000)this.refresh(true);else this.schedule();}
  }
  return {Controller,AccountController};
})();
