(function () {
	"use strict";

	var state = {
		Range: "day",
		TimeZoneID: Intl.DateTimeFormat().resolvedOptions().timeZone,
		Provider: "",
		ModelName: "",
		Transport: "",
		SessionID: ""
	};
	var lastResponse = null;
	var hiddenProviders = {};
	var providerSort = {
		Key: "TotalTokens",
		Desc: true
	};
	var lazyGraphs = {
		cache: false,
		requests: false,
		latency: false
	};

	var palette = ["#2563eb", "#16a34a", "#9333ea", "#d97706", "#0f766e", "#be123c", "#475569", "#0891b2", "#ca8a04"];

	// Assigns colors from the series label instead of local chart position so a provider/model keeps one meaning across the whole page.
	function getSeriesColor(label, fallbackIndex) {
		var key = normalizeSeriesColorKey(label);
		var reserved = getReservedSeriesColor(key);
		if (reserved) {
			return reserved;
		}
		var hash = 0;
		for (var index = 0; index < key.length; index++) {
			hash = ((hash << 5) - hash) + key.charCodeAt(index);
			hash |= 0;
		}
		var paletteIndex = key.length === 0 && Number.isFinite(fallbackIndex) ? fallbackIndex : Math.abs(hash);
		return palette[paletteIndex % palette.length];
	}

	function normalizeSeriesColorKey(label) {
		return String(label || "").toLowerCase().replace(/[^a-z0-9.]+/g, " ").trim();
	}

	function getReservedSeriesColor(key) {
		if (key.indexOf("not cached") >= 0) {
			return "#cbd5e1";
		}
		if (key.indexOf("cached") >= 0) {
			return "#0f766e";
		}
		if (key.indexOf("openai") >= 0 || key.indexOf("gpt ") >= 0 || key.indexOf("gpt-") >= 0 || key.indexOf("gpt.") >= 0) {
			return "#2563eb";
		}
		if (key.indexOf("ollama") >= 0 || key.indexOf("glm") >= 0) {
			return "#16a34a";
		}
		if (key.indexOf("anthropic") >= 0 || key.indexOf("claude") >= 0) {
			return "#d97706";
		}
		if (key.indexOf("xai") >= 0 || key.indexOf("grok") >= 0) {
			return "#be123c";
		}
		if (key.indexOf("gemini") >= 0 || key.indexOf("google") >= 0) {
			return "#9333ea";
		}
		return "";
	}

	function initialize() {
		ensureDynamicDashboardStyles();
		applyUrlState();
		updateResetFiltersState();
		document.querySelectorAll("[data-range]").forEach(function (button) {
			button.addEventListener("click", function () {
				state.Range = button.getAttribute("data-range");
			document.querySelectorAll("[data-range]").forEach(function (rangeButton) {
				rangeButton.classList.toggle("active", rangeButton === button);
			});
			hiddenProviders = {};
			resetLazyGraphs();
			loadDashboard();
		});
	});

		document.querySelectorAll("[data-filter]").forEach(function (select) {
			select.addEventListener("change", function () {
			var field = select.getAttribute("data-filter");
			state[field] = select.value;
			hiddenProviders = {};
			updateResetFiltersState();
			resetLazyGraphs();
			loadDashboard();
		});
	});

	var resetButton = document.querySelector("[data-reset-filters]");
	if (resetButton && typeof resetButton.addEventListener === "function") {
		resetButton.addEventListener("click", resetFilters);
	}

	getLazyGraphPanel();
	document.querySelectorAll("[data-lazy-graph]").forEach(function (button) {
		button.addEventListener("click", function () {
			var graph = button.getAttribute("data-lazy-graph");
			lazyGraphs[graph] = !lazyGraphs[graph];
			if (button.classList && typeof button.classList.toggle === "function") {
				button.classList.toggle("active", lazyGraphs[graph]);
			}
			renderLazyGraphs();
		});
	});

	bindProviderSorting();
	bindSessionRowFiltering();
	loadDashboard();
}

	async function loadDashboard() {
		setLoading(true);
		syncUrlState();
		updateResetFiltersState();
		// Navigation carries only the range/session filters supported by the independent message report.
		var reportParams = new URLSearchParams({ range: state.Range, timeZoneID: state.TimeZoneID });
		if (state.SessionID !== "") reportParams.set("sessionID", state.SessionID);
		document.querySelector("[data-tool-eviction-report]").href = "/usage/tool-eviction?" + reportParams.toString();
		try {
			var response = await fetch(buildUrl(), { headers: { "Accept": "application/json" } });
			var payload = await response.json();
			if (!response.ok) {
				clearDashboardData();
				renderWarning(payload.Error || (payload.Warnings && payload.Warnings.join(" ")) || "Usage dashboard query failed.");
				return;
			}
			renderDashboard(payload);
		}
		catch (err) {
			clearDashboardData();
			Page.HandleUnexpectedError(err);
			renderWarning("Usage dashboard query failed.");
		}
		finally {
			setLoading(false);
		}
	}

	function buildUrl() {
		var params = new URLSearchParams();
		params.set("range", state.Range);
		params.set("timeZoneId", state.TimeZoneID);
		params.set("provider", state.Provider);
		params.set("modelName", state.ModelName);
		params.set("transport", state.Transport);
		params.set("sessionId", state.SessionID);
		return "/api/sessions/usage-dashboard/query?" + params.toString();
	}

	function renderDashboard(response) {
		lastResponse = response;
		renderWarning(response.Warnings && response.Warnings.length > 0 ? response.Warnings.join(" ") : "");
		renderFilters(response.Filters);
		renderSummary(response.Summary);
		renderAggregatePies(response.Summary, response.ProviderModelRows);
		renderLazyGraphs();
		renderChart(response.TimeBuckets);
		renderDailyRows(response.TimeBuckets);
		renderProviderRows(response.ProviderModelRows);
		renderSessionRows(response.SessionRows);
	}

	function renderFilters(filters) {
		populateSelect("usage-provider", filters.Providers || [], state.Provider, "All providers", function (value) { return value; });
		populateSelect("usage-model", filters.Models || [], state.ModelName, "All models", function (value) { return value; });
		populateSelect("usage-transport", filters.Transports || [], state.Transport, "All transports", function (value) { return value; });
		populateSelect("usage-session", filters.Sessions || [], state.SessionID, "All sessions", function (row) { return row.SessionName || row.SessionKey; }, function (row) { return String(row.SessionID); });
	}

	function populateSelect(id, rows, selectedValue, emptyText, getText, getValue) {
		var select = document.getElementById(id);
		if (!select) {
			return;
		}
		var valueGetter = getValue || function (value) { return value; };
		select.innerHTML = "";
		select.appendChild(createOption("", emptyText, selectedValue === ""));
		rows.forEach(function (row) {
			var value = valueGetter(row);
			select.appendChild(createOption(value, getText(row), String(selectedValue) === String(value)));
		});
		if (![...select.options].some(function (option) { return option.selected; })) {
			select.value = "";
		}
	}

	function createOption(value, text, selected) {
		var option = document.createElement("option");
		option.value = value;
		option.textContent = text;
		option.selected = selected;
		return option;
	}

	function renderSummary(summary) {
		var total = Number(summary.TotalTokens || 0);
		var input = Number(summary.InputTokens || 0);
		var output = Number(summary.OutputTokens || 0);
		var cached = Number(summary.CachedTokens || 0);
		var reasoning = Number(summary.ReasoningTokens || 0);
		var requests = Number(summary.Requests || 0);
		var latency = Number(summary.AverageLatencyMs || 0);
		var cards = [
			["Total tokens", summary.TotalTokens, "", requests > 0 ? formatNumber(requests) + " requests" : ""],
			["Input tokens", summary.InputTokens, "", total > 0 && input > 0 ? "<strong>" + formatPercent(input / total * 100) + "</strong> of total tokens" : ""],
			["Output tokens", summary.OutputTokens, "", total > 0 && summary.OutputTokens != null ? "<strong>" + formatPercent(output / total * 100) + "</strong> of total tokens" : ""],
			["Cached tokens", summary.CachedTokens, "", input > 0 && summary.CachedTokens != null ? "<strong>" + formatPercent(cached / input * 100) + "</strong> of input tokens" : ""],
			["Reasoning tokens", summary.ReasoningTokens, "", output > 0 && summary.ReasoningTokens != null ? "<strong>" + formatPercent(reasoning / output * 100) + "</strong> of output tokens" : ""],
			["Requests", summary.Requests, "", requests > 0 ? "Completion requests" : ""],
			["Avg tokens / request", summary.AverageTokensPerRequest, "", requests > 0 ? "Input + output per call" : ""],
			["Avg latency", summary.AverageLatencyMs, "latency", latency >= 1000 ? formatNumber(latency / 1000) + " sec weighted callout" : (latency > 0 ? "Weighted callout latency" : "")]
		];
		var container = document.querySelector("[data-summary-cards]");
		container.innerHTML = cards.map(function (card) {
			var value = card[2] === "latency" ? formatMilliseconds(card[1]) : formatNumber(card[1]);
			var subHtml = card[3] ? "<div class=\"usage-kpi-sub\">" + card[3] + "</div>" : "";
			return "<div class=\"col-md-6 col-xl-3\"><div class=\"usage-card\"><div class=\"usage-label\">" + escapeHtml(card[0]) + "</div><div class=\"usage-value\">" + escapeHtml(value) + "</div>" + subHtml + "</div></div>";
		}).join("");
	}

	function renderAggregatePies(summary, providerRows) {
		var container = getAggregatePieContainer();
		if (!container) {
			return;
		}
		var rows = providerRows || [];
		var providerSlices = capPieSlices(aggregateSlices(rows, function (row) { return row.Provider || "(unknown)"; }), 6, "providers");
		var modelSlices = capPieSlices(aggregateSlices(rows, function (row) { return row.ModelName || "(unknown)"; }), 5, "models");
		var totalTokens = Number(summary && summary.TotalTokens ? summary.TotalTokens : 0);
		var cachedTokens = Number(summary && summary.CachedTokens ? summary.CachedTokens : 0);
		var cacheSlices = totalTokens > 0
			? [{ Label: "Cached", Value: Math.max(0, cachedTokens) }, { Label: "Not cached", Value: Math.max(0, totalTokens - cachedTokens) }]
			: [];
		container.innerHTML = [
			renderPieCard("Provider share", "Total tokens by provider", providerSlices, null, "tokens"),
			renderPieCard("Model share", "Total tokens by model", modelSlices, null, "tokens"),
			renderPieCard("Cached share", "Cached tokens vs all selected tokens", cacheSlices, ["#0f766e", "#cbd5e1"], "tokens")
		].join("");
	}

	function getAggregatePieContainer() {
		var container = document.querySelector("[data-aggregate-pies]");
		if (container) {
			return container;
		}
		var summary = document.querySelector("[data-summary-cards]");
		if (!summary || !summary.parentElement) {
			return null;
		}
		container = document.createElement("div");
		container.className = "usage-pie-grid mb-4";
		container.setAttribute("data-aggregate-pies", "");
		summary.parentElement.insertBefore(container, summary.nextSibling);
		return container;
	}

	function aggregateSlices(rows, getLabel) {
		var totals = {};
		rows.forEach(function (row) {
			var label = getLabel(row);
			totals[label] = (totals[label] || 0) + Number(row.TotalTokens || 0);
		});
		return Object.keys(totals).map(function (label) {
			return { Label: label, Value: totals[label] };
		}).filter(function (slice) {
			return slice.Value > 0;
		}).sort(function (a, b) {
			return b.Value - a.Value;
		});
	}

	function renderPieCard(title, subtitle, slices, colors, unitLabel) {
		if (!slices || slices.length === 0) {
			return "<div class=\"usage-pie-card\"><h4 class=\"mb-1\">" + escapeHtml(title) + "</h4><div class=\"text-muted\">" + escapeHtml(subtitle) + "</div><div class=\"usage-empty\">No usage for this selection. Choose a wider range or clear filters.</div></div>";
		}
		var total = slices.reduce(function (sum, slice) { return sum + slice.Value; }, 0);
		var pieStyle = buildConicGradient(slices, colors, total);
		var primaryPercent = total <= 0 ? 0 : slices[0].Value / total * 100;
		var legend = slices.map(function (slice, index) {
			var percent = total <= 0 ? 0 : slice.Value / total * 100;
			var color = slice.Color || (colors ? colors[index % colors.length] : getSeriesColor(slice.Label, index));
			return "<div class=\"usage-pie-legend-item\"><span class=\"usage-pie-swatch\" style=\"background:" + color + ";\"></span><span>" + escapeHtml(slice.Label) + "</span><span>" + formatPercent(percent) + "</span></div>";
		}).join("");
		return "<div class=\"usage-pie-card\"><h4 class=\"mb-1\">" + escapeHtml(title) + "</h4><div class=\"text-muted\">" + escapeHtml(subtitle) + "</div><div class=\"usage-pie-body\"><div class=\"usage-pie\" style=\"background:" + pieStyle + ";\"><div class=\"usage-pie-center\">" + escapeHtml(formatPercent(primaryPercent)) + "</div></div><div class=\"usage-pie-legend\">" + legend + "<div class=\"text-muted small\">Total: " + escapeHtml(formatNumber(total)) + " " + escapeHtml(unitLabel) + "</div></div></div></div>";
	}

	function buildConicGradient(slices, colors, total) {
		if (total <= 0) {
			return "#e2e8f0";
		}
		var cursor = 0;
		var segments = slices.map(function (slice, index) {
			var start = cursor;
			cursor += slice.Value / total * 100;
			var color = slice.Color || (colors ? colors[index % colors.length] : getSeriesColor(slice.Label, index));
			return color + " " + start.toFixed(4) + "% " + cursor.toFixed(4) + "%";
		});
		return "conic-gradient(" + segments.join(",") + ")";
	}

	function capPieSlices(slices, maxVisible, tailNoun) {
		if (!slices || slices.length <= maxVisible) {
			return slices || [];
		}
		var head = slices.slice(0, maxVisible - 1);
		var tail = slices.slice(maxVisible - 1);
		var tailSum = tail.reduce(function (sum, item) { return sum + item.Value; }, 0);
		if (tailSum > 0) {
			head.push({ Label: "Other (" + tail.length + " " + tailNoun + ")", Value: tailSum, Color: "#94a3b8" });
		}
		return head;
	}

	function resetLazyGraphs() {
		lazyGraphs.cache = false;
		lazyGraphs.requests = false;
		lazyGraphs.latency = false;
		document.querySelectorAll("[data-lazy-graph]").forEach(function (button) {
			button.disabled = false;
			if (button.classList && typeof button.classList.remove === "function") {
				button.classList.remove("active");
			}
		});
		var container = document.querySelector("[data-lazy-graphs]");
		if (container) {
			container.style.display = "none";
			container.innerHTML = "";
		}
	}

	function renderLazyGraphs() {
		var container = document.querySelector("[data-lazy-graphs]");
		if (!container || !lastResponse) {
			return;
		}
		var cards = [];
		if (lazyGraphs.cache) {
			cards.push(hasCachedBucketData(lastResponse.TimeBuckets)
				? renderTrendCard("Cached % over time", "Cached tokens divided by total tokens per bucket.", buildCachedPercentTrend(lastResponse.TimeBuckets), "%", "#0f766e")
				: renderTrendUnavailableCard("Cached % over time", "This graph needs the updated time-bucket backend that returns CachedTokens per bucket."));
		}
		if (lazyGraphs.requests) {
			cards.push(renderTrendCard("Requests over time", "Completion requests per bucket.", buildRequestTrend(lastResponse.TimeBuckets), "requests", "#2563eb"));
		}
		if (lazyGraphs.latency) {
			cards.push(renderTrendCard("Average latency over time", "Average provider callout latency per bucket.", buildLatencyTrend(lastResponse.TimeBuckets), "latency", "#c2410c"));
		}
		container.style.display = cards.length > 0 ? "grid" : "none";
		container.innerHTML = cards.join("");
	}

	function hasCachedBucketData(rows) {
		return (rows || []).some(function (row) {
			return Object.prototype.hasOwnProperty.call(row, "CachedTokens");
		});
	}

	function buildCachedPercentTrend(rows) {
		return aggregateTimeBuckets(rows).map(function (bucket) {
			return {
				BucketStartUtc: bucket.BucketStartUtc,
				Value: bucket.TotalTokens <= 0 ? 0 : bucket.CachedTokens / bucket.TotalTokens * 100,
				Title: formatBucket(bucket.BucketStartUtc) + ": " + formatPercent(bucket.TotalTokens <= 0 ? 0 : bucket.CachedTokens / bucket.TotalTokens * 100) + " cached"
			};
		});
	}

	function buildRequestTrend(rows) {
		return aggregateTimeBuckets(rows).map(function (bucket) {
			return {
				BucketStartUtc: bucket.BucketStartUtc,
				Value: bucket.Requests,
				Title: formatBucket(bucket.BucketStartUtc) + ": " + formatNumber(bucket.Requests) + " requests"
			};
		});
	}

	function buildLatencyTrend(rows) {
		return aggregateTimeBuckets(rows).map(function (bucket) {
			return {
				BucketStartUtc: bucket.BucketStartUtc,
				Value: bucket.AverageLatencyMs,
				Title: formatBucket(bucket.BucketStartUtc) + ": " + formatMilliseconds(bucket.AverageLatencyMs)
			};
		});
	}

	function aggregateTimeBuckets(rows) {
		var buckets = {};
		(rows || []).forEach(function (row) {
			var key = row.BucketStartUtc;
			if (!buckets[key]) {
				buckets[key] = { BucketStartUtc: key, Requests: 0, CachedTokens: 0, TotalTokens: 0, LatencyWeightedTotal: 0 };
			}
			var requests = Number(row.Requests || 0);
			buckets[key].Requests += requests;
			buckets[key].CachedTokens += Number(row.CachedTokens || 0);
			buckets[key].TotalTokens += Number(row.TotalTokens || 0);
			buckets[key].LatencyWeightedTotal += Number(row.AverageLatencyMs || 0) * requests;
		});
		return Object.keys(buckets).sort().map(function (key) {
			buckets[key].AverageLatencyMs = buckets[key].Requests <= 0 ? 0 : buckets[key].LatencyWeightedTotal / buckets[key].Requests;
			return buckets[key];
		});
	}

	function renderTrendCard(title, subtitle, points, unitLabel, color) {
		if (!points || points.length === 0) {
			return "<div class=\"usage-pie-card\"><h4 class=\"mb-1\">" + escapeHtml(title) + "</h4><div class=\"text-muted\">" + escapeHtml(subtitle) + "</div><div class=\"usage-empty\">No usage for this selection. Choose a wider range or clear filters.</div></div>";
		}
		var maxValue = Math.max.apply(null, points.map(function (point) { return point.Value; }));
		var scaleMax = unitLabel === "%" ? Math.max(100, maxValue) : maxValue;
		var tickSet = getAxisTickSet(points.length, points.length <= 10 ? points.length : 6);
		var bars = points.map(function (point, index) {
			var height = scaleMax <= 0 ? 2 : Math.max(2, Math.round(point.Value / scaleMax * 160));
			var showTick = Boolean(tickSet[index]);
			var labelHtml = showTick
				? "<span class=\"usage-chart-label-text\">" + escapeHtml(point.Label || formatBucket(point.BucketStartUtc)) + "</span>"
				: "";
			return "<div class=\"usage-line-point\"><div class=\"usage-line-bar-wrap\"><div class=\"usage-line-bar\" title=\"" + escapeHtml(point.Title) + "\" style=\"height:" + height + "px;background:" + color + ";\"></div></div><div class=\"usage-chart-label" + (showTick ? " has-tick" : "") + "\">" + labelHtml + "</div></div>";
		}).join("");
		return "<div class=\"usage-pie-card\"><h4 class=\"mb-1\">" + escapeHtml(title) + "</h4><div class=\"text-muted\">" + escapeHtml(subtitle) + "</div>" + renderScaledChart(scaleMax, unitLabel, "<div class=\"usage-line-chart\">" + bars + "</div>") + "<div class=\"text-muted small mt-2\">Peak: " + escapeHtml(formatScaleValue(maxValue, unitLabel)) + "</div></div>";
	}

	function renderTrendUnavailableCard(title, message) {
		return "<div class=\"usage-pie-card\"><h4 class=\"mb-1\">" + escapeHtml(title) + "</h4><div class=\"usage-empty\">" + escapeHtml(message) + "</div></div>";
	}

	function getLazyGraphPanel() {
		var panel = document.querySelector("[data-lazy-graph-panel]");
		if (panel) {
			return panel;
		}
		var chart = document.querySelector("[data-time-chart]");
		if (!chart || !chart.parentElement) {
			return null;
		}
		panel = document.createElement("div");
		panel.className = "usage-panel mb-4";
		panel.setAttribute("data-lazy-graph-panel", "");
		panel.innerHTML = "<div class=\"d-flex justify-content-between align-items-start flex-wrap gap-2\"><div><h4 class=\"mb-1\">Optional trend graphs</h4><div class=\"text-muted\">Loaded only when requested for the selected time range and filters.</div></div><div class=\"usage-lazy-graph-toolbar\"><button type=\"button\" class=\"btn btn-outline-secondary btn-sm\" data-lazy-graph=\"cache\">Show cached % over time</button><button type=\"button\" class=\"btn btn-outline-secondary btn-sm\" data-lazy-graph=\"requests\">Show requests over time</button><button type=\"button\" class=\"btn btn-outline-secondary btn-sm\" data-lazy-graph=\"latency\">Show average latency over time</button><button type=\"button\" class=\"btn btn-outline-secondary btn-sm\" data-lazy-graph=\"limits\">Show available Codex usage over time</button></div></div><div class=\"usage-trend-grid\" data-lazy-graphs style=\"display:none;\"></div>";
		chart.parentElement.parentElement.insertBefore(panel, chart.parentElement);
		return panel;
	}

	function renderChart(rows) {
		var container = document.querySelector("[data-time-chart]");
		var legend = getChartLegend(container);
		if (!rows || rows.length === 0) {
			container._usageChartData = null;
			container.innerHTML = "<div class=\"usage-empty\">No usage for this selection. Choose a wider range or clear filters.</div>";
			if (legend) {
				legend.innerHTML = "";
			}
			return;
		}

		var plotHeight = 160;
		var providerTotals = {};
		var buckets = {};
		rows.forEach(function (row) {
			var key = row.BucketStartUtc;
			var provider = row.Provider || "(unknown provider)";
			var tokens = Number(row.TotalTokens || 0);
			var requests = Number(row.Requests || 0);
			var cachedTokens = Number(row.CachedTokens || 0);
			if (!buckets[key]) {
				buckets[key] = { TokensByProvider: {}, TotalTokens: 0, Requests: 0, CachedTokens: 0 };
			}
			buckets[key].TokensByProvider[provider] = (buckets[key].TokensByProvider[provider] || 0) + tokens;
			buckets[key].TotalTokens += tokens;
			buckets[key].Requests += requests;
			buckets[key].CachedTokens += cachedTokens;
			providerTotals[provider] = (providerTotals[provider] || 0) + tokens;
		});
		var providers = Object.keys(providerTotals).sort(function (a, b) {
			return (providerTotals[b] - providerTotals[a]) || a.localeCompare(b);
		});
		var activeProviders = providers.filter(function (provider) {
			return !hiddenProviders[provider];
		});
		if (activeProviders.length === 0) {
			hiddenProviders = {};
			activeProviders = providers;
		}
		var bucketKeys = Object.keys(buckets).sort();
		var maxBucketTotal = 0;
		var grandTotal = 0;
		var peakKey = bucketKeys[0];
		bucketKeys.forEach(function (key) {
			var bucketTotal = activeProviders.reduce(function (sum, provider) {
				return sum + (buckets[key].TokensByProvider[provider] || 0);
			}, 0);
			grandTotal += bucketTotal;
			if (bucketTotal >= maxBucketTotal) {
				maxBucketTotal = bucketTotal;
				peakKey = key;
			}
		});

		var tickSet = getAxisTickSet(bucketKeys.length, bucketKeys.length <= 10 ? bucketKeys.length : 8);
		var bucketDetails = [];
		var columns = bucketKeys.map(function (bucketKey, bucketIndex) {
			var entry = buckets[bucketKey];
			var providerValues = activeProviders.map(function (provider) { return entry.TokensByProvider[provider] || 0; });
			var bucketTotal = providerValues.reduce(function (sum, val) { return sum + val; }, 0);
			var stackHeight = maxBucketTotal <= 0 ? 0 : Math.max(2, Math.round(bucketTotal / maxBucketTotal * plotHeight));
			var segmentHeights = allocateSegmentHeights(providerValues, stackHeight);
			var segments = activeProviders.map(function (provider, index) {
				var value = providerValues[index];
				var height = segmentHeights[index];
				if (value <= 0 || height <= 0) {
					return "";
				}
				var colorIndex = providers.indexOf(provider);
				return "<div class=\"usage-chart-segment\" title=\"" + escapeHtml(provider + ": " + formatNumber(value) + " tokens") + "\" style=\"height:" + height + "px;background:" + getSeriesColor(provider, colorIndex) + ";\"></div>";
			}).join("");
			var showTick = Boolean(tickSet[bucketIndex]);
			var fullLabel = formatBucketFull(bucketKey);
			var labelHtml = showTick ? "<span class=\"usage-chart-label-text\">" + escapeHtml(formatBucket(bucketKey)) + "</span>" : "";
			bucketDetails.push({
				BucketStartUtc: bucketKey,
				ShortLabel: formatBucket(bucketKey),
				FullLabel: fullLabel,
				TotalTokens: bucketTotal,
				Requests: entry.Requests,
				CachedTokens: entry.CachedTokens,
				TokensByProvider: entry.TokensByProvider
			});
			var barHtml = stackHeight > 0
				? "<div class=\"usage-chart-bar\" style=\"height:" + stackHeight + "px;\">" + segments + "</div>"
				: "";
			return "<div class=\"usage-chart-column\" tabindex=\"0\" role=\"button\" data-bucket-idx=\"" + bucketIndex + "\" aria-label=\"" + escapeHtml(fullLabel + ": " + formatNumber(bucketTotal) + " tokens") + "\"><div class=\"usage-chart-stack\">" + barHtml + "</div><div class=\"usage-chart-label" + (showTick ? " has-tick" : "") + "\">" + labelHtml + "</div></div>";
		}).join("");
		var cadenceLabel = state.Range === "hour" || state.Range === "day" ? "hr" : "day";
		var avgBucketTotal = bucketKeys.length > 0 ? Math.round(grandTotal / bucketKeys.length) : 0;
		var metaHtml = "<div class=\"usage-chart-meta\"><div class=\"usage-chart-stats\">"
			+ "<span class=\"usage-chart-stat\"><strong>Total:</strong> " + escapeHtml(formatNumber(grandTotal)) + " tokens</span>"
			+ "<span class=\"usage-chart-stat\"><strong>Peak:</strong> " + escapeHtml(formatBucket(peakKey)) + " (" + escapeHtml(formatNumber(maxBucketTotal)) + ")</span>"
			+ "<span class=\"usage-chart-stat\"><strong>Avg:</strong> " + escapeHtml(formatNumber(avgBucketTotal)) + " / " + cadenceLabel + "</span>"
			+ "</div><div class=\"usage-chart-readout\" data-chart-readout>Hover or focus a bar for breakdown</div></div>";
		container._usageChartData = {
			Buckets: bucketDetails,
			Providers: activeProviders,
			AllProviders: providers
		};
		container.innerHTML = metaHtml + renderScaledChart(maxBucketTotal, "tokens", "<div class=\"usage-chart\">" + columns + "</div>", "<div class=\"usage-chart-tooltip\" data-chart-tooltip aria-hidden=\"true\"></div>");
		bindChartInteractions(container);
		if (legend) {
			var pillsHtml = providers.map(function (provider, index) {
				var isHidden = Boolean(hiddenProviders[provider]);
				return "<button type=\"button\" class=\"usage-chart-legend-item" + (isHidden ? " is-hidden" : "") + "\" data-legend-provider=\"" + escapeHtml(provider) + "\" aria-pressed=\"" + (!isHidden) + "\"><span class=\"usage-chart-legend-swatch\" style=\"background:" + getSeriesColor(provider, index) + ";\"></span>" + escapeHtml(provider) + "</button>";
			}).join("");
			var hasHidden = activeProviders.length < providers.length;
			var resetPillHtml = hasHidden ? "<button type=\"button\" class=\"usage-chart-legend-item\" data-legend-reset>Show all</button>" : "";
			var hintHtml = providers.length > 1 ? "<span class=\"usage-chart-legend-hint\">Click a provider pill to isolate / toggle (0ms)</span>" : "";
			legend.innerHTML = "<div class=\"usage-chart-legend-items\">" + pillsHtml + resetPillHtml + "</div>" + hintHtml;
			bindLegendInteractions(legend);
		}
	}

	function allocateSegmentHeights(values, stackHeight) {
		var heights = values.map(function () { return 0; });
		if (stackHeight <= 0) {
			return heights;
		}
		var positive = [];
		var totalPositive = 0;
		values.forEach(function (value, index) {
			if (value > 0) {
				positive.push({ Index: index, Value: value });
				totalPositive += value;
			}
		});
		if (positive.length === 0 || totalPositive <= 0) {
			return heights;
		}
		var minPx = stackHeight >= positive.length * 2 ? 2 : (stackHeight >= positive.length ? 1 : 0);
		var remaining = Math.max(0, stackHeight - minPx * positive.length);
		var allocated = 0;
		var remainders = positive.map(function (item) {
			var exact = (item.Value / totalPositive) * remaining;
			var base = minPx + Math.floor(exact);
			heights[item.Index] = base;
			allocated += base;
			return { Index: item.Index, Value: item.Value, Remainder: exact - Math.floor(exact) };
		});
		var leftover = stackHeight - allocated;
		remainders.sort(function (a, b) {
			return (b.Remainder - a.Remainder) || (b.Value - a.Value);
		});
		for (var i = 0; i < leftover && i < remainders.length; i++) {
			heights[remainders[i].Index] += 1;
		}
		return heights;
	}

	function getAxisTickSet(count, maxTicks) {
		var ticks = {};
		if (count <= 0) {
			return ticks;
		}
		if (count <= maxTicks || maxTicks <= 1) {
			for (var i = 0; i < count; i++) {
				ticks[i] = true;
			}
			return ticks;
		}
		var step = Math.ceil((count - 1) / (maxTicks - 1));
		ticks[0] = true;
		for (var index = step; index < count - 1; index += step) {
			if ((count - 1 - index) >= Math.max(2, Math.floor(step / 2))) {
				ticks[index] = true;
			}
		}
		ticks[count - 1] = true;
		return ticks;
	}

	function findBucketColumn(target) {
		var node = target;
		while (node) {
			if (typeof node.getAttribute === "function" && node.getAttribute("data-bucket-idx") !== null) {
				return node;
			}
			node = node.parentNode;
		}
		return null;
	}

	function bindChartInteractions(container) {
		if (!container || container._usageChartInteractionsBound || typeof container.addEventListener !== "function") {
			return;
		}
		container._usageChartInteractionsBound = true;

		function clearActive() {
			if (typeof container.querySelectorAll === "function") {
				container.querySelectorAll(".usage-chart-column.is-active").forEach(function (el) {
					el.classList.remove("is-active");
				});
			}
			var tooltip = container.querySelector("[data-chart-tooltip]");
			if (tooltip) {
				if (tooltip.classList && typeof tooltip.classList.remove === "function") {
					tooltip.classList.remove("visible");
				}
				tooltip.setAttribute("aria-hidden", "true");
			}
			var readout = container.querySelector("[data-chart-readout]");
			if (readout) {
				readout.textContent = "Hover or focus a bar for breakdown";
			}
		}

		function activateColumn(column) {
			var data = container._usageChartData;
			if (!column || !data) {
				return;
			}
			var idx = Number(column.getAttribute("data-bucket-idx"));
			var bucket = data.Buckets[idx];
			if (!bucket) {
				return;
			}
			if (typeof container.querySelectorAll === "function") {
				container.querySelectorAll(".usage-chart-column.is-active").forEach(function (el) {
					el.classList.remove("is-active");
				});
			}
			if (column.classList && typeof column.classList.add === "function") {
				column.classList.add("is-active");
			}
			var cachedPct = bucket.TotalTokens > 0 && bucket.CachedTokens > 0
				? " \u00b7 " + formatPercent(bucket.CachedTokens / bucket.TotalTokens * 100) + " cached"
				: "";
			var readout = container.querySelector("[data-chart-readout]");
			if (readout) {
				readout.textContent = bucket.FullLabel + ": " + formatNumber(bucket.TotalTokens) + " tokens \u00b7 " + formatNumber(bucket.Requests) + " req" + cachedPct;
			}
			var tooltip = container.querySelector("[data-chart-tooltip]");
			if (!tooltip) {
				return;
			}
			var breakdownRows = data.Providers
				.map(function (provider, index) {
					return {
						Provider: provider,
						Color: getSeriesColor(provider, index),
						Value: bucket.TokensByProvider[provider] || 0
					};
				})
				.filter(function (item) { return item.Value > 0; })
				.sort(function (a, b) { return b.Value - a.Value; });
			var rowsHtml = breakdownRows.map(function (item) {
				var pct = bucket.TotalTokens > 0 ? formatPercent(item.Value / bucket.TotalTokens * 100) : "0%";
				return "<div class=\"usage-chart-tooltip-row\"><span class=\"usage-chart-tooltip-swatch\" style=\"background:" + item.Color + ";\"></span><span>" + escapeHtml(item.Provider) + "</span><span>" + escapeHtml(formatNumber(item.Value)) + " (" + escapeHtml(pct) + ")</span></div>";
			}).join("");
			tooltip.innerHTML = "<div class=\"usage-chart-tooltip-title\">" + escapeHtml(bucket.FullLabel) + "</div>"
				+ "<div class=\"usage-chart-tooltip-total\">" + escapeHtml(formatNumber(bucket.TotalTokens)) + " tokens \u00b7 " + escapeHtml(formatNumber(bucket.Requests)) + " req" + escapeHtml(cachedPct) + "</div>"
				+ rowsHtml;
			var plot = container.querySelector(".usage-scale-plot");
			var chart = container.querySelector(".usage-chart");
			if (plot && chart && plot.clientWidth > 0 && column.offsetWidth > 0) {
				var centerX = (column.offsetLeft || 0) - (chart.scrollLeft || 0) + (column.offsetWidth / 2);
				if (plot.clientWidth < 360) {
					var clampedLeft = Math.min(Math.max(4, centerX - 105), Math.max(4, plot.clientWidth - 210));
					tooltip.style.left = clampedLeft + "px";
					tooltip.style.right = "auto";
				}
				else if (centerX > plot.clientWidth * 0.5) {
					tooltip.style.left = "auto";
					tooltip.style.right = Math.max(8, plot.clientWidth - centerX + 12) + "px";
				}
				else {
					tooltip.style.right = "auto";
					tooltip.style.left = Math.max(8, centerX + 12) + "px";
				}
			}
			if (tooltip.classList && typeof tooltip.classList.add === "function") {
				tooltip.classList.add("visible");
			}
			tooltip.setAttribute("aria-hidden", "false");
		}

		container.addEventListener("mouseover", function (event) {
			var column = findBucketColumn(event.target);
			if (column) {
				activateColumn(column);
			}
		});
		container.addEventListener("focusin", function (event) {
			var column = findBucketColumn(event.target);
			if (column) {
				activateColumn(column);
			}
		});
		container.addEventListener("click", function (event) {
			var column = findBucketColumn(event.target);
			if (column) {
				activateColumn(column);
			}
		});
		container.addEventListener("mouseleave", clearActive);
		container.addEventListener("focusout", function (event) {
			if (!event.relatedTarget || (typeof container.contains === "function" && !container.contains(event.relatedTarget))) {
				clearActive();
			}
		});
		container.addEventListener("keydown", function (event) {
			if (event.key === "Escape") {
				clearActive();
				return;
			}
			if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
				return;
			}
			var current = findBucketColumn(event.target);
			if (!current || typeof container.querySelector !== "function") {
				return;
			}
			var nextIdx = Number(current.getAttribute("data-bucket-idx")) + (event.key === "ArrowRight" ? 1 : -1);
			var target = container.querySelector("[data-bucket-idx=\"" + nextIdx + "\"]");
			if (target && typeof target.focus === "function") {
				event.preventDefault();
				target.focus();
			}
		});
	}

	function getChartLegend(container) {
		var legend = document.querySelector("[data-chart-legend]");
		if (legend || !container || !container.parentElement) {
			return legend;
		}
		legend = document.createElement("div");
		legend.className = "usage-chart-legend";
		legend.setAttribute("data-chart-legend", "");
		container.parentElement.insertBefore(legend, container.nextSibling);
		return legend;
	}

	// Renders a compact three-line y-axis so small dashboard charts keep numeric context.
	function renderScaledChart(maxValue, unitLabel, chartHtml, overlayHtml) {
		var midValue = (unitLabel === "tokens" || unitLabel === "requests") ? Math.round(maxValue / 2) : (maxValue / 2);
		return "<div class=\"usage-scaled-chart\"><div class=\"usage-scale-axis\"><span>" + escapeHtml(formatScaleValue(maxValue, unitLabel)) + "</span><span>" + escapeHtml(formatScaleValue(midValue, unitLabel)) + "</span><span>" + escapeHtml(formatScaleValue(0, unitLabel)) + "</span></div><div class=\"usage-scale-plot\"><span class=\"usage-scale-grid usage-scale-grid-top\"></span><span class=\"usage-scale-grid usage-scale-grid-q3\"></span><span class=\"usage-scale-grid usage-scale-grid-mid\"></span><span class=\"usage-scale-grid usage-scale-grid-q1\"></span><span class=\"usage-scale-grid usage-scale-grid-bottom\"></span>" + chartHtml + (overlayHtml || "") + "</div></div>";
	}

	// Formats y-axis values with the same units used by each chart.
	function formatScaleValue(value, unitLabel) {
		if (unitLabel === "%") {
			return formatPercent(value);
		}
		if (unitLabel === "latency") {
			return value >= 1000 ? formatNumber(value / 1000) + " sec" : formatMilliseconds(value);
		}
		if (unitLabel === "tokens") {
			return formatNumber(value);
		}
		return formatNumber(value) + " " + unitLabel;
	}

	function ensureDynamicDashboardStyles() {
		if (document.getElementById("usage-dashboard-dynamic-style")) {
			return;
		}
		var style = document.createElement("style");
		style.id = "usage-dashboard-dynamic-style";
		style.textContent = ".usage-reset-button{background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;color:#475569;font-size:.85rem;font-weight:600;padding:.45rem .75rem;white-space:nowrap}.usage-reset-button:disabled{cursor:default;opacity:.5}.usage-kpi-sub{color:#64748b;font-size:.78rem;font-variant-numeric:tabular-nums;margin-top:.3rem}.usage-kpi-sub strong{color:#0f766e;font-weight:700}.usage-chart-meta{align-items:center;display:flex;flex-wrap:wrap;gap:.5rem .75rem;justify-content:space-between;margin-top:.5rem}.usage-chart-stats{display:flex;flex-wrap:wrap;gap:.4rem .6rem}.usage-chart-stat{background:#f8fafc;border:1px solid rgba(148,163,184,.3);border-radius:999px;color:#334155;font-size:.78rem;font-variant-numeric:tabular-nums;padding:.2rem .6rem}.usage-chart-readout{color:#475569;font-size:.8rem;font-variant-numeric:tabular-nums}.usage-chart{align-items:start;display:grid;gap:.3rem;grid-auto-flow:column;grid-auto-columns:minmax(16px,1fr);overflow-x:auto;padding:.75rem 0 .35rem;position:relative;z-index:1}.usage-chart-column{align-items:stretch;border-radius:4px;cursor:pointer;display:flex;flex-direction:column;min-width:0;outline:none;position:relative}.usage-chart-stack{align-items:stretch;display:flex;flex-direction:column;height:160px;justify-content:flex-end}.usage-chart-bar{border-radius:3px 3px 0 0;display:flex;flex-direction:column-reverse;overflow:hidden;transition:filter 120ms ease,box-shadow 120ms ease;width:100%}.usage-chart-column:hover .usage-chart-stack,.usage-chart-column:focus-visible .usage-chart-stack,.usage-chart-column.is-active .usage-chart-stack{background:rgba(15,23,42,.04);border-radius:4px 4px 0 0}.usage-chart-column:hover .usage-chart-bar,.usage-chart-column:focus-visible .usage-chart-bar,.usage-chart-column.is-active .usage-chart-bar{box-shadow:0 0 0 1.5px rgba(15,23,42,.35);filter:brightness(1.06)}.usage-chart-segment{flex:0 0 auto;width:100%}.usage-chart-label{color:#64748b;font-size:.72rem;height:1.15rem;line-height:1.15rem;margin-top:.45rem;overflow:visible;position:relative;text-align:center;white-space:nowrap}.usage-chart-label.has-tick::before{background:rgba(148,163,184,.7);content:'';height:4px;left:50%;position:absolute;top:-.35rem;width:1px}.usage-chart-label-text{left:50%;position:absolute;top:0;transform:translateX(-50%);white-space:nowrap}.usage-chart-column:first-child .usage-chart-label-text,.usage-line-point:first-child .usage-chart-label-text{left:0;transform:none}.usage-chart-column:last-child .usage-chart-label-text,.usage-line-point:last-child .usage-chart-label-text{left:auto;right:0;transform:none}.usage-chart-column:only-child .usage-chart-label-text,.usage-line-point:only-child .usage-chart-label-text{left:50%;right:auto;transform:translateX(-50%)}.usage-chart-tooltip{background:rgba(15,23,42,.96);border-radius:8px;box-shadow:0 10px 25px rgba(15,23,42,.22);color:#f8fafc;display:none;font-size:.78rem;font-variant-numeric:tabular-nums;max-width:320px;min-width:205px;padding:.6rem .75rem;pointer-events:none;position:absolute;top:.75rem;z-index:10}.usage-chart-tooltip.visible{display:block}.usage-chart-tooltip-title{font-weight:700;margin-bottom:.15rem}.usage-chart-tooltip-total{border-bottom:1px solid rgba(148,163,184,.28);color:#cbd5e1;margin-bottom:.35rem;padding-bottom:.3rem;white-space:nowrap}.usage-chart-tooltip-row{align-items:center;display:grid;gap:.45rem;grid-template-columns:auto minmax(0,1fr) auto;margin-top:.2rem}.usage-chart-tooltip-swatch{border-radius:999px;display:inline-block;height:.55rem;width:.55rem}.usage-chart-legend{align-items:center;display:flex;flex-wrap:wrap;gap:.5rem 1rem;justify-content:space-between;margin-top:.75rem}.usage-chart-legend-items{display:flex;flex-wrap:wrap;gap:.45rem}.usage-chart-legend-item{align-items:center;background:#f8fafc;border:1px solid #cbd5e1;border-radius:999px;color:#334155;cursor:pointer;display:inline-flex;font-size:.82rem;font-weight:600;gap:.4rem;padding:.2rem .65rem;white-space:nowrap}.usage-chart-legend-item.is-hidden{background:#fff;color:#94a3b8;opacity:.62;text-decoration:line-through}.usage-chart-legend-hint{color:#64748b;font-size:.76rem}.usage-chart-legend-swatch{border-radius:999px;display:inline-block;height:.7rem;width:.7rem}.usage-scaled-chart{display:grid;gap:.6rem;grid-template-columns:auto minmax(0,1fr);margin-top:.75rem}.usage-scale-axis{align-self:start;color:#64748b;display:flex;flex-direction:column;font-size:.72rem;font-variant-numeric:tabular-nums;height:160px;justify-content:space-between;line-height:1;margin-top:.75rem;text-align:right;white-space:nowrap}.usage-scale-axis span:first-child{transform:translateY(-50%)}.usage-scale-axis span:last-child{transform:translateY(50%)}.usage-scale-plot{min-width:0;position:relative}.usage-scale-grid{border-top:1px dashed rgba(148,163,184,.35);left:0;pointer-events:none;position:absolute;right:0;z-index:0}.usage-scale-grid-top{top:.75rem}.usage-scale-grid-q3{border-top-color:rgba(148,163,184,.16);top:calc(.75rem + 40px)}.usage-scale-grid-mid{top:calc(.75rem + 80px)}.usage-scale-grid-q1{border-top-color:rgba(148,163,184,.16);top:calc(.75rem + 120px)}.usage-scale-grid-bottom{border-top-color:rgba(148,163,184,.55);border-top-style:solid;top:calc(.75rem + 160px)}.usage-pie-grid{display:grid;gap:1rem;grid-template-columns:repeat(3,minmax(0,1fr))}.usage-pie-card{background:#fff;border:1px solid rgba(148,163,184,.28);border-radius:8px;padding:1rem}.usage-pie-body{align-items:center;display:grid;gap:1rem;grid-template-columns:auto minmax(0,1fr);margin-top:.75rem}.usage-pie{background:#e2e8f0;border-radius:999px;height:8.5rem;position:relative;width:8.5rem}.usage-pie::after{background:#fff;border-radius:999px;content:'';height:4.6rem;left:50%;position:absolute;top:50%;transform:translate(-50%,-50%);width:4.6rem}.usage-pie-center{font-size:1.1rem;font-weight:800;left:50%;position:absolute;text-align:center;top:50%;transform:translate(-50%,-50%);z-index:1}.usage-pie-legend{display:grid;gap:.45rem}.usage-pie-legend-item{align-items:center;color:#475569;display:grid;font-size:.84rem;gap:.4rem;grid-template-columns:auto minmax(0,1fr) auto}.usage-pie-swatch{border-radius:999px;display:inline-block;height:.7rem;width:.7rem}.usage-lazy-graph-toolbar{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.75rem}.usage-trend-grid{display:grid;gap:1rem;grid-template-columns:repeat(2,minmax(0,1fr));margin-top:1rem}.usage-line-chart{align-items:start;display:grid;gap:.2rem;grid-auto-flow:column;grid-auto-columns:minmax(10px,1fr);overflow-x:auto;padding:.75rem 0 .35rem;position:relative;z-index:1}.usage-line-point{align-items:stretch;display:flex;flex-direction:column;min-width:0;position:relative}.usage-line-bar-wrap{align-items:flex-end;display:flex;height:160px}.usage-line-bar{background:#0f766e;border-radius:3px 3px 0 0;min-height:2px;width:100%}.usage-hit-pill{border-radius:999px;display:inline-block;font-size:.74rem;font-weight:700;padding:.1rem .45rem}.usage-hit-hi{background:#dcfce7;color:#166534}.usage-hit-mid{background:#fef3c7;color:#92400e}.usage-hit-lo{background:#f1f5f9;color:#475569}.usage-daily-scroll{max-height:360px;overflow-y:auto}.usage-daily-scroll thead th{background:#fff;position:sticky;top:0;z-index:2}.usage-session-link{background:transparent;border:0;color:#0f766e;cursor:pointer;font-weight:600;padding:0;text-align:left}.usage-session-link:hover{text-decoration:underline}.usage-sortable-th{cursor:pointer;user-select:none}.usage-sortable-th.is-sorted{color:#0f766e}@media(max-width:1100px){.usage-pie-grid,.usage-trend-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:720px){.usage-pie-grid,.usage-trend-grid{grid-template-columns:1fr}.usage-pie-body{grid-template-columns:1fr}.usage-pie{justify-self:center}.usage-chart-tooltip{margin-top:.5rem;max-width:none;position:static}.usage-chart-tooltip-total{white-space:normal}}";
		document.head.appendChild(style);
	}

	// Reuse filtered aggregates for exact local-calendar counts; server day buckets use the same time zone.
	function renderDailyRows(rows) {
		var days = {};
		rows.forEach(function (row) {
			var date = new Intl.DateTimeFormat("en-CA", { timeZone: state.TimeZoneID, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(row.BucketStartUtc));
			if (!days[date]) {
				days[date] = { Requests: 0, TotalTokens: 0 };
			}
			days[date].Requests += row.Requests;
			days[date].TotalTokens += row.TotalTokens;
		});
		var dates = Object.keys(days).sort().reverse();
		document.querySelector("[data-daily-caption]").textContent = {
			hour: "Token usage in the last hour",
			day: "Token usage today",
			sevenDays: "Daily token usage over the last 7 days",
			thirtyDays: "Daily token usage over the last 30 days",
			all: "Daily token usage for all dates"
		}[state.Range];
		document.querySelector("[data-daily-rows]").innerHTML = dates.length === 0 ? emptyRow(3) : dates.map(function (date) {
			return "<tr><td class=\"CalendarDate\" data-calendar-date=\"" + escapeHtml(date) + "\"></td><td class=\"IntegerNumber text-end\" data-integer=\"" + days[date].Requests + "\"></td><td class=\"IntegerNumber text-end\" data-integer=\"" + days[date].TotalTokens + "\"></td></tr>";
		}).join("");
		OnFormatGrid("usage-daily-grid");
	}

	function renderProviderRows(rows) {
		var body = document.querySelector("[data-provider-rows]");
		if (!rows || rows.length === 0) {
			body.innerHTML = emptyRow(12);
			OnFormatGrid("usage-provider-grid");
			return;
		}
		var sortedRows = sortProviderRows(rows);
		body.innerHTML = sortedRows.map(function (row) {
			var operation = { completion: "Ordinary reply", corrective_attempts: "Corrective attempts", native_compaction: "Native compaction", unclassified: "Unclassified" }[row.OperationKind];
			if (!operation) throw new Error("Unknown usage operation category.");
			var hitPct = row.DimensionAvailability.CachedTokensAvailable && row.InputTokens > 0 ? (row.CachedTokens / row.InputTokens * 100) : null;
			var hitHtml = hitPct === null
				? "not exposed"
				: "<span class=\"usage-hit-pill " + (hitPct >= 80 ? "usage-hit-hi" : (hitPct >= 40 ? "usage-hit-mid" : "usage-hit-lo")) + "\">" + escapeHtml(formatPercent(hitPct)) + "</span>";
			return "<tr><td>" + escapeHtml(row.Provider || "(unknown)") + "</td><td>" + escapeHtml(row.ModelName || "(unknown)") + "</td><td>" + escapeHtml(row.Transport || "(unknown)") + "</td><td class=\"usage-nowrap\">" + operation + "</td><td class=\"IntegerNumber text-end\" data-integer=\"" + row.Requests + "\"></td><td class=\"IntegerNumber text-end\" data-integer=\"" + row.InputTokens + "\"></td><td class=\"IntegerNumber text-end\" data-integer=\"" + row.TotalTokens + "\"></td><td class=\"text-end\">" + escapeHtml(formatMilliseconds(row.AverageLatencyMs)) + "</td><td class=\"text-end\">" + formatDimension(row.CachedTokens, row.DimensionAvailability.CachedTokensAvailable) + "</td><td class=\"text-end\">" + hitHtml + "</td><td class=\"text-end\">" + (row.CacheCreationTokens === null ? "not reported" : "<span class=\"IntegerNumber\" data-integer=\"" + row.CacheCreationTokens + "\"></span>") + "</td><td class=\"text-end\">" + formatDimension(row.ReasoningTokens, row.DimensionAvailability.ReasoningTokensAvailable) + "</td></tr>";
		}).join("");
		OnFormatGrid("usage-provider-grid");
	}

	function renderSessionRows(rows) {
		var body = document.querySelector("[data-session-rows]");
		if (!rows || rows.length === 0) {
			body.innerHTML = emptyRow(4);
			return;
		}
		body.innerHTML = rows.map(function (row) {
			var label = escapeHtml(row.SessionName || row.SessionKey);
			var titleHtml = row.SessionID > 0
				? "<button type=\"button\" class=\"usage-session-link\" data-session-filter=\"" + escapeHtml(row.SessionID) + "\">" + label + "</button>"
				: "<div class=\"fw-semibold\">" + label + "</div>";
			return "<tr><td>" + titleHtml + "<div class=\"text-muted small\">" + escapeHtml(row.SessionKey) + "</div></td><td>" + escapeHtml(row.Provider || "(unknown)") + "</td><td class=\"text-end\">" + formatNumber(row.Requests) + "</td><td class=\"text-end fw-bold\">" + formatNumber(row.TotalTokens) + "</td></tr>";
		}).join("");
	}

	function bindLegendInteractions(legend) {
		if (!legend || legend._usageLegendBound || typeof legend.addEventListener !== "function") {
			return;
		}
		legend._usageLegendBound = true;
		legend.addEventListener("click", function (event) {
			var target = event.target;
			while (target && target !== legend) {
				if (typeof target.getAttribute === "function") {
					if (target.getAttribute("data-legend-reset") !== null) {
						hiddenProviders = {};
						if (lastResponse) renderChart(lastResponse.TimeBuckets);
						return;
					}
					var provider = target.getAttribute("data-legend-provider");
					if (provider !== null) {
						hiddenProviders[provider] = !hiddenProviders[provider];
						if (lastResponse) renderChart(lastResponse.TimeBuckets);
						return;
					}
				}
				target = target.parentNode;
			}
		});
	}

	function bindProviderSorting() {
		if (typeof document.querySelectorAll !== "function") {
			return;
		}
		document.querySelectorAll("#usage-provider-grid [data-sort-key]").forEach(function (th) {
			if (!th._usageBaseLabel) {
				th._usageBaseLabel = th.textContent.replace(/[\u25b2\u25bc]/g, "").trim();
			}
			th.addEventListener("click", function () {
				var key = th.getAttribute("data-sort-key");
				if (providerSort.Key === key) {
					providerSort.Desc = !providerSort.Desc;
				}
				else {
					providerSort.Key = key;
					providerSort.Desc = (key !== "Provider" && key !== "ModelName" && key !== "Transport" && key !== "OperationKind");
				}
				updateProviderSortHeaders();
				if (lastResponse) {
					renderProviderRows(lastResponse.ProviderModelRows);
				}
			});
		});
	}

	function updateProviderSortHeaders() {
		if (typeof document.querySelectorAll !== "function") {
			return;
		}
		document.querySelectorAll("#usage-provider-grid [data-sort-key]").forEach(function (th) {
			var key = th.getAttribute("data-sort-key");
			var base = th._usageBaseLabel || th.textContent.replace(/[\u25b2\u25bc]/g, "").trim();
			th._usageBaseLabel = base;
			var isActive = providerSort.Key === key;
			if (th.classList && typeof th.classList.toggle === "function") {
				th.classList.toggle("is-sorted", isActive);
			}
			th.textContent = isActive ? (base + " " + (providerSort.Desc ? "\u25bc" : "\u25b2")) : base;
		});
	}

	function getProviderSortValue(row, key) {
		if (key === "CachedInputPercent") {
			return row.DimensionAvailability && row.DimensionAvailability.CachedTokensAvailable && row.InputTokens > 0
				? (row.CachedTokens / row.InputTokens)
				: -1;
		}
		if (key === "CacheCreationTokens") {
			return row.CacheCreationTokens === null ? -1 : Number(row.CacheCreationTokens);
		}
		if (key === "CachedTokens") {
			return row.DimensionAvailability && row.DimensionAvailability.CachedTokensAvailable ? Number(row.CachedTokens || 0) : -1;
		}
		if (key === "ReasoningTokens") {
			return row.DimensionAvailability && row.DimensionAvailability.ReasoningTokensAvailable ? Number(row.ReasoningTokens || 0) : -1;
		}
		var value = row[key];
		return typeof value === "string" ? value.toLowerCase() : Number(value || 0);
	}

	function sortProviderRows(rows) {
		var copy = (rows || []).slice();
		var key = providerSort.Key;
		var dir = providerSort.Desc ? -1 : 1;
		copy.sort(function (a, b) {
			var av = getProviderSortValue(a, key);
			var bv = getProviderSortValue(b, key);
			if (av < bv) return -1 * dir;
			if (av > bv) return 1 * dir;
			return 0;
		});
		return copy;
	}

	function bindSessionRowFiltering() {
		var body = document.querySelector("[data-session-rows]");
		if (!body || body._usageSessionClickBound || typeof body.addEventListener !== "function") {
			return;
		}
		body._usageSessionClickBound = true;
		body.addEventListener("click", function (event) {
			var target = event.target;
			while (target && target !== body) {
				if (typeof target.getAttribute === "function") {
					var sessionId = target.getAttribute("data-session-filter");
					if (sessionId !== null) {
						state.SessionID = String(sessionId);
						var select = document.getElementById("usage-session");
						if (select) {
							select.value = state.SessionID;
						}
						hiddenProviders = {};
						resetLazyGraphs();
						loadDashboard();
						return;
					}
				}
				target = target.parentNode;
			}
		});
	}

	function resetFilters() {
		state.Provider = "";
		state.ModelName = "";
		state.Transport = "";
		state.SessionID = "";
		document.querySelectorAll("[data-filter]").forEach(function (select) {
			select.value = "";
		});
		hiddenProviders = {};
		resetLazyGraphs();
		updateResetFiltersState();
		loadDashboard();
	}

	function updateResetFiltersState() {
		var button = document.querySelector("[data-reset-filters]");
		if (button) {
			button.disabled = !(state.Provider || state.ModelName || state.Transport || state.SessionID);
		}
	}

	function applyUrlState() {
		if (typeof window === "undefined" || !window.location || !window.location.search) {
			return;
		}
		var params = new URLSearchParams(window.location.search);
		var range = params.get("range");
		if (range && ["hour", "day", "sevenDays", "thirtyDays", "all"].indexOf(range) >= 0) {
			state.Range = range;
			document.querySelectorAll("[data-range]").forEach(function (button) {
				button.classList.toggle("active", button.getAttribute("data-range") === range);
			});
		}
		state.Provider = params.get("provider") || "";
		state.ModelName = params.get("modelName") || "";
		state.Transport = params.get("transport") || "";
		state.SessionID = params.get("sessionId") || "";
	}

	function syncUrlState() {
		if (typeof window === "undefined" || !window.location || !window.history || typeof window.history.replaceState !== "function") {
			return;
		}
		var params = new URLSearchParams();
		if (state.Range && state.Range !== "day") params.set("range", state.Range);
		if (state.Provider) params.set("provider", state.Provider);
		if (state.ModelName) params.set("modelName", state.ModelName);
		if (state.Transport) params.set("transport", state.Transport);
		if (state.SessionID) params.set("sessionId", state.SessionID);
		var qs = params.toString();
		var nextUrl = window.location.pathname + (qs ? "?" + qs : "");
		window.history.replaceState(null, "", nextUrl);
	}

	function emptyRow(colspan) {
		return "<tr><td colspan=\"" + colspan + "\" class=\"usage-empty\">No usage for this selection. Choose a wider range or clear filters.</td></tr>";
	}

	function formatDimension(value, available) {
		return available ? formatNumber(value) : "not exposed";
	}

	function formatNumber(value) {
		if (value == null) {
			return "0";
		}
		return Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });
	}

	function formatPercent(value) {
		return Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 1 }) + "%";
	}

	function formatMilliseconds(value) {
		return formatNumber(value) + " ms";
	}

	function formatDateTime(value) {
		return new Date(value).toLocaleString();
	}

	function formatBucket(value) {
		var date = new Date(value);
		return state.Range === "hour" || state.Range === "day"
			? date.toLocaleTimeString(undefined, { hour: "numeric", timeZone: state.TimeZoneID })
			: date.toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: state.TimeZoneID });
	}

	function formatBucketFull(value) {
		var date = new Date(value);
		return state.Range === "hour" || state.Range === "day"
			? date.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: state.TimeZoneID })
			: date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: state.TimeZoneID });
	}

	// Failed requests must not present the previous range/filter totals as current data.
	function clearDashboardData() {
		lastResponse = null;
		["[data-summary-cards]", "[data-daily-rows]", "[data-provider-rows]", "[data-session-rows]", "[data-time-chart]", "[data-chart-legend]", "[data-aggregate-pies]"].forEach(function (selector) {
			var element = document.querySelector(selector);
			if (element) {
				element.innerHTML = "";
			}
		});
		resetLazyGraphs();
	}

	function renderWarning(message) {
		var warning = document.querySelector("[data-usage-warning]");
		warning.style.display = message ? "block" : "none";
		warning.textContent = message || "";
	}

	function setLoading(isLoading) {
		var loading = document.querySelector("[data-loading-state]");
		if (loading) {
			loading.textContent = isLoading ? "Loading..." : "";
		}
	}

	function escapeHtml(value) {
		return String(value == null ? "" : value)
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;")
			.replace(/'/g, "&#039;");
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initialize);
	}
	else {
		initialize();
	}
})();






