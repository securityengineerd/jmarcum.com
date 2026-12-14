"use client";

/**
 * Cal.com element-click embed.
 *
 * <CalEmbed /> loads Cal's embed snippet once (mounted in the root layout).
 * Any element carrying CAL_TRIGGER_PROPS then opens the booking popup on click.
 * The pill buttons keep their href to the Cal.com booking page, so they still
 * work when JavaScript or the embed is unavailable; the click handler only
 * stops navigation once Cal's embed script has loaded.
 */
import Script from "next/script";
import type { MouseEvent } from "react";

export const CAL_LINK = "joshuamarcum/30-minute-meeting";
export const CAL_NAMESPACE = "30-minute-meeting";

export const CAL_TRIGGER_PROPS = {
  "data-cal-link": CAL_LINK,
  "data-cal-namespace": CAL_NAMESPACE,
  "data-cal-config": '{"layout":"month_view","useSlotsViewOnSmallScreen":"true"}',
} as const;

type CalApi = ((...args: unknown[]) => void) & { loaded?: boolean };

/**
 * True once Cal's embed.js has actually run. The loader sets Cal.loaded as soon
 * as it inserts the script tag, so that flag alone can't tell whether the
 * script loaded; embed.js registers the <cal-modal-box> custom element, which can.
 */
function calEmbedReady() {
  const cal = (window as unknown as { Cal?: CalApi }).Cal;
  return typeof cal === "function" && !!window.customElements?.get("cal-modal-box");
}

/**
 * Click handler for Cal trigger links. Opens the popup instead of following
 * the href, unless the embed isn't ready or the visitor asked for a new tab
 * (Cmd/Ctrl/Shift/Alt or a non-left click), in which case the link behaves
 * normally.
 */
export function onCalTriggerClick(event: MouseEvent<HTMLAnchorElement>) {
  if (event.defaultPrevented) return;
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (!calEmbedReady()) return;
  event.preventDefault();
}

// Joshua's Cal.com element-click embed snippet, unchanged apart from indentation.
const CAL_SNIPPET = `(function (C, A, L) { let p = function (a, ar) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if(typeof namespace === "string"){cal.ns[namespace] = cal.ns[namespace] || api;p(cal.ns[namespace], ar);p(cal, ["initNamespace", namespace]);} else p(cal, ar); return;} p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
Cal("init", "30-minute-meeting", {origin:"https://app.cal.com"});
Cal.config = Cal.config || {};
Cal.config.forwardQueryParams = true;
Cal.ns["30-minute-meeting"]("ui", {"hideEventTypeDetails":false,"layout":"month_view"});`;

/** Loads the Cal.com embed once per page. Render it in the root layout. */
export function CalEmbed() {
  return (
    <Script id="cal-embed" strategy="afterInteractive">
      {CAL_SNIPPET}
    </Script>
  );
}
