IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.ROUTINES WHERE Specific_Name = 'GetUsageDashboardSessionRowsSp')
BEGIN
	DROP PROCEDURE GetUsageDashboardSessionRowsSp
END
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[GetUsageDashboardSessionRowsSp]
	@StartUtc [datetime],
	@Provider [nvarchar](255),
	@ModelName [nvarchar](255),
	@Transport [nvarchar](255),
	@SessionID [int]
AS

	SET NOCOUNT ON;

	-- Rank ten sessions across the selected providers/models, not ten session/model combinations.
	-- Aggregate by SessionID first so dbo.Sessions is only joined for the final 10 sessions.
	WITH TopSessions AS
	(
		SELECT TOP 10
			ue.SessionID,
			Provider = CASE WHEN MIN(ISNULL(ue.Provider, '')) = MAX(ISNULL(ue.Provider, '')) THEN MIN(ISNULL(ue.Provider, '')) ELSE '(multiple)' END,
			ModelName = CASE WHEN MIN(ISNULL(ue.ModelName, '')) = MAX(ISNULL(ue.ModelName, '')) THEN MIN(ISNULL(ue.ModelName, '')) ELSE '(multiple)' END,
			Requests = CONVERT(bigint, COUNT_BIG(*)),
			TotalTokens = CONVERT(bigint, ISNULL(SUM(CONVERT(bigint, ue.TotalTokens)), 0)),
			LastUsedUtc = MAX(ue.DateCreated)
		FROM dbo.UsageEvents ue WITH (NOLOCK)
		WHERE ue.UsageOperation = 'completion'
			AND (@StartUtc IS NULL OR ue.DateCreated >= @StartUtc)
			AND (ISNULL(@Provider, '') = '' OR ue.Provider = @Provider)
			AND (ISNULL(@ModelName, '') = '' OR ue.ModelName = @ModelName)
			AND (ISNULL(@Transport, '') = '' OR ue.Transport = @Transport)
			AND (@SessionID IS NULL OR ue.SessionID = @SessionID)
		GROUP BY ue.SessionID
		ORDER BY TotalTokens DESC, Requests DESC, LastUsedUtc DESC, ue.SessionID ASC
	)
	SELECT
		s.SessionID,
		s.SessionKey,
		SessionName = ISNULL(NULLIF(s.SessionName, ''), s.SessionKey),
		t.Provider,
		t.ModelName,
		t.Requests,
		t.TotalTokens,
		t.LastUsedUtc
	FROM TopSessions t
	INNER JOIN dbo.Sessions s WITH (NOLOCK) ON s.SessionID = t.SessionID
	ORDER BY t.TotalTokens DESC, t.Requests DESC, t.LastUsedUtc DESC, s.SessionID ASC

GO
