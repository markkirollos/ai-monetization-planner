/* llm-hook.js — OPTIONAL LLM polish step. The tool works fully without it.
 *
 * How it works:
 *   The engine builds the whole plan with local rules and templates.
 *   If you want an LLM to rewrite a section in a warmer voice, implement
 *   `window.LLM_HOOK.enhance(sectionName, draftText, profile)` below and make
 *   it return a Promise of the improved string. Return null (or leave the file
 *   untouched) and the local text is used as-is.
 *
 * No keys, endpoints or accounts ship with this file. If you wire your own,
 * you are responsible for its cost and for what you send it — the profile
 * data you enter stays on your device unless YOU send it somewhere.
 */
(function (root) {
  "use strict";
  root.LLM_HOOK = {
    enabled: false,
    enhance: function (sectionName, draftText, profile) {
      return Promise.resolve(null); // null = keep the local template text
    }
  };
})(typeof self !== "undefined" ? self : this);
