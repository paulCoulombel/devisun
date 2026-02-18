/**  Type guard to distinguish a TouchEvent from a MouseEvent */
export const isTouchEvent = (
  event: fabric.IEvent<MouseEvent> | fabric.IEvent<TouchEvent>,
): event is fabric.IEvent<TouchEvent> => {
  return 'touches' in event.e
}
