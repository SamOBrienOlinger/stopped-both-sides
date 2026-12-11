// Live-only pacing between independent tests; no retries or altered assertions.
export const liveJobCooldownSeconds=120;
export const liveCasePauseMs=5000;
export const liveParallelJobs=1;

export function isProductionRateLimit(status,url,baseURL){
 if(status!==429||!baseURL)return false;
 try{return new URL(url).origin===new URL(baseURL).origin;}catch{return false;}
}
