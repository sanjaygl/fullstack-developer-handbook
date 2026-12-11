// Test helper: some DOM implementations (jsdom) lack HTMLDialogElement.showModal and close.
// This adds a minimal stand-in so components that open a dialog can run in unit tests.
// It does not model focus trapping or the inert background; those need a real browser.
export const installDialogPolyfill = (): void => {
  const proto = HTMLDialogElement.prototype as HTMLDialogElement & {
    showModal?: () => void;
    close?: () => void;
  };
  if (!proto.showModal) {
    proto.showModal = function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
  }
  if (!proto.close) {
    proto.close = function (this: HTMLDialogElement) {
      this.removeAttribute('open');
    };
  }
};
