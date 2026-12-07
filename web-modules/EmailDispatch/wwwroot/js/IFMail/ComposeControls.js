"use strict";
// Shared composition controls. The native versioned draft remains the only saved document.
window.IFMailComposeControls={create(EmailDispatchUi,root=document,commandRoot=null){
  const find=id=>root===document?document.getElementById(id):root.querySelector("#"+CSS.escape(id))??commandRoot?.querySelector("#"+CSS.escape(id));
  const {text,button,UserError}=EmailDispatchUi;
  const confirm=EmailDispatchUi.confirmation("mail-confirm-dialog");
 const tags=new Set("P DIV SPAN BR B STRONG I EM U S UL OL LI BLOCKQUOTE PRE CODE H1 H2 H3 A IMG".split(" "));
 function safeHtml(html){
  const template=document.createElement("template");template.innerHTML=html;
  function clean(parent){for(const node of [...parent.childNodes]){
   if(node.nodeType===Node.COMMENT_NODE){node.remove();continue;}
   if(node.nodeType!==Node.ELEMENT_NODE)continue;
   if(!tags.has(node.tagName)){if(["SCRIPT","STYLE","IFRAME","OBJECT","SVG","MATH","FORM","INPUT"].includes(node.tagName)){node.remove();continue;}clean(node);node.replaceWith(...node.childNodes);continue;}
   const href=node.getAttribute("href"),src=node.getAttribute("src"),alt=node.getAttribute("alt");for(const attr of [...node.attributes])node.removeAttribute(attr.name);
   if(node.tagName==="A"&&href&&/^(https?:|mailto:)/i.test(href)){node.setAttribute("href",href);node.setAttribute("rel","noopener noreferrer");}
   if(node.tagName==="IMG"){
    if(!src||!/^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=]+$/i.test(src)){node.replaceWith(document.createTextNode(alt||""));continue;}
    node.setAttribute("src",src);node.setAttribute("alt",alt||"Inline image");
   }
   clean(node);
  }}clean(template.content);return template.innerHTML;
 }
 class RichEditor{
  constructor(input,changed){
    this.input=input;this.changed=changed;this.original=null;this.initialHtml="";this.initialText="";this.rich=false;this.enabled=true;this.generation=0;
   this.host=text("div","","ed-rich-editor");this.toolbar=text("div","","ed-actions ed-format-commands");this.editor=text("div","","form-control ed-compose-body");this.editor.contentEditable="true";this.editor.setAttribute("role","textbox");this.editor.setAttribute("aria-label","Formatted message");this.editor.setAttribute("aria-multiline","true");this.editor.hidden=true;
   this.formatButton=button("Format message",()=>this.format(),false,"fa-font",false);this.toolbar.append(this.formatButton);
   this.tools=text("div","","ed-actions");this.tools.hidden=true;
   for(const [label,cmd,icon] of [["Bold","bold","fa-bold"],["Italic","italic","fa-italic"],["Underline","underline","fa-underline"],["Bulleted list","insertUnorderedList","fa-list-ul"]])this.tools.append(button(label,()=>this.execute(cmd),false,icon,false,true));
   // Short labelled fields avoid browser prompts and share the form's normal commands.
   this.url=document.createElement("input");this.url.type="url";this.url.className="form-control";this.url.id=input.id+"-link";this.url.placeholder="https://";
   const urlLabel=text("label","Link address");urlLabel.htmlFor=this.url.id;
   this.tools.append(urlLabel,this.url,button("Insert link",()=>{if(!/^https?:\/\/[^\s]+$/i.test(this.url.value))throw new UserError("Enter a complete http or https link.");this.execute("createLink",this.url.value);},false,"fa-link"));
   this.image=document.createElement("input");this.image.type="file";this.image.accept="image/png,image/jpeg,image/gif,image/webp";this.image.id=input.id+"-image";this.image.className="form-control";
    this.image.hidden=true;this.image.setAttribute("aria-label","Inline image");
    this.tools.append(this.image,button("Insert image",()=>{this.remember();this.image.value="";this.image.click();},false,"fa-image"));
    this.image.addEventListener("change",()=>EmailDispatchUi.run(null,async()=>{const file=this.image.files[0],generation=this.generation;if(!file)return;if(!/^image\/(png|jpeg|gif|webp)$/.test(file.type)||file.size>500000)throw new UserError("Choose a PNG, JPEG, GIF or WebP image up to 500 KB.");const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});if(generation!==this.generation||!this.editor.isConnected||!this.rich)return;this.execute("insertImage",data);this.image.value="";}));
    this.modeCommands=text("div","","ed-actions");this.toolbar.append(this.tools,this.modeCommands);input.after(this.host);this.host.append(this.editor,this.toolbar);
   this.editor.addEventListener("input",()=>{this.sync();changed();});
   this.editor.addEventListener("paste",event=>{event.preventDefault();this.execute("insertHTML",safeHtml(event.clipboardData.getData("text/html")||EmailDispatchUi.escape(event.clipboardData.getData("text/plain")).replaceAll("\n","<br>")));});
   this.editor.addEventListener("drop",event=>event.preventDefault());
   this.editor.addEventListener("keyup",()=>this.remember());this.editor.addEventListener("mouseup",()=>this.remember());
  }
  remember(){const selection=getSelection();if(selection.rangeCount&&this.editor.contains(selection.anchorNode))this.range=selection.getRangeAt(0).cloneRange();}
  execute(cmd,value=null){if(!this.enabled)return;this.editor.focus();if(this.range){const selection=getSelection();selection.removeAllRanges();selection.addRange(this.range);}document.execCommand(cmd,false,value);this.remember();this.sync();this.changed();}
  sync(){this.input.value=this.editor.innerText;}
   bind(content,enabled){++this.generation;this.initialDisplayText=this.input.value;this.plainConverted=false;this.original=content.Html;this.initialText=content.Text;this.initialHtml=safeHtml(content.Html??EmailDispatchUi.escape(content.Text??"").replaceAll("\n","<br>"));this.editor.innerHTML=this.initialHtml;this.range=null;this.rich=content.Html!==null;this.enabled=enabled;this.input.hidden=this.rich;this.input.readOnly=this.rich;this.editor.hidden=!this.rich;this.tools.hidden=!this.rich;this.formatButton.hidden=this.rich;this.editor.contentEditable=String(enabled);this.toolbar.hidden=!enabled;}
  saved(content,displayText){this.initialDisplayText=displayText;this.plainConverted=false;this.original=content.Html;this.initialText=content.Text;this.initialHtml=safeHtml(content.Html??EmailDispatchUi.escape(content.Text??"").replaceAll("\n","<br>"));}
   lock(enabled){++this.generation;this.enabled=enabled;this.editor.contentEditable=String(enabled);this.toolbar.hidden=!enabled;}
   format(){if(!this.enabled||this.rich)return;this.rich=true;this.formatButton.hidden=true;this.editor.innerHTML=safeHtml(EmailDispatchUi.escape(this.input.value).replaceAll("\n","<br>"));this.input.hidden=true;this.input.readOnly=true;this.editor.hidden=false;this.tools.hidden=false;this.sync();this.changed();this.onModeChange?.();this.editor.focus();}
  plain(){this.plainConverted=true;this.rich=false;this.original=null;this.input.hidden=false;this.input.readOnly=false;this.editor.hidden=true;this.tools.hidden=true;this.formatButton.hidden=false;}
  value(){if(!this.rich)return {Text:!this.plainConverted&&this.input.value===this.initialDisplayText?this.initialText:this.input.value,Html:null};const html=safeHtml(this.editor.innerHTML);return html===this.initialHtml?{Text:this.initialText,Html:this.original??html}:{Text:this.editor.innerText,Html:html};}
 }
 class Recipients{
    constructor(input,changed){this.input=input;this.host=text("div","","ed-recipient-control");this.chips=text("div","","ed-recipient-chips");input.before(this.host);this.host.append(this.chips);this.chips.append(input);this.changed=changed;input.setAttribute("aria-description","Enter addresses separated by a new line, comma or semicolon. Press Enter to add.");input.addEventListener("keydown",event=>{if(event.key==="ArrowDown"&&this.matches?.querySelector("button")){event.preventDefault();this.matches.querySelector("button").focus();}else if(event.key==="Escape")this.clearSuggestions();else if(event.key==="Enter"||event.key===","||event.key===";"){event.preventDefault();this.commit();}});input.addEventListener("blur",event=>{if(!this.matches?.contains(event.relatedTarget))this.commit();});}
   suggest(search){
    this.matches=text("div");this.matches.id=this.input.id+"-suggestions";this.matches.hidden=true;
    const pager=text("div");pager.id=this.matches.id+"-pager";this.host.append(this.matches,pager);
    this.grid=new EmailDispatchUi.PagedGrid(this.matches.id,pager.id,this.input.id,async args=>({Items:await search(args.Search),HasMore:false}),items=>`<table class="ed-grid Grid"><thead><tr><th>Suggested recipients</th></tr></thead><tbody>${items.map(address=>`<tr><td><button type="button" class="btn btn-outline-secondary" data-recipient-address="${EmailDispatchUi.escape(address)}"><i class="fas fa-plus" aria-hidden="true"></i>${EmailDispatchUi.escape(address)}</button></td></tr>`).join("")}</tbody></table>`,"No matching recipients. Enter an address.");
    this.grid.SkipSize=10;this.input.addEventListener("input",()=>{if(!this.input.value)this.clearSuggestions();});this.grid.liveSearch(()=>{this.matches.hidden=false;},()=>this.enabled&&!this.input.disabled&&!!this.input.value);
    this.matches.addEventListener("click",event=>{const choice=event.target.closest("[data-recipient-address]");if(!choice||!this.enabled||this.input.disabled)return;this.values.push(choice.dataset.recipientAddress);this.input.value="";this.clearSuggestions();this.render();this.changed();this.input.focus();});
    this.matches.addEventListener("keydown",event=>{const buttons=[...this.matches.querySelectorAll("button")],index=buttons.indexOf(document.activeElement);if(event.key==="Escape"){this.clearSuggestions();this.input.focus();}else if(event.key==="ArrowDown"&&index<buttons.length-1){event.preventDefault();buttons[index+1].focus();}else if(event.key==="ArrowUp"){event.preventDefault();if(index>0)buttons[index-1].focus();else this.input.focus();}});
   }
   clearSuggestions(){this.grid?.cancelSearch();if(this.matches){this.matches.replaceChildren();this.matches.hidden=true;}}
   bind(values,enabled){this.clearSuggestions();this.values=[...values];this.input.value="";this.enabled=enabled;this.render();}
   commit(){if(!this.enabled)return;const values=this.input.value.split(/[\n,;]+/).map(v=>v.trim()).filter(Boolean);if(values.length){this.values.push(...values);this.input.value="";this.render();this.changed();}this.clearSuggestions();}
  value(){return [...this.values,...this.input.value.split(/[\n,;]+/).map(v=>v.trim()).filter(Boolean)];}
   render(){this.chips.querySelectorAll(".ed-recipient-chip").forEach(chip=>chip.remove());this.values.forEach((value,index)=>{const chip=text("span","","ed-recipient-chip");chip.append(text("span",value));if(this.enabled)chip.append(button("Remove "+value,()=>{this.values.splice(index,1);this.render();this.changed();},false,"fa-times",false,true));this.input.before(chip);});}
 }
  function sender(host,changed){const select=document.createElement("select");select.className="form-select";select.id=host.id;host.replaceWith(select);select.addEventListener("change",changed);let choices=[];return {bind(addresses,id,enabled){choices=addresses.filter(a=>a.CanSend||a.MailboxAddressID===id);select.replaceChildren();for(const address of choices){const option=text("option",address.Address);option.value=String(address.MailboxAddressID);select.append(option);}select.value=String(id);select.disabled=!enabled;},value:()=>choices.find(a=>String(a.MailboxAddressID)===select.value)?.MailboxAddressID};}
  // One form, field implementation and command vocabulary; providers supply data/capabilities and actions.
  class Composer{
   constructor(prefix,host,changed,search=null){
    this.prefix=prefix;this.host=host;
    const fragment=find("mail-compose-template").content.cloneNode(true);
    for(const node of fragment.querySelectorAll("[id],[for]")){if(node.id)node.id=node.id.replace("mail-draft",prefix);if(node.htmlFor)node.htmlFor=node.htmlFor.replace("mail-draft",prefix);}
    host.replaceChildren(fragment);host.classList.add("ed-compose");
    this.rich=new RichEditor(this.get("text"),changed);
    this.recipients=Object.fromEntries(["to","cc","bcc"].map(name=>[name,new Recipients(this.get(name),changed)]));
    if(search)Object.values(this.recipients).forEach(control=>control.suggest(search));
     this.sender=sender(this.get("from"),changed);
     this.envelopeActions=text("div","","ed-actions ed-envelope-actions");
     this.reveal=Object.fromEntries(["cc","bcc"].map(name=>{const label=name==="cc"?"Cc":"Bcc",control=button(label,()=>{this.get(name).closest(".ed-envelope-row").hidden=false;control.hidden=true;this.get(name).focus();},false,"fa-plus",false);control.setAttribute("aria-controls",this.prefix+"-"+name);return [name,control];}));
     this.envelopeActions.append(...Object.values(this.reveal));this.get("to").closest(".ed-envelope-row").append(this.envelopeActions);
   }
   get(name){return find(this.prefix+"-"+name);}
   mount(parent,inline){this.host.classList.toggle("ed-inline-compose",inline);parent.append(this.host);if(inline)this.host.hidden=false;}
   bind(content,addresses,editable,{envelope=true,formatted=true,attachments=true}={}){
     for(const name of ["to","cc","bcc"]){const values=content[{to:"To",cc:"Cc",bcc:"Bcc"}[name]];this.recipients[name].bind(values,editable&&envelope);this.get(name).disabled=!editable||!envelope;this.get(name).closest(".ed-envelope-row").hidden=name==="to"?!envelope&&!values.length:!values.length;if(this.reveal[name])this.reveal[name].hidden=!editable||!envelope||!!values.length;}
     this.envelopeActions.hidden=!editable||!envelope;
    this.get("subject").value=content.Subject;this.get("subject").readOnly=!editable||!envelope;
    this.get("text").value=content.Text??"";this.get("text").readOnly=!editable;
    this.sender.bind(addresses,content.MailboxAddressID,editable&&envelope);
    this.rich.bind(content,editable&&formatted);
    this.get("text").readOnly=!editable||this.rich.rich;
    this.rich.host.hidden=!formatted;
    this.get("file").closest(".ed-compose-attachments").hidden=!attachments;
   }
    commands({send,attach,save,close,check,extra=[],primary="send",control=button}){
    const host=this.get("commands");host.replaceChildren();
     for(const [name,label,icon,action] of [["send","Send","fa-paper-plane",send],["attach","Attach file","fa-paperclip",attach],["save","Save draft","fa-check",save],["close","Close","fa-times",close],["check","Check send status","fa-search",check]])if(action){const item=control(label,action,primary===name,icon);item.id=this.prefix+"-"+name;host.append(item);}
    host.append(...extra);
   }
  }
 class AttachmentPreview{
  constructor(host){this.host=host;this.url=null;host.id="view-mail-attachment";host.className="ed-view";host.hidden=true;root.querySelector(".ed-workspace-content").append(host);}
  reset(){if(this.url)URL.revokeObjectURL(this.url);this.url=null;this.host.replaceChildren();}
  show(file,messageID){
   this.reset();const bytes=Uint8Array.from(atob(file.DataBase64),char=>char.charCodeAt(0));
   this.url=URL.createObjectURL(new Blob([bytes],{type:file.ContentType}));
   const back=EmailDispatchUi.link("Back to message","#mail-message/"+messageID,"ed-back");
   const download=EmailDispatchUi.link("Download "+file.FileName,this.url);download.download=file.FileName;
   this.host.replaceChildren(back,text("h1",file.FileName),download);
   if(["image/png","image/jpeg","image/gif","image/webp"].includes(file.ContentType)){const image=document.createElement("img");image.src=this.url;image.alt=file.FileName;image.className="ed-attachment-preview";this.host.append(image);}
   else if(["text/plain","text/csv","application/json"].includes(file.ContentType)&&bytes.length<=1000000)this.host.append(text("pre",new TextDecoder().decode(bytes),"ed-email-body"));
   else this.host.append(text("p","Download this attachment to open it.","ed-empty"));
   this.host.scrollIntoView({block:"start"});
  }
 }
  return {safeHtml,RichEditor,Recipients,sender,Composer,confirm,AttachmentPreview};
}};
