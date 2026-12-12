// Common argument presets for guided workflows. These presets only suggest input roles;
// the API's complete positional signature remains editable by adding/removing argument rows.
export const argumentSchemas = {
  mean: [{ label:'x', kind:'column', role:'continuous' }],
  sd: [{ label:'x', kind:'column', role:'continuous' }],
  median: [{ label:'x', kind:'column', role:'continuous' }],
  variance: [{ label:'x', kind:'column', role:'continuous' }],
  quantile: [{ label:'x', kind:'column', role:'continuous' }, { label:'probs', kind:'json', value:'[0, 0.25, 0.5, 0.75, 1]' }],
  hist: [{ label:'x', kind:'column', role:'continuous' }],
  density: [{ label:'x', kind:'column', role:'continuous' }],
  ecdf: [{ label:'x', kind:'column', role:'continuous' }],
  qqnorm: [{ label:'y', kind:'column', role:'continuous' }],
  dnorm: [{ label:'x', kind:'json', value:'0' }],
  pnorm: [{ label:'q', kind:'json', value:'1.96' }],
  qnorm: [{ label:'p', kind:'json', value:'0.975' }],
  tTest: [{ label:'x', kind:'column', role:'continuous' }, { label:'y', kind:'column', role:'continuous', offset:1 }],
  corTest: [{ label:'x', kind:'column', role:'continuous' }, { label:'y', kind:'column', role:'continuous', offset:1 }],
  wilcoxTest: [{ label:'x', kind:'column', role:'continuous' }, { label:'y', kind:'column', role:'continuous', offset:1 }],
  chisqTest: [{ label:'x', kind:'column', role:'categorical' }, { label:'y', kind:'column', role:'categorical', offset:1 }],
  lm: [{ label:'formula', kind:'formula', formula:'linear' }, { label:'data', kind:'data' }],
  glm: [{ label:'formula', kind:'formula', formula:'linear' }, { label:'data', kind:'data' }],
  coxph: [{ label:'formula', kind:'formula', formula:'survival' }, { label:'data', kind:'data' }],
  survfit: [{ label:'time', kind:'column', role:'continuous' }, { label:'status', kind:'column', role:'continuous', offset:1 }],
  survdiff: [{ label:'time', kind:'column', role:'continuous' }, { label:'status', kind:'column', role:'continuous', offset:1 }, { label:'group', kind:'column', role:'categorical' }],
  integrate: [{ label:'f', kind:'expression', value:'x => Math.exp(-x*x)' }, { label:'lower', kind:'number', value:'0' }, { label:'upper', kind:'number', value:'1' }],
  optimize: [{ label:'f', kind:'expression', value:'x => (x - 1/3)^2' }, { label:'lower', kind:'number', value:'0' }, { label:'upper', kind:'number', value:'1' }],
  uniroot: [{ label:'f', kind:'expression', value:'x => x*x - 2' }, { label:'lower', kind:'number', value:'0' }, { label:'upper', kind:'number', value:'2' }],
};

export function getArgumentSchema(functionName) {
  return argumentSchemas[functionName] || null;
}
