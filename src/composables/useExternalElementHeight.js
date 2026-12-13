import { ref, onMounted, onBeforeUnmount } from "vue";

export function useExternalElementHeight(selector) {
	const height = ref(0);
	let resizeObserver = null;
	let mutationObserver = null;
	let currentTarget = null;

	const attachResizeObserver = (el) => {
		if (currentTarget === el) return;

		// Clean up previous observer if the element was replaced
		if (resizeObserver) resizeObserver.disconnect();
		currentTarget = el;

		if (!el) {
			height.value = 0;
			return;
		}

		resizeObserver = new ResizeObserver((entries) => {
			for (const entry of entries) {
				// borderBoxSize accounts for padding/borders; fallback to contentRect
				height.value = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
			}
		});

		resizeObserver.observe(el, { box: "border-box" });
	};

	onMounted(() => {
		// 1. Check if the element already exists on mount
		const initialEl = document.querySelector(selector);
		if (initialEl) attachResizeObserver(initialEl);

		// 2. Watch for the element being injected, replaced, or removed later
		mutationObserver = new MutationObserver(() => {
			const el = document.querySelector(selector);
			if (el !== currentTarget) {
				attachResizeObserver(el);
			}
		});

		mutationObserver.observe(document.body, {
			childList: true,
			subtree: true,
		});
	});

	onBeforeUnmount(() => {
		if (resizeObserver) resizeObserver.disconnect();
		if (mutationObserver) mutationObserver.disconnect();
	});

	return { height };
}
