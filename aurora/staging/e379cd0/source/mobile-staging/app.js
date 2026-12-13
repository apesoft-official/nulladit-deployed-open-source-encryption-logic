import {loadGatewayConfig} from '../browser/gateway-transport-v3.mjs';

const run=document.querySelector('#run');
const summary=document.querySelector('#summary');
const results=document.querySelector('#results');
const params=new URLSearchParams(location.search);

function row(name,value){
  const term=document.createElement('dt'),detail=document.createElement('dd');
  term.textContent=name;detail.textContent=String(value);results.append(term,detail);
}
function fail(message){throw Error(message);}

async function capabilities(){
  let ed25519=false;
  try{await crypto.subtle.generateKey('Ed25519',false,['sign','verify']);ed25519=true;}catch{}
  return {
    secureContext:isSecureContext,
    webCrypto:Boolean(globalThis.crypto?.subtle),
    ed25519,
    webAssembly:typeof WebAssembly==='object',
    indexedDB:typeof indexedDB==='object',
    requestTimeout:typeof AbortSignal?.timeout==='function',
  };
}

async function preflight(){
  run.disabled=true;results.replaceChildren();summary.className='';summary.textContent='Checking…';
  try{
    const gateway=params.get('gateway'),release=params.get('release');
    if(!gateway||!/^https:\/\//.test(gateway))fail('The staging gateway must be supplied as an HTTPS URL.');
    if(!/^[a-f0-9]{40}$/.test(release||''))fail('The exact 40-character staging release is required.');
    const config=await loadGatewayConfig(gateway,{expectedRelease:release,allowStagingProfile:true});
    const support=await capabilities();
    const missing=Object.entries(support).filter(([,value])=>!value).map(([name])=>name);
    row('Gateway',new URL(gateway).origin);row('Exact release',config.release);
    row('Initial handshake',`${config.profile.handshake_classical} + ${config.profile.handshake_post_quantum}`);
    row('Continuous ratchet',`${config.profile.continuous_classical} + ${config.profile.continuous_post_quantum}`);
    row('Receipt key SHA-256',config.receiptFingerprint);
    for(const [name,value] of Object.entries(support))row(name,value?'available':'missing');
    if(missing.length)fail(`Browser requirements missing: ${missing.join(', ')}`);
    summary.className='pass';summary.textContent='Preflight passed for this exact staging release.';
  }catch(error){summary.className='fail';summary.textContent=`Preflight refused: ${error.message}`;}
  finally{run.disabled=false;}
}

run.addEventListener('click',preflight);
preflight();
