SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE OR ALTER PROCEDURE [dbo].[GetUsageDashboardProviderModelRowsSp]
	@StartUtc [datetime],
	@Provider [nvarchar](255),
	@ModelName [nvarchar](255),
	@Transport [nvarchar](255),
	@SessionID [int]
AS

	SET NOCOUNT ON;

	-- Classify existing Claude receipts without rewriting the ledger or counting attempts as rows.
	WITH Receipts AS
	(
		SELECT
			Provider = ISNULL(u.Provider, ''),
			ModelName = ISNULL(u.ModelName, ''),
			Transport = ISNULL(u.Transport, ''),
			u.InputTokens,
			u.OutputTokens,
			u.CachedTokens,
			u.ReasoningTokens,
			u.TotalTokens,
			u.LatencyMs,
			IsClaude = CASE WHEN u.Provider = 'anthropic' AND u.Transport = 'claude_code' THEN 1 ELSE 0 END,
			ClaudeData = CASE WHEN u.Provider = 'anthropic' AND u.Transport = 'claude_code' THEN u.Data END
		FROM dbo.UsageEvents u WITH (NOLOCK)
		WHERE UsageOperation = 'completion'
			AND (@StartUtc IS NULL OR DateCreated >= @StartUtc)
			AND (ISNULL(@Provider, '') = '' OR Provider = @Provider)
			AND (ISNULL(@ModelName, '') = '' OR ModelName = @ModelName)
			AND (ISNULL(@Transport, '') = '' OR Transport = @Transport)
			AND (@SessionID IS NULL OR SessionID = @SessionID)
	), Aggregated AS
	(
		-- Non-Claude rows never inspect Data/OPENJSON; compute directly from ledger numeric columns.
		SELECT
			Provider,
			ModelName,
			Transport,
			OperationKind = 'completion',
			CacheCreationTokens = CONVERT(bigint, NULL),
			Requests = COUNT_BIG(*),
			InputTokens = SUM(CONVERT(bigint, InputTokens)),
			OutputTokens = SUM(CONVERT(bigint, OutputTokens)),
			CachedTokens = SUM(CONVERT(bigint, CachedTokens)),
			ReasoningTokens = SUM(CONVERT(bigint, ReasoningTokens)),
			TotalTokens = SUM(CONVERT(bigint, TotalTokens)),
			LatencySum = SUM(CONVERT(decimal(38, 4), LatencyMs))
		FROM Receipts
		WHERE IsClaude = 0
		GROUP BY Provider, ModelName, Transport
		UNION ALL
		SELECT
			r.Provider,
			r.ModelName,
			r.Transport,
			OperationKind = CASE
				WHEN JSON_VALUE(r.ClaudeData, '$.RawUsage.operation') = 'native_compaction' OR JSON_VALUE(r.ClaudeData, '$.RawUsage.InvocationDiagnostics.Operation') = 'native_compaction' THEN 'native_compaction'
				WHEN JSON_VALUE(r.ClaudeData, '$.RawUsage.cache_creation_input_tokens') IS NOT NULL THEN 'completion'
				ELSE 'unclassified' END,
			CacheCreationTokens = CASE WHEN COUNT_BIG(*) = COUNT_BIG(cw.Val) THEN SUM(cw.Val) END,
			Requests = COUNT_BIG(*),
			InputTokens = SUM(CONVERT(bigint, r.InputTokens)),
			OutputTokens = SUM(CONVERT(bigint, r.OutputTokens)),
			CachedTokens = SUM(CONVERT(bigint, r.CachedTokens)),
			ReasoningTokens = SUM(CONVERT(bigint, r.ReasoningTokens)),
			TotalTokens = SUM(CONVERT(bigint, r.TotalTokens)),
			LatencySum = SUM(CONVERT(decimal(38, 4), r.LatencyMs))
		FROM Receipts r
		CROSS APPLY
		(
			SELECT Val = CASE
				WHEN JSON_VALUE(r.ClaudeData, '$.RawUsage.operation') = 'native_compaction' THEN CONVERT(bigint, JSON_VALUE(r.ClaudeData, '$.RawUsage.delta.cache_creation_tokens'))
				ELSE CONVERT(bigint, JSON_VALUE(r.ClaudeData, '$.RawUsage.cache_creation_input_tokens')) END
		) cw
		WHERE r.IsClaude = 1 AND JSON_QUERY(r.ClaudeData, '$.RawUsage.attempts') IS NULL
		GROUP BY r.Provider, r.ModelName, r.Transport,
			CASE
				WHEN JSON_VALUE(r.ClaudeData, '$.RawUsage.operation') = 'native_compaction' OR JSON_VALUE(r.ClaudeData, '$.RawUsage.InvocationDiagnostics.Operation') = 'native_compaction' THEN 'native_compaction'
				WHEN JSON_VALUE(r.ClaudeData, '$.RawUsage.cache_creation_input_tokens') IS NOT NULL THEN 'completion'
				ELSE 'unclassified' END
		UNION ALL
		SELECT
			r.Provider,
			r.ModelName,
			r.Transport,
			OperationKind = CASE
				WHEN JSON_VALUE(r.ClaudeData, '$.RawUsage.operation') = 'native_compaction' OR JSON_VALUE(r.ClaudeData, '$.RawUsage.InvocationDiagnostics.Operation') = 'native_compaction' THEN 'native_compaction'
				ELSE 'corrective_attempts' END,
			CacheCreationTokens = CASE WHEN COUNT_BIG(*) = COUNT_BIG(ca.Val) THEN SUM(ca.Val) END,
			Requests = COUNT_BIG(*),
			InputTokens = SUM(CONVERT(bigint, r.InputTokens)),
			OutputTokens = SUM(CONVERT(bigint, r.OutputTokens)),
			CachedTokens = SUM(CONVERT(bigint, r.CachedTokens)),
			ReasoningTokens = SUM(CONVERT(bigint, r.ReasoningTokens)),
			TotalTokens = SUM(CONVERT(bigint, r.TotalTokens)),
			LatencySum = SUM(CONVERT(decimal(38, 4), r.LatencyMs))
		FROM Receipts r
		OUTER APPLY
		(
			SELECT CacheCreationTokens = CASE WHEN COUNT_BIG(*) = COUNT_BIG(v.CacheCreationTokens) THEN SUM(v.CacheCreationTokens) END
			FROM OPENJSON(r.ClaudeData, '$.RawUsage.attempts') j
			CROSS APPLY OPENJSON(j.value) WITH (usage nvarchar(max) '$.usage') t
			-- A corrective process can fail before returning a receipt; keep that attempt unknown.
			OUTER APPLY OPENJSON(NULLIF(t.usage, N'')) WITH (CacheCreationTokens bigint '$.cache_creation_input_tokens') v
		) a
		CROSS APPLY
		(
			SELECT Val = CASE
				WHEN JSON_VALUE(r.ClaudeData, '$.RawUsage.operation') = 'native_compaction' THEN CONVERT(bigint, JSON_VALUE(r.ClaudeData, '$.RawUsage.delta.cache_creation_tokens'))
				ELSE a.CacheCreationTokens END
		) ca
		WHERE r.IsClaude = 1 AND JSON_QUERY(r.ClaudeData, '$.RawUsage.attempts') IS NOT NULL
		GROUP BY r.Provider, r.ModelName, r.Transport,
			CASE
				WHEN JSON_VALUE(r.ClaudeData, '$.RawUsage.operation') = 'native_compaction' OR JSON_VALUE(r.ClaudeData, '$.RawUsage.InvocationDiagnostics.Operation') = 'native_compaction' THEN 'native_compaction'
				ELSE 'corrective_attempts' END
	)
	SELECT TOP 100
		Provider,
		ModelName,
		Transport,
		OperationKind,
		CacheCreationTokens = CASE WHEN COUNT_BIG(*) = COUNT_BIG(CacheCreationTokens) THEN SUM(CacheCreationTokens) END,
		Requests = CONVERT(bigint, ISNULL(SUM(Requests), 0)),
		InputTokens = CONVERT(bigint, ISNULL(SUM(InputTokens), 0)),
		OutputTokens = CONVERT(bigint, ISNULL(SUM(OutputTokens), 0)),
		CachedTokens = CONVERT(bigint, ISNULL(SUM(CachedTokens), 0)),
		ReasoningTokens = CONVERT(bigint, ISNULL(SUM(ReasoningTokens), 0)),
		TotalTokens = CONVERT(bigint, ISNULL(SUM(TotalTokens), 0)),
		AverageLatencyMs = CONVERT(decimal(18, 2), CASE WHEN ISNULL(SUM(Requests), 0) = 0 THEN 0 ELSE SUM(LatencySum) / SUM(Requests) END)
	FROM Aggregated
	GROUP BY Provider, ModelName, Transport, OperationKind
	ORDER BY TotalTokens DESC, Requests DESC, Provider ASC, ModelName ASC, Transport ASC, OperationKind ASC

GO
