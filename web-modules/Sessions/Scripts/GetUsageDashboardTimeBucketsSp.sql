IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.ROUTINES WHERE Specific_Name = 'GetUsageDashboardTimeBucketsSp')
BEGIN
	DROP PROCEDURE GetUsageDashboardTimeBucketsSp
END
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[GetUsageDashboardTimeBucketsSp]
	@StartUtc [datetime],
	@Provider [nvarchar](255),
	@ModelName [nvarchar](255),
	@Transport [nvarchar](255),
	@SessionID [int],
	@BucketGranularity [nvarchar](32),
	@TimeZoneID [nvarchar](128) = 'UTC'
AS

	SET NOCOUNT ON;

	-- Bucket by the browser's calendar date; convert the local boundary back to UTC for the typed result.
	-- Pre-aggregate by 15-minute UTC slots so AT TIME ZONE runs once per slot rather than once per event row.
	WITH Slots AS
	(
		SELECT
			SlotUtc = DATEADD(minute, (DATEPART(minute, DateCreated) / 15) * 15, DATEADD(hour, DATEDIFF(hour, 0, DateCreated), CONVERT(datetime2, '19000101'))),
			Provider = ISNULL(Provider, ''),
			Requests = COUNT_BIG(*),
			CachedTokens = SUM(CONVERT(bigint, CachedTokens)),
			TotalTokens = SUM(CONVERT(bigint, TotalTokens)),
			LatencySum = SUM(CONVERT(decimal(38, 4), LatencyMs))
		FROM dbo.UsageEvents WITH (NOLOCK)
		WHERE UsageOperation = 'completion'
			AND (@StartUtc IS NULL OR DateCreated >= @StartUtc)
			AND (ISNULL(@Provider, '') = '' OR Provider = @Provider)
			AND (ISNULL(@ModelName, '') = '' OR ModelName = @ModelName)
			AND (ISNULL(@Transport, '') = '' OR Transport = @Transport)
			AND (@SessionID IS NULL OR SessionID = @SessionID)
		GROUP BY DATEADD(minute, (DATEPART(minute, DateCreated) / 15) * 15, DATEADD(hour, DATEDIFF(hour, 0, DateCreated), CONVERT(datetime2, '19000101'))), ISNULL(Provider, '')
	), Bucketed AS
	(
		SELECT
			s.*,
			BucketStartUtc = CASE WHEN @BucketGranularity = 'hour'
				THEN TODATETIMEOFFSET(DATEADD(minute, -DATEPART(tzoffset, local.LocalCreated), DATEADD(hour, DATEDIFF(hour, 0, CONVERT(datetime2, local.LocalCreated)), CONVERT(datetime2, '19000101'))), '+00:00')
				ELSE CONVERT(datetime2, CONVERT(date, local.LocalCreated)) AT TIME ZONE @TimeZoneID AT TIME ZONE 'UTC'
				END
		FROM Slots s
		CROSS APPLY (SELECT LocalCreated = s.SlotUtc AT TIME ZONE 'UTC' AT TIME ZONE @TimeZoneID) local
	)
	SELECT
		BucketStartUtc = CONVERT(datetime, BucketStartUtc),
		Provider,
		Requests = CONVERT(bigint, ISNULL(SUM(Requests), 0)),
		CachedTokens = CONVERT(bigint, ISNULL(SUM(CachedTokens), 0)),
		TotalTokens = CONVERT(bigint, ISNULL(SUM(TotalTokens), 0)),
		AverageLatencyMs = CONVERT(decimal(18, 2), CASE WHEN ISNULL(SUM(Requests), 0) = 0 THEN 0 ELSE SUM(LatencySum) / SUM(Requests) END)
	FROM Bucketed
	GROUP BY BucketStartUtc, Provider
	ORDER BY BucketStartUtc ASC, Provider ASC

GO
