// Names of settings that hold a dot themselves, as in R. rstats-ui reads the dot of a path as "inside", and gives
// { scale: { fix } } where the function takes { 'scale.fix' }.
const DOTTED = { geeglm: ['std.err', 'scale.fix', 'scale.value'] };

/** The arguments of a call, with those names as the function takes them. */
export function withDottedNames(fn, args) {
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
