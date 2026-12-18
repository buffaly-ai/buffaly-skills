
    	    	
var EmailObservationsValidatorsFields = {
	
		PrototypeName : {Validators : [Validators.String], InvalidMessage: "Invalid PrototypeName. " + ValidatorDescriptions.Length(1, 255) },
		UnreadOnly : {Validators : [Validators.Boolean], InvalidMessage: "Invalid UnreadOnly. " + ValidatorDescriptions.Boolean() },
		DraftVersion : {Validators : [Validators.String], InvalidMessage: "Invalid DraftVersion. " + ValidatorDescriptions.Length(1, 255) },
		ThreadId : {Validators : [Validators.String], InvalidMessage: "Invalid . " + ValidatorDescriptions.Length(1, 255) },
		ExpectedDecisionRevision : {Validators : [Validators.String], InvalidMessage: "Invalid ExpectedDecisionRevision. " + ValidatorDescriptions.Length(1, 255) },
		Outcome : {Validators : [Validators.String], InvalidMessage: "Invalid Outcome. " + ValidatorDescriptions.Length(1, 255) },
		ExpectedSourceRevision : {Validators : [Validators.String], InvalidMessage: "Invalid ExpectedSourceRevision. " + ValidatorDescriptions.Length(1, 255) },
		Subject : {Validators : [Validators.String], InvalidMessage: "Invalid Subject. " + ValidatorDescriptions.Length(1, 255) },
		ConversationID : {Validators : [Validators.Integer], InvalidMessage: "Invalid ConversationID. " + ValidatorDescriptions.Integer() },
		FromUtc : {Validators : [Validators.Date], InvalidMessage: "Invalid FromUtc. " + ValidatorDescriptions.Date() },
		ExpectedRulesRevision : {Validators : [Validators.String], InvalidMessage: "Invalid ExpectedRulesRevision. " + ValidatorDescriptions.Length(1, 255) },
		Processor : {Validators : [Validators.String], InvalidMessage: "Invalid Processor. " + ValidatorDescriptions.Length(1, 255) },
		ObservationKey : {Validators : [Validators.String], InvalidMessage: "Invalid . " + ValidatorDescriptions.Length(1, 255) },
		SubmissionID : {Validators : [Validators.Integer], InvalidMessage: "Invalid SubmissionID. " + ValidatorDescriptions.Integer() },
		Folder : {Validators : [Validators.String], InvalidMessage: "Invalid Folder. " + ValidatorDescriptions.Length(1, 255) },
		Rule : {Validators : [Validators.String], InvalidMessage: "Invalid Rule. " + ValidatorDescriptions.Length(1, 255) },
		Match : {Validators : [Validators.String], InvalidMessage: "Invalid Match. " + ValidatorDescriptions.Length(1, 255) },
		DispatchMessage : {Validators : [Validators.String], InvalidMessage: "Invalid DispatchMessage. " + ValidatorDescriptions.Length(1, 255) },
		SkipRows : {Validators : [Validators.Integer], InvalidMessage: "Invalid SkipRows. " + ValidatorDescriptions.Integer() },
		Label : {Validators : [Validators.String], InvalidMessage: "Invalid Label. " + ValidatorDescriptions.Length(1, 255) },
		WorkSession : {Validators : [Validators.String], InvalidMessage: "Invalid WorkSession. " + ValidatorDescriptions.Length(1, 255) },
		PreparedReplyReference : {Validators : [Validators.String], InvalidMessage: "Invalid PreparedReplyReference. " + ValidatorDescriptions.Length(1, 255) },
		ArchiveAfterDispatch : {Validators : [Validators.Boolean], InvalidMessage: "Invalid ArchiveAfterDispatch. " + ValidatorDescriptions.Boolean() },
		Request : {Validators : [Validators.Object], InvalidMessage: "Invalid Request. " + ValidatorDescriptions.Object() },
		AttachmentID : {Validators : [Validators.Integer], InvalidMessage: "Invalid AttachmentID. " + ValidatorDescriptions.Integer() },
		DraftID : {Validators : [Validators.Integer], InvalidMessage: "Invalid DraftID. " + ValidatorDescriptions.Integer() },
		Search : {Validators : [Validators.String], InvalidMessage: "Invalid Search. " + ValidatorDescriptions.Length(1, 255) },
		State : {Validators : [Validators.String], InvalidMessage: "Invalid State. " + ValidatorDescriptions.Length(1, 255) },
		ReplySourceReference : {Validators : [Validators.String], InvalidMessage: "Invalid ReplySourceReference. " + ValidatorDescriptions.Length(1, 255) },
		AnySender : {Validators : [Validators.Boolean], InvalidMessage: "Invalid AnySender. " + ValidatorDescriptions.Boolean() },
		BeforeUtc : {Validators : [Validators.Date], InvalidMessage: "Invalid BeforeUtc. " + ValidatorDescriptions.Date() },
		Anchor : {Validators : [Validators.String], InvalidMessage: "Invalid Anchor. " + ValidatorDescriptions.Length(1, 255) },
		Sender : {Validators : [Validators.String], InvalidMessage: "Invalid Sender. " + ValidatorDescriptions.Length(1, 255) },
		AccountKey : {Validators : [Validators.String], InvalidMessage: "Invalid . " + ValidatorDescriptions.Length(1, 255) },
		PageToken : {Validators : [Validators.String], InvalidMessage: "Invalid PageToken. " + ValidatorDescriptions.Length(1, 255) },
		MessageID : {Validators : [Validators.Integer], InvalidMessage: "Invalid MessageID. " + ValidatorDescriptions.Integer() },
		NumRows : {Validators : [Validators.Integer], InvalidMessage: "Invalid NumRows. " + ValidatorDescriptions.Integer() },
		MessageId : {Validators : [Validators.String], InvalidMessage: "Invalid . " + ValidatorDescriptions.Length(1, 255) },
		AllAccounts : {Validators : [Validators.Boolean], InvalidMessage: "Invalid AllAccounts. " + ValidatorDescriptions.Boolean() },
		BeforeUnixMs : {Validators : [Validators.Integer], InvalidMessage: "Invalid BeforeUnixMs. " + ValidatorDescriptions.Integer() },
		ReplyText : {Validators : [Validators.String], InvalidMessage: "Invalid ReplyText. " + ValidatorDescriptions.Length(1, 255) }	
}
		
class EmailObservationsService {
    constructor({ baseUrl = "/api/buffaly.emaildispatch/email-observations", authToken = null } = {}) {
        this.Url = baseUrl;
        this.AuthToken = authToken;
    }

    _validate(oObject, validatorSchema, onValidationErrorCallback) {
        if (oObject.IsValidated == null || !oObject.IsValidated) {
            if (!Validators.Validate(oObject, validatorSchema)) {
                var oError = { Error: "Invalid data", Data: oObject };
                if (onValidationErrorCallback != null)
                    onValidationErrorCallback(oError)
                else if (Page.HandleValidationErrors)
                    Page.HandleValidationErrors(oError);	
                throw "Invalid data";
            }
        }
    }


    ArchiveConversation(AccountKey, ThreadId, Callback) {
        return this.ArchiveConversationObject({ AccountKey:AccountKey,ThreadId:ThreadId }, Callback);
    }

    ArchiveConversationObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.ArchiveConversation, this.ArchiveConversation.onValidationError);

        var pageUrl = this.Url + "/archive-conversation";
        return this._invoke(
            pageUrl,
            "ArchiveConversation",
            { AccountKey: oObject.AccountKey,ThreadId: oObject.ThreadId },
            this.ArchiveConversation,
            Callback
        );
    }

    async ArchiveConversationAsync(AccountKey,ThreadId) {
        return await ObjectUtil.Promisify(
            this,
            this.ArchiveConversation,
            [ AccountKey,ThreadId ]
        );
    }

    async ArchiveConversationObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.ArchiveConversationObject,
            [ oObject ]
        );
    }

    ArchiveOlderEmails(AccountKey, BeforeUnixMs, Callback) {
        return this.ArchiveOlderEmailsObject({ AccountKey:AccountKey,BeforeUnixMs:BeforeUnixMs }, Callback);
    }

    ArchiveOlderEmailsObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.ArchiveOlderEmails, this.ArchiveOlderEmails.onValidationError);

        var pageUrl = this.Url + "/archive-older-emails";
        return this._invoke(
            pageUrl,
            "ArchiveOlderEmails",
            { AccountKey: oObject.AccountKey,BeforeUnixMs: oObject.BeforeUnixMs },
            this.ArchiveOlderEmails,
            Callback
        );
    }

    async ArchiveOlderEmailsAsync(AccountKey,BeforeUnixMs) {
        return await ObjectUtil.Promisify(
            this,
            this.ArchiveOlderEmails,
            [ AccountKey,BeforeUnixMs ]
        );
    }

    async ArchiveOlderEmailsObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.ArchiveOlderEmailsObject,
            [ oObject ]
        );
    }

    ClearRule(PrototypeName, ExpectedRulesRevision, Callback) {
        return this.ClearRuleObject({ PrototypeName:PrototypeName,ExpectedRulesRevision:ExpectedRulesRevision }, Callback);
    }

    ClearRuleObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.ClearRule, this.ClearRule.onValidationError);

        var pageUrl = this.Url + "/clear-rule";
        return this._invoke(
            pageUrl,
            "ClearRule",
            { PrototypeName: oObject.PrototypeName,ExpectedRulesRevision: oObject.ExpectedRulesRevision },
            this.ClearRule,
            Callback
        );
    }

    async ClearRuleAsync(PrototypeName,ExpectedRulesRevision) {
        return await ObjectUtil.Promisify(
            this,
            this.ClearRule,
            [ PrototypeName,ExpectedRulesRevision ]
        );
    }

    async ClearRuleObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.ClearRuleObject,
            [ oObject ]
        );
    }

    CreateMailDraft(AccountKey, Request, Callback) {
        return this.CreateMailDraftObject({ AccountKey:AccountKey,Request:Request }, Callback);
    }

    CreateMailDraftObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.CreateMailDraft, this.CreateMailDraft.onValidationError);

        var pageUrl = this.Url + "/create-mail-draft";
        return this._invoke(
            pageUrl,
            "CreateMailDraft",
            { AccountKey: oObject.AccountKey,Request: oObject.Request },
            this.CreateMailDraft,
            Callback
        );
    }

    async CreateMailDraftAsync(AccountKey,Request) {
        return await ObjectUtil.Promisify(
            this,
            this.CreateMailDraft,
            [ AccountKey,Request ]
        );
    }

    async CreateMailDraftObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.CreateMailDraftObject,
            [ oObject ]
        );
    }

    DiscardMailDraft(AccountKey, DraftID, DraftVersion, Callback) {
        return this.DiscardMailDraftObject({ AccountKey:AccountKey,DraftID:DraftID,DraftVersion:DraftVersion }, Callback);
    }

    DiscardMailDraftObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.DiscardMailDraft, this.DiscardMailDraft.onValidationError);

        var pageUrl = this.Url + "/discard-mail-draft";
        return this._invoke(
            pageUrl,
            "DiscardMailDraft",
            { AccountKey: oObject.AccountKey,DraftID: oObject.DraftID,DraftVersion: oObject.DraftVersion },
            this.DiscardMailDraft,
            Callback
        );
    }

    async DiscardMailDraftAsync(AccountKey,DraftID,DraftVersion) {
        return await ObjectUtil.Promisify(
            this,
            this.DiscardMailDraft,
            [ AccountKey,DraftID,DraftVersion ]
        );
    }

    async DiscardMailDraftObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.DiscardMailDraftObject,
            [ oObject ]
        );
    }

    GetArrivalMatches(PrototypeName, ExpectedRulesRevision, PageToken, NumRows, Callback) {
        return this.GetArrivalMatchesObject({ PrototypeName:PrototypeName,ExpectedRulesRevision:ExpectedRulesRevision,PageToken:PageToken,NumRows:NumRows }, Callback);
    }

    GetArrivalMatchesObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetArrivalMatches, this.GetArrivalMatches.onValidationError);

        var pageUrl = this.Url + "/get-arrival-matches";
        return this._invoke(
            pageUrl,
            "GetArrivalMatches",
            { PrototypeName: oObject.PrototypeName,ExpectedRulesRevision: oObject.ExpectedRulesRevision,PageToken: oObject.PageToken,NumRows: oObject.NumRows },
            this.GetArrivalMatches,
            Callback
        );
    }

    async GetArrivalMatchesAsync(PrototypeName,ExpectedRulesRevision,PageToken,NumRows) {
        return await ObjectUtil.Promisify(
            this,
            this.GetArrivalMatches,
            [ PrototypeName,ExpectedRulesRevision,PageToken,NumRows ]
        );
    }

    async GetArrivalMatchesObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetArrivalMatchesObject,
            [ oObject ]
        );
    }

    GetCombinedDrafts(PageToken, NumRows, Callback) {
        return this.GetCombinedDraftsObject({ PageToken:PageToken,NumRows:NumRows }, Callback);
    }

    GetCombinedDraftsObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetCombinedDrafts, this.GetCombinedDrafts.onValidationError);

        var pageUrl = this.Url + "/get-combined-drafts";
        return this._invoke(
            pageUrl,
            "GetCombinedDrafts",
            { PageToken: oObject.PageToken,NumRows: oObject.NumRows },
            this.GetCombinedDrafts,
            Callback
        );
    }

    async GetCombinedDraftsAsync(PageToken,NumRows) {
        return await ObjectUtil.Promisify(
            this,
            this.GetCombinedDrafts,
            [ PageToken,NumRows ]
        );
    }

    async GetCombinedDraftsObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetCombinedDraftsObject,
            [ oObject ]
        );
    }

    GetCombinedInbox(Search, UnreadOnly, PageToken, NumRows, Callback) {
        return this.GetCombinedInboxObject({ Search:Search,UnreadOnly:UnreadOnly,PageToken:PageToken,NumRows:NumRows }, Callback);
    }

    GetCombinedInboxObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetCombinedInbox, this.GetCombinedInbox.onValidationError);

        var pageUrl = this.Url + "/get-combined-inbox";
        return this._invoke(
            pageUrl,
            "GetCombinedInbox",
            { Search: oObject.Search,UnreadOnly: oObject.UnreadOnly,PageToken: oObject.PageToken,NumRows: oObject.NumRows },
            this.GetCombinedInbox,
            Callback
        );
    }

    async GetCombinedInboxAsync(Search,UnreadOnly,PageToken,NumRows) {
        return await ObjectUtil.Promisify(
            this,
            this.GetCombinedInbox,
            [ Search,UnreadOnly,PageToken,NumRows ]
        );
    }

    async GetCombinedInboxObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetCombinedInboxObject,
            [ oObject ]
        );
    }

    GetCombinedSent(Search, PageToken, NumRows, Callback) {
        return this.GetCombinedSentObject({ Search:Search,PageToken:PageToken,NumRows:NumRows }, Callback);
    }

    GetCombinedSentObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetCombinedSent, this.GetCombinedSent.onValidationError);

        var pageUrl = this.Url + "/get-combined-sent";
        return this._invoke(
            pageUrl,
            "GetCombinedSent",
            { Search: oObject.Search,PageToken: oObject.PageToken,NumRows: oObject.NumRows },
            this.GetCombinedSent,
            Callback
        );
    }

    async GetCombinedSentAsync(Search,PageToken,NumRows) {
        return await ObjectUtil.Promisify(
            this,
            this.GetCombinedSent,
            [ Search,PageToken,NumRows ]
        );
    }

    async GetCombinedSentObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetCombinedSentObject,
            [ oObject ]
        );
    }

    GetConversation(AccountKey, ThreadId, SkipRows, NumRows, Callback) {
        return this.GetConversationObject({ AccountKey:AccountKey,ThreadId:ThreadId,SkipRows:SkipRows,NumRows:NumRows }, Callback);
    }

    GetConversationObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetConversation, this.GetConversation.onValidationError);

        var pageUrl = this.Url + "/get-conversation";
        return this._invoke(
            pageUrl,
            "GetConversation",
            { AccountKey: oObject.AccountKey,ThreadId: oObject.ThreadId,SkipRows: oObject.SkipRows,NumRows: oObject.NumRows },
            this.GetConversation,
            Callback
        );
    }

    async GetConversationAsync(AccountKey,ThreadId,SkipRows,NumRows) {
        return await ObjectUtil.Promisify(
            this,
            this.GetConversation,
            [ AccountKey,ThreadId,SkipRows,NumRows ]
        );
    }

    async GetConversationObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetConversationObject,
            [ oObject ]
        );
    }

    GetConversationBody(AccountKey, ThreadId, MessageId, Callback) {
        return this.GetConversationBodyObject({ AccountKey:AccountKey,ThreadId:ThreadId,MessageId:MessageId }, Callback);
    }

    GetConversationBodyObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetConversationBody, this.GetConversationBody.onValidationError);

        var pageUrl = this.Url + "/get-conversation-body";
        return this._invoke(
            pageUrl,
            "GetConversationBody",
            { AccountKey: oObject.AccountKey,ThreadId: oObject.ThreadId,MessageId: oObject.MessageId },
            this.GetConversationBody,
            Callback
        );
    }

    async GetConversationBodyAsync(AccountKey,ThreadId,MessageId) {
        return await ObjectUtil.Promisify(
            this,
            this.GetConversationBody,
            [ AccountKey,ThreadId,MessageId ]
        );
    }

    async GetConversationBodyObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetConversationBodyObject,
            [ oObject ]
        );
    }

    GetConversations(AccountKey, Search, PageToken, NumRows, State, Callback) {
        return this.GetConversationsObject({ AccountKey:AccountKey,Search:Search,PageToken:PageToken,NumRows:NumRows,State:State }, Callback);
    }

    GetConversationsObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetConversations, this.GetConversations.onValidationError);

        var pageUrl = this.Url + "/get-conversations";
        return this._invoke(
            pageUrl,
            "GetConversations",
            { AccountKey: oObject.AccountKey,Search: oObject.Search,PageToken: oObject.PageToken,NumRows: oObject.NumRows,State: oObject.State },
            this.GetConversations,
            Callback
        );
    }

    async GetConversationsAsync(AccountKey,Search,PageToken,NumRows,State) {
        return await ObjectUtil.Promisify(
            this,
            this.GetConversations,
            [ AccountKey,Search,PageToken,NumRows,State ]
        );
    }

    async GetConversationsObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetConversationsObject,
            [ oObject ]
        );
    }

    GetEmail(ObservationKey, Callback) {
        return this.GetEmailObject({ ObservationKey:ObservationKey }, Callback);
    }

    GetEmailObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetEmail, this.GetEmail.onValidationError);

        var pageUrl = this.Url + "/get-email";
        return this._invoke(
            pageUrl,
            "GetEmail",
            { ObservationKey: oObject.ObservationKey },
            this.GetEmail,
            Callback
        );
    }

    async GetEmailAsync(ObservationKey) {
        return await ObjectUtil.Promisify(
            this,
            this.GetEmail,
            [ ObservationKey ]
        );
    }

    async GetEmailObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetEmailObject,
            [ oObject ]
        );
    }

    GetEmailReplySource(ObservationKey, ExpectedSourceRevision, Callback) {
        return this.GetEmailReplySourceObject({ ObservationKey:ObservationKey,ExpectedSourceRevision:ExpectedSourceRevision }, Callback);
    }

    GetEmailReplySourceObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetEmailReplySource, this.GetEmailReplySource.onValidationError);

        var pageUrl = this.Url + "/get-email-reply-source";
        return this._invoke(
            pageUrl,
            "GetEmailReplySource",
            { ObservationKey: oObject.ObservationKey,ExpectedSourceRevision: oObject.ExpectedSourceRevision },
            this.GetEmailReplySource,
            Callback
        );
    }

    async GetEmailReplySourceAsync(ObservationKey,ExpectedSourceRevision) {
        return await ObjectUtil.Promisify(
            this,
            this.GetEmailReplySource,
            [ ObservationKey,ExpectedSourceRevision ]
        );
    }

    async GetEmailReplySourceObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetEmailReplySourceObject,
            [ oObject ]
        );
    }

    GetEmailReplyStatus(PreparedReplyReference, Callback) {
        return this.GetEmailReplyStatusObject({ PreparedReplyReference:PreparedReplyReference }, Callback);
    }

    GetEmailReplyStatusObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetEmailReplyStatus, this.GetEmailReplyStatus.onValidationError);

        var pageUrl = this.Url + "/get-email-reply-status";
        return this._invoke(
            pageUrl,
            "GetEmailReplyStatus",
            { PreparedReplyReference: oObject.PreparedReplyReference },
            this.GetEmailReplyStatus,
            Callback
        );
    }

    async GetEmailReplyStatusAsync(PreparedReplyReference) {
        return await ObjectUtil.Promisify(
            this,
            this.GetEmailReplyStatus,
            [ PreparedReplyReference ]
        );
    }

    async GetEmailReplyStatusObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetEmailReplyStatusObject,
            [ oObject ]
        );
    }

    GetFormattedBody(ObservationKey, Callback) {
        return this.GetFormattedBodyObject({ ObservationKey:ObservationKey }, Callback);
    }

    GetFormattedBodyObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetFormattedBody, this.GetFormattedBody.onValidationError);

        var pageUrl = this.Url + "/get-formatted-body";
        return this._invoke(
            pageUrl,
            "GetFormattedBody",
            { ObservationKey: oObject.ObservationKey },
            this.GetFormattedBody,
            Callback
        );
    }

    async GetFormattedBodyAsync(ObservationKey) {
        return await ObjectUtil.Promisify(
            this,
            this.GetFormattedBody,
            [ ObservationKey ]
        );
    }

    async GetFormattedBodyObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetFormattedBodyObject,
            [ oObject ]
        );
    }

    GetInbox(AccountKey, State, Search, SkipRows, NumRows, Callback) {
        return this.GetInboxObject({ AccountKey:AccountKey,State:State,Search:Search,SkipRows:SkipRows,NumRows:NumRows }, Callback);
    }

    GetInboxObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetInbox, this.GetInbox.onValidationError);

        var pageUrl = this.Url + "/get-inbox";
        return this._invoke(
            pageUrl,
            "GetInbox",
            { AccountKey: oObject.AccountKey,State: oObject.State,Search: oObject.Search,SkipRows: oObject.SkipRows,NumRows: oObject.NumRows },
            this.GetInbox,
            Callback
        );
    }

    async GetInboxAsync(AccountKey,State,Search,SkipRows,NumRows) {
        return await ObjectUtil.Promisify(
            this,
            this.GetInbox,
            [ AccountKey,State,Search,SkipRows,NumRows ]
        );
    }

    async GetInboxObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetInboxObject,
            [ oObject ]
        );
    }

    GetMailAccount(AccountKey, Callback) {
        return this.GetMailAccountObject({ AccountKey:AccountKey }, Callback);
    }

    GetMailAccountObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetMailAccount, this.GetMailAccount.onValidationError);

        var pageUrl = this.Url + "/get-mail-account";
        return this._invoke(
            pageUrl,
            "GetMailAccount",
            { AccountKey: oObject.AccountKey },
            this.GetMailAccount,
            Callback
        );
    }

    async GetMailAccountAsync(AccountKey) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailAccount,
            [ AccountKey ]
        );
    }

    async GetMailAccountObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailAccountObject,
            [ oObject ]
        );
    }

    GetMailAttachment(AccountKey, MessageID, AttachmentID, Callback) {
        return this.GetMailAttachmentObject({ AccountKey:AccountKey,MessageID:MessageID,AttachmentID:AttachmentID }, Callback);
    }

    GetMailAttachmentObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetMailAttachment, this.GetMailAttachment.onValidationError);

        var pageUrl = this.Url + "/get-mail-attachment";
        return this._invoke(
            pageUrl,
            "GetMailAttachment",
            { AccountKey: oObject.AccountKey,MessageID: oObject.MessageID,AttachmentID: oObject.AttachmentID },
            this.GetMailAttachment,
            Callback
        );
    }

    async GetMailAttachmentAsync(AccountKey,MessageID,AttachmentID) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailAttachment,
            [ AccountKey,MessageID,AttachmentID ]
        );
    }

    async GetMailAttachmentObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailAttachmentObject,
            [ oObject ]
        );
    }

    GetMailAttachments(AccountKey, MessageID, SkipRows, NumRows, Callback) {
        return this.GetMailAttachmentsObject({ AccountKey:AccountKey,MessageID:MessageID,SkipRows:SkipRows,NumRows:NumRows }, Callback);
    }

    GetMailAttachmentsObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetMailAttachments, this.GetMailAttachments.onValidationError);

        var pageUrl = this.Url + "/get-mail-attachments";
        return this._invoke(
            pageUrl,
            "GetMailAttachments",
            { AccountKey: oObject.AccountKey,MessageID: oObject.MessageID,SkipRows: oObject.SkipRows,NumRows: oObject.NumRows },
            this.GetMailAttachments,
            Callback
        );
    }

    async GetMailAttachmentsAsync(AccountKey,MessageID,SkipRows,NumRows) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailAttachments,
            [ AccountKey,MessageID,SkipRows,NumRows ]
        );
    }

    async GetMailAttachmentsObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailAttachmentsObject,
            [ oObject ]
        );
    }

    GetMailConversation(AccountKey, ConversationID, SkipRows, NumRows, Callback) {
        return this.GetMailConversationObject({ AccountKey:AccountKey,ConversationID:ConversationID,SkipRows:SkipRows,NumRows:NumRows }, Callback);
    }

    GetMailConversationObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetMailConversation, this.GetMailConversation.onValidationError);

        var pageUrl = this.Url + "/get-mail-conversation";
        return this._invoke(
            pageUrl,
            "GetMailConversation",
            { AccountKey: oObject.AccountKey,ConversationID: oObject.ConversationID,SkipRows: oObject.SkipRows,NumRows: oObject.NumRows },
            this.GetMailConversation,
            Callback
        );
    }

    async GetMailConversationAsync(AccountKey,ConversationID,SkipRows,NumRows) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailConversation,
            [ AccountKey,ConversationID,SkipRows,NumRows ]
        );
    }

    async GetMailConversationObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailConversationObject,
            [ oObject ]
        );
    }

    GetMailConversations(AccountKey, Search, FromUtc, BeforeUtc, SkipRows, NumRows, Callback) {
        return this.GetMailConversationsObject({ AccountKey:AccountKey,Search:Search,FromUtc:FromUtc,BeforeUtc:BeforeUtc,SkipRows:SkipRows,NumRows:NumRows }, Callback);
    }

    GetMailConversationsObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetMailConversations, this.GetMailConversations.onValidationError);

        var pageUrl = this.Url + "/get-mail-conversations";
        return this._invoke(
            pageUrl,
            "GetMailConversations",
            { AccountKey: oObject.AccountKey,Search: oObject.Search,FromUtc: oObject.FromUtc,BeforeUtc: oObject.BeforeUtc,SkipRows: oObject.SkipRows,NumRows: oObject.NumRows },
            this.GetMailConversations,
            Callback
        );
    }

    async GetMailConversationsAsync(AccountKey,Search,FromUtc,BeforeUtc,SkipRows,NumRows) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailConversations,
            [ AccountKey,Search,FromUtc,BeforeUtc,SkipRows,NumRows ]
        );
    }

    async GetMailConversationsObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailConversationsObject,
            [ oObject ]
        );
    }

    GetMailDraft(AccountKey, DraftID, Callback) {
        return this.GetMailDraftObject({ AccountKey:AccountKey,DraftID:DraftID }, Callback);
    }

    GetMailDraftObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetMailDraft, this.GetMailDraft.onValidationError);

        var pageUrl = this.Url + "/get-mail-draft";
        return this._invoke(
            pageUrl,
            "GetMailDraft",
            { AccountKey: oObject.AccountKey,DraftID: oObject.DraftID },
            this.GetMailDraft,
            Callback
        );
    }

    async GetMailDraftAsync(AccountKey,DraftID) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailDraft,
            [ AccountKey,DraftID ]
        );
    }

    async GetMailDraftObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailDraftObject,
            [ oObject ]
        );
    }

    GetMailDrafts(AccountKey, SkipRows, NumRows, Callback) {
        return this.GetMailDraftsObject({ AccountKey:AccountKey,SkipRows:SkipRows,NumRows:NumRows }, Callback);
    }

    GetMailDraftsObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetMailDrafts, this.GetMailDrafts.onValidationError);

        var pageUrl = this.Url + "/get-mail-drafts";
        return this._invoke(
            pageUrl,
            "GetMailDrafts",
            { AccountKey: oObject.AccountKey,SkipRows: oObject.SkipRows,NumRows: oObject.NumRows },
            this.GetMailDrafts,
            Callback
        );
    }

    async GetMailDraftsAsync(AccountKey,SkipRows,NumRows) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailDrafts,
            [ AccountKey,SkipRows,NumRows ]
        );
    }

    async GetMailDraftsObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailDraftsObject,
            [ oObject ]
        );
    }

    GetMailFolderConversations(AccountKey, Folder, Label, Search, FromUtc, BeforeUtc, SkipRows, NumRows, Callback) {
        return this.GetMailFolderConversationsObject({ AccountKey:AccountKey,Folder:Folder,Label:Label,Search:Search,FromUtc:FromUtc,BeforeUtc:BeforeUtc,SkipRows:SkipRows,NumRows:NumRows }, Callback);
    }

    GetMailFolderConversationsObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetMailFolderConversations, this.GetMailFolderConversations.onValidationError);

        var pageUrl = this.Url + "/get-mail-folder-conversations";
        return this._invoke(
            pageUrl,
            "GetMailFolderConversations",
            { AccountKey: oObject.AccountKey,Folder: oObject.Folder,Label: oObject.Label,Search: oObject.Search,FromUtc: oObject.FromUtc,BeforeUtc: oObject.BeforeUtc,SkipRows: oObject.SkipRows,NumRows: oObject.NumRows },
            this.GetMailFolderConversations,
            Callback
        );
    }

    async GetMailFolderConversationsAsync(AccountKey,Folder,Label,Search,FromUtc,BeforeUtc,SkipRows,NumRows) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailFolderConversations,
            [ AccountKey,Folder,Label,Search,FromUtc,BeforeUtc,SkipRows,NumRows ]
        );
    }

    async GetMailFolderConversationsObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailFolderConversationsObject,
            [ oObject ]
        );
    }

    GetMailFolderOverview(AccountKey, Folder, Label, Search, FromUtc, BeforeUtc, SkipRows, NumRows, UnreadOnly, Callback) {
        return this.GetMailFolderOverviewObject({ AccountKey:AccountKey,Folder:Folder,Label:Label,Search:Search,FromUtc:FromUtc,BeforeUtc:BeforeUtc,SkipRows:SkipRows,NumRows:NumRows,UnreadOnly:UnreadOnly }, Callback);
    }

    GetMailFolderOverviewObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetMailFolderOverview, this.GetMailFolderOverview.onValidationError);

        var pageUrl = this.Url + "/get-mail-folder-overview";
        return this._invoke(
            pageUrl,
            "GetMailFolderOverview",
            { AccountKey: oObject.AccountKey,Folder: oObject.Folder,Label: oObject.Label,Search: oObject.Search,FromUtc: oObject.FromUtc,BeforeUtc: oObject.BeforeUtc,SkipRows: oObject.SkipRows,NumRows: oObject.NumRows,UnreadOnly: oObject.UnreadOnly },
            this.GetMailFolderOverview,
            Callback
        );
    }

    async GetMailFolderOverviewAsync(AccountKey,Folder,Label,Search,FromUtc,BeforeUtc,SkipRows,NumRows,UnreadOnly) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailFolderOverview,
            [ AccountKey,Folder,Label,Search,FromUtc,BeforeUtc,SkipRows,NumRows,UnreadOnly ]
        );
    }

    async GetMailFolderOverviewObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailFolderOverviewObject,
            [ oObject ]
        );
    }

    GetMailFolderUnreadCounts(AccountKey, Callback) {
        return this.GetMailFolderUnreadCountsObject({ AccountKey:AccountKey }, Callback);
    }

    GetMailFolderUnreadCountsObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetMailFolderUnreadCounts, this.GetMailFolderUnreadCounts.onValidationError);

        var pageUrl = this.Url + "/get-mail-folder-unread-counts";
        return this._invoke(
            pageUrl,
            "GetMailFolderUnreadCounts",
            { AccountKey: oObject.AccountKey },
            this.GetMailFolderUnreadCounts,
            Callback
        );
    }

    async GetMailFolderUnreadCountsAsync(AccountKey) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailFolderUnreadCounts,
            [ AccountKey ]
        );
    }

    async GetMailFolderUnreadCountsObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailFolderUnreadCountsObject,
            [ oObject ]
        );
    }

    GetMailFormattedBody(AccountKey, MessageID, Callback) {
        return this.GetMailFormattedBodyObject({ AccountKey:AccountKey,MessageID:MessageID }, Callback);
    }

    GetMailFormattedBodyObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetMailFormattedBody, this.GetMailFormattedBody.onValidationError);

        var pageUrl = this.Url + "/get-mail-formatted-body";
        return this._invoke(
            pageUrl,
            "GetMailFormattedBody",
            { AccountKey: oObject.AccountKey,MessageID: oObject.MessageID },
            this.GetMailFormattedBody,
            Callback
        );
    }

    async GetMailFormattedBodyAsync(AccountKey,MessageID) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailFormattedBody,
            [ AccountKey,MessageID ]
        );
    }

    async GetMailFormattedBodyObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailFormattedBodyObject,
            [ oObject ]
        );
    }

    GetMailMessage(AccountKey, MessageID, Callback) {
        return this.GetMailMessageObject({ AccountKey:AccountKey,MessageID:MessageID }, Callback);
    }

    GetMailMessageObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetMailMessage, this.GetMailMessage.onValidationError);

        var pageUrl = this.Url + "/get-mail-message";
        return this._invoke(
            pageUrl,
            "GetMailMessage",
            { AccountKey: oObject.AccountKey,MessageID: oObject.MessageID },
            this.GetMailMessage,
            Callback
        );
    }

    async GetMailMessageAsync(AccountKey,MessageID) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailMessage,
            [ AccountKey,MessageID ]
        );
    }

    async GetMailMessageObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailMessageObject,
            [ oObject ]
        );
    }

    GetMailRecipientSuggestions(AccountKey, Search, NumRows, Callback) {
        return this.GetMailRecipientSuggestionsObject({ AccountKey:AccountKey,Search:Search,NumRows:NumRows }, Callback);
    }

    GetMailRecipientSuggestionsObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetMailRecipientSuggestions, this.GetMailRecipientSuggestions.onValidationError);

        var pageUrl = this.Url + "/get-mail-recipient-suggestions";
        return this._invoke(
            pageUrl,
            "GetMailRecipientSuggestions",
            { AccountKey: oObject.AccountKey,Search: oObject.Search,NumRows: oObject.NumRows },
            this.GetMailRecipientSuggestions,
            Callback
        );
    }

    async GetMailRecipientSuggestionsAsync(AccountKey,Search,NumRows) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailRecipientSuggestions,
            [ AccountKey,Search,NumRows ]
        );
    }

    async GetMailRecipientSuggestionsObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailRecipientSuggestionsObject,
            [ oObject ]
        );
    }

    GetMailSubmission(AccountKey, SubmissionID, Callback) {
        return this.GetMailSubmissionObject({ AccountKey:AccountKey,SubmissionID:SubmissionID }, Callback);
    }

    GetMailSubmissionObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetMailSubmission, this.GetMailSubmission.onValidationError);

        var pageUrl = this.Url + "/get-mail-submission";
        return this._invoke(
            pageUrl,
            "GetMailSubmission",
            { AccountKey: oObject.AccountKey,SubmissionID: oObject.SubmissionID },
            this.GetMailSubmission,
            Callback
        );
    }

    async GetMailSubmissionAsync(AccountKey,SubmissionID) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailSubmission,
            [ AccountKey,SubmissionID ]
        );
    }

    async GetMailSubmissionObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailSubmissionObject,
            [ oObject ]
        );
    }

    GetPreparedEmailReply(PreparedReplyReference, Callback) {
        return this.GetPreparedEmailReplyObject({ PreparedReplyReference:PreparedReplyReference }, Callback);
    }

    GetPreparedEmailReplyObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetPreparedEmailReply, this.GetPreparedEmailReply.onValidationError);

        var pageUrl = this.Url + "/get-prepared-email-reply";
        return this._invoke(
            pageUrl,
            "GetPreparedEmailReply",
            { PreparedReplyReference: oObject.PreparedReplyReference },
            this.GetPreparedEmailReply,
            Callback
        );
    }

    async GetPreparedEmailReplyAsync(PreparedReplyReference) {
        return await ObjectUtil.Promisify(
            this,
            this.GetPreparedEmailReply,
            [ PreparedReplyReference ]
        );
    }

    async GetPreparedEmailReplyObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetPreparedEmailReplyObject,
            [ oObject ]
        );
    }

    GetRecentSessions(Search, SkipRows, NumRows, Callback) {
        return this.GetRecentSessionsObject({ Search:Search,SkipRows:SkipRows,NumRows:NumRows }, Callback);
    }

    GetRecentSessionsObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetRecentSessions, this.GetRecentSessions.onValidationError);

        var pageUrl = this.Url + "/get-recent-sessions";
        return this._invoke(
            pageUrl,
            "GetRecentSessions",
            { Search: oObject.Search,SkipRows: oObject.SkipRows,NumRows: oObject.NumRows },
            this.GetRecentSessions,
            Callback
        );
    }

    async GetRecentSessionsAsync(Search,SkipRows,NumRows) {
        return await ObjectUtil.Promisify(
            this,
            this.GetRecentSessions,
            [ Search,SkipRows,NumRows ]
        );
    }

    async GetRecentSessionsObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetRecentSessionsObject,
            [ oObject ]
        );
    }

    GetRuleNode(PrototypeName, Callback) {
        return this.GetRuleNodeObject({ PrototypeName:PrototypeName }, Callback);
    }

    GetRuleNodeObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetRuleNode, this.GetRuleNode.onValidationError);

        var pageUrl = this.Url + "/get-rule-node";
        return this._invoke(
            pageUrl,
            "GetRuleNode",
            { PrototypeName: oObject.PrototypeName },
            this.GetRuleNode,
            Callback
        );
    }

    async GetRuleNodeAsync(PrototypeName) {
        return await ObjectUtil.Promisify(
            this,
            this.GetRuleNode,
            [ PrototypeName ]
        );
    }

    async GetRuleNodeObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetRuleNodeObject,
            [ oObject ]
        );
    }

    GetRuleNodes(Search, SkipRows, NumRows, Callback) {
        return this.GetRuleNodesObject({ Search:Search,SkipRows:SkipRows,NumRows:NumRows }, Callback);
    }

    GetRuleNodesObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.GetRuleNodes, this.GetRuleNodes.onValidationError);

        var pageUrl = this.Url + "/get-rule-nodes";
        return this._invoke(
            pageUrl,
            "GetRuleNodes",
            { Search: oObject.Search,SkipRows: oObject.SkipRows,NumRows: oObject.NumRows },
            this.GetRuleNodes,
            Callback
        );
    }

    async GetRuleNodesAsync(Search,SkipRows,NumRows) {
        return await ObjectUtil.Promisify(
            this,
            this.GetRuleNodes,
            [ Search,SkipRows,NumRows ]
        );
    }

    async GetRuleNodesObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetRuleNodesObject,
            [ oObject ]
        );
    }

    InstallArrivalRule(AccountKey, ObservationKey, ExpectedSourceRevision, Match, Subject, Outcome, DispatchMessage, ArchiveAfterDispatch, Callback) {
        return this.InstallArrivalRuleObject({ AccountKey:AccountKey,ObservationKey:ObservationKey,ExpectedSourceRevision:ExpectedSourceRevision,Match:Match,Subject:Subject,Outcome:Outcome,DispatchMessage:DispatchMessage,ArchiveAfterDispatch:ArchiveAfterDispatch }, Callback);
    }

    InstallArrivalRuleObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.InstallArrivalRule, this.InstallArrivalRule.onValidationError);

        var pageUrl = this.Url + "/install-arrival-rule";
        return this._invoke(
            pageUrl,
            "InstallArrivalRule",
            { AccountKey: oObject.AccountKey,ObservationKey: oObject.ObservationKey,ExpectedSourceRevision: oObject.ExpectedSourceRevision,Match: oObject.Match,Subject: oObject.Subject,Outcome: oObject.Outcome,DispatchMessage: oObject.DispatchMessage,ArchiveAfterDispatch: oObject.ArchiveAfterDispatch },
            this.InstallArrivalRule,
            Callback
        );
    }

    async InstallArrivalRuleAsync(AccountKey,ObservationKey,ExpectedSourceRevision,Match,Subject,Outcome,DispatchMessage,ArchiveAfterDispatch) {
        return await ObjectUtil.Promisify(
            this,
            this.InstallArrivalRule,
            [ AccountKey,ObservationKey,ExpectedSourceRevision,Match,Subject,Outcome,DispatchMessage,ArchiveAfterDispatch ]
        );
    }

    async InstallArrivalRuleObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.InstallArrivalRuleObject,
            [ oObject ]
        );
    }

    PrepareConversationMessage(AccountKey, ThreadId, MessageId, Callback) {
        return this.PrepareConversationMessageObject({ AccountKey:AccountKey,ThreadId:ThreadId,MessageId:MessageId }, Callback);
    }

    PrepareConversationMessageObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.PrepareConversationMessage, this.PrepareConversationMessage.onValidationError);

        var pageUrl = this.Url + "/prepare-conversation-message";
        return this._invoke(
            pageUrl,
            "PrepareConversationMessage",
            { AccountKey: oObject.AccountKey,ThreadId: oObject.ThreadId,MessageId: oObject.MessageId },
            this.PrepareConversationMessage,
            Callback
        );
    }

    async PrepareConversationMessageAsync(AccountKey,ThreadId,MessageId) {
        return await ObjectUtil.Promisify(
            this,
            this.PrepareConversationMessage,
            [ AccountKey,ThreadId,MessageId ]
        );
    }

    async PrepareConversationMessageObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.PrepareConversationMessageObject,
            [ oObject ]
        );
    }

    PrepareEmailReply(ReplySourceReference, ReplyText, Callback) {
        return this.PrepareEmailReplyObject({ ReplySourceReference:ReplySourceReference,ReplyText:ReplyText }, Callback);
    }

    PrepareEmailReplyObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.PrepareEmailReply, this.PrepareEmailReply.onValidationError);

        var pageUrl = this.Url + "/prepare-email-reply";
        return this._invoke(
            pageUrl,
            "PrepareEmailReply",
            { ReplySourceReference: oObject.ReplySourceReference,ReplyText: oObject.ReplyText },
            this.PrepareEmailReply,
            Callback
        );
    }

    async PrepareEmailReplyAsync(ReplySourceReference,ReplyText) {
        return await ObjectUtil.Promisify(
            this,
            this.PrepareEmailReply,
            [ ReplySourceReference,ReplyText ]
        );
    }

    async PrepareEmailReplyObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.PrepareEmailReplyObject,
            [ oObject ]
        );
    }

    RunArrivalRule(PrototypeName, ExpectedRulesRevision, ObservationKey, ExpectedSourceRevision, ExpectedDecisionRevision, Callback) {
        return this.RunArrivalRuleObject({ PrototypeName:PrototypeName,ExpectedRulesRevision:ExpectedRulesRevision,ObservationKey:ObservationKey,ExpectedSourceRevision:ExpectedSourceRevision,ExpectedDecisionRevision:ExpectedDecisionRevision }, Callback);
    }

    RunArrivalRuleObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.RunArrivalRule, this.RunArrivalRule.onValidationError);

        var pageUrl = this.Url + "/run-arrival-rule";
        return this._invoke(
            pageUrl,
            "RunArrivalRule",
            { PrototypeName: oObject.PrototypeName,ExpectedRulesRevision: oObject.ExpectedRulesRevision,ObservationKey: oObject.ObservationKey,ExpectedSourceRevision: oObject.ExpectedSourceRevision,ExpectedDecisionRevision: oObject.ExpectedDecisionRevision },
            this.RunArrivalRule,
            Callback
        );
    }

    async RunArrivalRuleAsync(PrototypeName,ExpectedRulesRevision,ObservationKey,ExpectedSourceRevision,ExpectedDecisionRevision) {
        return await ObjectUtil.Promisify(
            this,
            this.RunArrivalRule,
            [ PrototypeName,ExpectedRulesRevision,ObservationKey,ExpectedSourceRevision,ExpectedDecisionRevision ]
        );
    }

    async RunArrivalRuleObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.RunArrivalRuleObject,
            [ oObject ]
        );
    }

    SaveArrivalRule(PrototypeName, ExpectedRulesRevision, Sender, Match, Subject, DispatchMessage, ArchiveAfterDispatch, AllAccounts, AnySender, Callback) {
        return this.SaveArrivalRuleObject({ PrototypeName:PrototypeName,ExpectedRulesRevision:ExpectedRulesRevision,Sender:Sender,Match:Match,Subject:Subject,DispatchMessage:DispatchMessage,ArchiveAfterDispatch:ArchiveAfterDispatch,AllAccounts:AllAccounts,AnySender:AnySender }, Callback);
    }

    SaveArrivalRuleObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.SaveArrivalRule, this.SaveArrivalRule.onValidationError);

        var pageUrl = this.Url + "/save-arrival-rule";
        return this._invoke(
            pageUrl,
            "SaveArrivalRule",
            { PrototypeName: oObject.PrototypeName,ExpectedRulesRevision: oObject.ExpectedRulesRevision,Sender: oObject.Sender,Match: oObject.Match,Subject: oObject.Subject,DispatchMessage: oObject.DispatchMessage,ArchiveAfterDispatch: oObject.ArchiveAfterDispatch,AllAccounts: oObject.AllAccounts,AnySender: oObject.AnySender },
            this.SaveArrivalRule,
            Callback
        );
    }

    async SaveArrivalRuleAsync(PrototypeName,ExpectedRulesRevision,Sender,Match,Subject,DispatchMessage,ArchiveAfterDispatch,AllAccounts,AnySender) {
        return await ObjectUtil.Promisify(
            this,
            this.SaveArrivalRule,
            [ PrototypeName,ExpectedRulesRevision,Sender,Match,Subject,DispatchMessage,ArchiveAfterDispatch,AllAccounts,AnySender ]
        );
    }

    async SaveArrivalRuleObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.SaveArrivalRuleObject,
            [ oObject ]
        );
    }

    SaveDispatchOptions(PrototypeName, ExpectedRulesRevision, DispatchMessage, ArchiveAfterDispatch, Callback) {
        return this.SaveDispatchOptionsObject({ PrototypeName:PrototypeName,ExpectedRulesRevision:ExpectedRulesRevision,DispatchMessage:DispatchMessage,ArchiveAfterDispatch:ArchiveAfterDispatch }, Callback);
    }

    SaveDispatchOptionsObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.SaveDispatchOptions, this.SaveDispatchOptions.onValidationError);

        var pageUrl = this.Url + "/save-dispatch-options";
        return this._invoke(
            pageUrl,
            "SaveDispatchOptions",
            { PrototypeName: oObject.PrototypeName,ExpectedRulesRevision: oObject.ExpectedRulesRevision,DispatchMessage: oObject.DispatchMessage,ArchiveAfterDispatch: oObject.ArchiveAfterDispatch },
            this.SaveDispatchOptions,
            Callback
        );
    }

    async SaveDispatchOptionsAsync(PrototypeName,ExpectedRulesRevision,DispatchMessage,ArchiveAfterDispatch) {
        return await ObjectUtil.Promisify(
            this,
            this.SaveDispatchOptions,
            [ PrototypeName,ExpectedRulesRevision,DispatchMessage,ArchiveAfterDispatch ]
        );
    }

    async SaveDispatchOptionsObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.SaveDispatchOptionsObject,
            [ oObject ]
        );
    }

    SaveMailDraft(AccountKey, Request, Callback) {
        return this.SaveMailDraftObject({ AccountKey:AccountKey,Request:Request }, Callback);
    }

    SaveMailDraftObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.SaveMailDraft, this.SaveMailDraft.onValidationError);

        var pageUrl = this.Url + "/save-mail-draft";
        return this._invoke(
            pageUrl,
            "SaveMailDraft",
            { AccountKey: oObject.AccountKey,Request: oObject.Request },
            this.SaveMailDraft,
            Callback
        );
    }

    async SaveMailDraftAsync(AccountKey,Request) {
        return await ObjectUtil.Promisify(
            this,
            this.SaveMailDraft,
            [ AccountKey,Request ]
        );
    }

    async SaveMailDraftObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.SaveMailDraftObject,
            [ oObject ]
        );
    }

    SaveMailState(AccountKey, Request, Callback) {
        return this.SaveMailStateObject({ AccountKey:AccountKey,Request:Request }, Callback);
    }

    SaveMailStateObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.SaveMailState, this.SaveMailState.onValidationError);

        var pageUrl = this.Url + "/save-mail-state";
        return this._invoke(
            pageUrl,
            "SaveMailState",
            { AccountKey: oObject.AccountKey,Request: oObject.Request },
            this.SaveMailState,
            Callback
        );
    }

    async SaveMailStateAsync(AccountKey,Request) {
        return await ObjectUtil.Promisify(
            this,
            this.SaveMailState,
            [ AccountKey,Request ]
        );
    }

    async SaveMailStateObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.SaveMailStateObject,
            [ oObject ]
        );
    }

    SaveRuleNode(PrototypeName, ExpectedRulesRevision, Rule, Outcome, Processor, WorkSession, Anchor, Callback) {
        return this.SaveRuleNodeObject({ PrototypeName:PrototypeName,ExpectedRulesRevision:ExpectedRulesRevision,Rule:Rule,Outcome:Outcome,Processor:Processor,WorkSession:WorkSession,Anchor:Anchor }, Callback);
    }

    SaveRuleNodeObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.SaveRuleNode, this.SaveRuleNode.onValidationError);

        var pageUrl = this.Url + "/save-rule-node";
        return this._invoke(
            pageUrl,
            "SaveRuleNode",
            { PrototypeName: oObject.PrototypeName,ExpectedRulesRevision: oObject.ExpectedRulesRevision,Rule: oObject.Rule,Outcome: oObject.Outcome,Processor: oObject.Processor,WorkSession: oObject.WorkSession,Anchor: oObject.Anchor },
            this.SaveRuleNode,
            Callback
        );
    }

    async SaveRuleNodeAsync(PrototypeName,ExpectedRulesRevision,Rule,Outcome,Processor,WorkSession,Anchor) {
        return await ObjectUtil.Promisify(
            this,
            this.SaveRuleNode,
            [ PrototypeName,ExpectedRulesRevision,Rule,Outcome,Processor,WorkSession,Anchor ]
        );
    }

    async SaveRuleNodeObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.SaveRuleNodeObject,
            [ oObject ]
        );
    }

    SendPreparedEmailReply(PreparedReplyReference, Callback) {
        return this.SendPreparedEmailReplyObject({ PreparedReplyReference:PreparedReplyReference }, Callback);
    }

    SendPreparedEmailReplyObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.SendPreparedEmailReply, this.SendPreparedEmailReply.onValidationError);

        var pageUrl = this.Url + "/send-prepared-email-reply";
        return this._invoke(
            pageUrl,
            "SendPreparedEmailReply",
            { PreparedReplyReference: oObject.PreparedReplyReference },
            this.SendPreparedEmailReply,
            Callback
        );
    }

    async SendPreparedEmailReplyAsync(PreparedReplyReference) {
        return await ObjectUtil.Promisify(
            this,
            this.SendPreparedEmailReply,
            [ PreparedReplyReference ]
        );
    }

    async SendPreparedEmailReplyObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.SendPreparedEmailReplyObject,
            [ oObject ]
        );
    }

    SubmitMailDraft(AccountKey, Request, Callback) {
        return this.SubmitMailDraftObject({ AccountKey:AccountKey,Request:Request }, Callback);
    }

    SubmitMailDraftObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.SubmitMailDraft, this.SubmitMailDraft.onValidationError);

        var pageUrl = this.Url + "/submit-mail-draft";
        return this._invoke(
            pageUrl,
            "SubmitMailDraft",
            { AccountKey: oObject.AccountKey,Request: oObject.Request },
            this.SubmitMailDraft,
            Callback
        );
    }

    async SubmitMailDraftAsync(AccountKey,Request) {
        return await ObjectUtil.Promisify(
            this,
            this.SubmitMailDraft,
            [ AccountKey,Request ]
        );
    }

    async SubmitMailDraftObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.SubmitMailDraftObject,
            [ oObject ]
        );
    }

    TestRules(ObservationKey, Callback) {
        return this.TestRulesObject({ ObservationKey:ObservationKey }, Callback);
    }

    TestRulesObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.TestRules, this.TestRules.onValidationError);

        var pageUrl = this.Url + "/test-rules";
        return this._invoke(
            pageUrl,
            "TestRules",
            { ObservationKey: oObject.ObservationKey },
            this.TestRules,
            Callback
        );
    }

    async TestRulesAsync(ObservationKey) {
        return await ObjectUtil.Promisify(
            this,
            this.TestRules,
            [ ObservationKey ]
        );
    }

    async TestRulesObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.TestRulesObject,
            [ oObject ]
        );
    }

    UploadMailAttachment(AccountKey, Request, Callback) {
        return this.UploadMailAttachmentObject({ AccountKey:AccountKey,Request:Request }, Callback);
    }

    UploadMailAttachmentObject(oObject, Callback) {
        this._validate(oObject, EmailObservationsValidators.UploadMailAttachment, this.UploadMailAttachment.onValidationError);

        var pageUrl = this.Url + "/upload-mail-attachment";
        return this._invoke(
            pageUrl,
            "UploadMailAttachment",
            { AccountKey: oObject.AccountKey,Request: oObject.Request },
            this.UploadMailAttachment,
            Callback
        );
    }

    async UploadMailAttachmentAsync(AccountKey,Request) {
        return await ObjectUtil.Promisify(
            this,
            this.UploadMailAttachment,
            [ AccountKey,Request ]
        );
    }

    async UploadMailAttachmentObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.UploadMailAttachmentObject,
            [ oObject ]
        );
    }




    _invoke(pageUrl, methodName, params, methodConfig, Callback) {
        var initializer = {
            Page: pageUrl,
            Method: methodName,
            Params: params,
            Serialize: methodConfig.Serialize || {},
            onDataReceived: Callback ? function(oRes, iRequestID) { Callback(oRes); } : null,
            onErrorReceived: (Callback && Callback.onErrorReceived ? Callback.onErrorReceived : (methodConfig.onErrorReceived != null ? methodConfig.onErrorReceived : (Page.HandleUnexpectedError ? Page.HandleUnexpectedError : null)))
        };

        if (this.AuthToken) initializer.AuthToken = this.AuthToken;

        if (Callback) {
            JsonMethod.callWithInitializer(initializer);
        } else {
            return JsonMethod.callSync(pageUrl, methodName, params, methodConfig.Serialize || {});
        }
    }
}

