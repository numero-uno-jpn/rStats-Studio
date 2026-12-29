// Names of settings that hold a dot themselves, as in R. rstats-ui reads the dot of a path as "inside", and gives
// { scale: { fix } } where the function takes { 'scale.fix' }.
const DOTTED = { geeglm: ['std.err', 'scale.fix', 'scale.value'] };

// (yi, vi, options), or (result, options): given the result of another analysis, these take the settings in the second place.
const OPTIONS_SECOND = new Set(['rma', 'regtest']);
const inPlace = (fn, args) => (OPTIONS_SECOND.has(fn) && args.length > 2 && args[1] === undefined && args[0] && !Array.isArray(args[0]) && typeof args[0] === 'object'
  ? [args[0], ...args.slice(2)] : args);

/** The arguments of a call as the function takes them: the settings in their place, and those names. */
export function withDottedNames(fn, given) {
  const args = inPlace(fn, given);
  if (!DOTTED[fn]) return args;
  return args.map((arg) => {
    if (!arg || typeof arg !== 'object' || Array.isArray(arg)) return arg;
    const given = { ...arg };
    for (const name of DOTTED[fn]) {
      const [outer, inner] = name.split('.');
      const value = arg[outer]?.[inner];
      if (value === undefined || Array.isArray(arg[outer])) continue;
      given[name] = value;
      delete given[outer];
    }
    return given;
  });
}
