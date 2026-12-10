import type {AuthenticationResult} from '@azure/msal-browser';
import {ApiError} from './errors';
type ApiTokenResult=Pick<AuthenticationResult,'accessToken'|'account'|'expiresOn'>;
/** SDK result only; JWT verification and resource authorization remain on the API. */
export function checkedAccessToken(result:ApiTokenResult,expectedAccount:string,now=Date.now()):string{
  if(!result||!expectedAccount||result.account?.homeAccountId!==expectedAccount||typeof result.accessToken!=='string'||!result.accessToken
    ||/[\r\n]/.test(result.accessToken)||!(result.expiresOn instanceof Date)||!Number.isFinite(result.expiresOn.getTime())
    ||result.expiresOn.getTime()<=now)throw new ApiError(401,'ACCESS_TOKEN_REQUIRED');
  return result.accessToken;
}
