// Independent, deterministic serial-line planning model. No browser/graphics dependency.
// Time in integer seconds/minutes, rates in basis points, money in integer euro cents.
export const STATION_IDS = Object.freeze(['intake','assembly','quality','packaging']);
const freeze = x => Object.freeze(x);
export const BASELINE = freeze({shiftMinutes:480,priceCents:2500,materialCents:800,overheadCents:800000,stations:freeze([
  freeze({id:'intake',cycleSeconds:10,availabilityBp:9500,scrapBp:0,variableCents:50,labourCentsPerHour:5000}),
  freeze({id:'assembly',cycleSeconds:12,availabilityBp:9000,scrapBp:200,variableCents:200,labourCentsPerHour:8000}),
  freeze({id:'quality',cycleSeconds:9,availabilityBp:9500,scrapBp:100,variableCents:75,labourCentsPerHour:5500}),
  freeze({id:'packaging',cycleSeconds:11,availabilityBp:9500,scrapBp:0,variableCents:50,labourCentsPerHour:4500})
])});
export const copyBaseline = () => ({...BASELINE,stations:BASELINE.stations.map(s=>({...s}))});
function integer(v,min,max,label){if(!Number.isSafeInteger(v)||v<min||v>max)throw new RangeError(`${label}: enter a whole number from ${min} to ${max}`);return v;}
export function validateScenario(s){
  if(!s||!Array.isArray(s.stations)||s.stations.length!==4)throw new RangeError('Four ordered stations required');
  integer(s.shiftMinutes,1,1440,'Shift minutes');integer(s.priceCents,0,1000000,'Selling price cents');integer(s.materialCents,0,1000000,'Material cost cents');integer(s.overheadCents,0,100000000,'Fixed overhead cents');
  s.stations.forEach((v,i)=>{if(v?.id!==STATION_IDS[i])throw new RangeError('Station identity/order mismatch');integer(v.cycleSeconds,1,600,`${v.id} cycle seconds`);integer(v.availabilityBp,0,10000,`${v.id} availability`);integer(v.scrapBp,0,10000,`${v.id} scrap`);integer(v.variableCents,0,1000000,`${v.id} variable cost`);integer(v.labourCentsPerHour,0,1000000,`${v.id} hourly labour`);});return s;
}
// Decimal UI input -> exact hundredths, with no silent rounding or exponent notation.
export function parseHundredths(raw){const t=String(raw).trim();if(!/^\d{1,9}(?:\.\d{1,2})?$/.test(t))throw new RangeError('Enter a non-negative number with at most two decimal places');const [w,f='']=t.split('.');return Number(w)*100+Number(f.padEnd(2,'0'));}
export function parseWhole(raw){const t=String(raw).trim();if(!/^\d{1,9}$/.test(t))throw new RangeError('Enter a non-negative whole number');return Number(t);}
const floorRatio=(a,b)=>Math.floor(a/b);
const roundedRatio=(a,b)=>Math.floor((a+b/2)/b);
export function traceFlow(input,stations){let n=input;return stations.map(s=>{const output=floorRatio(n*(10000-s.scrapBp),10000),r={id:s.id,input:n,output,rejects:n-output};n=output;return r;});}
export function calculate(s){
  validateScenario(s);
  const seconds=s.shiftMinutes*60;
  const caps=s.stations.map(v=>floorRatio(seconds*v.availabilityBp,v.cycleSeconds*10000));
  const nominal=s.stations.map(v=>floorRatio(seconds,v.cycleSeconds));
  const feasible=n=>traceFlow(n,s.stations).every((v,i)=>v.input<=caps[i]);
  // Monotone feasibility: find the greatest first-station input that fits every downstream capacity.
  let lo=0,hi=caps[0]+1;while(hi-lo>1){const mid=Math.floor((hi+lo)/2);if(feasible(mid))lo=mid;else hi=mid;}
  const maxInput=lo,limiters=traceFlow(maxInput+1,s.stations).filter((v,i)=>v.input>caps[i]).map(v=>v.id);
  const maxGood=traceFlow(maxInput,s.stations).at(-1).output;
  // Avoid deliberately processing extra units that cannot increase saleable output because of integer yield rounding.
  lo=0;hi=maxInput;while(lo<hi){const mid=Math.floor((lo+hi)/2);if(traceFlow(mid,s.stations).at(-1).output>=maxGood)hi=mid;else lo=mid+1;}
  const gross=lo,flow=traceFlow(gross,s.stations);
  const rows=flow.map((v,i)=>({...v,capacity:caps[i],nominalCapacity:nominal[i],variableCostCents:v.input*s.stations[i].variableCents,labourCostCents:roundedRatio(s.shiftMinutes*s.stations[i].labourCentsPerHour,60),utilisation:caps[i]===0?null:v.input/caps[i]}));
  const good=rows.at(-1).output,rejects=rows.reduce((a,v)=>a+v.rejects,0),material=gross*s.materialCents,processing=rows.reduce((a,v)=>a+v.variableCostCents,0),labour=rows.reduce((a,v)=>a+v.labourCostCents,0),variable=material+processing,revenue=good*s.priceCents,contribution=revenue-variable,overhead=s.overheadCents,totalCost=variable+labour+overhead,profit=revenue-totalCost;
  return {gross,good,rejects,maxInput,limiters,nominalLimiters:STATION_IDS.filter((_,i)=>s.stations[i].cycleSeconds===Math.max(...s.stations.map(v=>v.cycleSeconds))),rows,material,processing,labour,variable,revenue,contribution,overhead,totalCost,profit,unitCostCents:good?totalCost/good:null,margin:revenue?profit/revenue:null,lineYield:gross?good/gross:null};
}
export function preset(name){const s=copyBaseline();switch(name){case 'baseline':break;case 'speed':s.stations[1].cycleSeconds=10;break;case 'downtime':s.stations[1].availabilityBp=7000;break;case 'yield':s.stations[1].scrapBp=0;s.stations[2].scrapBp=0;break;case 'price':s.priceCents=2250;break;default:throw new RangeError('Unknown scenario');}return s;}
export function compare(current,baseline=calculate(BASELINE)){return Object.fromEntries(['gross','good','rejects','revenue','variable','labour','overhead','totalCost','contribution','profit'].map(k=>[k,current[k]-baseline[k]]));}
