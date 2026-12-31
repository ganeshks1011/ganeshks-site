// Modal guard for bottom sheets and the seed picker (PR-069/PR-075/
// PR-087): while a dialog is open, every background control in #wrap
// is inert (removed from keyboard order and assistive tech), Tab is
// trapped inside the dialog, Escape closes it, and focus returns to
// the opener. Two deliberate exemptions from inert:
//   - the garden canvas (#c): it carries no focusable or
//     screen-reader content and stays the tap-to-dismiss surface, so
//     "garden tap closes the sheet and still acts" keeps working;
//   - the toast live region (#toast): feedback such as an invalid
//     seed must still announce while the picker is open.
// The loading overlay is exempt too; it is transient and never
// coexists with an open sheet in practice.

const INERT_EXEMPT_IDS = new Set(["c", "toast", "loading"]);

export class ModalGuard {
  private opener: HTMLElement | null = null;
  private active: HTMLElement | null = null;
  private notedOpener: HTMLElement | null = null;
  private notedAt = 0;
  private focusObserver: MutationObserver | null = null;

  /**
   * Remember the control the player just tapped. Touch taps do not
   * focus buttons on iOS, so activeElement alone cannot identify
   * the opener for focus return; the click that opens the dialog
   * can. Only a fresh note counts, so a later garden tap does not
   * inherit a stale opener.
   */
  noteOpener(el: HTMLElement | null): void {
    this.notedOpener = el;
    this.notedAt = performance.now();
  }

  /** Mark `dialog` as the open modal and inert the background. */
  open(dialog: HTMLElement, focusTarget?: HTMLElement | null): void {
    const current = document.activeElement as HTMLElement | null;
    const noted = this.notedOpener?.isConnected &&
        performance.now() - this.notedAt < 1500 &&
        !this.notedOpener.closest(".sheet, #picker")
      ? this.notedOpener
      : null;
    if (noted) {
      // The just-tapped control is the opener even when focus still
      // sits on an earlier control (touch does not move focus).
      this.opener = noted;
    } else if (current && current !== document.body &&
        !current.closest(".sheet, #picker")) {
      this.opener = current;
    } else if (!this.active) {
      // Opened from the garden (no focused opener): do not return
      // focus to a stale opener from an earlier modal. Switching
      // directly between dialogs keeps the original opener. A
      // just-tapped control (touch does not focus it) still counts.
      this.opener = null;
    }
    this.active = dialog;
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    if (!dialog.hasAttribute("tabindex")) dialog.tabIndex = -1;
    this.applyInert(dialog);
    const target = focusTarget ??
      dialog.querySelector<HTMLElement>("[data-close], .pickerClose");
    // Move focus inside for keyboard/screen-reader users. Touch
    // users see no outline: :focus-visible follows input modality.
    // Sheets transition visibility, so the first focus can be
    // dropped; retry once the sheet has settled.
    const targetEl = target ?? dialog;
    targetEl.focus({ preventScroll: true });
    // Picker/sheet content re-renders can replace the focused node
    // and drop focus to <body>; retry until focus lands inside.
    [100, 250, 500, 900].forEach((ms) => window.setTimeout(() => {
      if (this.active === dialog && !dialog.contains(document.activeElement)) {
        (dialog.querySelector<HTMLElement>("[data-close], .pickerClose") ?? dialog)
          .focus({ preventScroll: true });
      }
    }, ms));
    this.watchFocusDrop(dialog);
  }

  /**
   * Content re-renders inside the dialog (seed detail, sheet rows)
   * replace the focused node and drop focus to <body>, outside the
   * modal. Pull it back to the close control — but only when focus
   * was dropped, never when it sits on a real element elsewhere
   * (a first-time tooltip over the picker keeps its focus).
   */
  private watchFocusDrop(dialog: HTMLElement): void {
    this.focusObserver?.disconnect();
    this.focusObserver = new MutationObserver(() => {
      if (this.active !== dialog) return;
      const current = document.activeElement;
      if (current && current !== document.body) return;
      (dialog.querySelector<HTMLElement>("[data-close], .pickerClose") ?? dialog)
        .focus({ preventScroll: true });
    });
    this.focusObserver.observe(dialog, { childList: true, subtree: true });
  }

  /**
   * Release the modal. Only acts when `dialog` is the active modal,
   * so closing sheets never strips inert from an open picker (and
   * vice versa). Focus returns to the opener when focus is inside
   * the dialog or was dropped to <body> by inert.
   */
  close(dialog: HTMLElement): boolean {
    if (this.active !== dialog) return false;
    this.active = null;
    this.focusObserver?.disconnect();
    this.focusObserver = null;
    this.clearInert();
    const current = document.activeElement as HTMLElement | null;
    const focusLost = !current || current === document.body ||
      dialog.contains(current);
    if (focusLost && this.opener?.isConnected) {
      this.opener.focus({ preventScroll: true });
    } else if (focusLost) {
      // Opener was removed while the dialog was open: land on the
      // garden canvas (keyboard path, PR-075), never silently on body.
      document.getElementById("c")?.focus({ preventScroll: true });
    }
    this.opener = null;
    return true;
  }

  get activeDialog(): HTMLElement | null {
    return this.active;
  }

  /** Keep Tab cycling inside the open dialog. Returns true if handled. */
  trapTab(event: KeyboardEvent, dialog: HTMLElement): boolean {
    if (event.key !== "Tab") return false;
    const focusable = [...dialog.querySelectorAll<HTMLElement>(
      "button, input, select, a[href], [tabindex]")]
      .filter((el) => el.offsetParent !== null && el.tabIndex >= 0 &&
        !(el as HTMLButtonElement).disabled);
    if (!focusable.length) {
      event.preventDefault();
      dialog.focus({ preventScroll: true });
      return true;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const inside = dialog.contains(document.activeElement);
    if (event.shiftKey && (!inside || document.activeElement === first)) {
      event.preventDefault();
      last.focus({ preventScroll: true });
      return true;
    }
    if (!event.shiftKey && (!inside || document.activeElement === last)) {
      event.preventDefault();
      first.focus({ preventScroll: true });
      return true;
    }
    return false;
  }

  destroy(): void {
    this.active = null;
    this.opener = null;
    this.focusObserver?.disconnect();
    this.focusObserver = null;
    this.clearInert();
  }

  private applyInert(dialog: HTMLElement): void {
    const wrap = document.getElementById("wrap");
    if (!wrap) return;
    for (const child of wrap.children) {
      const el = child as HTMLElement;
      el.inert = el !== dialog && !INERT_EXEMPT_IDS.has(el.id);
    }
  }

  private clearInert(): void {
    const wrap = document.getElementById("wrap");
    if (!wrap) return;
    for (const child of wrap.children) {
      (child as HTMLElement).inert = false;
    }
  }
}

/** Shared guard: sheets and the picker are never modal at once. */
export const modalGuard = new ModalGuard();
