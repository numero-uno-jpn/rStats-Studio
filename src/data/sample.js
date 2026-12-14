export function createSampleDataset() {
  const groups = ['Control', 'Treatment'];
  const severity = ['Low','Medium','High','Low','High','Medium','Low','Medium','High','Low','Medium','High','Medium','Low','High','Medium','High','Low','Medium','High','Low','High','Medium','Low'];
  const age = [42,51,37,46,55,39,61,48,33,57,44,52,49,41,63,35,46,58,39,54,47,43,60,38];
  const score = [18,24,16,28,21,31,19,27,14,29,22,33,17,25,20,30,15,26,23,34,18,29,21,32];
  const followup = [12,15,10,16,13,17,11,15,9,16,12,18,10,14,13,17,11,15,12,18,10,16,13,17];
  const event = [1,0,1,1,0,1,0,1,1,0,1,0,1,1,0,1,0,1,1,0,1,0,1,1];
  return {
    id: crypto.randomUUID(), name: 'Clinical study sample', revision: 0,
    variables: [
      { id: 'subject', name: 'Subject', type: 'integer', role: 'id', label: 'Subject identifier' },
      { id: 'group', name: 'Group', type: 'factor', role: 'nominal', label: 'Treatment group', levels: groups },
      { id: 'age', name: 'Age', type: 'number', role: 'continuous', label: 'Age (years)' },
      { id: 'score', name: 'Score', type: 'number', role: 'continuous', label: 'Outcome score' },
      { id: 'followup', name: 'Follow-up', type: 'number', role: 'continuous', label: 'Follow-up (months)' },
      { id: 'event', name: 'Event', type: 'integer', role: 'nominal', label: 'Event indicator (1 = event, 0 = censored)', levels: ['0', '1'] },
      { id: 'severity', name: 'Severity', type: 'factor', role: 'ordinal', label: 'Synthetic ordinal response category', levels: ['Low','Medium','High'] },
    ],
    rows: age.map((value, i) => ({ __rowId: String(i + 1), Subject: i + 1, Group: groups[i % 2], Age: value, Score: score[i], 'Follow-up': followup[i], Event: event[i], Severity: severity[i] })),
  };
}
export function getNumericValues(dataset, name) {
  return dataset.rows.map((row) => row[name]).filter((v) => v !== null && v !== undefined && v !== '').map(Number).filter(Number.isFinite);
}

export function createMetaSampleDataset() {
  const studies = [
    ['Study A', 0.12, 0.08], ['Study B', 0.28, 0.12], ['Study C', -0.05, 0.09],
    ['Study D', 0.40, 0.15], ['Study E', 0.19, 0.11], ['Study F', 0.33, 0.13],
    ['Study G', 0.08, 0.10], ['Study H', 0.25, 0.14],
  ];
  return {
    id: crypto.randomUUID(), name: 'Synthetic meta-analysis example', revision: 0,
    variables: [
      { id: 'study', name: 'Study', type: 'text', role: 'nominal', label: 'Study label' },
      { id: 'effect', name: 'Effect', type: 'number', role: 'continuous', label: 'Log effect estimate' },
      { id: 'se', name: 'SE', type: 'number', role: 'continuous', label: 'Standard error' },
    ],
    rows: studies.map(([label, effect, se], i) => ({ __rowId: String(i + 1), Study: label, Effect: effect, SE: se })),
  };
}


