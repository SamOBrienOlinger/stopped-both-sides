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
