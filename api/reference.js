// ECB quotes currency units per EUR. Only the requested day leaves the browser.
const cache = new Map();
async function history(file) {
  const entry = cache.get(file);
  if (entry?.expires > Date.now()) return entry.promise;
  const promise = fetch('https://www.ecb.europa.eu/stats/eurofxref/eurofxref-' + file + '.xml',
    {signal: AbortSignal.timeout(6500)}).then(async response => {
    if (!response.ok) throw Error('ECB unavailable');
    const xml = await response.text();
    const days = [];
    for (const [,date,block] of xml.matchAll(/<Cube\s+time=['"]([\d-]+)['"]>([\s\S]*?)<\/Cube>/g)) {
      const rates = {};
      for (const [,code,value] of block.matchAll(/currency=['"](USD|KRW|JPY)['"]\s+rate=['"]([\d.]+)['"]/g)) rates[code]=Number(value);
      const {KRW,USD,JPY}=rates;
      if (KRW && USD && JPY) days.push({date,USD:KRW/USD,EUR:KRW,JPY:100*KRW/JPY});
    }
    if (!days.length) throw Error('No reference rates');
    return days.sort((a,b)=>b.date.localeCompare(a.date));
  }).catch(error=>{cache.delete(file);throw error});
  cache.set(file,{promise,expires:Date.now()+900000});
  return promise;
}
module.exports=async (req,res)=>{
  const date=req.query.date;
  const day=Date.parse(date);
  if(typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(day)||
     new Date(day).toISOString().slice(0,10)!==date||day>Date.now()+9*3600000||date<'2000-01-01')
    return res.status(400).json({error:'Invalid date'});
  try{
    const days=await history(Date.now()-day<75*86400000?'hist-90d':'hist');
    const rate=days.find(r=>r.date<=date);
    if(!rate||day-Date.parse(rate.date)>7*86400000)return res.status(404).json({error:'No recent fixing'});
    res.setHeader('Cache-Control','public, s-maxage=900');
    return res.status(200).json(rate);
  }catch{return res.status(503).json({error:'ECB unavailable'})}
};