export function createBinaryMetaSampleDataset() {
  const studies = [
    ['Trial A',18,82,12,88,10,120,15,125],
    ['Trial B',22,78,14,86,14,180,18,175],
    ['Trial C',12,88,16,84,8,130,12,135],
    ['Trial D',26,74,15,85,20,210,17,205],
    ['Trial E',17,83,13,87,11,150,13,148],
    ['Trial F',21,79,10,90,15,190,16,195],
    ['Trial G',13,87,14,86,9,140,11,145],
    ['Trial H',24,76,18,82,18,200,19,210],
  ];
  return {
    id: crypto.randomUUID(), name: 'Synthetic binary meta-analysis example', revision: 0,
    variables: [
      { id:'study', name:'Study', type:'text', role:'nominal', label:'Study label' },
      { id:'ai', name:'Treatment events', type:'number', role:'continuous', label:'Treatment events' },
      { id:'bi', name:'Treatment non-events', type:'number', role:'continuous', label:'Treatment non-events' },
      { id:'ci', name:'Control events', type:'number', role:'continuous', label:'Control events' },
      { id:'di', name:'Control non-events', type:'number', role:'continuous', label:'Control non-events' },
      { id:'n1i', name:'Treatment total', type:'number', role:'continuous', label:'Treatment total' },
      { id:'n2i', name:'Control total', type:'number', role:'continuous', label:'Control total' },
      { id:'x1i', name:'Group 1 events', type:'number', role:'continuous', label:'Group 1 events' },
      { id:'t1i', name:'Group 1 person-time', type:'number', role:'continuous', label:'Group 1 person-time' },
      { id:'x2i', name:'Group 2 events', type:'number', role:'continuous', label:'Group 2 events' },
      { id:'t2i', name:'Group 2 person-time', type:'number', role:'continuous', label:'Group 2 person-time' },
    ],
    rows: studies.map(([study,ai,bi,ci,di,x1i,t1i,x2i,t2i],index) => ({
      __rowId:String(index+1), Study:study, 'Treatment events':ai, 'Treatment non-events':bi,
      'Control events':ci, 'Control non-events':di, 'Treatment total':ai+bi, 'Control total':ci+di,
      'Group 1 events':x1i, 'Group 1 person-time':t1i, 'Group 2 events':x2i, 'Group 2 person-time':t2i,
    })),
  };
}

export function createNetworkMetaSampleDataset() {
  const contrasts = [
    ['Study 1', 'A', 'B', 0.20, 0.10], ['Study 2', 'A', 'B', 0.25, 0.12],
    ['Study 3', 'B', 'C', 0.15, 0.09], ['Study 4', 'B', 'C', 0.22, 0.11],
    ['Study 5', 'A', 'C', 0.35, 0.14], ['Study 6', 'A', 'C', 0.28, 0.12],
    ['Study 7', 'A', 'B', 0.18, 0.10], ['Study 8', 'B', 'C', 0.19, 0.10],
  ];
  return {
    id: crypto.randomUUID(), name: 'Synthetic network meta-analysis example', revision: 0,
    variables: [
      { id: 'study', name: 'Study', type: 'text', role: 'nominal', label: 'Study label' },
      { id: 'treatment1', name: 'Treatment 1', type: 'text', role: 'nominal', label: 'First treatment' },
      { id: 'treatment2', name: 'Treatment 2', type: 'text', role: 'nominal', label: 'Second treatment' },
      { id: 'effect', name: 'Effect', type: 'number', role: 'continuous', label: 'Log effect estimate' },
      { id: 'se', name: 'SE', type: 'number', role: 'continuous', label: 'Standard error' },
    ],
    rows: contrasts.map(([study, treatment1, treatment2, effect, se], i) => ({
      __rowId: String(i + 1), Study: study, 'Treatment 1': treatment1, 'Treatment 2': treatment2, Effect: effect, SE: se,
    })),
  };
}


export function createMetaRegressionSampleDataset() {
  const studies = [
    ['Study A', -0.18, 0.09, -2.0], ['Study B', -0.05, 0.10, -1.5],
    ['Study C', 0.02, 0.08, -1.0], ['Study D', 0.10, 0.11, -0.5],
    ['Study E', 0.19, 0.10, 0.5], ['Study F', 0.28, 0.12, 1.0],
    ['Study G', 0.31, 0.09, 1.5], ['Study H', 0.43, 0.13, 2.0],
    ['Study I', 0.16, 0.11, 0.0],
  ];
  return {
    id: crypto.randomUUID(), name: 'Synthetic meta-regression example', revision: 0,
    variables: [
      { id: 'study', name: 'Study', type: 'text', role: 'nominal', label: 'Study label' },
      { id: 'effect', name: 'Effect', type: 'number', role: 'continuous', label: 'Log effect estimate' },
      { id: 'se', name: 'SE', type: 'number', role: 'continuous', label: 'Standard error' },
      { id: 'moderator', name: 'Moderator', type: 'number', role: 'continuous', label: 'Study-level continuous moderator' },
    ],
    rows: studies.map(([label, effect, se, moderator], i) => ({ __rowId: String(i + 1), Study: label, Effect: effect, SE: se, Moderator: moderator })),
  };
}


