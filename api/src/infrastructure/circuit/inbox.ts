import type {SqlSession} from '../sql/session.js';
/** Header-only keyset page. The trusted caller supplies an already authorized ficha/year. */
export async function circuitInboxPage(session:SqlSession,input:{fichaId:string;year:number;limit:number;afterPeriod?:string;afterId?:string}){
 if(!/^[A-Za-z0-9._-]{1,64}$/.test(input.fichaId)||!Number.isInteger(input.year)||input.year<2027||input.year>2036||!Number.isInteger(input.limit)||input.limit<1||input.limit>50||input.afterPeriod!==undefined&&!new RegExp('^'+input.year+'-Q[1-4]$').test(input.afterPeriod)||input.afterId!==undefined&&!/^[A-Za-z0-9._-]{1,64}$/.test(input.afterId))throw Error('INVALID_PAGE');
 const text=(name:string,value:string)=>({name,type:'nvarchar' as const,length:128,value});
 return session.execute({text:`/* circuit:inbox-page */ SELECT TOP(CONVERT(int,@limit)) Id,FichaId,PeriodKey,State,Revision FROM pai_circuit.Reports WHERE FichaId=@ficha AND PeriodKey>=@from AND PeriodKey<=@until AND (PeriodKey>@period OR (PeriodKey=@period AND Id>@id)) ORDER BY PeriodKey,Id;`,parameters:[text('limit',String(input.limit)),text('ficha',input.fichaId),text('from',input.year+'-Q1'),text('until',input.year+'-Q4'),text('period',input.afterPeriod??''),text('id',input.afterId??'')]});
}
