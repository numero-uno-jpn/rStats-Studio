import ArimaForm from './arima/Form.vue';
import BlandAltmanForm from './bland-altman/Form.vue';
import ContingencyForm from './contingency/Form.vue';
import CorrelationForm from './correlation-regression/CorrelationForm.vue';
import RegressionForm from './correlation-regression/RegressionForm.vue';
import CoxphForm from './coxph/Form.vue';
import PropensityForm from './propensity/Form.vue';
import DidForm from './did/Form.vue';
import CumincForm from './cuminc/Form.vue';
import DecompositionForm from './decomposition/Form.vue';
import DescriptivesForm from './descriptives/Form.vue';
import EtsForm from './ets/Form.vue';
import ForecastComparisonForm from './forecast-comparison/Form.vue';
import FrequenciesForm from './frequencies/Form.vue';
import GlmForm from './glm/Form.vue';
import AnovaForm from './group-comparison/AnovaForm.vue';
import NonparametricForm from './group-comparison/NonparametricForm.vue';
import MetaCumulativeForm from './meta-cumulative/Form.vue';
import MetaInfluenceForm from './meta-influence/Form.vue';
import MetaRegressionForm from './meta-regression/Form.vue';
import MetaSubgroupForm from './meta-subgroup/Form.vue';
import MetaForm from './meta/Form.vue';
import MultivariateForm from './multivariate/Form.vue';
import NetworkMetaForm from './network-meta/Form.vue';
import PublicationBiasForm from './publication-bias/Form.vue';
import QualityControlForm from './quality-control/Form.vue';
import SpectralAnalysisForm from './spectral-analysis/Form.vue';
import StationarityForm from './stationarity/Form.vue';
import SummaryMeansForm from './summary-means/Form.vue';
import SurvivalForm from './survival/Form.vue';
import TscvForm from './tscv/Form.vue';
import TtestsForm from './ttests/Form.vue';
import GeneratedForm from '../generated/GeneratedForm.vue';
import { bindingFor } from '../generated/catalog.js';

/** Settings form component for each analysis section (rendered in App.vue's options card). */
export const analysisForms = {
  'anova': AnovaForm,
  'arima': ArimaForm,
  'bland-altman': BlandAltmanForm,
  'contingency': ContingencyForm,
  'correlation': CorrelationForm,
  'coxph': CoxphForm,
  'propensity': PropensityForm,
  'did': DidForm,
  'cuminc': CumincForm,
  'decomposition': DecompositionForm,
  'descriptives': DescriptivesForm,
  'ets': EtsForm,
  'forecast-comparison': ForecastComparisonForm,
  'frequencies': FrequenciesForm,
  'glm': GlmForm,
  'meta': MetaForm,
  'meta-cumulative': MetaCumulativeForm,
  'meta-influence': MetaInfluenceForm,
  'meta-regression': MetaRegressionForm,
  'meta-subgroup': MetaSubgroupForm,
  'multivariate': MultivariateForm,
  'network-meta': NetworkMetaForm,
  'nonparametric': NonparametricForm,
  'publication-bias': PublicationBiasForm,
  'quality-control': QualityControlForm,
  'regression': RegressionForm,
  'spectral-analysis': SpectralAnalysisForm,
  'stationarity': StationarityForm,
  'summary-means': SummaryMeansForm,
  'survival': SurvivalForm,
  'tscv': TscvForm,
  'ttests': TtestsForm,
};

/** The settings form of a section: a dedicated form, or the generated one for `rs:<function name>`. */
export function analysisFormFor(section) {
  return analysisForms[section] ?? (bindingFor(section) ? GeneratedForm : null);
}