var EmailObservationsValidators = {
    

    ArchiveConversation : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            ThreadId : {Validators: [Validators.Text], InvalidMessage: "Invalid ThreadId"} 
    },

    ArchiveOlderEmails : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            BeforeUnixMs : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid BeforeUnixMs"} 
    },

    ClearRule : {
            PrototypeName : {Validators: [Validators.Text], InvalidMessage: "Invalid PrototypeName"} ,
            ExpectedRulesRevision : {Validators: [Validators.Text], InvalidMessage: "Invalid ExpectedRulesRevision"} 
    },

    CreateMailDraft : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            Request : {Validators: [Validators.MakeRequired(Validators.Object)], InvalidMessage: "Invalid Request"} 
    },

    DiscardMailDraft : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            DraftID : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid DraftID"} ,
            DraftVersion : {Validators: [Validators.Text], InvalidMessage: "Invalid DraftVersion"} 
    },

    GetArrivalMatches : {
            PrototypeName : {Validators: [Validators.Text], InvalidMessage: "Invalid PrototypeName"} ,
            ExpectedRulesRevision : {Validators: [Validators.Text], InvalidMessage: "Invalid ExpectedRulesRevision"} ,
            PageToken : {Validators: [Validators.Text], InvalidMessage: "Invalid PageToken"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} 
    },

    GetCombinedDrafts : {
            PageToken : {Validators: [Validators.Text], InvalidMessage: "Invalid PageToken"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} 
    },

    GetCombinedInbox : {
            Search : {Validators: [Validators.Text], InvalidMessage: "Invalid Search"} ,
            UnreadOnly : {Validators: [Validators.MakeRequired(Validators.Boolean)], InvalidMessage: "Invalid UnreadOnly"} ,
            PageToken : {Validators: [Validators.Text], InvalidMessage: "Invalid PageToken"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} 
    },

    GetCombinedSent : {
            Search : {Validators: [Validators.Text], InvalidMessage: "Invalid Search"} ,
            PageToken : {Validators: [Validators.Text], InvalidMessage: "Invalid PageToken"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} 
    },

    GetConversation : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            ThreadId : {Validators: [Validators.Text], InvalidMessage: "Invalid ThreadId"} ,
            SkipRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid SkipRows"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} 
    },

    GetConversationBody : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            ThreadId : {Validators: [Validators.Text], InvalidMessage: "Invalid ThreadId"} ,
            MessageId : {Validators: [Validators.Text], InvalidMessage: "Invalid MessageId"} 
    },

    GetConversations : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            Search : {Validators: [Validators.Text], InvalidMessage: "Invalid Search"} ,
            PageToken : {Validators: [Validators.Text], InvalidMessage: "Invalid PageToken"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} ,
            State : {Validators: [Validators.Text], InvalidMessage: "Invalid State"} 
    },

    GetEmail : {
            ObservationKey : {Validators: [Validators.Text], InvalidMessage: "Invalid ObservationKey"} 
    },

    GetEmailReplySource : {
            ObservationKey : {Validators: [Validators.Text], InvalidMessage: "Invalid ObservationKey"} ,
            ExpectedSourceRevision : {Validators: [Validators.Text], InvalidMessage: "Invalid ExpectedSourceRevision"} 
    },

    GetEmailReplyStatus : {
            PreparedReplyReference : {Validators: [Validators.Text], InvalidMessage: "Invalid PreparedReplyReference"} 
    },

    GetFormattedBody : {
            ObservationKey : {Validators: [Validators.Text], InvalidMessage: "Invalid ObservationKey"} 
    },

    GetInbox : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            State : {Validators: [Validators.Text], InvalidMessage: "Invalid State"} ,
            Search : {Validators: [Validators.Text], InvalidMessage: "Invalid Search"} ,
            SkipRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid SkipRows"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} 
    },

    GetMailAccount : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} 
    },

    GetMailAttachment : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            MessageID : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid MessageID"} ,
            AttachmentID : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid AttachmentID"} 
    },

    GetMailAttachments : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            MessageID : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid MessageID"} ,
            SkipRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid SkipRows"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} 
    },

    GetMailConversation : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            ConversationID : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid ConversationID"} ,
            SkipRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid SkipRows"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} 
    },

    GetMailConversations : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            Search : {Validators: [Validators.Text], InvalidMessage: "Invalid Search"} ,
            FromUtc : {Validators: [Validators.Date], InvalidMessage: "Invalid FromUtc"} ,
            BeforeUtc : {Validators: [Validators.Date], InvalidMessage: "Invalid BeforeUtc"} ,
            SkipRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid SkipRows"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} 
    },

    GetMailDraft : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            DraftID : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid DraftID"} 
    },

    GetMailDrafts : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            SkipRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid SkipRows"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} 
    },

    GetMailFolderConversations : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            Folder : {Validators: [Validators.Text], InvalidMessage: "Invalid Folder"} ,
            Label : {Validators: [Validators.Text], InvalidMessage: "Invalid Label"} ,
            Search : {Validators: [Validators.Text], InvalidMessage: "Invalid Search"} ,
            FromUtc : {Validators: [Validators.Date], InvalidMessage: "Invalid FromUtc"} ,
            BeforeUtc : {Validators: [Validators.Date], InvalidMessage: "Invalid BeforeUtc"} ,
            SkipRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid SkipRows"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} 
    },

    GetMailFolderOverview : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            Folder : {Validators: [Validators.Text], InvalidMessage: "Invalid Folder"} ,
            Label : {Validators: [Validators.Text], InvalidMessage: "Invalid Label"} ,
            Search : {Validators: [Validators.Text], InvalidMessage: "Invalid Search"} ,
            FromUtc : {Validators: [Validators.Date], InvalidMessage: "Invalid FromUtc"} ,
            BeforeUtc : {Validators: [Validators.Date], InvalidMessage: "Invalid BeforeUtc"} ,
            SkipRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid SkipRows"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} ,
            UnreadOnly : {Validators: [Validators.MakeRequired(Validators.Boolean)], InvalidMessage: "Invalid UnreadOnly"} 
    },

    GetMailFolderUnreadCounts : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} 
    },

    GetMailFormattedBody : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            MessageID : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid MessageID"} 
    },

    GetMailMessage : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            MessageID : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid MessageID"} 
    },

    GetMailRecipientSuggestions : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            Search : {Validators: [Validators.Text], InvalidMessage: "Invalid Search"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} 
    },

    GetMailSubmission : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            SubmissionID : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid SubmissionID"} 
    },

    GetPreparedEmailReply : {
            PreparedReplyReference : {Validators: [Validators.Text], InvalidMessage: "Invalid PreparedReplyReference"} 
    },

    GetRecentSessions : {
            Search : {Validators: [Validators.Text], InvalidMessage: "Invalid Search"} ,
            SkipRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid SkipRows"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} 
    },

    GetRuleNode : {
            PrototypeName : {Validators: [Validators.Text], InvalidMessage: "Invalid PrototypeName"} 
    },

    GetRuleNodes : {
            Search : {Validators: [Validators.Text], InvalidMessage: "Invalid Search"} ,
            SkipRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid SkipRows"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} 
    },

    InstallArrivalRule : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            ObservationKey : {Validators: [Validators.Text], InvalidMessage: "Invalid ObservationKey"} ,
            ExpectedSourceRevision : {Validators: [Validators.Text], InvalidMessage: "Invalid ExpectedSourceRevision"} ,
            Match : {Validators: [Validators.Text], InvalidMessage: "Invalid Match"} ,
            Subject : {Validators: [Validators.Text], InvalidMessage: "Invalid Subject"} ,
            Outcome : {Validators: [Validators.Text], InvalidMessage: "Invalid Outcome"} ,
            DispatchMessage : {Validators: [Validators.Text], InvalidMessage: "Invalid DispatchMessage"} ,
            ArchiveAfterDispatch : {Validators: [Validators.MakeRequired(Validators.Boolean)], InvalidMessage: "Invalid ArchiveAfterDispatch"} 
    },

    PrepareConversationMessage : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            ThreadId : {Validators: [Validators.Text], InvalidMessage: "Invalid ThreadId"} ,
            MessageId : {Validators: [Validators.Text], InvalidMessage: "Invalid MessageId"} 
    },

    PrepareEmailReply : {
            ReplySourceReference : {Validators: [Validators.Text], InvalidMessage: "Invalid ReplySourceReference"} ,
            ReplyText : {Validators: [Validators.Text], InvalidMessage: "Invalid ReplyText"} 
    },

    RunArrivalRule : {
            PrototypeName : {Validators: [Validators.Text], InvalidMessage: "Invalid PrototypeName"} ,
            ExpectedRulesRevision : {Validators: [Validators.Text], InvalidMessage: "Invalid ExpectedRulesRevision"} ,
            ObservationKey : {Validators: [Validators.Text], InvalidMessage: "Invalid ObservationKey"} ,
            ExpectedSourceRevision : {Validators: [Validators.Text], InvalidMessage: "Invalid ExpectedSourceRevision"} ,
            ExpectedDecisionRevision : {Validators: [Validators.Text], InvalidMessage: "Invalid ExpectedDecisionRevision"} 
    },

    SaveArrivalRule : {
            PrototypeName : {Validators: [Validators.Text], InvalidMessage: "Invalid PrototypeName"} ,
            ExpectedRulesRevision : {Validators: [Validators.Text], InvalidMessage: "Invalid ExpectedRulesRevision"} ,
            Sender : {Validators: [Validators.Text], InvalidMessage: "Invalid Sender"} ,
            Match : {Validators: [Validators.Text], InvalidMessage: "Invalid Match"} ,
            Subject : {Validators: [Validators.Text], InvalidMessage: "Invalid Subject"} ,
            DispatchMessage : {Validators: [Validators.Text], InvalidMessage: "Invalid DispatchMessage"} ,
            ArchiveAfterDispatch : {Validators: [Validators.MakeRequired(Validators.Boolean)], InvalidMessage: "Invalid ArchiveAfterDispatch"} ,
            AllAccounts : {Validators: [Validators.MakeRequired(Validators.Boolean)], InvalidMessage: "Invalid AllAccounts"} ,
            AnySender : {Validators: [Validators.MakeRequired(Validators.Boolean)], InvalidMessage: "Invalid AnySender"} 
    },

    SaveDispatchOptions : {
            PrototypeName : {Validators: [Validators.Text], InvalidMessage: "Invalid PrototypeName"} ,
            ExpectedRulesRevision : {Validators: [Validators.Text], InvalidMessage: "Invalid ExpectedRulesRevision"} ,
            DispatchMessage : {Validators: [Validators.Text], InvalidMessage: "Invalid DispatchMessage"} ,
            ArchiveAfterDispatch : {Validators: [Validators.MakeRequired(Validators.Boolean)], InvalidMessage: "Invalid ArchiveAfterDispatch"} 
    },

    SaveMailDraft : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            Request : {Validators: [Validators.MakeRequired(Validators.Object)], InvalidMessage: "Invalid Request"} 
    },

    SaveMailState : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            Request : {Validators: [Validators.MakeRequired(Validators.Object)], InvalidMessage: "Invalid Request"} 
    },

    SaveRuleNode : {
            PrototypeName : {Validators: [Validators.Text], InvalidMessage: "Invalid PrototypeName"} ,
            ExpectedRulesRevision : {Validators: [Validators.Text], InvalidMessage: "Invalid ExpectedRulesRevision"} ,
            Rule : {Validators: [Validators.Text], InvalidMessage: "Invalid Rule"} ,
            Outcome : {Validators: [Validators.Text], InvalidMessage: "Invalid Outcome"} ,
            Processor : {Validators: [Validators.Text], InvalidMessage: "Invalid Processor"} ,
            WorkSession : {Validators: [Validators.Text], InvalidMessage: "Invalid WorkSession"} ,
            Anchor : {Validators: [Validators.Text], InvalidMessage: "Invalid Anchor"} 
    },

    SendPreparedEmailReply : {
            PreparedReplyReference : {Validators: [Validators.Text], InvalidMessage: "Invalid PreparedReplyReference"} 
    },

    SubmitMailDraft : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            Request : {Validators: [Validators.MakeRequired(Validators.Object)], InvalidMessage: "Invalid Request"} 
    },

    TestRules : {
            ObservationKey : {Validators: [Validators.Text], InvalidMessage: "Invalid ObservationKey"} 
    },

    UploadMailAttachment : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            Request : {Validators: [Validators.MakeRequired(Validators.Object)], InvalidMessage: "Invalid Request"} 
    }
};

if (typeof EmailObservations === "undefined")
{
	// Create a global instance for backward compatibility with original usage
	var EmailObservations = new EmailObservationsService();
}
    