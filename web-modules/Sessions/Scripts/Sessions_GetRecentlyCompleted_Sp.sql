CREATE OR ALTER PROCEDURE dbo.Sessions_GetRecentlyCompleted_Sp
 @Offset int,@EnvironmentUserKey nvarchar(64)=NULL
AS
BEGIN
 SET NOCOUNT ON;
 IF @Offset IS NULL OR @Offset<0 THROW 51000,'Invalid history offset.',1;
 ;WITH Recent AS (
  SELECT x.SessionID,x.MessageID,x.DateCreated,x.TerminalOutcomeState,
   ROW_NUMBER() OVER(PARTITION BY x.SessionID ORDER BY x.DateCreated DESC,x.MessageID DESC) AS rn
  FROM dbo.Messages x JOIN dbo.Turns t ON t.TurnID=x.TurnRowID AND t.SessionID=x.SessionID AND t.TerminalMessageID=x.MessageID
  WHERE x.DateCreated>=DATEADD(hour,-24,SYSUTCDATETIME()) AND x.TerminalOutcomeState IN(N'Completed',N'Failed',N'Cancelled')
 )
 SELECT s.SessionKey,s.SessionName,m.MessageID AS TerminalMessageID,m.DateCreated AS CompletedUtc,m.TerminalOutcomeState,
  s.NeedsAttention,CASE WHEN s.State<>N'Running' AND m.MessageID=latest.TerminalMessageID THEN s.LastNonRunningUtc END AS StopStamp
 FROM Recent m JOIN dbo.Sessions s ON s.SessionID=m.SessionID AND m.rn=1
 CROSS APPLY(SELECT TOP(1) t.TerminalMessageID FROM dbo.Turns t WHERE t.SessionID=s.SessionID ORDER BY t.DisplayOrderAtUtc DESC,t.FirstMessageID DESC) latest
 WHERE s.IsArchived=0 AND s.SidebarShowInNextUpdate=1 AND (@EnvironmentUserKey IS NULL OR s.EnvironmentUserKey=@EnvironmentUserKey)
 ORDER BY m.DateCreated DESC,m.MessageID DESC OFFSET @Offset ROWS FETCH NEXT 50 ROWS ONLY;
END
GO
