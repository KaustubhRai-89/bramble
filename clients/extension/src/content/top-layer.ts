// A page can show a form in the browser's top layer: a <dialog> opened with showModal(), a popover,
// an element gone fullscreen. The top layer paints over every z-index, and a modal dialog makes the
// rest of the page inert, so UI hung off <body> is drawn behind the form and takes no clicks. Our
// hosts go inside that element instead. See docs/autofill.md.

import { deepActiveElement, parentAcrossShadow } from "./detection";

function matches(el: Element, selector: string): boolean {
	try {
		return el.matches(selector);
	} catch {
		// An engine that doesn't know the pseudo-class (jsdom).
		return false;
	}
}

/** Where UI for an element goes: the end of `parent`, in its slot `slot` where it has slots. */
interface Layer {
	parent: Element;
	slot: string;
	/** `parent` is in the top layer, so only the top layer can paint over it. */
	top: boolean;
}

/** The nearest top-layer element around `el` that matches `selector`, else <body>. */
function layerOf(el: Element | null, selector: string): Layer {
	// A field slotted into a component's own dialog: beside it, in its slot, is inside the dialog
	// too, and stays in the field's tree, where the hit tests look.
	let slotted: Layer | null = null;
	for (let node = el; node && node !== document.body; ) {
		if (node !== document.documentElement && matches(node, selector)) {
			return slotted ?? { parent: node, slot: "", top: true };
		}
		const slot: HTMLSlotElement | null = node.assignedSlot;
		if (slot && node.parentElement) {
			slotted ??= { parent: node.parentElement, slot: node.slot, top: true };
		}
		node = slot ?? parentAcrossShadow(node);
	}
	return { parent: document.body ?? document.documentElement, slot: "", top: false };
}

const raised = new WeakSet<HTMLElement>();

/** Whether `host` is in the top layer itself, where fixed positions count from the viewport. */
export function isRaised(host: HTMLElement): boolean {
	return raised.has(host);
}

function raise(host: HTMLElement): void {
	if (typeof host.showPopover !== "function") return;
	host.setAttribute("popover", "manual");
	// Undo what the browser gives every popover: centred, bordered, on an opaque background.
	const { style } = host;
	for (const side of ["top", "right", "bottom", "left"]) {
		if (!style.getPropertyValue(side)) style.setProperty(side, "auto");
	}
	style.position = "fixed";
	style.margin = style.padding = style.border = "0";
	style.overflow = "visible";
	style.background = "transparent";
	try {
		if (raised.has(host)) host.hidePopover();
		host.showPopover();
		raised.add(host);
	} catch {
		// The page took the host out as it went in. The next placement tries again.
	}
}

function lower(host: HTMLElement, position: string): void {
	host.removeAttribute("popover");
	host.style.position = position;
	raised.delete(host);
}

function putIn(host: HTMLElement, layer: Layer, over: string | null): boolean {
	const moved = host.parentNode !== layer.parent || !host.isConnected;
	if (moved) {
		if (raised.has(host) && over) lower(host, over);
		host.slot = layer.slot;
		layer.parent.appendChild(host);
	}
	// The top layer stacks in the order things entered it, so a host that was hidden while its dialog
	// closed and opened again enters it afresh.
	if (over && layer.top && (!raised.has(host) || host.style.display === "none")) raise(host);
	return moved;
}

/**
 * Put `host` where it can be seen and clicked beside `el`. Returns true when that moved it, which
 * reloads any frame inside. A host that reaches outside the element's own box gives its `position`
 * as `over`: in a top-layer element it goes into the top layer too, or a dialog that scrolls or is
 * transformed would clip it.
 */
export function placeHost(host: HTMLElement, el: Element | null, over: string | null): boolean {
	return putIn(host, layerOf(el, ":is(:modal, :popover-open)"), over);
}

/** Put a page-level `host` over the modal dialog the user is in, if one is open. */
export function placeOverPage(host: HTMLElement, over: string): boolean {
	const around = layerOf(deepActiveElement(), ":modal");
	if (around.top) return putIn(host, around, over);
	const open = [...document.querySelectorAll("dialog")].filter((d) => matches(d, ":modal"));
	return putIn(host, layerOf(open.at(-1) ?? null, ":modal"), over);
}
