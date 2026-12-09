// Safari may clear isComposing before the confirming Enter keydown is delivered.
export function isImeComposing(event) {
  return event.isComposing || event.keyCode === 229;
}
