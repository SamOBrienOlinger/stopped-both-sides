import {test,expect} from '@playwright/test';
import {decodeState,currentStage,otherRole} from '../../encounters/engine.mjs?v=redesign-20261128';
const read=page=>decodeState(new URL(page.url()).hash.slice('#encounter/'.length).split('~')[0]);
for(const [entry,role] of [['./','public'],['garda/','garda']]){
 test(role+' direct introduction guides both answers without changing branch semantics',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(entry+'?lang=en#play');
  await page.locator('.poster-first-step').click();
  await expect(page.locator('#scene-title')).toBeFocused();
  expect(read(page).id).toBe(role+'-street');
  expect(read(page).role).toBe(role);
  await expect(page.locator('.first-decision-guide')).toContainText('For reflection');
  await page.locator('[data-action="paired-answer"]').first().click();
  await expect(page.locator('#feedback')).toBeFocused();
  await expect(page.locator('[data-action="paired-guide-switch"]')).toBeVisible();
  await expect(page.locator('[data-action="paired-next"]')).toBeVisible();
  const one=read(page);
  await page.locator('[data-action="paired-guide-switch"]').click();
  await expect(page.locator('#choice-title')).toBeFocused();
  expect(read(page)).toEqual({...one,role:otherRole(role)});
  await page.locator('[data-action="paired-answer"]').first().click();
  await expect(page.locator('.first-decision-guide')).toContainText('Both perspectives explored');
  await expect(page.locator('[data-action="paired-guide-switch"]')).toHaveCount(0);
  const two=read(page),active=two.role;
  const next=currentStage(two).views[active].choices[two.answers[active]].next;
  await page.locator('[data-action="paired-next"]').click();
  await expect(page.locator('#scene-title')).toBeFocused();
  expect(read(page).nodeId).toBe(next);
  expect(read(page).history[0]).toEqual({nodeId:two.nodeId,answers:two.answers,continuedAs:active});
 });
 test(role+' entry offers an immediate alternative role and optional comparison',async({page})=>{
  await page.goto(entry+'?lang=en#play');
  await page.locator('.poster-other-start').click();
  await expect(page.locator('#scene-title')).toBeFocused();
  expect(read(page).id).toBe(otherRole(role)+'-street');
  await page.locator('[data-action="paired-answer"]').first().click();
  await page.locator('[data-action="paired-next"]').click();
  await expect(page.locator('#scene-title')).toBeFocused();
  const step=read(page).history[0];
  expect(step.answers[role]).toBeNull();
  expect(step.continuedAs).toBe(otherRole(role));
 });
}

test('mobile keeps the chosen response, practical takeaway, reasoning and route guidance accessible',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('./?lang=en#play');
 await expect(page.locator('.hero-review-status>summary')).toContainText('review pending');
 await page.locator('.hero-review-status>summary').click();
 await expect(page.locator('.hero-review-status')).toContainText('Legal, operational and community review remain outstanding.');
 await page.locator('.poster-first-step').click();
 await page.locator('[data-action="paired-answer"]').nth(1).click();
 await expect(page.locator('.choices .choice:visible')).toHaveCount(1);
 await expect(page.locator('.feedback-memory')).toBeVisible();
 await expect(page.locator('.feedback-principle')).toBeVisible();
 await expect(page.locator('#route-next-role')).toContainText('Public perspective');
 await expect(page.locator('#route-next-role')).toContainText('determines the next stage');
 await page.locator('[data-action="paired-guide-switch"]').click();
 await expect(page.locator('.choices .choice:visible')).toHaveCount(2);
 await page.locator('[data-action="paired-answer"]').first().click();
 await expect(page.locator('.feedback-memory')).toContainText('Explain whether the person is free to leave.');
 await expect(page.locator('#route-next-role')).toContainText('Garda perspective');
 await page.locator('[data-action="paired-change"]').click();
 await expect(page.locator('.choices .choice:visible')).toHaveCount(2);
 await expect(page.locator('#choice-title')).toBeFocused();
});

test('new first-use controls wrap in Arabic and French at narrow enlarged reading sizes',async({page})=>{
 await page.setViewportSize({width:320,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const language of ['ar','fr']){
  await page.goto('./?lang='+language+'#play');
  await page.locator('.poster-other-start').click();
  await page.locator('[data-action="paired-answer"]').first().click();
  await page.evaluate(()=>document.documentElement.style.setProperty('--reading-size','150%'));
  await expect(page.locator('[data-action="paired-guide-switch"]')).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2)).toBe(true);
  await page.locator('[data-action="paired-guide-switch"]').click();
  await expect(page.locator('#choice-title')).toBeFocused();
  expect(read(page).answers.garda).toBe(0);
 }
});
