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
function consoleViewport(host, bar, area, keys, signal) {
	const panel = host.firstChild;
	let term, layout, lines = 0, paint = 0;
	panel.classList.add('bf-console');
	host.dispatchEvent(new CustomEvent('buffaly-focused-content', {
		bubbles:true, detail:{ toolbar:bar, signal, attach(owner) { layout = owner; } }
	}));
	if (layout) {
		host.classList.add('bf-console-host');
		panel.classList.add('bf-console-embedded');
	}
	function fit() {
		paint = 0;
		const screen = area.querySelector('.xterm-screen');
		const row = screen && term ? screen.offsetHeight / term.rows : 0;
		const content = term ? Math.max(6, lines + 1) * row + 24 : 0;
		layout?.setHeight(keys.offsetHeight + content);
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
	observer.observe(keys);
	signal.addEventListener('abort', () => {
		observer.disconnect();
		window.cancelAnimationFrame(paint);
		if (layout) host.classList.remove('bf-console-host');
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
		canExpand: Boolean(layout),
		toggle() { return layout.toggle(); }
	};
}

// Resize only the captured image. The relay validates the original window bounds on every input.
function desktopViewport(host, area, button, on, signal) {
	host.classList.add('bf-desktop-host');
	let image, zoom = 1, fit = false;
	function size() {
		if (!image?.naturalWidth || !area.clientWidth || !area.clientHeight) return;
		const width = area.clientWidth;
		const heightFit = area.clientHeight * image.naturalWidth / image.naturalHeight;
		// Fill the width on a foldable; Fit always reveals the entire frame without distortion.
		const baseWidth = Math.min(width, heightFit);
		const px = fit ? baseWidth : Math.max(baseWidth, Math.min(width, heightFit * 1.6)) * zoom;
		image.style.width = `${Math.floor(Math.max(baseWidth, px))}px`;
	}
	function scale(factor) {
		if (!image?.naturalWidth) return;
		const before = image.getBoundingClientRect();
		const x = (area.scrollLeft + area.clientWidth / 2) / before.width;
		const y = (area.scrollTop + area.clientHeight / 2) / before.height;
		const base = Math.min(area.clientWidth, area.clientHeight * image.naturalWidth / image.naturalHeight * 1.6);
		zoom = Math.min(4, before.width * factor / base);
		fit = false;
		size();
		area.scrollLeft = image.offsetWidth * x - area.clientWidth / 2;
		area.scrollTop = image.offsetHeight * y - area.clientHeight / 2;
	}
	const fitButton = button('Fit', 'compress-arrows-alt', () => {
		fit = true;
		zoom = 1;
		size();
	});
	const smaller = button('', 'minus', () => scale(.8));
	const larger = button('', 'plus', () => scale(1.25));
	for (const key of [fitButton, smaller, larger]) key.setAttribute('data-view','');
	for (const [key, label] of [[smaller,'Zoom out'], [larger,'Zoom in']]) {
		key.title = label;
		key.setAttribute('aria-label', label);
	}
	const observer = new ResizeObserver(size);
	observer.observe(area);
	signal.addEventListener('abort', () => {
		observer.disconnect();
		host.classList.remove('bf-desktop-host');
	}, { once:true });
	return current => {
		if (image !== current) {
			image = current;
			size();
		}
		fitButton.hidden = smaller.hidden = larger.hidden = false;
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
	.bf-desktop-host { display:block; width:100%; height:100%; min-height:0; }
	.bf-desktop-host .bf-remote { height:100%; min-height:0; grid-template-columns:minmax(0,1fr); }
	.bf-desktop-host .bf-remote-display { display:grid; grid-template-columns:minmax(0,1fr); grid-template-rows:minmax(0,1fr); min-height:0; overscroll-behavior:contain; touch-action:pan-x pan-y pinch-zoom; }
	.bf-desktop-host .bf-remote-display img { max-width:none; max-height:none; height:auto; user-select:none; }
	.bf-desktop-host .ops-v2-focused-tool-input-actions { gap:.35rem; padding:.45rem .5rem; position:relative; }
	.bf-desktop-host .ops-v2-focused-tool-input-actions button { min-height:2.5rem; min-width:2.5rem; white-space:nowrap; padding-inline:.65rem; }
	.bf-desktop-host .bf-remote-display { background:var(--buffaly-page-bg,#101827); }
	.bf-desktop-host [role=status] { font-weight:600; }
	.bf-desktop-host time { margin-inline-end:auto; }
	.bf-desktop-host input { position:absolute; width:1px; height:1px; clip-path:inset(50%); padding:0; border:0; }
	.bf-desktop-host button[data-view] { order:1; }
	.bf-desktop-host button[data-end] { order:2; margin-inline-start:.25rem; }
	@media(max-width:640px) {
		.bf-desktop-host .ops-v2-focused-tool-input-actions { gap:.25rem; padding:.35rem; }
		.bf-desktop-host .ops-v2-focused-tool-input-actions button { padding-inline:.45rem; }
		.bf-desktop-host button[data-end] { margin-inline-start:auto; }
	}
	.bf-desktop-host:fullscreen { background:var(--buffaly-page-panel,#fff); }
	.bf-desktop-host time { font-variant-numeric:tabular-nums; }
	.bf-remote-display .xterm { width:max-content; }
	.bf-console-host { display:block; height:100%; min-height:0; }
	.bf-remote.bf-console { min-height:0; grid-template-rows:auto minmax(0,1fr) auto; grid-template-columns:minmax(0,1fr); }
	.bf-remote.bf-console-embedded { height:100%; grid-template-rows:minmax(0,1fr) auto; }
	.bf-console .bf-remote-display { background:#000; padding:.6rem; min-height:0; overscroll-behavior:contain; }
	.bf-console .bf-console-keys:not([hidden]) { display:flex; gap:.35rem; padding:.4rem; overflow-x:auto; align-items:center; }
	.bf-console .bf-console-keys button { flex:1 0 auto; white-space:nowrap; }
	@media(max-width:640px) {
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
	let ending = false, finishRequested = false, retries = 0, bound = false;
	const activate = button(consoleMode ? "Start" : "Take control", consoleMode ? "play" : "mouse-pointer", () => {
		send(consoleMode ? "Start" : "Take");
	});
	const release = button("Release control", "hand-paper", () => { reset(); send("Release"); });
	// A window change is an explicit takeover, never a replay of the last gesture.
	function changeWindow(action) {
		reset();
		switchWindow.hidden = returnWindow.hidden = true;
		send(action);
	}
	const switchWindow = button('Switch to new window', 'external-link-alt', () => changeWindow('Switch'));
	const returnWindow = button('Return to original', 'arrow-left', () => changeWindow('Return'));
	// The server owns membership; never accept a URL or a target handle from the client.
	const pages = document.createElement('select');
	pages.setAttribute('aria-label', 'Browser window');
	pages.hidden = true;
	bar.append(pages);
	let labels = '';
	on(pages, 'change', () => {
		pending.length = 0;
		field.value = '';
		pages.disabled = true;
		send('Select', pages.value);
	});
	function showPages(reply) {
		const names = reply.BrowserOrigins;
		if (!names) return;
		if (!Array.isArray(names) || !names.length || !names[reply.BrowserIndex]) throw new Error('Invalid window selection.');
		const key = JSON.stringify(names);
		if (key !== labels) {
			pages.replaceChildren(...names.map((name, i) => {
				const option = document.createElement('option');
				option.value = String(i);
				option.textContent = names.length === 1 ? name : `${i + 1}. ${name}`;
				return option;
			}));
			labels = key;
		}
		pages.value = String(reply.BrowserIndex);
		pages.disabled = names.length === 1;
		pages.hidden = false;
	}
	const keys = document.createElement('div');
	keys.className = 'bf-console-keys';
	keys.hidden = true;
	if (consoleMode) host.firstChild.append(keys);
	const view = consoleMode ? consoleViewport(host, bar, area, keys, life.signal) : null;
	const keyboard = button("Keyboard", "keyboard", () => (terminal || field).focus(), consoleMode ? keys : bar);
	const finish = button('End session', 'times', () => {
		if (ended || finishRequested) return;
		finishRequested = true;
		reset();
		status.textContent = 'Ending session…';
		if (bound && socket?.readyState === WebSocket.OPEN) send('Finish');
		else void connect();
	});
	const cancel = button("Cancel", "times", () => { reset(); send("Cancel"); });
	const retry = button("Reconnect", "sync-alt", connect);
	const close = button("Close", "times", () => host.dispatchEvent(new CustomEvent("buffaly-remote-close", { bubbles:true })));
	const desktop = consoleMode ? null : desktopViewport(host, area, button, on, life.signal);
	function showExpansion(full) {
		expand.firstChild.className = full ? 'fas fa-compress' : 'fas fa-expand';
		const label = full ? 'Restore' : 'Full screen';
		if (consoleMode) expand.lastChild.textContent = label;
		else {
			expand.title = label;
			expand.setAttribute('aria-label', label);
		}
		expand.setAttribute('aria-pressed', String(full));
	}
	const expand = button('Full screen', 'expand', async () => {
		if (view?.canExpand) return showExpansion(view.toggle());
		try {
			if (document.fullscreenElement === host) await document.exitFullscreen();
			else await host.requestFullscreen();
		} catch { status.textContent = 'Full screen unavailable'; }
	});
	if (!view?.canExpand) on(document, 'fullscreenchange', () => showExpansion(document.fullscreenElement === host));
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
	if (!consoleMode) {
		bar.append(field);
		finish.setAttribute('data-end','');
		expand.setAttribute('data-view','');
		time.title = 'Time remaining';
		// Keep the shared button glyphs and accessible names without a second text entry row.
		for (const [key, label] of [[expand,'Full screen'],[release,'Release control']]) {
			key.title = label;
			key.setAttribute('aria-label',label);
			if (key.lastChild?.nodeType === 3) key.lastChild.textContent = '';
		}
	}
	function reset() {
		pending.length = 0;
		controlling = false;
		field.value = "";
		field.hidden = true;
		clearTimeout(timer);
	}
	function stop() {
		generation++;
		pages.hidden = true;
		bound = false;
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
		finish.hidden = consoleMode || ended;
	}
	function lost(label, recover = false) {
		stop();
		status.textContent = label;
		retry.hidden = ended || Date.now() >= state.Deadline;
		close.hidden = !ended && !retry.hidden;
		primary(retry.hidden ? close : retry);
		if (!consoleMode && !retry.hidden && !document.hidden && (recover || finishRequested)) {
			if (retries < 5) {
				status.textContent = finishRequested ? 'Ending session…' : 'Reconnecting…';
				timer = setTimeout(connect, 350 * 2 ** retries++);
			} else if (finishRequested) {
				finishRequested = false;
				status.textContent = 'End not confirmed. Try again.';
			}
		}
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
		watchdog = setTimeout(() => lost("No response. Check the last entry.", true), Action === "Bind" ? 70000 : 10000);
		socket.send(JSON.stringify({ Sequence:++sequence, Action, Text, X, Y }));
	}
	async function connect() {
		stop();
		if (ended || life.signal.aborted || Date.now() >= state.Deadline) return;
		if (document.hidden) return lost("Paused");
		const epoch = generation;
		busy = ending = false;
		sequence = 0;
		frameDue = Infinity;
		status.textContent = finishRequested ? 'Ending session…' : 'Connecting…';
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
			watchdog = setTimeout(() => lost("Connection unavailable", true), 8000);
			socket.onopen = () => {
				if (epoch !== generation) return;
				clearTimeout(watchdog);
				socket.send(state.Id);
				send("Bind");
			};
			socket.onclose = () => { if (epoch === generation) lost("Disconnected. Check access or reopen the handoff.", true); };
			socket.onmessage = async event => {
				if (epoch !== generation) return;
				try {
					const reply = JSON.parse(event.data);
					if (reply.Final) { ended = true; lost(reply.Status); return; }
					// Finish is explicit user intent, never input. A new pipe must Bind first,
					// even when the selected window no longer permits capture.
					bound = true;
					if (finishRequested) {
						clearTimeout(watchdog);
						busy = false;
						pending.length = 0;
						send('Finish');
						return;
					}
					if (reply.Data) {
						if (consoleMode) await new Promise(resolve => terminal.write(Uint8Array.from(atob(reply.Data), c => c.charCodeAt(0)),resolve));
						else { picture.src = "data:image/jpeg;base64," + reply.Data; await picture.decode(); }
					}
					if (generation !== epoch) return;
					clearTimeout(watchdog);
					busy = false;
					if (finishRequested) { pending.length = 0; send('Finish'); return; }
					if (!consoleMode && ending && pending.length) { send(...pending.shift()); return; }
					if (!consoleMode && ['Switch','Return'].includes(pending[0]?.[0])) { send(...pending.shift()); return; }
					if (reply.DiscardInput) { pending.length = 0; field.value = ''; }
					showPages(reply);
					if (consoleMode && reply.Data) view.update(terminal);
					if (status.textContent !== reply.Status) status.textContent = reply.Status;
					const was = controlling;
					controlling = ["Controlling","Running"].includes(reply.Status);
					// Only a captured image moves the deadline. Input acknowledgements cannot defer it.
					if (!consoleMode && reply.Data) frameDue = performance.now() + Math.min(140,state.Interval);
					const closed = reply.Status === 'Window closed' && reply.CanReturn;
					if (!controlling && !closed && !["Watching","Ready"].includes(reply.Status)) return lost(reply.Status, reply.Status.startsWith('Paused'));
					if (!consoleMode && reply.Data) { desktop(picture); retries = 0; }
					if (was && !controlling && !pending.some(a => a[0] === "Finish" || a[0] === "Cancel")) reset();
					switchWindow.hidden = !reply.CanSwitch;
					returnWindow.hidden = !reply.CanReturn;
					if (picture) picture.hidden = !!closed;
					activate.hidden = controlling || closed;
					keyboard.hidden = !controlling;
					field.hidden = release.hidden = consoleMode || !controlling;
					if (consoleMode && !controlling) area.inert = true;
					else area.inert = false;
					finish.hidden = consoleMode;
					cancel.hidden = !consoleMode;
					if (consoleMode) {
						keys.hidden = !controlling;
						if (link) link.hidden = !controlling;
					}
					expand.hidden = !view?.canExpand && !document.fullscreenEnabled;
					primary(closed ? returnWindow : reply.CanSwitch ? switchWindow : !controlling ? activate : consoleMode ? enter : keyboard);
					if (!was && controlling && !window.matchMedia('(any-pointer: coarse)').matches) (terminal || field).focus();
					if (!consoleMode && controlling && !ending && performance.now() >= frameDue) send("Frame");
					else if (pending.length) send(...pending.shift());
					else {
						ending = false;
						const delay = !controlling ? Math.max(500,state.Interval) : consoleMode ? (reply.Data ? 0 : Math.min(140,state.Interval)) : Math.max(0,frameDue-performance.now());
						timer = setTimeout(() => send(consoleMode ? "Read" : "Frame"), delay);
					}
				} catch { if (generation === epoch) lost("Display interrupted", true); }
			};
		} catch { if (generation === epoch) lost("Unable to open the display"); }
	}
	function point(event, action) {
		if (!controlling || event.target !== picture) return;
		event.preventDefault();
		const r = picture.getBoundingClientRect();
		send(action,"",(event.clientX-r.left)/r.width,(event.clientY-r.top)/r.height);
		if (!window.matchMedia('(any-pointer: coarse)').matches) field.focus({ preventScroll:true });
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
	on(bar,"keydown",e => {
		if (e.key === "Escape" && e.target !== field) host.dispatchEvent(new CustomEvent("buffaly-remote-hide", { bubbles:true }));
	});
	// Browser chrome, fullscreen transitions and the IME can blur a visible viewer.
	// Discard unfinished gestures, not the lease. Hidden pages still tear down the socket.
	on(window,'blur',() => {
		if (!consoleMode && controlling && !ending && !finishRequested) {
			pending.length = 0;
			field.value = '';
		}
	});
	function resume() {
		if (!consoleMode && !ended && !document.hidden && !bound && socket?.readyState !== WebSocket.CONNECTING) {
			retries = 0;
			void connect();
		}
	}
	on(document,'visibilitychange',() => {
		if (document.hidden && !ended) lost('Paused');
		else resume();
	});
	on(window,'online',resume);
	on(window,'pageshow',e => { if (e.persisted) resume(); });
	on(window,"pagehide",stop);
	const clock = setInterval(() => {
		const seconds = Math.ceil((state.Deadline-Date.now())/1000);
		time.textContent = ended ? '' : consoleMode ? `${Math.max(0,seconds)}s left` : `${Math.floor(Math.max(0,seconds)/60)}:${String(Math.max(0,seconds)%60).padStart(2,'0')}`;
		if (seconds <= 0 && !ended) { ended = true; lost("Time expired"); }
		if (ended) clearInterval(clock);
	},1000);
	host.dispatchEvent(new CustomEvent("buffaly-component-ready",{ bubbles:true, detail:{moduleName:"DesktopViewer",screen:"remote"} }));
	void connect();
	return () => { life.abort(); clearInterval(clock); stop(); };
}
