import {InteractionStatus} from '@azure/msal-browser';
/** Token acquisition must not unmount an already signed-in workspace. */
export function shouldBlockAuthenticatedView(status:InteractionStatus,hasAccount:boolean,redirectPending:boolean){
  if(redirectPending)return true;
  if(status===InteractionStatus.None)return false;
  return !(hasAccount&&status===InteractionStatus.AcquireToken);
}
