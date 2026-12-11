# Formula and API-call language

The API Workbench accepts a restricted expression language. It is designed to call rStats.js directly without evaluating arbitrary JavaScript. The same language is used by the Formula tab and by GUI argument rows of type Expression.

## Direct rStats.js calls

A Formula expression is one rStats.js function call. The function name is resolved against the pinned 1.44.0 public API inventory.

```js
mean(Score)
tTest(Score, Follow-up, { varEqual: false })
lm("Score ~ Age", data)
pnorm(1.96, { lowerTail: false })
descriptive.mean(Score)
```

If an export name is present in multiple entry points, qualify it with its area, for example `mixed.setWarningHandler(...)`. Unqualified names resolve to the first area listed in the inventory.

## Bindings

- A dataset column can be referenced by its name when it is a valid identifier, such as `Score` or `Age`.
- `column("Follow-up")` references a column whose name contains spaces or punctuation.
- `data` and `df` are the current dataset as a data frame. Original column names and stable aliases `v1`, `v2`, ... are included.
- `result` and `previousResult` refer to the previous API Workbench result. Object properties can be read with bracket notation, e.g. `result["coefficients"]`. A previous function result can be called, e.g. `mean(result([1, 2, 3]))`.
- `NA` and `NULL` map to null; `NaN`, `Infinity`, `true`, `false`, and `null` are supported literals.

## Values and options

The language supports numbers, strings (single or double quoted), booleans, null, arrays, object literals, nested function calls, and unary minus.

An options object is normally supplied as the last argument:

```js
tTest(Score, Follow-up, { alternative: "two.sided", varEqual: false, confLevel: 0.95 })
```

The GUI exposes positional arguments, a typed key/value options editor, method-specific controls for common functions, and an advanced JSON options editor. Options not covered by a curated control remain editable without loss through the generic editor.

## Safe callback expressions

Arrow functions can be passed to rStats.js functions that accept callbacks. Supported forms include `x => ...` and `(x, y) => ...`. Callback bodies support arithmetic, comparisons, boolean operators, array indexing, nested rStats.js calls, and an allowlist of mathematical functions.

```js
integrate(x => Math.exp(-x*x), 0, 1)
optimize(x => (x - 1/3)^2, 0, 1)
uniroot(x => x*x - 2, 0, 2)
optim([0, 0], x => x[0]^2 + x[1]^2)
```

Available mathematical functions include `abs`, `acos`, `asin`, `atan`, `atan2`, `ceil`, `cos`, `exp`, `floor`, `log`, `log10`, `log1p`, `max`, `min`, `pow`, `round`, `sin`, `sqrt`, `tan`, `trunc`, `hypot`, and `length`. `Math.PI` and `Math.E` are available constants. rStats.js functions may also be called inside callbacks when their entry point is part of the expression.

## Deliberate restrictions

- No `eval`, `new Function`, arbitrary JavaScript, assignments, imports, loops, or statements.
- No unrestricted property access. Use bracket indexing for result objects and arrays.
- Callback bodies are expressions, not statement blocks.
- File readers are invoked through the GUI file-input workflow; binary file handles are not represented as text literals.
- Some functions require special objects, callbacks, or fitted-model inputs. Their input rows and capability status are documented in the API inventory and method-specific UI.

These restrictions keep Formula mode predictable while supporting the public functions whose inputs can be represented by dataset bindings, literals, file workflows, and safe callbacks. Special input contracts are supplied through dedicated GUI workflows.


## Omitted optional positional arguments

The safe Formula language accepts the literal `undefined` as an explicit placeholder for an omitted optional positional argument. This preserves JavaScript default-parameter behavior when later positional arguments are supplied. The GUI leaves optional arguments unchecked by default and serializes unchecked positions as `undefined`; this is not the same as passing `null`.
