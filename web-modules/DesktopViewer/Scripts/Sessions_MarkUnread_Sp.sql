CREATE OR ALTER PROCEDURE dbo.Sessions_MarkUnread_Sp
 @SessionKey nvarchar(255),@ObservedStopStamp nvarchar(50),@TerminalMessageID int,@EnvironmentUserKey nvarchar(64)=NULL
AS
BEGIN
 SET NOCOUNT ON;
 UPDATE s SET NeedsAttention=1
 OUTPUT inserted.SessionKey,inserted.NeedsAttention,inserted.LastNonRunningUtc AS StopStamp
 FROM dbo.Sessions s
 CROSS APPLY(SELECT TOP(1) t.TerminalMessageID FROM dbo.Turns t WHERE t.SessionID=s.SessionID ORDER BY t.DisplayOrderAtUtc DESC,t.FirstMessageID DESC) latest
 WHERE s.SessionKey=@SessionKey AND s.IsArchived=0 AND s.SidebarShowInNextUpdate=1 AND s.State<>N'Running'
 AND (@EnvironmentUserKey IS NULL OR s.EnvironmentUserKey=@EnvironmentUserKey) AND latest.TerminalMessageID=@TerminalMessageID
 AND s.LastNonRunningUtc COLLATE Latin1_General_100_BIN2=@ObservedStopStamp COLLATE Latin1_General_100_BIN2
 AND DATALENGTH(s.LastNonRunningUtc)=DATALENGTH(@ObservedStopStamp);
END
GO
