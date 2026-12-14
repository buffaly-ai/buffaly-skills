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

// Keep the Windows 96 × 28 character grid intact. Size its viewport to the live prompt,
// including when a software keyboard changes the visual viewport without resizing the page.
function consoleViewport(host, bar, area, on, signal) {
	const panel = host.firstChild;
	const shell = host.closest('.ops-v2-focused-tool-input-shell');
	const overlay = shell?.closest('.ops-v2-focused-tool-input-host--interactive-site');
	const chrome = shell?.querySelector('.ops-v2-focused-tool-input-chrome');
	const frame = overlay || panel;
	const viewport = window.visualViewport;
	let term, expanded = false, lines = 0, paint = 0;
	panel.classList.add('bf-console');
	bar.classList.add('bf-console-actions');
	if (chrome) {
		// Reuse the focused dialog's title and Hide action instead of another title row.
		chrome.append(bar);
		panel.classList.add('bf-console-embedded');
	}
	function fit() {
		paint = 0;
		const screen = area.querySelector('.xterm-screen');
		const row = screen && term ? screen.offsetHeight / term.rows : 0;
		const height = viewport ? viewport.height : window.innerHeight;
		frame.style.setProperty('--bf-console-height', `${height}px`);
		frame.style.setProperty('--bf-console-top', `${viewport ? viewport.offsetTop : 0}px`);
		const keys = panel.querySelector('.bf-console-keys');
		const controls = (chrome || bar).offsetHeight + keys.offsetHeight;
		const content = term ? Math.max(6, lines + 1) * row + 24 : 0;
		frame.style.setProperty('--bf-console-size', `${Math.ceil(controls + content + 4)}px`);
		if (!row) return;
		// Don't pull the user back to the prompt when reading terminal scrollback.
		const buffer = term.buffer.active;
		if (buffer.viewportY !== buffer.baseY) return;
		const top = row * buffer.cursorY, left = screen.offsetWidth * buffer.cursorX / term.cols;
		if (top < area.scrollTop || top + row + 20 > area.scrollTop + area.clientHeight)
			area.scrollTop = Math.max(0, top + row + 20 - area.clientHeight);
		if (left < area.scrollLeft || left + 24 > area.scrollLeft + area.clientWidth)
			area.scrollLeft = Math.max(0, left + 24 - area.clientWidth);
	}
	function schedule() {
		if (!paint && !signal.aborted) paint = window.requestAnimationFrame(fit);
	}
	const observer = new ResizeObserver(schedule);
	observer.observe(area);
	observer.observe(chrome || bar);
	on(window, 'resize', schedule);
	if (viewport) {
		on(viewport, 'resize', schedule);
		on(viewport, 'scroll', schedule);
	}
	signal.addEventListener('abort', () => {
		observer.disconnect();
		window.cancelAnimationFrame(paint);
		if (chrome) bar.remove();
		frame.classList.remove('bf-console-expanded');
		for (const name of ['height', 'top', 'size']) frame.style.removeProperty('--bf-console-' + name);
	}, { once:true });
	return {
		update(current) {
			term = current;
			lines = 0;
			if (term) {
				const buffer = term.buffer.active;
				lines = buffer.cursorY + 1;
				for (let y = term.rows - 1; y >= lines; y--) {
					if (buffer.getLine(buffer.baseY + y)?.translateToString(true)) { lines = y + 1; break; }
				}
			}
			schedule();
		},
		toggle() {
			expanded = !expanded;
			frame.classList.toggle('bf-console-expanded', expanded);
			schedule();
			return expanded;
		}
	};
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
	.bf-remote-display .xterm { width:max-content; }
	.ops-v2-focused-tool-input-host--interactive-site:has(.bf-console) {
		top:var(--bf-console-top,0); height:var(--bf-console-height,100dvh); bottom:auto;
		padding:clamp(.25rem,1.5vw,1rem); align-items:center; justify-content:center; box-sizing:border-box;
	}
	.ops-v2-focused-tool-input-host--interactive-site .ops-v2-focused-tool-input-shell:has(.bf-console) {
		height:min(100%,var(--bf-console-size,18rem)); max-width:60rem; min-height:0;
	}
	.ops-v2-focused-tool-input-host--interactive-site.bf-console-expanded { padding:0; }
	.ops-v2-focused-tool-input-host--interactive-site.bf-console-expanded .ops-v2-focused-tool-input-shell:has(.bf-console) {
		max-width:none; height:100%; border-radius:0;
	}
	.ops-v2-focused-tool-input-chrome:has(.bf-console-actions) { flex:none; flex-wrap:wrap; padding:.45rem .6rem; gap:.4rem; }
	.ops-v2-focused-tool-input-chrome:has(.bf-console-actions) > .ops-v2-focused-tool-input-title { flex:1 0 8rem; }
	.ops-v2-focused-tool-input-chrome:has(.bf-console-actions) > :not(.bf-console-actions).ops-v2-focused-tool-input-actions { order:2; }
	.bf-console-actions.ops-v2-focused-tool-input-actions { display:flex; align-items:center; max-width:100%; flex-wrap:wrap; gap:.4rem; }
	.ops-v2-interactive-site-root :has(> .bf-console-embedded) { display:block; height:100%; min-height:0; }
	.bf-console-actions [hidden], .bf-console-keys[hidden] { display:none; }
	.bf-console-actions time { font-variant-numeric:tabular-nums; }
	.bf-remote.bf-console { height:min(var(--bf-console-height,100dvh),var(--bf-console-size,18rem)); min-height:0; grid-template-rows:auto minmax(0,1fr) auto; grid-template-columns:minmax(0,1fr); }
	.bf-remote.bf-console-embedded { height:100%; grid-template-rows:minmax(0,1fr) auto; }
	.bf-console.bf-console-expanded { position:fixed; inset:var(--bf-console-top,0) 0 auto; height:var(--bf-console-height,100dvh); z-index:1; background:var(--buffaly-page-panel,#fff); }
	.bf-console .bf-remote-display { background:#000; padding:.6rem; min-height:0; overscroll-behavior:contain; }
	.bf-console .bf-console-keys { display:flex; gap:.35rem; padding:.4rem; overflow-x:auto; align-items:center; }
	.bf-console .bf-console-keys button { flex:1 0 auto; white-space:nowrap; }
	@media(max-width:640px) {
		.ops-v2-focused-tool-input-chrome:has(.bf-console-actions) > .bf-console-actions { order:3; flex:1 0 100%; }
		.bf-console .bf-console-keys button { padding-inline:.45rem; min-width:2.4rem; min-height:2.6rem; }
		.bf-console .bf-console-keys button:nth-child(-n+4) i { display:none; }
		.bf-console .bf-console-keys { gap:.2rem; padding-inline:.2rem; }
	}`;
	host.append(layout);
	const bar = host.firstChild.firstChild, status = bar.firstChild, time = bar.lastChild, area = bar.nextSibling;
	const button = (label, icon, fn, target = bar) => {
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
		target.append(b);
		return b;
	};
	let socket, timer, watchdog, sequence, busy, controlling, terminal, picture, ended = false, generation = 0;
	const pending = [];
	let ending = false;
	const activate = button(consoleMode ? "Start" : "Take control", consoleMode ? "play" : "mouse-pointer", () => send(consoleMode ? "Start" : "Take"));
	const release = button("Release control", "hand-paper", () => { reset(); send("Release"); });
	const keys = document.createElement('div');
	keys.className = 'bf-console-keys';
	keys.hidden = true;
	if (consoleMode) host.firstChild.append(keys);
	const view = consoleMode ? consoleViewport(host, bar, area, on, life.signal) : null;
	const keyboard = button("Keyboard", "keyboard", () => (terminal || field).focus(), consoleMode ? keys : bar);
	const finish = button(state.Mode === "Watch" ? "Stop watching" : "Hand back", "check", () => { reset(); send("Finish"); });
	const cancel = button("Cancel", "times", () => { reset(); send("Cancel"); });
	const retry = button("Reconnect", "sync-alt", connect);
	const close = button("Close", "times", () => host.dispatchEvent(new CustomEvent("buffaly-remote-close", { bubbles:true })));
	const expand = consoleMode && button('Full screen', 'expand', () => {
		const full = view.toggle();
		expand.firstChild.className = full ? 'fas fa-compress' : 'fas fa-expand';
		expand.lastChild.textContent = full ? 'Restore' : 'Full screen';
		expand.setAttribute('aria-pressed', String(full));
	});
	// Send VT input through the same ordered queue as physical keys. Don't focus the IME on taps.
	function shortcut(label, icon, text) {
		const key = button(label, icon, () => {
			if (!controlling || ending) return;
			const arrow = text.startsWith('\x1b[') && terminal.modes.applicationCursorKeysMode;
			send('Input', arrow ? '\x1bO' + text.at(-1) : text);
		}, keys);
		key.hidden = false;
		on(key, 'mousedown', e => e.preventDefault());
		return key;
	}
	let enter;
	if (consoleMode) {
		enter = shortcut('Enter', 'level-down-alt', '\r');
		shortcut('Tab', 'indent', '\t');
		shortcut('Esc', 'sign-out-alt', '\x1b');
		for (const [direction, code] of [['left','D'],['up','A'],['down','B'],['right','C']]) {
			const key = shortcut('', 'arrow-' + direction, '\x1b[' + code);
			key.setAttribute('aria-label', 'Arrow ' + direction);
			key.title = 'Arrow ' + direction;
		}
	}
	function primary(command) {
		for (const b of [...bar.querySelectorAll("button"), ...keys.querySelectorAll('button')])
			b.className = "ops-v2-focused-tool-input-minimize" + (b === command ? " ops-v2-focused-tool-input-done" : "");
	}
	let frameDue = Infinity;
	let link;
	if (state.GitHub) {
		link = document.createElement("a");
		link.href = "https://github.com/login/device";
		link.target = "_blank";
		link.rel = "noopener noreferrer";
		link.textContent = "Open GitHub on this device";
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
		keys.hidden = true;
		if (link) link.hidden = true;
		view?.update(null);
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
				view.update(terminal);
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
					if (consoleMode && reply.Data) view.update(terminal);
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
					if (consoleMode) {
						keys.hidden = !controlling;
						expand.hidden = false;
						if (link) link.hidden = !controlling;
					}
					primary(!controlling ? activate : consoleMode ? enter : release);
					if (!was && controlling && (!consoleMode || !window.matchMedia('(any-pointer: coarse)').matches)) (terminal || field).focus();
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
