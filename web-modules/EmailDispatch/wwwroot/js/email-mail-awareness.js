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
 return {Controller};
})();
