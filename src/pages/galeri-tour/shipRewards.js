// Rewards are derived from the existing checkpoint; never introduce a second save.
export const SHIP_REWARDS = [
  {name:'Pusula ve dürbün',detail:'Dokunun mimarisini okuyabilme becerisini simgeler.',icon:'✥'},
  {name:'Onarım sandığı',detail:'Doku hasarı ve onarım bilgisi artık gemideki malzemelerin arasında.',icon:'✚'},
  {name:'Gemi mikroskobu',detail:'Doku kimliğini hücre ve stromayı birlikte değerlendirerek tanıma becerisi.',icon:'🔬'},
  {name:'Keşif yelkeni',detail:'Tümör örüntülerini keşfederek kazanılan yeni yelken.',icon:'⚑'},
  {name:'Patoloji bilgi sandığı',detail:'Tüm öğrenme duraklarını bir araya getiren hazine.',icon:'✦'},
];
export function earnedShipRewards(state) {
  if(state.mode==='treasure') return SHIP_REWARDS.length;
  if(state.mode==='intro'||state.i<0) return 0;
  return Math.max(0, Math.min(4, Math.floor(state.i/5)+(state.mode==='port'?1:0)));
}
