CREATE OR ALTER PROCEDURE dbo.Messages_AppendTerminalWithAttention_Sp
	@SessionID int,@SequenceNumber int,@Role nvarchar(255),@Content nvarchar(max),@ToolName nvarchar(255),@ToolArguments nvarchar(max),@CallID nvarchar(255),@Data nvarchar(max),@IsCompacted bit,@CompactionEpoch int,@MessageKey nvarchar(255),@TurnID nvarchar(255),@CompactionEpochKey nvarchar(255),@MessageKind nvarchar(255),@TerminalOutcomeState nvarchar(255),@SavedWorkResume bit,@DateCreated datetime=NULL
AS
BEGIN
 SET NOCOUNT ON;
 IF @Role<>N'Lifecycle' OR NULLIF(@TurnID,N'') IS NULL OR @TerminalOutcomeState IS NULL OR @TerminalOutcomeState NOT IN(N'Completed',N'Failed',N'Cancelled')
  THROW 51000,'Expected a terminal lifecycle with a turn key.',1;
 DECLARE @receipt TABLE(MessageID int NOT NULL);
 DECLARE @own bit=CASE WHEN @@TRANCOUNT=0 THEN 1 ELSE 0 END;
 BEGIN TRY
  IF @own=1 BEGIN TRANSACTION;
  INSERT @receipt EXEC dbo.InsertMessageSp @SessionID,@SequenceNumber,@Role,@Content,@ToolName,@ToolArguments,@CallID,@Data,@IsCompacted,@CompactionEpoch,@MessageKey,@TurnID,@CompactionEpochKey,@MessageKind,@TerminalOutcomeState,@SavedWorkResume,@DateCreated;
  IF (SELECT COUNT(*) FROM @receipt)<>1 THROW 51000,'Terminal append did not return one identity.',1;
  -- Historical imports, explicit stops and earlier turns must not change a newer run.
  UPDATE dbo.Sessions SET State=CASE @TerminalOutcomeState WHEN N'Completed' THEN N'Completed' WHEN N'Failed' THEN N'Errored' ELSE N'Stopped' END,
   NeedsAttention=1,LastNonRunningUtc=CONVERT(nvarchar(33),SYSUTCDATETIME(),126)+N'Z',
   ActiveTurnKey=N'',CurrentTurnStartedUtc=N'',EvaluateAdmissionToken=NULL,LastUpdated=GETDATE()
  WHERE SessionID=@SessionID AND State=N'Running' AND ActiveTurnKey=@TurnID;
  IF @own=1 COMMIT;
 END TRY
 BEGIN CATCH
  IF @own=1 AND XACT_STATE()<>0 ROLLBACK;
  THROW;
 END CATCH
 SELECT MessageID FROM @receipt;
END
GO