export function createMetaSubgroupSampleDataset() {
  const studies = [
    ['Study A1', -0.08, 0.09, 'Low risk'], ['Study A2', 0.02, 0.10, 'Low risk'], ['Study A3', -0.02, 0.08, 'Low risk'],
    ['Study B1', 0.16, 0.11, 'Moderate risk'], ['Study B2', 0.23, 0.10, 'Moderate risk'], ['Study B3', 0.19, 0.12, 'Moderate risk'],
    ['Study C1', 0.34, 0.10, 'High risk'], ['Study C2', 0.41, 0.13, 'High risk'], ['Study C3', 0.37, 0.11, 'High risk'],
  ];
  return {
    id: crypto.randomUUID(), name: 'Synthetic meta-subgroup example', revision: 0,
    variables: [
      { id: 'study', name: 'Study', type: 'text', role: 'nominal', label: 'Study label' },
      { id: 'effect', name: 'Effect', type: 'number', role: 'continuous', label: 'Log effect estimate' },
      { id: 'se', name: 'SE', type: 'number', role: 'continuous', label: 'Standard error' },
      { id: 'subgroup', name: 'Risk group', type: 'factor', role: 'nominal', label: 'Study subgroup', levels: ['Low risk', 'Moderate risk', 'High risk'] },
    ],
    rows: studies.map(([label, effect, se, subgroup], i) => ({ __rowId: String(i + 1), Study: label, Effect: effect, SE: se, 'Risk group': subgroup })),
  };
}


export function createArimaSampleDataset() {
  const observations = Array.from({ length: 48 }, (_, i) => {
    const year = 2020 + Math.floor(i / 12);
    const month = String((i % 12) + 1).padStart(2, '0');
    const value = 72 + 0.55 * i + 7 * Math.sin((2 * Math.PI * i) / 12) + 1.8 * Math.cos((2 * Math.PI * i) / 6) + 0.7 * Math.sin(i * 1.71);
    return { period: year + '-' + month, value: Number(value.toFixed(3)) };
  });
  return {
    id: crypto.randomUUID(), name: 'Synthetic monthly ARIMA example', revision: 0,
    variables: [
      { id: 'period', name: 'Month', type: 'text', role: 'nominal', label: 'Monthly period' },
      { id: 'value', name: 'Value', type: 'number', role: 'continuous', label: 'Observed value' },
    ],
    rows: observations.map((row, i) => ({ __rowId: String(i + 1), Month: row.period, Value: row.value })),
  };
}


export function createEtsSampleDataset() {
  const observations = Array.from({ length: 36 }, (_, i) => {
    const year = 2021 + Math.floor(i / 12);
    const month = String((i % 12) + 1).padStart(2, '0');
    const seasonal = 1 + 0.16 * Math.sin((2 * Math.PI * i) / 12) + 0.05 * Math.cos((2 * Math.PI * i) / 6);
    const value = (82 + 0.42 * i + 3.5 * Math.sin(i * 0.73)) * seasonal;
    return { period: year + '-' + month, value: Number(value.toFixed(3)) };
  });
  return {
    id: crypto.randomUUID(), name: 'Synthetic monthly ETS example', revision: 0,
    variables: [
      { id: 'period', name: 'Month', type: 'text', role: 'nominal', label: 'Monthly period' },
      { id: 'value', name: 'Value', type: 'number', role: 'continuous', label: 'Observed value' },
    ],
    rows: observations.map((row, i) => ({ __rowId: String(i + 1), Month: row.period, Value: row.value })),
  };
}


export function createSpectrumSampleDataset() {
  const observations = Array.from({ length:96 }, (_, i) => {
    const year = 2018 + Math.floor(i / 12);
    const month = String((i % 12) + 1).padStart(2, '0');
    const signalA = 10 + 2.2 * Math.sin((2 * Math.PI * i) / 12) + 1.1 * Math.sin((2 * Math.PI * i) / 6) + 0.35 * Math.cos(i * 0.91);
    const signalB = 8 + 1.7 * Math.sin((2 * Math.PI * i) / 12 + 0.55) + 0.8 * Math.sin((2 * Math.PI * i) / 8) + 0.4 * Math.cos(i * 1.13);
    return { period:year + '-' + month, signalA:Number(signalA.toFixed(4)), signalB:Number(signalB.toFixed(4)) };
  });
  return {
    id:crypto.randomUUID(), name:'Synthetic monthly spectral example', revision:0,
    variables:[
      {id:'period',name:'Month',type:'text',role:'nominal',label:'Monthly period'},
      {id:'signalA',name:'Signal A',type:'number',role:'continuous',label:'Signal A'},
      {id:'signalB',name:'Signal B',type:'number',role:'continuous',label:'Signal B'},
    ],
    rows:observations.map((row,i)=>({__rowId:String(i+1),Month:row.period,'Signal A':row.signalA,'Signal B':row.signalB})),
  };
}


