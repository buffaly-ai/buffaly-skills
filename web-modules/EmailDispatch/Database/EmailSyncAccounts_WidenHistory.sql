-- Run as a single batch on the Email Dispatch database only, before activating the new repository.
-- Preserve grants and object identity. Reject unexpected procedure shapes rather than guessing.
SET XACT_ABORT ON;
SET LOCK_TIMEOUT 10000;
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
BEGIN TRANSACTION;
IF (SELECT COUNT(*) FROM sys.columns WHERE object_id=OBJECT_ID('dbo.EmailSyncAccounts') AND name IN ('HistoryId','BaselineHistoryId') AND is_nullable=1 AND system_type_id=231 AND max_length IN (510,-1)) <> 2
    THROW 50000, 'Unexpected history columns', 1;
IF (SELECT COUNT(*) FROM sys.parameters WHERE object_id IN (OBJECT_ID('dbo.InsertEmailSyncAccountSp'),OBJECT_ID('dbo.UpdateEmailSyncAccountSp')) AND name IN ('@HistoryId','@BaselineHistoryId') AND system_type_id=231 AND max_length IN (510,-1)) <> 4
    THROW 50000, 'Unexpected history parameters', 1;
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id=OBJECT_ID('dbo.EmailSyncAccounts') AND name IN ('HistoryId','BaselineHistoryId') AND max_length=510)
BEGIN
    IF (SELECT COUNT(*) FROM sys.default_constraints WHERE parent_object_id=OBJECT_ID('dbo.EmailSyncAccounts') AND name IN ('DF_EmailSyncAccounts_HistoryId','DF_EmailSyncAccounts_BaselineHistoryId') AND definition='(NULL)') <> 2
        THROW 50000, 'Unexpected history defaults', 1;
    ALTER TABLE dbo.EmailSyncAccounts DROP CONSTRAINT DF_EmailSyncAccounts_HistoryId, DF_EmailSyncAccounts_BaselineHistoryId;
    ALTER TABLE dbo.EmailSyncAccounts ALTER COLUMN HistoryId nvarchar(max) NULL;
    ALTER TABLE dbo.EmailSyncAccounts ALTER COLUMN BaselineHistoryId nvarchar(max) NULL;
    ALTER TABLE dbo.EmailSyncAccounts ADD CONSTRAINT DF_EmailSyncAccounts_HistoryId DEFAULT (NULL) FOR HistoryId,
        CONSTRAINT DF_EmailSyncAccounts_BaselineHistoryId DEFAULT (NULL) FOR BaselineHistoryId;
END;
DECLARE @i int=0, @proc nvarchar(128), @ddl nvarchar(max);
WHILE @i<2
BEGIN
    SET @proc=CASE WHEN @i=0 THEN 'dbo.InsertEmailSyncAccountSp' ELSE 'dbo.UpdateEmailSyncAccountSp' END;
    IF EXISTS (SELECT 1 FROM sys.parameters WHERE object_id=OBJECT_ID(@proc) AND name IN ('@HistoryId','@BaselineHistoryId') AND max_length=510)
    BEGIN
        SET @ddl=OBJECT_DEFINITION(OBJECT_ID(@proc));
        IF @ddl IS NULL OR (@ddl NOT LIKE 'CREATE PROCEDURE %' AND @ddl NOT LIKE 'ALTER PROCEDURE %')
            THROW 50000, 'Unexpected history procedure definition', 1;
        IF @ddl LIKE 'CREATE PROCEDURE %' SET @ddl=STUFF(@ddl,1,6,'ALTER');
        SET @ddl=REPLACE(@ddl,'@HistoryId [nvarchar](255)','@HistoryId [nvarchar](max)');
        SET @ddl=REPLACE(@ddl,'@BaselineHistoryId [nvarchar](255)','@BaselineHistoryId [nvarchar](max)');
        EXEC sys.sp_executesql @ddl;
    END;
    IF (SELECT COUNT(*) FROM sys.parameters WHERE object_id=OBJECT_ID(@proc) AND name IN ('@HistoryId','@BaselineHistoryId') AND max_length=-1) <> 2
        THROW 50000, 'Incomplete history parameter migration', 1;
    SET @i+=1;
END;
IF (SELECT COUNT(*) FROM sys.columns WHERE object_id=OBJECT_ID('dbo.EmailSyncAccounts') AND name IN ('HistoryId','BaselineHistoryId') AND max_length=-1) <> 2
    THROW 50000, 'Incomplete history column migration', 1;
COMMIT TRANSACTION;
