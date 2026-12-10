import test from 'node:test';
import assert from 'node:assert/strict';
import {InteractionStatus} from '@azure/msal-browser';
import {frontendModule} from './helpers/frontend-module.mjs';
const {shouldBlockAuthenticatedView}=await import(await frontendModule(new URL('../../src/app/authDisplay.ts',import.meta.url)));
test('API token acquisition preserves only an existing authenticated workspace; redirects and sign-out still block',()=>{
  assert.equal(shouldBlockAuthenticatedView(InteractionStatus.AcquireToken,true,false),false);
  assert.equal(shouldBlockAuthenticatedView(InteractionStatus.AcquireToken,false,false),true);
  for(const state of [InteractionStatus.Startup,InteractionStatus.HandleRedirect,InteractionStatus.Login,InteractionStatus.Logout,InteractionStatus.SsoSilent])assert.equal(shouldBlockAuthenticatedView(state,true,false),true);
  assert.equal(shouldBlockAuthenticatedView(InteractionStatus.None,false,false),false);
  assert.equal(shouldBlockAuthenticatedView(InteractionStatus.None,true,true),true);
  assert.equal(shouldBlockAuthenticatedView(InteractionStatus.AcquireToken,true,true),true);
});
