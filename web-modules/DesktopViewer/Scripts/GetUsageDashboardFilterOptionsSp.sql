IF EXISTS (SELECT * FROM INFORMATION_SCHEMA.ROUTINES WHERE Specific_Name = 'GetUsageDashboardFilterOptionsSp')
BEGIN
	DROP PROCEDURE GetUsageDashboardFilterOptionsSp
END
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[GetUsageDashboardFilterOptionsSp]
	@StartUtc [datetime],
	@Provider [nvarchar](255),
	@ModelName [nvarchar](255),
	@Transport [nvarchar](255),
	@SessionID [int]
AS

	SET NOCOUNT ON

	-- Scan dbo.UsageEvents once for distinct facet combinations that pass at least 3 of the 4 cross-filters.
	SELECT
		Provider = ISNULL(Provider, ''),
		ModelName = ISNULL(ModelName, ''),
		Transport = ISNULL(Transport, ''),
		SessionID
	INTO #FilterFacetCombos
	FROM dbo.UsageEvents WITH (NOLOCK)
	WHERE UsageOperation = 'completion'
		AND (@StartUtc IS NULL OR DateCreated >= @StartUtc)
		AND (
			CASE WHEN ISNULL(@Provider, '') = '' OR Provider = @Provider THEN 1 ELSE 0 END
			+ CASE WHEN ISNULL(@ModelName, '') = '' OR ModelName = @ModelName THEN 1 ELSE 0 END
			+ CASE WHEN ISNULL(@Transport, '') = '' OR Transport = @Transport THEN 1 ELSE 0 END
			+ CASE WHEN @SessionID IS NULL OR SessionID = @SessionID THEN 1 ELSE 0 END
		) >= 3
	GROUP BY ISNULL(Provider, ''), ISNULL(ModelName, ''), ISNULL(Transport, ''), SessionID

	SELECT DISTINCT Provider
	FROM #FilterFacetCombos
	WHERE Provider <> ''
		AND (ISNULL(@ModelName, '') = '' OR ModelName = @ModelName)
		AND (ISNULL(@Transport, '') = '' OR Transport = @Transport)
		AND (@SessionID IS NULL OR SessionID = @SessionID)
	ORDER BY Provider ASC

	SELECT DISTINCT ModelName
	FROM #FilterFacetCombos
	WHERE ModelName <> ''
		AND (ISNULL(@Provider, '') = '' OR Provider = @Provider)
		AND (ISNULL(@Transport, '') = '' OR Transport = @Transport)
		AND (@SessionID IS NULL OR SessionID = @SessionID)
	ORDER BY ModelName ASC

	SELECT DISTINCT Transport
	FROM #FilterFacetCombos
	WHERE Transport <> ''
		AND (ISNULL(@Provider, '') = '' OR Provider = @Provider)
		AND (ISNULL(@ModelName, '') = '' OR ModelName = @ModelName)
		AND (@SessionID IS NULL OR SessionID = @SessionID)
	ORDER BY Transport ASC

	SELECT
		s.SessionID,
		s.SessionKey,
		SessionName = ISNULL(NULLIF(s.SessionName, ''), s.SessionKey)
	FROM
	(
		SELECT DISTINCT SessionID
		FROM #FilterFacetCombos
		WHERE (ISNULL(@Provider, '') = '' OR Provider = @Provider)
			AND (ISNULL(@ModelName, '') = '' OR ModelName = @ModelName)
			AND (ISNULL(@Transport, '') = '' OR Transport = @Transport)
	) d
	INNER JOIN dbo.Sessions s WITH (NOLOCK) ON s.SessionID = d.SessionID
	ORDER BY SessionName ASC, s.SessionKey ASC

GO
