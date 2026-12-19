// Synthetic example data for generated preset examples.
export default {
  id: 'basic-vectors',
  name: { en: 'Synthetic basic vectors', ja: 'Synthetic basic vectors' },
  description: { en: 'Independent numeric samples, positive weights, p-values, a boolean row-selection mask, and categorical and count variables for vector-oriented examples.', ja: 'Independent numeric samples, positive weights, and categorical and count variables for vector-oriented examples.' },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'Twelve synthetic records with separate numeric samples, positive weights, alternating groups, ordered categories, and increasing binomial counts.',
  checked: '12 rows; x and y are finite numeric samples; all weights are positive; p-values are in (0, 1); keep alternates true and false; each group has six rows; success counts are between zero and n.',
  variables: [{"name":"sample_id","type":"text","role":"id"},{"name":"x","type":"number","role":"continuous"},{"name":"y","type":"number","role":"continuous"},{"name":"weight","type":"number","role":"continuous"},{"name":"group","type":"text","role":"nominal"},{"name":"category","type":"text","role":"ordinal","levels":["Low","Medium","High"]},{"name":"n","type":"integer","role":"continuous"},{"name":"success","type":"integer","role":"continuous"},{"name":"score","type":"integer","role":"continuous"},{"name":"p","type":"number","role":"continuous"},{"name":"keep","type":"boolean","role":"nominal"}],
  rows: [["V01",1.2,8.4,2,"A","Low",20,3,0,0.002,true],["V02",1.8,7.1,3,"B","Low",22,4,1,0.008,false],["V03",2.1,9.3,4,"A","Low",24,5,2,0.015,true],["V04",2.6,6.8,5,"B","Low",26,6,3,0.023,false],["V05",3.2,10.2,6,"A","Medium",28,7,4,0.041,true],["V06",3.4,8.9,7,"B","Medium",30,8,5,0.075,false],["V07",4,11.5,8,"A","Medium",32,9,6,0.12,true],["V08",4.4,9.8,9,"B","Medium",34,10,7,0.19,false],["V09",4.8,12.1,10,"A","High",36,11,8,0.27,true],["V10",5.1,10.7,11,"B","High",38,12,9,0.43,false],["V11",5.7,13.2,12,"A","High",40,13,10,0.68,true],["V12",6.2,11.9,13,"B","High",42,14,11,0.91,false]],
};
