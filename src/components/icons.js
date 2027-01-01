// The app's icons, by meaning (Font Awesome Free, solid; CC BY 4.0, credited in the About section). Components use
// AppIcon.vue; code that builds DOM outside Vue (the worksheet headers) uses iconHtml.
import { icon } from '@fortawesome/fontawesome-svg-core';
import {
  faArrowDown, faArrowLeft, faArrowRight, faArrowUp, faArrowUpRightFromSquare, faBars, faCaretDown, faCheck,
  faCircleInfo, faCircleUser, faCircleXmark, faClone, faCopy, faDownLeftAndUpRightToCenter, faDownload, faGear,
  faGripVertical, faLink, faLock, faPause, faPlay, faRotate, faWandMagicSparkles, faSort, faSortDown, faSortUp, faThumbtack, faThumbtackSlash,
  faTriangleExclamation, faUpRightAndDownLeftFromCenter, faXmark,
} from '@fortawesome/free-solid-svg-icons';

export const icons = {
  menu: faBars,
  settings: faGear,
  info: faCircleInfo,
  expand: faUpRightAndDownLeftFromCenter,
  restore: faDownLeftAndUpRightToCenter,
  open: faCaretDown,
  sort: faSort,
  sortAscending: faSortUp,
  sortDescending: faSortDown,
  close: faXmark,
  drag: faGripVertical,
  up: faArrowUp,
  down: faArrowDown,
  previous: faArrowLeft,
  next: faArrowRight,
  fix: faThumbtack,
  unfix: faThumbtackSlash,
  duplicate: faCopy,
  link: faLink,
  export: faDownload,
  play: faPlay,
  pause: faPause,
  external: faArrowUpRightFromSquare,
  person: faCircleUser,
  // The states of a Notebook card (components/CardStatusBand.vue and the Notebook badges).
  latest: faCheck,
  stale: faTriangleExclamation,
  failed: faCircleXmark,
  running: faRotate,
  otherData: faClone,
  fixed: faLock,
  derived: faWandMagicSparkles,
};

/** An icon as an SVG string (hidden from assistive technology), for DOM built outside Vue. */
export function iconHtml(name, className = 'app-icon') {
  return icon(icons[name], { classes: [className], attributes: { 'aria-hidden': 'true', focusable: 'false' } }).html.join('');
}
