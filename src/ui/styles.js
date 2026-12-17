export const PANEL_CSS = `
#st-xpgacha-root {
  position: fixed !important;
  inset: 0 !important;
  width: 100vw !important;
  height: 100dvh !important;
  z-index: 99990 !important;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: env(safe-area-inset-top, 0px) 8px env(safe-area-inset-bottom, 0px) 8px;
  background: rgba(10, 11, 16, 0.56);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.16s ease;
  box-sizing: border-box;
  font-family: var(--mainFontFamily, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
}

#st-xpgacha-root.is-open {
  opacity: 1;
  pointer-events: auto;
}

#st-xpgacha-root *,
#st-xpgacha-root *::before,
#st-xpgacha-root *::after {
  box-sizing: border-box;
}

.xpg-modal {
  width: min(880px, 92vw);
  height: min(740px, 84dvh);
  background: rgb(from var(--SmartThemeChatTintColor, #1c1d24) r g b / 0.97);
  color: var(--SmartThemeBodyColor, #e5e7eb);
  border: 1px solid rgb(from var(--SmartThemeBorderColor, #ffffff) r g b / 0.14);
  border-radius: 18px;
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.45);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  transform: translate3d(0, 8px, 0) scale(0.985);
  transition: transform 0.18s cubic-bezier(0.2, 0.8, 0.2, 1);
}

#st-xpgacha-root.is-open .xpg-modal {
  transform: translate3d(0, 0, 0) scale(1);
}

/* Header */
.xpg-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px 10px;
  border-bottom: 1px solid rgb(from var(--SmartThemeBorderColor, #ffffff) r g b / 0.1);
  flex-shrink: 0;
}

.xpg-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.xpg-title {
  font-size: 15px;
  font-weight: 650;
  letter-spacing: 0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.xpg-count-badge {
  font-size: 11px;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgb(from var(--SmartThemeBodyColor, #ffffff) r g b / 0.09);
  opacity: 0.75;
  flex-shrink: 0;
}

.xpg-toolbar {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.xpg-num-input {
  width: 40px;
  height: 32px;
  border-radius: 9px;
  border: 1px solid rgb(from var(--SmartThemeBorderColor, #ffffff) r g b / 0.16);
  background: rgb(from var(--SmartThemeBodyColor, #ffffff) r g b / 0.06);
  color: inherit;
  text-align: center;
  font-size: 12px;
  font-weight: 600;
  outline: none;
  padding: 0;
  -moz-appearance: textfield;
}
.xpg-num-input::-webkit-inner-spin-button,
.xpg-num-input::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.xpg-icon-btn {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid rgb(from var(--SmartThemeBorderColor, #ffffff) r g b / 0.12);
  background: rgb(from var(--SmartThemeBodyColor, #ffffff) r g b / 0.06);
  color: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  transition: background 0.14s ease, transform 0.1s ease, border-color 0.14s ease;
}

.xpg-icon-btn:active {
  transform: scale(0.93);
}

.xpg-icon-btn.is-active {
  background: rgb(from var(--SmartThemeQuoteColor, #a78bfa) r g b / 0.22);
  border-color: rgb(from var(--SmartThemeQuoteColor, #a78bfa) r g b / 0.65);
  color: var(--SmartThemeQuoteColor, #a78bfa);
}

.xpg-icon-btn.is-primary {
  background: var(--SmartThemeQuoteColor, #a78bfa);
  border-color: transparent;
  color: #111218;
}

/* Search + Category Tabs */
.xpg-controls {
  padding: 10px 14px 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-bottom: 1px solid rgb(from var(--SmartThemeBorderColor, #ffffff) r g b / 0.08);
  flex-shrink: 0;
}

.xpg-search-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.xpg-search-icon {
  position: absolute;
  left: 11px;
  opacity: 0.55;
  pointer-events: none;
  display: flex;
}

.xpg-search-input {
  width: 100%;
  height: 36px;
  padding: 0 32px 0 34px;
  border-radius: 10px;
  border: 1px solid rgb(from var(--SmartThemeBorderColor, #ffffff) r g b / 0.14);
  background: rgb(from var(--SmartThemeBodyColor, #ffffff) r g b / 0.05);
  color: inherit;
  font-size: 13px;
  outline: none;
}

.xpg-search-input::placeholder {
  color: rgb(from var(--SmartThemeBodyColor, #ffffff) r g b / 0.45);
}

.xpg-search-clear {
  position: absolute;
  right: 6px;
  width: 26px;
  height: 26px;
  border: none;
  background: transparent;
  color: inherit;
  opacity: 0.55;
  cursor: pointer;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 0;
}
.xpg-search-clear.is-visible {
  display: inline-flex;
}

.xpg-tabs {
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  scrollbar-width: none;
  padding-bottom: 2px;
}
.xpg-tabs::-webkit-scrollbar {
  display: none;
}

.xpg-tab {
  height: 30px;
  padding: 0 11px;
  border-radius: 999px;
  border: 1px solid rgb(from var(--SmartThemeBorderColor, #ffffff) r g b / 0.12);
  background: rgb(from var(--SmartThemeBodyColor, #ffffff) r g b / 0.04);
  color: inherit;
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
  transition: background 0.14s ease, border-color 0.14s ease;
}

.xpg-tab.is-active {
  background: rgb(from var(--SmartThemeQuoteColor, #a78bfa) r g b / 0.2);
  border-color: rgb(from var(--SmartThemeQuoteColor, #a78bfa) r g b / 0.65);
  color: var(--SmartThemeQuoteColor, #a78bfa);
  font-weight: 600;
}

.xpg-tab-del {
  display: none;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: rgba(239, 68, 68, 0.2);
  color: #f87171;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  line-height: 1;
}

.xpg-modal.is-editing .xpg-tab-del {
  display: inline-flex;
}

.xpg-tab-add {
  display: none;
  width: 30px;
  height: 30px;
  padding: 0;
  justify-content: center;
}
.xpg-modal.is-editing .xpg-tab-add {
  display: inline-flex;
}

/* Draw Strip (Random Gacha Results) */
.xpg-draw-strip {
  display: none;
  padding: 10px 14px;
  background: rgb(from var(--SmartThemeQuoteColor, #a78bfa) r g b / 0.08);
  border-bottom: 1px solid rgb(from var(--SmartThemeQuoteColor, #a78bfa) r g b / 0.22);
  flex-shrink: 0;
  gap: 8px;
  align-items: center;
}

.xpg-draw-strip.is-visible {
  display: flex;
}

.xpg-draw-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  flex: 1;
  min-width: 0;
}

/* Main Tag Grid */
.xpg-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 12px 14px;
  scrollbar-width: none;
}
.xpg-body::-webkit-scrollbar {
  display: none;
}

.xpg-tag-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  align-content: flex-start;
}

.xpg-tag {
  min-height: 32px;
  padding: 5px 11px;
  border-radius: 10px;
  border: 1px solid rgb(from var(--SmartThemeBorderColor, #ffffff) r g b / 0.12);
  background: rgb(from var(--SmartThemeBodyColor, #ffffff) r g b / 0.05);
  color: inherit;
  font-size: 13px;
  line-height: 1.3;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.08s ease, background 0.12s ease, border-color 0.12s ease;
}

.xpg-tag:active {
  transform: scale(0.95);
}

.xpg-tag.is-selected {
  background: rgb(from var(--SmartThemeQuoteColor, #a78bfa) r g b / 0.22);
  border-color: rgb(from var(--SmartThemeQuoteColor, #a78bfa) r g b / 0.75);
  font-weight: 600;
}

.xpg-tag.is-drawn {
  background: rgb(from var(--SmartThemeQuoteColor, #a78bfa) r g b / 0.14);
  border-color: rgb(from var(--SmartThemeQuoteColor, #a78bfa) r g b / 0.45);
}

.xpg-tag-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--SmartThemeQuoteColor, #a78bfa);
  opacity: 0.75;
  flex-shrink: 0;
}

.xpg-tag-del {
  display: none;
  margin-left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: rgba(239, 68, 68, 0.22);
  color: #f87171;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  line-height: 1;
}

.xpg-modal.is-editing .xpg-tag-del {
  display: inline-flex;
}

.xpg-tag-add {
  display: none;
  border-style: dashed;
  opacity: 0.85;
}
.xpg-modal.is-editing .xpg-tag-add {
  display: inline-flex;
}

.xpg-empty {
  width: 100%;
  text-align: center;
  padding: 36px 12px;
  opacity: 0.5;
  font-size: 13px;
}

/* Annotation Bar */
.xpg-note-bar {
  padding: 7px 14px;
  font-size: 12px;
  line-height: 1.45;
  background: rgb(from var(--SmartThemeBodyColor, #ffffff) r g b / 0.04);
  border-top: 1px solid rgb(from var(--SmartThemeBorderColor, #ffffff) r g b / 0.08);
  min-height: 34px;
  max-height: 76px;
  overflow-y: auto;
  scrollbar-width: none;
  flex-shrink: 0;
  display: none;
}
.xpg-note-bar.is-visible {
  display: block;
}
.xpg-note-bar::-webkit-scrollbar {
  display: none;
}
.xpg-note-title {
  font-weight: 600;
  color: var(--SmartThemeQuoteColor, #a78bfa);
  margin-right: 6px;
}

/* Bottom Selected Tray + Actions */
.xpg-footer {
  padding: 10px 14px;
  border-top: 1px solid rgb(from var(--SmartThemeBorderColor, #ffffff) r g b / 0.12);
  background: rgb(from var(--SmartThemeBodyColor, #ffffff) r g b / 0.03);
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.xpg-selected-wrap {
  flex: 1;
  min-width: 0;
  max-height: 76px;
  overflow-y: auto;
  scrollbar-width: none;
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  align-items: center;
}
.xpg-selected-wrap::-webkit-scrollbar {
  display: none;
}

.xpg-selected-empty {
  font-size: 12px;
  opacity: 0.45;
}

.xpg-sel-chip {
  height: 26px;
  padding: 0 8px;
  border-radius: 8px;
  background: rgb(from var(--SmartThemeQuoteColor, #a78bfa) r g b / 0.2);
  border: 1px solid rgb(from var(--SmartThemeQuoteColor, #a78bfa) r g b / 0.5);
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
}

.xpg-sel-x {
  opacity: 0.7;
  font-size: 13px;
  line-height: 1;
}

.xpg-footer-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

/* Sub-dialog overlay */
.xpg-subdialog-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.52);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 20;
}

.xpg-subdialog {
  width: min(380px, 100%);
  background: rgb(from var(--SmartThemeChatTintColor, #22232c) r g b / 0.99);
  border: 1px solid rgb(from var(--SmartThemeBorderColor, #ffffff) r g b / 0.18);
  border-radius: 14px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.5);
}

.xpg-subdialog-title {
  font-size: 14px;
  font-weight: 600;
}

.xpg-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.xpg-field-label {
  font-size: 12px;
  opacity: 0.7;
}

.xpg-input,
.xpg-select,
.xpg-textarea {
  width: 100%;
  border-radius: 9px;
  border: 1px solid rgb(from var(--SmartThemeBorderColor, #ffffff) r g b / 0.16);
  background: rgb(from var(--SmartThemeBodyColor, #ffffff) r g b / 0.06);
  color: inherit;
  font-size: 13px;
  padding: 8px 10px;
  outline: none;
  font-family: inherit;
}

.xpg-textarea {
  min-height: 64px;
  resize: vertical;
}

.xpg-subdialog-btns {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.xpg-btn {
  height: 32px;
  padding: 0 14px;
  border-radius: 9px;
  border: 1px solid rgb(from var(--SmartThemeBorderColor, #ffffff) r g b / 0.15);
  background: rgb(from var(--SmartThemeBodyColor, #ffffff) r g b / 0.07);
  color: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
}

.xpg-btn.is-primary {
  background: var(--SmartThemeQuoteColor, #a78bfa);
  border-color: transparent;
  color: #111218;
  font-weight: 600;
}

.xpg-btn.is-danger {
  background: #ef4444;
  border-color: transparent;
  color: #ffffff;
}

/* Mobile adaptation */
@media (max-width: 720px) {
  .xpg-modal {
    width: calc(100vw - 14px);
    height: calc(100dvh - 18px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));
    border-radius: 15px;
  }
  .xpg-header {
    padding: 10px 12px 8px;
  }
  .xpg-icon-btn {
    width: 36px;
    height: 36px;
  }
  .xpg-controls {
    padding: 8px 12px 6px;
  }
  .xpg-body {
    padding: 10px 12px;
  }
  .xpg-tag {
    min-height: 35px;
    padding: 6px 11px;
    font-size: 13px;
  }
  .xpg-footer {
    padding: 8px 12px;
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  .xpg-selected-wrap {
    max-height: 64px;
  }
  .xpg-footer-actions {
    justify-content: flex-end;
  }
}
`;
