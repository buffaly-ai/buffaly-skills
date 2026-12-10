
    	    	
var EmailSyncAccountsValidatorsFields = {
	
		ExpectedSourceRevision : {Validators : [Validators.String], InvalidMessage: "Invalid ExpectedSourceRevision. " + ValidatorDescriptions.Length(1, 255) },
		Email : {Validators : [Validators.String], InvalidMessage: "Invalid Email. " + ValidatorDescriptions.Length(1, 255) },
		ObservationKey : {Validators : [Validators.String], InvalidMessage: "Invalid ObservationKey. " + ValidatorDescriptions.Length(1, 255) },
		SkipRows : {Validators : [Validators.Integer], InvalidMessage: "Invalid SkipRows. " + ValidatorDescriptions.Integer() },
		Password : {Validators : [Validators.String], InvalidMessage: "Invalid Password. " + ValidatorDescriptions.Length(1, 255) },
		Search : {Validators : [Validators.String], InvalidMessage: "Invalid Search. " + ValidatorDescriptions.Length(1, 255) },
		AccountKey : {Validators : [Validators.String], InvalidMessage: "Invalid Account key. " + ValidatorDescriptions.Length(1, 255) },
		Sender : {Validators : [Validators.String], InvalidMessage: "Invalid Sender. " + ValidatorDescriptions.Length(1, 255) },
		NumRows : {Validators : [Validators.Integer], InvalidMessage: "Invalid NumRows. " + ValidatorDescriptions.Integer() }	
}
		
