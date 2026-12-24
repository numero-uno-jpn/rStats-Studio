// One synthetic time series stored as a single matrix row for spectral routines.
export default {
  id: 'spectral-series',
  name: {
    en: 'Synthetic spectral series',
    ja: 'スペクトル解析用合成系列',
    zh: '含两种周期的序列（合成数据）',
    ko: '두 가지 주기가 있는 자료 (합성 데이터)',
    es: 'Serie con dos ciclos (datos sintéticos)',
    de: 'Reihe mit zwei Zyklen (synthetische Daten)',
    fr: 'Série à deux cycles (données synthétiques)',
    'pt-BR': 'Série com dois ciclos (dados sintéticos)',
  },
  description: {
    en: 'One row containing 64 ordered numeric observations with two periodic components and deterministic noise.',
    ja: '2つの周期成分と決定論的ノイズを含む64個の数値観測を1行に格納したデータ。',
    zh: '一行 64 个按顺序排列的虚构数值，含两种周期和噪声。',
    ko: '순서대로 늘어놓은 가상의 수치 64개를 한 행에 담음. 두 주기와 잡음을 포함.',
    es: 'Una fila con 64 valores ficticios ordenados, con dos ciclos y ruido.',
    de: 'Eine Zeile mit 64 geordneten fiktiven Werten, mit zwei Zyklen und Rauschen.',
    fr: 'Une ligne de 64 valeurs fictives ordonnées, avec deux cycles et du bruit.',
    'pt-BR': 'Uma linha com 64 valores fictícios ordenados, com dois ciclos e ruído.',
  },
  license: 'CC0-1.0 (synthetic, made for rStats Studio)',
  made: 'A deterministic sum of sinusoidal components with periods 16 and 7, plus a small non-periodic perturbation.',
  checked: 'One row and 64 finite numeric variables in temporal order; no missing values.',
  variables: [{"name":"t01","type":"number","role":"continuous"},{"name":"t02","type":"number","role":"continuous"},{"name":"t03","type":"number","role":"continuous"},{"name":"t04","type":"number","role":"continuous"},{"name":"t05","type":"number","role":"continuous"},{"name":"t06","type":"number","role":"continuous"},{"name":"t07","type":"number","role":"continuous"},{"name":"t08","type":"number","role":"continuous"},{"name":"t09","type":"number","role":"continuous"},{"name":"t10","type":"number","role":"continuous"},{"name":"t11","type":"number","role":"continuous"},{"name":"t12","type":"number","role":"continuous"},{"name":"t13","type":"number","role":"continuous"},{"name":"t14","type":"number","role":"continuous"},{"name":"t15","type":"number","role":"continuous"},{"name":"t16","type":"number","role":"continuous"},{"name":"t17","type":"number","role":"continuous"},{"name":"t18","type":"number","role":"continuous"},{"name":"t19","type":"number","role":"continuous"},{"name":"t20","type":"number","role":"continuous"},{"name":"t21","type":"number","role":"continuous"},{"name":"t22","type":"number","role":"continuous"},{"name":"t23","type":"number","role":"continuous"},{"name":"t24","type":"number","role":"continuous"},{"name":"t25","type":"number","role":"continuous"},{"name":"t26","type":"number","role":"continuous"},{"name":"t27","type":"number","role":"continuous"},{"name":"t28","type":"number","role":"continuous"},{"name":"t29","type":"number","role":"continuous"},{"name":"t30","type":"number","role":"continuous"},{"name":"t31","type":"number","role":"continuous"},{"name":"t32","type":"number","role":"continuous"},{"name":"t33","type":"number","role":"continuous"},{"name":"t34","type":"number","role":"continuous"},{"name":"t35","type":"number","role":"continuous"},{"name":"t36","type":"number","role":"continuous"},{"name":"t37","type":"number","role":"continuous"},{"name":"t38","type":"number","role":"continuous"},{"name":"t39","type":"number","role":"continuous"},{"name":"t40","type":"number","role":"continuous"},{"name":"t41","type":"number","role":"continuous"},{"name":"t42","type":"number","role":"continuous"},{"name":"t43","type":"number","role":"continuous"},{"name":"t44","type":"number","role":"continuous"},{"name":"t45","type":"number","role":"continuous"},{"name":"t46","type":"number","role":"continuous"},{"name":"t47","type":"number","role":"continuous"},{"name":"t48","type":"number","role":"continuous"},{"name":"t49","type":"number","role":"continuous"},{"name":"t50","type":"number","role":"continuous"},{"name":"t51","type":"number","role":"continuous"},{"name":"t52","type":"number","role":"continuous"},{"name":"t53","type":"number","role":"continuous"},{"name":"t54","type":"number","role":"continuous"},{"name":"t55","type":"number","role":"continuous"},{"name":"t56","type":"number","role":"continuous"},{"name":"t57","type":"number","role":"continuous"},{"name":"t58","type":"number","role":"continuous"},{"name":"t59","type":"number","role":"continuous"},{"name":"t60","type":"number","role":"continuous"},{"name":"t61","type":"number","role":"continuous"},{"name":"t62","type":"number","role":"continuous"},{"name":"t63","type":"number","role":"continuous"},{"name":"t64","type":"number","role":"continuous"}],
  rows: [[0.1,0.682109,0.961629,1.005241,0.898488,0.679116,0.432864,0.285912,0.224338,0.029887,-0.469151,-1.102685,-1.441218,-1.222141,-0.619811,-0.039404,0.289841,0.438406,0.557053,0.679723,0.774612,0.851695,0.89527,0.752011,0.25183,-0.511091,-1.136208,-1.266291,-0.947588,-0.55444,-0.368891,-0.328175,-0.199054,0.114471,0.518313,0.894623,1.173706,1.242824,0.947411,0.298715,-0.394658,-0.751771,-0.702895,-0.55262,-0.612645,-0.84585,-0.94317,-0.693503,-0.173757,0.403788,0.891748,1.198102,1.206306,0.867101,0.360468,0.01117,-0.045059,-0.034407,-0.282333,-0.80357,-1.251678,-1.285031,-0.891205,-0.316579]],
};
