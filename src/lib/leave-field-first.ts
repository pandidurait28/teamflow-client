// first Escape leaves the field you type in, the next one closes the dialog
export function leaveFieldFirst(e: KeyboardEvent) {
  const field = document.activeElement;
  if (field instanceof HTMLTextAreaElement || field instanceof HTMLInputElement) {
    e.preventDefault();
    field.blur();
  }
}
