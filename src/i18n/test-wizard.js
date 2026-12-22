// The wizard that finds an analysis (components/TestWizard.vue): the words of its flows, one file each in test-wizard/.
// The words shared with the Table 1 wizard (what histograms show, the question about the values, names of tests) come
// from table-one.js.
import { tableOneLabel } from './table-one.js';
import { testWizardOpenLabel } from './test-wizard-open.js';
import { coreTexts } from './test-wizard/core.js';
import { factsTexts } from './test-wizard/facts.js';
import { groupsTexts } from './test-wizard/groups.js';
import { oneSampleTexts } from './test-wizard/one-sample.js';
import { equivalenceTexts } from './test-wizard/equivalence.js';
import { relationshipTexts } from './test-wizard/relationship.js';
import { regressionTexts } from './test-wizard/regression.js';
import { survivalTexts } from './test-wizard/survival.js';
import { agreementTexts } from './test-wizard/agreement.js';
import { diagnosticTexts } from './test-wizard/diagnostic.js';
import { metaTexts } from './test-wizard/meta.js';
import { planningTexts } from './test-wizard/planning.js';

const codes = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
export const wizardTextFiles = [coreTexts, factsTexts, groupsTexts, oneSampleTexts, equivalenceTexts, relationshipTexts, regressionTexts, survivalTexts, agreementTexts, diagnosticTexts, metaTexts, planningTexts];
export const testWizardTexts = Object.assign({}, ...wizardTextFiles);

/** (key, params) → the text; {name} in it is replaced by the param. A key without a text here is one of Table 1. */
export function testWizardLabel(locale) {
  const at = Math.max(0, codes.indexOf(locale));
  const shared = tableOneLabel(locale);
  return (key, params = {}) => {
    if (key === 'testWizardTitle') return testWizardOpenLabel(locale);
    return testWizardTexts[key] ? testWizardTexts[key][at].replace(/\{(\w+)\}/g, (_, name) => params[name] ?? `{${name}}`) : shared(key, params);
  };
}
/** The name of a test of the wizard. */
export const testWizardTestName = (label, test) => label((testWizardTexts['testWizardTest.' + test] ? 'testWizardTest.' : 'tableOneTest.') + test);

/** Text of a flow (services/test-wizard/flow.js) → a string in one language; numbers are written in that language. */
export function wizardTextWriter(locale) {
  const label = testWizardLabel(locale);
  const digits = new Intl.NumberFormat(locale, { maximumSignificantDigits: 4 });
  const whole = new Intl.NumberFormat(locale);
  const write = (text) => {
    if (text === null || text === undefined) return '';
    if (typeof text === 'number') return (Number.isInteger(text) ? whole : digits).format(text);
    if (Array.isArray(text)) return text.map(write).join(' ');
    if (text.list) return text.list.map(write).join(', ') + (text.more ? ', …' : '');
    if (text.key) return label(text.key, Object.fromEntries(Object.entries(text.params ?? {}).map(([name, value]) => [name, write(value)])));
    return String(text);
  };
  return write;
}
