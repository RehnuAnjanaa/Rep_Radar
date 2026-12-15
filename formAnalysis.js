export function createBaseline(reps) {
  if (reps.length < 3) return null;
  const average = key => reps.reduce((sum, r) => sum + r[key], 0) / reps.length;
  return {minAngle: average('minAngle'), maxAngle: average('maxAngle'), range: average('range'), duration: average('duration')};
}
export function calculateFormMatch(rep, baseline) {
  if (!baseline) return null;
  const depth = Math.abs(rep.minAngle-baseline.minAngle);
  const range = Math.abs(rep.range-baseline.range);
  const duration = Math.abs(rep.duration-baseline.duration)/Math.max(baseline.duration,0.1);
  return Math.round(Math.max(0,100-Math.min(100,depth*3)*0.5-Math.min(100,range*3)*0.3-Math.min(100,duration*100)*0.2));
}
export function analyseSession(reps) {
  const baseline = createBaseline(reps.slice(0,3));
  const history = reps.map((r,i)=>({...r,rep:r.rep ?? i+1,formMatch:i<3?null:calculateFormMatch(r,baseline)}));
  let breakpoint = null;
  for(let i=1;i<history.length;i++) {
    if(history[i-1].formMatch != null && history[i].formMatch != null && history[i].rep === history[i-1].rep + 1 && history[i-1].formMatch<75 && history[i].formMatch<75) {breakpoint=history[i-1].rep;break;}
  }
  return {baseline,history,breakpoint};
}
