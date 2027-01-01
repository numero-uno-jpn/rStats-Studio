/**
 * Where a tip or a menu of `element` is teleported: the page, or a place of its own in the modal dialog that covers the page.
 * Not the dialog itself: Vue puts new content of a dialog before what follows the old one, which would be a tip that is
 * removed along with it (insertBefore fails, and the app is not updated any more).
 */
export function layerOf(element) {
  const dialog = element?.closest('dialog');
  if (!dialog) return 'body';
  let layer = [...dialog.children].find((child) => child.matches('[data-tip-layer]'));
  if (!layer) {
    layer = document.createElement('div');
    layer.dataset.tipLayer = '';
    layer.style.display = 'contents'; // no box: it takes no room in the layout of the dialog
    dialog.append(layer);
  }
  return layer;
}
