// Live-only pacing between independent test cases. Do not retry functional tests.
import {retryDelayMs} from './publication-policy.mjs';

export const liveJobCooldownSeconds=120;
export const liveCasePauseMs=5000;
export const liveParallelJobs=1;
export const liveRateLimitCooldownMs=120000;

export function isProductionRequest(url,baseURL){
 if(!baseURL)return false;
 try{return new URL(url).origin===new URL(baseURL).origin;}catch{return false;}
}
export function isProductionRateLimit(status,url,baseURL){
 return status===429&&isProductionRequest(url,baseURL);
}
export function caseCooldownMs(rateLimits=[],now=Date.now()){
 if(!rateLimits.length)return liveCasePauseMs;
 return Math.max(liveRateLimitCooldownMs,...rateLimits.map(value=>retryDelayMs(value,now)));
}