export function createCrostonSampleDataset() {
  const demands = Array.from({ length:60 }, (_, i) => {
    const events = { 2:6, 8:4, 15:9, 21:5, 29:7, 34:3, 42:11, 48:6, 55:8, 59:4 };
    return events[i] ?? 0;
  });
  const observations = demands.map((demand, i) => {
    const year = 2021 + Math.floor(i / 12);
    const month = String((i % 12) + 1).padStart(2, '0');
    return { period:year + '-' + month, demand };
  });
  return {
    id:crypto.randomUUID(), name:'Synthetic intermittent monthly demand example', revision:0,
    variables:[
      {id:'month',name:'Month',type:'text',role:'nominal',label:'Monthly period'},
      {id:'demand',name:'Demand',type:'number',role:'continuous',label:'Demand'},
    ],
    rows:observations.map((row,i)=>({__rowId:String(i+1),Month:row.period,Demand:row.demand})),
  };
}


export function createTslmSampleDataset() {
  const observations = Array.from({ length:60 }, (_, i) => {
    const year = 2021 + Math.floor(i / 12);
    const month = String((i % 12) + 1).padStart(2, '0');
    const value = 24 + 0.32 * i + 3.8 * Math.sin((2 * Math.PI * i) / 12) + 0.45 * Math.cos(i * 0.83);
    return { period:year + '-' + month, value:Number(value.toFixed(4)) };
  });
  return {
    id:crypto.randomUUID(), name:'Synthetic trend and seasonal regression example', revision:0,
    variables:[
      {id:'period',name:'Month',type:'text',role:'nominal',label:'Monthly period'},
      {id:'value',name:'Value',type:'number',role:'continuous',label:'Observed value'},
    ],
    rows:observations.map((row,i)=>({__rowId:String(i+1),Month:row.period,Value:row.value})),
  };
}


export function createArimaXregSampleDataset() {
  const observations = Array.from({ length:48 }, (_, i) => {
    const year = 2020 + Math.floor(i / 12);
    const month = String((i % 12) + 1).padStart(2, '0');
    const marketing = 4 + 1.4 * Math.sin((2 * Math.PI * i) / 12) + 0.35 * Math.cos(i * 0.7);
    const price = 18 + 0.16 * i + 0.65 * Math.cos((2 * Math.PI * i) / 6);
    const value = 58 + 0.38 * i + 2.2 * marketing - 0.72 * price + 3.5 * Math.sin((2 * Math.PI * i) / 12) + 0.45 * Math.cos(i * 1.31);
    return { period:year+'-'+month, value:Number(value.toFixed(4)), marketing:Number(marketing.toFixed(4)), price:Number(price.toFixed(4)) };
  });
  return {
    id:crypto.randomUUID(), name:'Synthetic ARIMA external-regressor example', revision:0,
    variables:[
      {id:'period',name:'Month',type:'text',role:'nominal',label:'Monthly period'},
      {id:'value',name:'Value',type:'number',role:'continuous',label:'Observed value'},
      {id:'marketing',name:'Marketing',type:'number',role:'continuous',label:'Marketing index'},
      {id:'price',name:'Price',type:'number',role:'continuous',label:'Price index'},
    ],
    rows:observations.map((row,i)=>({__rowId:String(i+1),Month:row.period,Value:row.value,Marketing:row.marketing,Price:row.price})),
  };
}

export function createArimaXregFutureValues() {
  return Array.from({length:6},(_,step)=>{
    const i=48+step;
    const marketing=4+1.4*Math.sin((2*Math.PI*i)/12)+0.35*Math.cos(i*0.7);
    const price=18+0.16*i+0.65*Math.cos((2*Math.PI*i)/6);
    return [marketing,price].map(value=>value.toFixed(4)).join(', ');
  }).join('\n');
}