class EmailSyncAccountsService {
    constructor({ baseUrl = "/api/buffaly.emaildispatch/email-sync-accounts", authToken = null } = {}) {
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


    ConnectGoogle(AccountKey, Callback) {
        return this.ConnectGoogleObject({ AccountKey:AccountKey }, Callback);
    }

    ConnectGoogleObject(oObject, Callback) {
        this._validate(oObject, EmailSyncAccountsValidators.ConnectGoogle, this.ConnectGoogle.onValidationError);

        var pageUrl = this.Url + "/connect-google";
        return this._invoke(
            pageUrl,
            "ConnectGoogle",
            { AccountKey: oObject.AccountKey },
            this.ConnectGoogle,
            Callback
        );
    }

    async ConnectGoogleAsync(AccountKey) {
        return await ObjectUtil.Promisify(
            this,
            this.ConnectGoogle,
            [ AccountKey ]
        );
    }

    async ConnectGoogleObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.ConnectGoogleObject,
            [ oObject ]
        );
    }

    ConnectIfMail(Email, Password, Callback) {
        return this.ConnectIfMailObject({ Email:Email,Password:Password }, Callback);
    }

    ConnectIfMailObject(oObject, Callback) {
        this._validate(oObject, EmailSyncAccountsValidators.ConnectIfMail, this.ConnectIfMail.onValidationError);

        var pageUrl = this.Url + "/connect-if-mail";
        return this._invoke(
            pageUrl,
            "ConnectIfMail",
            { Email: oObject.Email,Password: oObject.Password },
            this.ConnectIfMail,
            Callback
        );
    }

    async ConnectIfMailAsync(Email,Password) {
        return await ObjectUtil.Promisify(
            this,
            this.ConnectIfMail,
            [ Email,Password ]
        );
    }

    async ConnectIfMailObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.ConnectIfMailObject,
            [ oObject ]
        );
    }

    DisconnectAccount(AccountKey, Callback) {
        return this.DisconnectAccountObject({ AccountKey:AccountKey }, Callback);
    }

    DisconnectAccountObject(oObject, Callback) {
        this._validate(oObject, EmailSyncAccountsValidators.DisconnectAccount, this.DisconnectAccount.onValidationError);

        var pageUrl = this.Url + "/disconnect-account";
        return this._invoke(
            pageUrl,
            "DisconnectAccount",
            { AccountKey: oObject.AccountKey },
            this.DisconnectAccount,
            Callback
        );
    }

    async DisconnectAccountAsync(AccountKey) {
        return await ObjectUtil.Promisify(
            this,
            this.DisconnectAccount,
            [ AccountKey ]
        );
    }

    async DisconnectAccountObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.DisconnectAccountObject,
            [ oObject ]
        );
    }

    GetAccountPage(Search, SkipRows, NumRows, Callback) {
        return this.GetAccountPageObject({ Search:Search,SkipRows:SkipRows,NumRows:NumRows }, Callback);
    }

    GetAccountPageObject(oObject, Callback) {
        this._validate(oObject, EmailSyncAccountsValidators.GetAccountPage, this.GetAccountPage.onValidationError);

        var pageUrl = this.Url + "/get-account-page";
        return this._invoke(
            pageUrl,
            "GetAccountPage",
            { Search: oObject.Search,SkipRows: oObject.SkipRows,NumRows: oObject.NumRows },
            this.GetAccountPage,
            Callback
        );
    }

    async GetAccountPageAsync(Search,SkipRows,NumRows) {
        return await ObjectUtil.Promisify(
            this,
            this.GetAccountPage,
            [ Search,SkipRows,NumRows ]
        );
    }

    async GetAccountPageObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetAccountPageObject,
            [ oObject ]
        );
    }

    GetAccounts(Callback) {
        return this.GetAccountsObject({  }, Callback);
    }

    GetAccountsObject(oObject, Callback) {
        this._validate(oObject, EmailSyncAccountsValidators.GetAccounts, this.GetAccounts.onValidationError);

        var pageUrl = this.Url + "/get-accounts";
        return this._invoke(
            pageUrl,
            "GetAccounts",
            {  },
            this.GetAccounts,
            Callback
        );
    }

    async GetAccountsAsync() {
        return await ObjectUtil.Promisify(
            this,
            this.GetAccounts,
            [  ]
        );
    }

    async GetAccountsObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetAccountsObject,
            [ oObject ]
        );
    }

    GetConnectionOptions(Callback) {
        return this.GetConnectionOptionsObject({  }, Callback);
    }

    GetConnectionOptionsObject(oObject, Callback) {
        this._validate(oObject, EmailSyncAccountsValidators.GetConnectionOptions, this.GetConnectionOptions.onValidationError);

        var pageUrl = this.Url + "/get-connection-options";
        return this._invoke(
            pageUrl,
            "GetConnectionOptions",
            {  },
            this.GetConnectionOptions,
            Callback
        );
    }

    async GetConnectionOptionsAsync() {
        return await ObjectUtil.Promisify(
            this,
            this.GetConnectionOptions,
            [  ]
        );
    }

    async GetConnectionOptionsObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetConnectionOptionsObject,
            [ oObject ]
        );
    }

    GetIgnoredSenders(AccountKey, Search, SkipRows, NumRows, Callback) {
        return this.GetIgnoredSendersObject({ AccountKey:AccountKey,Search:Search,SkipRows:SkipRows,NumRows:NumRows }, Callback);
    }

    GetIgnoredSendersObject(oObject, Callback) {
        this._validate(oObject, EmailSyncAccountsValidators.GetIgnoredSenders, this.GetIgnoredSenders.onValidationError);

        var pageUrl = this.Url + "/get-ignored-senders";
        return this._invoke(
            pageUrl,
            "GetIgnoredSenders",
            { AccountKey: oObject.AccountKey,Search: oObject.Search,SkipRows: oObject.SkipRows,NumRows: oObject.NumRows },
            this.GetIgnoredSenders,
            Callback
        );
    }

    async GetIgnoredSendersAsync(AccountKey,Search,SkipRows,NumRows) {
        return await ObjectUtil.Promisify(
            this,
            this.GetIgnoredSenders,
            [ AccountKey,Search,SkipRows,NumRows ]
        );
    }

    async GetIgnoredSendersObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetIgnoredSendersObject,
            [ oObject ]
        );
    }

    GetMailboxSummaries(Callback) {
        return this.GetMailboxSummariesObject({  }, Callback);
    }

    GetMailboxSummariesObject(oObject, Callback) {
        this._validate(oObject, EmailSyncAccountsValidators.GetMailboxSummaries, this.GetMailboxSummaries.onValidationError);

        var pageUrl = this.Url + "/get-mailbox-summaries";
        return this._invoke(
            pageUrl,
            "GetMailboxSummaries",
            {  },
            this.GetMailboxSummaries,
            Callback
        );
    }

    async GetMailboxSummariesAsync() {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailboxSummaries,
            [  ]
        );
    }

    async GetMailboxSummariesObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.GetMailboxSummariesObject,
            [ oObject ]
        );
    }

    IgnoreEmailSender(AccountKey, ObservationKey, ExpectedSourceRevision, Callback) {
        return this.IgnoreEmailSenderObject({ AccountKey:AccountKey,ObservationKey:ObservationKey,ExpectedSourceRevision:ExpectedSourceRevision }, Callback);
    }

    IgnoreEmailSenderObject(oObject, Callback) {
        this._validate(oObject, EmailSyncAccountsValidators.IgnoreEmailSender, this.IgnoreEmailSender.onValidationError);

        var pageUrl = this.Url + "/ignore-email-sender";
        return this._invoke(
            pageUrl,
            "IgnoreEmailSender",
            { AccountKey: oObject.AccountKey,ObservationKey: oObject.ObservationKey,ExpectedSourceRevision: oObject.ExpectedSourceRevision },
            this.IgnoreEmailSender,
            Callback
        );
    }

    async IgnoreEmailSenderAsync(AccountKey,ObservationKey,ExpectedSourceRevision) {
        return await ObjectUtil.Promisify(
            this,
            this.IgnoreEmailSender,
            [ AccountKey,ObservationKey,ExpectedSourceRevision ]
        );
    }

    async IgnoreEmailSenderObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.IgnoreEmailSenderObject,
            [ oObject ]
        );
    }

    IgnoreSender(AccountKey, Sender, Callback) {
        return this.IgnoreSenderObject({ AccountKey:AccountKey,Sender:Sender }, Callback);
    }

    IgnoreSenderObject(oObject, Callback) {
        this._validate(oObject, EmailSyncAccountsValidators.IgnoreSender, this.IgnoreSender.onValidationError);

        var pageUrl = this.Url + "/ignore-sender";
        return this._invoke(
            pageUrl,
            "IgnoreSender",
            { AccountKey: oObject.AccountKey,Sender: oObject.Sender },
            this.IgnoreSender,
            Callback
        );
    }

    async IgnoreSenderAsync(AccountKey,Sender) {
        return await ObjectUtil.Promisify(
            this,
            this.IgnoreSender,
            [ AccountKey,Sender ]
        );
    }

    async IgnoreSenderObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.IgnoreSenderObject,
            [ oObject ]
        );
    }

    RebuildIfMailHistory(AccountKey, Callback) {
        return this.RebuildIfMailHistoryObject({ AccountKey:AccountKey }, Callback);
    }

    RebuildIfMailHistoryObject(oObject, Callback) {
        this._validate(oObject, EmailSyncAccountsValidators.RebuildIfMailHistory, this.RebuildIfMailHistory.onValidationError);

        var pageUrl = this.Url + "/rebuild-if-mail-history";
        return this._invoke(
            pageUrl,
            "RebuildIfMailHistory",
            { AccountKey: oObject.AccountKey },
            this.RebuildIfMailHistory,
            Callback
        );
    }

    async RebuildIfMailHistoryAsync(AccountKey) {
        return await ObjectUtil.Promisify(
            this,
            this.RebuildIfMailHistory,
            [ AccountKey ]
        );
    }

    async RebuildIfMailHistoryObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.RebuildIfMailHistoryObject,
            [ oObject ]
        );
    }

    ReconnectIfMail(AccountKey, Email, Password, Callback) {
        return this.ReconnectIfMailObject({ AccountKey:AccountKey,Email:Email,Password:Password }, Callback);
    }

    ReconnectIfMailObject(oObject, Callback) {
        this._validate(oObject, EmailSyncAccountsValidators.ReconnectIfMail, this.ReconnectIfMail.onValidationError);

        var pageUrl = this.Url + "/reconnect-if-mail";
        return this._invoke(
            pageUrl,
            "ReconnectIfMail",
            { AccountKey: oObject.AccountKey,Email: oObject.Email,Password: oObject.Password },
            this.ReconnectIfMail,
            Callback
        );
    }

    async ReconnectIfMailAsync(AccountKey,Email,Password) {
        return await ObjectUtil.Promisify(
            this,
            this.ReconnectIfMail,
            [ AccountKey,Email,Password ]
        );
    }

    async ReconnectIfMailObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.ReconnectIfMailObject,
            [ oObject ]
        );
    }

    RestoreSender(AccountKey, Sender, Callback) {
        return this.RestoreSenderObject({ AccountKey:AccountKey,Sender:Sender }, Callback);
    }

    RestoreSenderObject(oObject, Callback) {
        this._validate(oObject, EmailSyncAccountsValidators.RestoreSender, this.RestoreSender.onValidationError);

        var pageUrl = this.Url + "/restore-sender";
        return this._invoke(
            pageUrl,
            "RestoreSender",
            { AccountKey: oObject.AccountKey,Sender: oObject.Sender },
            this.RestoreSender,
            Callback
        );
    }

    async RestoreSenderAsync(AccountKey,Sender) {
        return await ObjectUtil.Promisify(
            this,
            this.RestoreSender,
            [ AccountKey,Sender ]
        );
    }

    async RestoreSenderObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.RestoreSenderObject,
            [ oObject ]
        );
    }

    Synchronize(AccountKey, Callback) {
        return this.SynchronizeObject({ AccountKey:AccountKey }, Callback);
    }

    SynchronizeObject(oObject, Callback) {
        this._validate(oObject, EmailSyncAccountsValidators.Synchronize, this.Synchronize.onValidationError);

        var pageUrl = this.Url + "/synchronize";
        return this._invoke(
            pageUrl,
            "Synchronize",
            { AccountKey: oObject.AccountKey },
            this.Synchronize,
            Callback
        );
    }

    async SynchronizeAsync(AccountKey) {
        return await ObjectUtil.Promisify(
            this,
            this.Synchronize,
            [ AccountKey ]
        );
    }

    async SynchronizeObjectAsync(oObject) {
        return await ObjectUtil.Promisify(
            this,
            this.SynchronizeObject,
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

var EmailSyncAccountsValidators = {
    

    ConnectGoogle : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} 
    },

    ConnectIfMail : {
            Email : {Validators: [Validators.Text], InvalidMessage: "Invalid Email"} ,
            Password : {Validators: [Validators.Text], InvalidMessage: "Invalid Password"} 
    },

    DisconnectAccount : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} 
    },

    GetAccountPage : {
            Search : {Validators: [Validators.Text], InvalidMessage: "Invalid Search"} ,
            SkipRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid SkipRows"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} 
    },

    GetAccounts : {
    },

    GetConnectionOptions : {
    },

    GetIgnoredSenders : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            Search : {Validators: [Validators.Text], InvalidMessage: "Invalid Search"} ,
            SkipRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid SkipRows"} ,
            NumRows : {Validators: [Validators.MakeRequired(Validators.Integer)], InvalidMessage: "Invalid NumRows"} 
    },

    GetMailboxSummaries : {
    },

    IgnoreEmailSender : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            ObservationKey : {Validators: [Validators.Text], InvalidMessage: "Invalid ObservationKey"} ,
            ExpectedSourceRevision : {Validators: [Validators.Text], InvalidMessage: "Invalid ExpectedSourceRevision"} 
    },

    IgnoreSender : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            Sender : {Validators: [Validators.Text], InvalidMessage: "Invalid Sender"} 
    },

    RebuildIfMailHistory : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} 
    },

    ReconnectIfMail : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            Email : {Validators: [Validators.Text], InvalidMessage: "Invalid Email"} ,
            Password : {Validators: [Validators.Text], InvalidMessage: "Invalid Password"} 
    },

    RestoreSender : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} ,
            Sender : {Validators: [Validators.Text], InvalidMessage: "Invalid Sender"} 
    },

    Synchronize : {
            AccountKey : {Validators: [Validators.Text], InvalidMessage: "Invalid AccountKey"} 
    }
};

if (typeof EmailSyncAccounts === "undefined")
{
	// Create a global instance for backward compatibility with original usage
	var EmailSyncAccounts = new EmailSyncAccountsService();
}
    