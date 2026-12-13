const base = "/web-modules/DesktopViewer/";
let terminalAssets;
function assets() {
	if (!terminalAssets) terminalAssets = new Promise((resolve, reject) => {
		const css = document.createElement("link");
		css.rel = "stylesheet";
		css.href = base + "vendor/xterm.css";
		const script = document.createElement("script");
		script.src = base + "vendor/xterm.js";
		let remaining = 2;
		css.onload = script.onload = () => { if (--remaining === 0) resolve(); };
		css.onerror = script.onerror = () => {
			terminalAssets = undefined;
			css.remove(); script.remove();
			reject(new Error("Terminal assets unavailable"));
		};
		document.head.append(css, script);
	});
	return terminalAssets;
}

// One outstanding request. A closed connection discards unacknowledged input, never resends it.
export function mountRemote(host, state) {
	const consoleMode = state.Mode === "Console";
	const life = new AbortController();
	const on = (node, type, fn) => node.addEventListener(type, fn, { signal: life.signal });
	host.innerHTML = `<div class="bf-remote"><div class="ops-v2-focused-tool-input-actions"><span role="status"></span><time></time></div><div class="bf-remote-display"></div></div>`;
	// The generated shell excludes selectors used only by optional modules.
	const layout = document.createElement("style");
	layout.textContent = `
	.bf-remote { display:grid; grid-template-rows:auto minmax(0,1fr); height:min(72dvh,920px); min-height:240px; }
	.bf-remote .ops-v2-focused-tool-input-actions { display:flex; flex-wrap:wrap; align-items:center; gap:.5rem; }
	.bf-remote [hidden] { display:none; }
	.bf-remote-display { overflow:auto; min-width:0; }
	.bf-remote-display img { display:block; max-width:100%; max-height:100%; margin:auto; }
	.bf-remote-display .xterm { width:max-content; }`;
	host.append(layout);
	const bar = host.firstChild.firstChild, status = bar.firstChild, time = bar.lastChild, area = bar.nextSibling;
	const button = (label, icon, fn) => {
		const b = document.createElement("button");
		b.type = "button";
		b.className = "ops-v2-focused-tool-input-minimize";
		b.textContent = label;
		const glyph = document.createElement("i");
		glyph.className = `fas fa-${icon}`;
		glyph.setAttribute("aria-hidden","true");
		b.prepend(glyph, " ");
		b.hidden = true;
		on(b,"click",fn);
		bar.append(b);
		return b;
	};
	let socket, timer, watchdog, sequence, busy, controlling, terminal, picture, ended = false, generation = 0;
	const pending = [];
	let ending = false;
	const activate = button(consoleMode ? "Start" : "Take control", consoleMode ? "play" : "mouse-pointer", () => send(consoleMode ? "Start" : "Take"));
	const release = button("Release control", "hand-paper", () => { reset(); send("Release"); });
	const keyboard = button("Keyboard", "keyboard", () => (terminal || field).focus());
	const finish = button(state.Mode === "Watch" ? "Stop watching" : "Hand back", "check", () => { reset(); send("Finish"); });
	const cancel = button("Cancel command", "times", () => { reset(); send("Cancel"); });
	const retry = button("Reconnect", "sync-alt", connect);
	const close = button("Close", "times", () => host.dispatchEvent(new CustomEvent("buffaly-remote-close", { bubbles:true })));
	function primary(command) {
		for (const b of bar.querySelectorAll("button"))
			b.className = "ops-v2-focused-tool-input-minimize" + (b === command ? " ops-v2-focused-tool-input-done" : "");
	}
	let frameDue = Infinity;
	if (state.GitHub) {
		const link = document.createElement("a");
		link.href = "https://github.com/login/device";
		link.target = "_blank";
		link.rel = "noopener noreferrer";
		link.textContent = "Open GitHub";
		bar.append(link);
	}
	const field = document.createElement("input");
	field.type = "password";
	field.autocomplete = "off";
	field.setAttribute("aria-label","Type in the selected window");
	field.placeholder = "Type in window";
	field.hidden = true;
	if (!consoleMode) bar.append(field);
	function reset() {
		pending.length = 0;
		controlling = false;
		field.value = "";
		field.hidden = true;
		clearTimeout(timer);
	}
	function stop() {
		generation++;
		reset();
		clearTimeout(watchdog);
		socket?.close();
		terminal?.dispose();
		terminal = null;
		area.replaceChildren();
		for (const b of bar.querySelectorAll("button")) b.hidden = true;
	}
	function lost(label) {
		stop();
		status.textContent = label;
		retry.hidden = ended || Date.now() >= state.Deadline;
		close.hidden = !ended && !retry.hidden;
		primary(retry.hidden ? close : retry);
	}
	function send(Action,Text = "",X = 0,Y = 0) {
		if (ended || socket?.readyState !== WebSocket.OPEN) return;
		if (ending && !["Cancel","Finish","Release"].includes(Action)) return;
		if (["Cancel","Finish","Release"].includes(Action)) ending = true;
		clearTimeout(timer);
		if (busy) {
			if (pending.length >= 32) return lost("Input paused. Check the last entry.");
			pending.push([Action,Text,X,Y]);
			return;
		}
		busy = true;
		watchdog = setTimeout(() => lost("No response. Check the last entry."), Action === "Bind" ? 70000 : 10000);
		socket.send(JSON.stringify({ Sequence:++sequence, Action, Text, X, Y }));
	}
	async function connect() {
		stop();
		if (ended || life.signal.aborted) return;
		if (document.hidden) return lost("Paused");
		const epoch = generation;
		busy = ending = false;
		sequence = 0;
		frameDue = Infinity;
		status.textContent = "Connecting…";
		try {
			if (consoleMode) {
				await assets();
				if (generation !== epoch) return;
				terminal = new window.Terminal({ cols:96, rows:28, scrollback:500, allowProposedApi:false });
				terminal.open(area);
				terminal.onData(data => {
					if (!controlling || generation !== epoch) return;
					if (data.length > 4096) lost("Input too long");
					else send("Input",data);
				});
			} else {
				picture = document.createElement("img");
				picture.alt = "Selected window";
				picture.draggable = false;
				area.append(picture);
			}
			socket = new WebSocket(`wss://${location.host}${base}remote`);
			watchdog = setTimeout(() => lost("Connection unavailable"), 8000);
			socket.onopen = () => {
				if (epoch !== generation) return;
				clearTimeout(watchdog);
				socket.send(state.Id);
				send("Bind");
			};
			socket.onclose = () => { if (epoch === generation) lost("Disconnected. Check access or reopen the handoff."); };
			socket.onmessage = async event => {
				if (epoch !== generation) return;
				try {
					const reply = JSON.parse(event.data);
					if (reply.Final) { ended = true; lost(reply.Status); return; }
					if (reply.Data) {
						if (consoleMode) await new Promise(resolve => terminal.write(Uint8Array.from(atob(reply.Data), c => c.charCodeAt(0)),resolve));
						else { picture.src = "data:image/jpeg;base64," + reply.Data; await picture.decode(); }
					}
					if (generation !== epoch) return;
					clearTimeout(watchdog);
					busy = false;
					if (status.textContent !== reply.Status) status.textContent = reply.Status;
					const was = controlling;
					controlling = ["Controlling","Running"].includes(reply.Status);
					// Only a captured image moves the deadline. Input acknowledgements cannot defer it.
					if (!consoleMode && reply.Data) frameDue = performance.now() + Math.min(140,state.Interval);
					if (!controlling && !["Watching","Ready"].includes(reply.Status)) return lost(reply.Status);
					if (was && !controlling && !pending.some(a => a[0] === "Finish" || a[0] === "Cancel")) reset();
					activate.hidden = controlling;
					keyboard.hidden = !controlling;
					field.hidden = release.hidden = consoleMode || !controlling;
					if (consoleMode && !controlling) area.inert = true;
					else area.inert = false;
					finish.hidden = consoleMode;
					cancel.hidden = !consoleMode;
					primary(!controlling ? activate : consoleMode ? keyboard : release);
					if (!was && controlling) (terminal || field).focus();
					if (!consoleMode && controlling && !ending && performance.now() >= frameDue) send("Frame");
					else if (pending.length) send(...pending.shift());
					else {
						ending = false;
						const delay = !controlling ? Math.max(500,state.Interval) : consoleMode ? (reply.Data ? 0 : Math.min(140,state.Interval)) : Math.max(0,frameDue-performance.now());
						timer = setTimeout(() => send(consoleMode ? "Read" : "Frame"), delay);
					}
				} catch { if (generation === epoch) lost("Display interrupted"); }
			};
		} catch { if (generation === epoch) lost("Unable to open the display"); }
	}
	function point(event, action) {
		if (!controlling || event.target !== picture) return;
		event.preventDefault();
		const r = picture.getBoundingClientRect();
		send(action,"",(event.clientX-r.left)/r.width,(event.clientY-r.top)/r.height);
		field.focus({ preventScroll:true });
	}
	on(area,"click",e => point(e,"Click"));
	on(area,"wheel",e => point(e,e.deltaY < 0 ? "Up" : "Down"));
	on(field,"beforeinput",e => {
		if (controlling && e.inputType === "deleteContentBackward") { e.preventDefault(); send("Key","Backspace"); }
	});
	on(field,"input",e => {
		if (e.isComposing) return;
		const text = field.value;
		field.value = "";
		if (controlling && text) send("Text",text);
	});
	on(field,"keydown",e => {
		if (e.isComposing || !controlling || e.shiftKey && e.key === "Tab") return;
		if (["Tab","Backspace","Enter","Delete","Escape","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key)) {
			e.preventDefault(); e.stopPropagation(); send("Key",e.key);
		}
	});
	on(bar,"keydown",e => { if (e.key === "Escape" && e.target !== field) host.closest(".ops-v2-focused-tool-input-shell")?.querySelector(".ops-v2-focused-tool-input-minimize")?.click(); });
	on(window,"blur",() => { if (!consoleMode && !ended) lost("Paused"); });
	on(document,"visibilitychange",() => { if (document.hidden && !ended) lost("Paused"); });
	on(window,"pagehide",stop);
	const clock = setInterval(() => {
		const seconds = Math.ceil((state.Deadline-Date.now())/1000);
		time.textContent = ended ? "" : `${Math.max(0,seconds)}s left`;
		if (seconds <= 0 && !ended) { ended = true; lost("Time expired"); }
		if (ended) clearInterval(clock);
	},1000);
	host.dispatchEvent(new CustomEvent("buffaly-component-ready",{ bubbles:true, detail:{moduleName:"DesktopViewer",screen:"remote"} }));
	void connect();
	return () => { life.abort(); clearInterval(clock); stop(); };
}
