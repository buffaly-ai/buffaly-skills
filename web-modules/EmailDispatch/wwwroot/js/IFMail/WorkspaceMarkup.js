"use strict";
window.IFMailWorkspaceMarkup={
 listHeader(scope){
  const combined=scope==="combined";
  return `<form id="${combined?'combined-form':'mail-search-form'}" class="ed-mail-search"><div class="ed-search"><button type="submit" class="btn btn-outline-secondary ed-icon-button" title="Search" aria-label="Search"><i class="fas fa-search" aria-hidden="true"></i></button><label for="${scope}-search">Search mail</label><input id="${scope}-search" type="search" class="form-control" maxlength="200">${combined ? `<button type="button" class="btn btn-outline-secondary ed-icon-button" id="combined-refresh" title="Check mail" aria-label="Check mail"><i class="fas fa-sync-alt" aria-hidden="true"></i></button>` : `<button id="mail-options" type="button" class="btn btn-outline-secondary ed-icon-button" title="Search options" aria-label="Search options"><i class="fas fa-sliders-h" aria-hidden="true"></i></button>`}</div></form>
<div class="ed-heading ed-mail-heading"><h1 id="${scope}-title" tabindex="-1">Inbox</h1><div id="${scope}-filter-commands" class="ed-actions"></div></div>`;
 },
 mount(root){
 if(!root||root.childElementCount)throw new Error("An empty mail mount is required.");
 root.classList.add("ifmail-workspace");
 root.innerHTML=`<div id="mail-workspace" class="ed-workspace" hidden>
<aside class="ed-workspace-nav" aria-label="Mailbox"><div id="mail-navigation-controls" class="ed-actions ed-navigation-controls"></div><div id="mail-commands" class="ed-actions"></div><nav id="mail-folders" class="ed-folder-nav nav nav-tabs" aria-label="Mail folders"></nav></aside>
<div class="ed-workspace-content">
<section id="view-mail" class="ed-view" hidden aria-labelledby="mail-title">
${this.listHeader("mail")}
<div id="mail-filter-summary" class="ed-mail-filter-summary" hidden></div>
<div id="mail-bulk-commands" class="ed-actions ed-selection-commands" role="group" aria-label="Selected conversations"></div>
<div id="mail-list" class="ed-grid-host"></div><div id="mail-pager" class="ed-pager" aria-label="Mail pages"></div>
</section>
<section id="view-mail-thread" class="ed-view" hidden><a href="#mail/Inbox" class="ed-back" id="mail-thread-back">Back to mail</a><h1 id="mail-thread-title" tabindex="-1">Conversation</h1><div id="mail-thread-messages" class="ed-grid-host"></div><div id="mail-thread-pager" class="ed-pager" aria-label="Conversation message pages"></div></section>
<section id="view-mail-message" class="ed-view" hidden><div class="ed-message-tools"><a href="#mail/Inbox" class="ed-back ed-back-icon" id="mail-message-back" title="Back to Inbox" aria-label="Back to Inbox"><i class="fas fa-arrow-left" aria-hidden="true"></i></a><div id="mail-message-commands" class="ed-actions ed-reader-commands"></div></div><div id="mail-thread-context" hidden></div><article class="ed-reading-surface"><h1 id="mail-message-title" class="ed-subject" tabindex="-1">Message</h1><div id="mail-message-facts"></div><div id="mail-message-dispatch" class="ed-reader-status" aria-label="Agent dispatch"></div><iframe id="mail-html" class="ed-email-frame" title="Formatted email" sandbox="" referrerpolicy="no-referrer" hidden></iframe><div id="mail-text" class="ed-email-body"></div><div id="mail-attachments" class="ed-grid-host"></div><div id="mail-attachment-pager" class="ed-pager" aria-label="Attachment pages"></div></article></section>
<section id="view-mail-draft" class="ed-view ed-compose" hidden></section>
</div></div>
<template id="mail-compose-template">
<div class="ed-compose-heading"><h1 id="mail-draft-title" tabindex="-1">New message</h1><p id="mail-draft-status" class="ed-result" role="status"></p></div>
<form id="mail-draft-form" class="ed-form ed-compose-form">
<div class="ed-envelope-row"><label for="mail-draft-from">From</label><div id="mail-draft-from"></div></div>
<div class="ed-envelope-row"><label for="mail-draft-to">To</label><textarea id="mail-draft-to" class="form-control" rows="1"></textarea></div>
<div class="ed-envelope-row"><label for="mail-draft-cc">Cc</label><textarea id="mail-draft-cc" class="form-control" rows="1"></textarea></div>
<div class="ed-envelope-row"><label for="mail-draft-bcc">Bcc</label><textarea id="mail-draft-bcc" class="form-control" rows="1"></textarea></div>
<div class="ed-envelope-row"><label for="mail-draft-subject">Subject</label><input id="mail-draft-subject" class="form-control"></div>
<label class="ed-compose-body-label" for="mail-draft-text">Message</label><textarea id="mail-draft-text" class="form-control ed-compose-body" rows="12"></textarea>
<div class="ed-compose-attachments"><input id="mail-draft-file" type="file" aria-label="Attach file" hidden><div id="mail-draft-files" class="ed-grid-host"></div><p id="mail-draft-files-help" class="ed-meta" hidden>Removing an attachment takes it out of this draft.</p></div>
<div id="mail-draft-commands" class="ed-actions ed-compose-footer"></div>
</form></template>
<dialog id="mail-options-dialog" class="ed-dialog ed-dialog-sm" aria-labelledby="mail-options-title"><form id="mail-options-form" class="ed-dialog-frame"><div class="ed-dialog-body"><h2 id="mail-options-title" class="ed-dialog-title">Search options</h2><label for="mail-label">Label</label><input id="mail-label" class="form-control" maxlength="64" autofocus><label for="mail-from">Active from</label><input id="mail-from" type="date" class="form-control"><label for="mail-before">Before</label><input id="mail-before" type="date" class="form-control"></div><div class="ed-dialog-footer"><button type="button" class="btn btn-light" data-dialog-close><i class="fas fa-times" aria-hidden="true"></i>Cancel</button><button type="submit" class="btn btn-primary"><i class="fas fa-search" aria-hidden="true"></i>Search</button></div></form></dialog>
<dialog id="mail-bulk-label-dialog" class="ed-dialog ed-dialog-sm" aria-labelledby="mail-bulk-label-title"><form id="mail-bulk-label-form" class="ed-dialog-frame"><div class="ed-dialog-body"><h2 id="mail-bulk-label-title" class="ed-dialog-title">Label selected conversations</h2><p class="ed-message ed-dialog-message" role="alert" hidden></p><label for="mail-bulk-label">Label</label><input id="mail-bulk-label" class="form-control" maxlength="64" required autofocus></div><div class="ed-dialog-footer"><button type="button" class="btn btn-light" data-dialog-close><i class="fas fa-times" aria-hidden="true"></i>Cancel</button><button type="submit" class="btn btn-primary"><i class="fas fa-tag" aria-hidden="true"></i>Apply label</button></div></form></dialog>
<dialog id="mail-confirm-dialog" class="ed-dialog ed-dialog-sm" aria-labelledby="mail-confirm-title"><form class="ed-dialog-frame"><div class="ed-dialog-body"><h2 id="mail-confirm-title" class="ed-dialog-title"></h2><p class="ed-subject-line" data-confirm-subject></p><p data-confirm-message></p></div><div class="ed-dialog-footer"><button type="button" class="btn btn-light" data-dialog-close><i class="fas fa-times" aria-hidden="true"></i>Cancel</button><button type="submit" class="btn btn-primary" data-confirm-accept><i class="fas fa-check" aria-hidden="true"></i><span data-confirm-label>Confirm</span></button></div></form></dialog>
`;
 return root;
}};
