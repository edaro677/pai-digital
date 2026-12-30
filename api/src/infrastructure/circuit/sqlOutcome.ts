import type {SqlSessionRunner,SqlSession} from '../sql/session.js';
import {SqlInfrastructureError} from '../sql/errors.js';
import {CircuitError} from '../../domain/quarterlyCircuit.js';
/** Keeps circuit business outcomes after runner rollback while retaining infrastructure
 * errors and ambiguous commit outcomes. Never re-executes a callback. */
export async function runCircuitSql<T>(runner:SqlSessionRunner,completion:'commit'|'rollback',work:(s:SqlSession)=>Promise<T>):Promise<T>{
 let business:CircuitError|undefined;
 try{return await runner.run(completion,async s=>{try{return await work(s);}catch(e){if(e instanceof CircuitError)business=e;throw e;}});}
 catch(e){if(business&&e instanceof SqlInfrastructureError&&e.code==='SQL_WORK_FAILED')throw business;throw e;}
}
