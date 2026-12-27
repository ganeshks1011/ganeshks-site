// Pure formatting helpers. No DOM, storage, Pixi or hidden clock:
// callers pass the current time where a relative label needs one.
export function escapeHTML(value: unknown): string {
  return String(value).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}
export function seeded(n: number): number {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}
export function formatCoins(coins: number): string {
  if (coins >= 999500) return (Math.round(coins / 100000) / 10).toFixed(1).replace(".0", "") + "M";
  if (coins >= 10000) return Math.floor(coins / 1000) + "k";
  if (coins >= 1000) return (Math.floor(coins / 100) / 10).toFixed(1).replace(".0", "") + "k";
  return String(coins);
}
export function fmtWait(ms: number): string{if(ms<=90000)return 'in about '+Math.max(5,Math.round(ms/1000))+' seconds';
 if(ms<5400000)return 'in about '+Math.round(ms/60000)+' minutes';
 if(ms<129600000)return 'tomorrow morning';
 return 'in about '+Math.round(ms/86400000)+' days'}
export function fmtCountdown(ms: number, ripeAt?: number): string{if(ms<=0)return 'now';
 if(ms>129600000&&ripeAt){const d=new Date(ripeAt),tom=new Date();tom.setDate(tom.getDate()+1);
  const when=d.toDateString()===tom.toDateString()?'tomorrow':d.toLocaleDateString(undefined,{weekday:'long'});
  return when+' '+d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}).toLowerCase().replace(' ','')}
 const sec=Math.ceil(ms/1000),h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),ss=sec%60;
 if(h)return 'in '+h+'h '+String(m).padStart(2,'0')+'m';
 if(m)return 'in '+m+'m '+String(ss).padStart(2,'0')+'s';
 return 'in '+ss+'s'}
