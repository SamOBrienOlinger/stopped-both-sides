import {defineConfig} from '@playwright/test';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

const candidateRoot=fileURLToPath(new URL('../../',import.meta.url));
const baselineRoot=resolve(process.env.EVIDENCE_BASELINE_ROOT||resolve(candidateRoot,'../sbs-baseline'));
process.env.REDESIGN_EVIDENCE='1';
process.env.EVIDENCE_BASELINE_ROOT=baselineRoot;
process.env.EVIDENCE_CANDIDATE_ROOT=candidateRoot;

export default defineConfig({
 testDir:'.',testMatch:'redesign-evidence.spec.mjs',
 timeout:240000,expect:{timeout:15000},
 fullyParallel:false,workers:1,retries:0,forbidOnly:!!process.env.CI,
 outputDir:fileURLToPath(new URL('../../test-results/redesign-evidence/',import.meta.url)),
 reporter:[
  ['list'],
  ['json',{outputFile:fileURLToPath(new URL('../../test-results/redesign-evidence/results.json',import.meta.url))}],
  ['html',{outputFolder:fileURLToPath(new URL('../../playwright-report/redesign-evidence/',import.meta.url)),open:'never'}]
 ],
 use:{headless:true,actionTimeout:15000,navigationTimeout:30000},
 projects:[{name:'chromium-evidence',use:{browserName:'chromium'}}],
 // Never reuse an unidentified process: evidence must serve these checkouts.
 webServer:[
  {command:'node tests/browser/server.mjs --host 127.0.0.1 --port 4173',cwd:candidateRoot,
   url:'http://127.0.0.1:4173/stopped-both-sides/',reuseExistingServer:false,timeout:30000},
  {command:'node tests/browser/server.mjs --host 127.0.0.1 --port 4174',cwd:baselineRoot,
   url:'http://127.0.0.1:4174/stopped-both-sides/',reuseExistingServer:false,timeout:30000}
 ]
});
