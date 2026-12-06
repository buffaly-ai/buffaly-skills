-- Approved SQL-STD-01 exception: project the saved preference for an already-authorized bounded cohort.
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE dbo.Sessions_GetSidebarMetadataWithWake_Sp @SessionIDsJson nvarchar(max) AS
BEGIN
 SET NOCOUNT ON;
 IF ISJSON(@SessionIDsJson)<>1 THROW 50001,'Expected session identities.',1;
 IF (SELECT COUNT(*) FROM OPENJSON(@SessionIDsJson))>5000 THROW 50001,'Sidebar cohort exceeds bound.',1;
 SELECT s.SessionID,JSON_QUERY(s.Data,'$.SidebarProfile') AS SidebarProfileJson,JSON_QUERY(s.Data,'$.UserState') AS UserStateJson,s.PendingWakeProcessID,p.DueAtUtc AS PendingWakeAtUtc,p.OneTimeState AS PendingWakeState,
 CONVERT(bit,JSON_VALUE(s.Data,'$.UpdatesMuted')) AS UpdatesMuted
 FROM dbo.Sessions s LEFT JOIN dbo.Processes p ON p.ProcessID=s.PendingWakeProcessID WHERE EXISTS(SELECT 1 FROM OPENJSON(@SessionIDsJson) i WHERE s.SessionID=CONVERT(int,i.value));
END
GO
