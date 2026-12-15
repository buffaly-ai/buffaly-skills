(function () {
    "use strict";

    const config = (window.BuffalyWebModuleConfig && window.BuffalyWebModuleConfig.OntologyWorkbench) || {};
    const methodRunnerUrl = "/web-modules/OntologyWorkbench/method-runner";
    const prototypeViewerUrl = "/web-modules/OntologyWorkbench/prototype-viewer";
    function extractProtoScriptSymbolName(href) {
        try {
            const url = new URL(String(href || "").trim());
            if (url.protocol.toLowerCase() !== "buffaly:") {
                return "";
            }
            if (String(url.hostname || "").toLowerCase() !== "protoscript") {
                return "";
            }
            if (String(url.pathname || "").toLowerCase().indexOf("/symbol") !== 0) {
                return "";
            }
            const queryName = String(url.searchParams.get("name") || "").trim();
            if (!queryName) {
                return "";
            }
            const hash = String(url.hash || "").trim();
            return hash && hash.charAt(0) === "#" ? queryName + hash : queryName;
        } catch {
            return "";
        }
    }

    function findProtoScriptSymbolAnchor(target) {
        const anchor = target instanceof Element ? target.closest("a[href^=\"buffaly://\"]") : null;
        if (!(anchor instanceof window.HTMLAnchorElement)) {
            return null;
        }
        return extractProtoScriptSymbolName(anchor.getAttribute("href")) ? anchor : null;
    }

    function openPrototypeViewer(prototypeName) {
        const symbol = String(prototypeName || "").trim();
        if (!symbol) {
            return false;
        }
        const url = new URL(prototypeViewerUrl, window.location.origin);
        url.searchParams.set("prototypeName", symbol);
        const context = window.BuffalyAgentSessionContext;
        const sessionKey = context && typeof context.getActiveSessionKey === "function"
            ? String(context.getActiveSessionKey() || "").trim()
            : "";
        if (sessionKey) {
            url.searchParams.set("sessionKey", sessionKey);
        }
        window.open(url.toString(), "_blank", "noopener");
        return true;
    }

    function interceptProtoScriptSymbolClicks() {
        document.addEventListener("pointerdown", function (evt) {
            if (!findProtoScriptSymbolAnchor(evt.target)) {
                return;
            }
            evt.stopImmediatePropagation();
        }, true);
        document.addEventListener("click", function (evt) {
            const anchor = findProtoScriptSymbolAnchor(evt.target);
            if (!anchor) {
                return;
            }
            evt.preventDefault();
            evt.stopImmediatePropagation();
            openPrototypeViewer(extractProtoScriptSymbolName(anchor.getAttribute("href")));
        }, true);
    }

    interceptProtoScriptSymbolClicks();
}());
