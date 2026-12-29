// Large data in the worksheet (Jspreadsheet CE). The library makes a cell for every value at once and puts all rows into the
// page: with 45,000 rows the browser stood still for half a minute, most of it for the layout. Here the library gets only the
// first rows; the others are made in short turns, so that the page keeps answering, and only the rows near those in view are
// in the page. The space of the others is held by an empty block above and one below, so the scroll bar is that of all rows.

/** From this number of rows on. Below it the library does everything itself. */
export const WINDOW_FROM = 300;
/** The rows the library makes itself. */
export const FIRST_ROWS = 100;
const BUFFER = 40; // rows above and below those in view
const TURN = 10; // ms of making rows before the page gets its turn

/** The rows [start, end) to have in the page. */
export function windowRange({ scrollTop, height, rowHeight, count }) {
  const first = Math.min(Math.max(0, Math.floor(scrollTop / rowHeight)), Math.max(0, count - 1));
  const last = Math.min(count, first + Math.ceil(height / rowHeight) + 1);
  return { start: Math.max(0, first - BUFFER), end: Math.min(count, last + BUFFER), first, last };
}

/** A row as the library's createRow makes it, for the two types of column the worksheet has (text and numeric, without a mask). */
function makeRow(instance, y, values) {
  const { columns } = instance.options;
  const element = document.createElement('tr');
  element.setAttribute('data-y', y);
  const number = document.createElement('td');
  number.textContent = y + 1;
  number.setAttribute('data-y', y);
  number.className = 'jss_row';
  element.append(number);
  const record = columns.map((column, x) => {
    const cell = document.createElement('td');
    cell.setAttribute('data-x', x);
    cell.setAttribute('data-y', y);
    if (instance.headers[x].style.display === 'none') cell.style.display = 'none';
    const value = values[x];
    cell.textContent = value;
    if (column.readOnly) cell.className = 'readonly';
    cell.style.textAlign = column.align || instance.options.defaultColAlign || 'center';
    element.append(cell);
    column.render?.(cell, value, x, y, instance, column);
    return { element: cell, x, y };
  });
  return { row: { element, y }, record };
}

const spacer = () => {
  const body = document.createElement('tbody');
  body.className = 'worksheet-spacer';
  body.setAttribute('aria-hidden', 'true');
  body.append(document.createElement('tr'));
  return body;
};

/**
 * instance: the worksheet, made with the first rows; rest: the values of the others; onFilled: called once all rows are made.
 * Returns { fill, bringIn, holdKeyboard, destroy }.
 */
export function windowWorksheet(instance, rest, { onFilled } = {}) {
  const { content, tbody, table } = instance;
  let next = 0; // the first of `rest` not made yet
  let timer = 0;
  let frame = 0;
  let shown = { start: 0, end: 0 };
  let dead = false;
  // Every row has the same height: the place of a row is counted from it. The library wraps texts over 200 characters.
  table.classList.add('is-windowed');
  const above = spacer();
  const below = spacer();
  table.insertBefore(above, tbody);
  table.insertBefore(below, tbody.nextSibling);
  const rowHeight = tbody.firstElementChild?.getBoundingClientRect().height || 26;

  function makeUntil(count) {
    while (next < rest.length && instance.rows.length < count) {
      const y = instance.rows.length;
      const values = rest[next];
      next += 1;
      instance.options.data[y] = values;
      const { row, record } = makeRow(instance, y, values);
      instance.rows[y] = row;
      instance.records[y] = record;
    }
  }
  const pending = () => rest.length - next;
  let told = false;
  function tell() {
    if (told) return;
    told = true;
    onFilled?.();
  }
  /** Make all rows now: before anything that reads or changes the whole table. */
  function fill() {
    if (dead || !pending()) return;
    clearTimeout(timer);
    makeUntil(Infinity);
    tell();
  }
  function turn() {
    if (dead) return;
    const end = performance.now() + TURN;
    while (pending() && performance.now() < end) makeUntil(instance.rows.length + 20);
    if (pending()) timer = setTimeout(turn, 0);
    else tell(); // also when the last ones were made by scrolling to the end
  }

  // While a filter under the headers hides rows, `results` holds the places of those shown.
  const count = () => instance.results?.length ?? instance.rows.length + pending();
  function put(start, end) {
    const { results } = instance;
    if (!results) makeUntil(end);
    const elements = [];
    for (let i = start; i < end; i += 1) {
      const element = instance.rows[results ? results[i] : i]?.element;
      if (element) elements.push(element);
    }
    tbody.replaceChildren(...elements);
    above.firstChild.style.height = `${start * rowHeight}px`;
    below.firstChild.style.height = `${Math.max(0, count() - end) * rowHeight}px`;
    shown = { start, end };
    changes.takeRecords();
  }
  /** Have the rows in view in the page. Not while a cell is being edited: its text box would leave the page. */
  function show(force = false) {
    if (dead || instance.edition) return;
    const range = windowRange({ scrollTop: content.scrollTop, height: content.clientHeight, rowHeight, count: count() });
    const near = (edge, limit) => (edge ? limit : BUFFER / 4);
    const inside = range.first - shown.start >= near(shown.start === 0, 0) && shown.end - range.last >= near(shown.end >= count(), 0);
    if (force || !inside) put(range.start, range.end);
  }
  const showSoon = () => { frame ||= requestAnimationFrame(() => { frame = 0; show(); }); };

  // The library puts all rows back after sorting or filtering: no more than a window of them, and then those in view.
  const append = (row) => (tbody.childElementCount < FIRST_ROWS ? Node.prototype.appendChild.call(tbody, row) : row);
  tbody.appendChild = append;
  const changes = new MutationObserver(() => show(true));
  changes.observe(tbody, { childList: true });
  content.addEventListener('scroll', showSoon, { passive: true });
  const size = new ResizeObserver(showSoon);
  size.observe(content);
  show(true);
  timer = setTimeout(turn, 0);

  return {
    fill,
    /** Have the row y in the page and the grid scrolled to it. */
    bringIn(y) {
      fill();
      const place = instance.results ? instance.results.indexOf(y) : y;
      if (place < 0 || instance.rows[y]?.element.isConnected) return;
      content.scrollTop = Math.max(0, place * rowHeight - content.clientHeight / 2);
      show(true);
    },
    /** The keyboard moved the selection to the row y: it must be in the page before the library scrolls to it. */
    follow(y) {
      const place = instance.results ? instance.results.indexOf(y) : y;
      if (place < 0 || instance.rows[y]?.element.isConnected) return;
      put(Math.max(0, place - BUFFER * 2), Math.min(count(), place + BUFFER * 2));
      showSoon();
    },
    destroy() {
      dead = true;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      changes.disconnect();
      size.disconnect();
      content.removeEventListener('scroll', showSoon);
    },
  };
}
