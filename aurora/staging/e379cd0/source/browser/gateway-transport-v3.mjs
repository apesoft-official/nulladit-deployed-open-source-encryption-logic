// Fail-closed browser transport for the per-device ratchet-v3 gateway.
// Callers keep the returned checkpoints and membership snapshots in the same
// sealed store as their ratchet sessions.
const encoder = new TextEncoder();
const SUITE = 'nulladit-ratchet-multidevice-v3';
const ZERO = '0'.repeat(64);
const HEX32 = /^[a-f0-9]{32}$/;
const HEX64 = /^[a-f0-9]{64}$/;
const PROFILE = Object.freeze({
  id:'nulladit-signal-hybrid-v3-kyber1024-spqr-mlkem768',
  handshake_classical:'X25519',
  handshake_post_quantum:'Kyber1024-round3-pre-FIPS-203',
  continuous_classical:'X25519-Double-Ratchet',
  continuous_post_quantum:'SPQR-v1-ML-KEM-768',
  production_approved:false,
});
const PASSAGE_PROFILE='vorticavium-fixed-rate-v1';
const PASSAGE_SECONDS=90;
export const AURORA_HISTORY_PROFILE='aurora-passage-fixed-v1';
export const AURORA_HISTORY_SLOTS=64;
export const AURORA_HISTORY_RECORD_BYTES=4113;
const AURORA_NEGOTIATION_PROFILE='aurora-device-negotiation-v1';
const AURORA_NEGOTIATION_STAGES=['request','offer','initiate','accept','confirm'];
const AURORA_NEGOTIATION_MAX_BYTES=12288;
const DOMAINS = Object.freeze({
  envelope:'NULLADIT:signed-envelope:v1:',
  publish:'NULLADIT:ratchet-v3-bundle-publish:v1:',
  read:'NULLADIT:ratchet-v3-bundle-read:v1:',
  inbox:'NULLADIT:ratchet-v3-inbox:v1:',
  ack:'NULLADIT:ratchet-v3-ack:v1:',
  receipt:'NULLADIT:ratchet-v3-storage:v1:',
  deviceLog:'NULLADIT:multi-device-log:v1:',
  deviceCheckpoint:'NULLADIT:ratchet-v3-device-checkpoint:v1:',
  bundleLog:'NULLADIT:ratchet-v3-bundle-log:v1:',
  bundleCheckpoint:'NULLADIT:ratchet-v3-bundle-checkpoint:v1:',
  history:'NULLADIT:vorticavium-history-submit:v1:',
  historyReceipt:'NULLADIT:vorticavium-history-storage:v1:',
  passageOpen:'NULLADIT:vorticavium-passage-open:v1:',
  passageReceipt:'NULLADIT:vorticavium-passage-receipt:v1:',
  auroraInbox:'NULLADIT:aurora-history-inbox:v1:',
  auroraAck:'NULLADIT:aurora-history-ack:v1:',
  auroraNegotiationWrite:'NULLADIT:aurora-negotiation-write:v1:',
  auroraNegotiationRead:'NULLADIT:aurora-negotiation-read:v1:',
  auroraFreshnessRequest:'NULLADIT:aurora-freshness-request:v1:',
  auroraFreshnessReceipt:'NULLADIT:aurora-freshness-receipt:v1:',
});

function fail(message) { throw Error(message); }
function plain(value) {
  return value !== null && typeof value === 'object' &&
    !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype;
}
function exact(value, fields, label) {
  if (!plain(value) || Object.keys(value).length !== fields.length ||
      Object.keys(value).some(key => !fields.includes(key))) fail(`Invalid ${label}`);
}
function stable(value) {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return JSON.stringify(value);
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) fail('Non-finite canonical number');
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  if (!plain(value)) fail('Invalid canonical object');
  return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${stable(value[key])}`).join(',')}}`;
}
function canonical(domain, value) { return encoder.encode(domain + stable(value)); }
function b64(bytes) {
  let value='';
  const data=new Uint8Array(bytes);
  for(let offset=0;offset<data.length;offset+=0x8000)value+=String.fromCharCode(...data.subarray(offset,offset+0x8000));
  return btoa(value);
}
function unb64(value, maximum=60_000) {
  if(typeof value!=='string'||value.length>Math.ceil(maximum/3)*4)fail('Invalid base64 value');
  let decoded;
  try{decoded=atob(value);}catch{fail('Invalid base64 value');}
  const bytes=Uint8Array.from(decoded,character=>character.charCodeAt(0));
  if(bytes.length>maximum||b64(bytes)!==value)fail('Non-canonical base64 value');
  return bytes;
}
async function digest(bytes) {
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))]
    .map(byte=>byte.toString(16).padStart(2,'0')).join('');
}
async function sign(key,domain,payload){return b64(await crypto.subtle.sign('Ed25519',key,canonical(domain,payload)));}
async function verify(key,signature,domain,payload){
  try{return await crypto.subtle.verify('Ed25519',key,unb64(signature,64),canonical(domain,payload));}
  catch{return false;}
}
function checkpoint(value,label){
  exact(value,['size','head'],label);
  if(!Number.isSafeInteger(value.size)||value.size<0||!HEX64.test(value.head))fail(`Invalid ${label}`);
  return {size:value.size,head:value.head};
}
function snapshot(value,label){
  if(!plain(value))fail(`Invalid ${label}`);
  return new Map(Object.entries(value));
}
function mapObject(value){return Object.fromEntries([...value.entries()].sort(([a],[b])=>a.localeCompare(b)));}
function now(){return Math.floor(Date.now()/1000);}

export async function verifyGatewayConfig(config,{expectedRelease,allowStagingProfile=true}={}){
  exact(config,['service','suite','crypto_profile','receipt_public','release','production'],'gateway config');
  if(config.service!=='NULLADIT'||config.suite!==SUITE||config.production!==false||
    typeof config.release!=='string'||(expectedRelease&&config.release!==expectedRelease))
    fail('Unexpected gateway identity');
  exact(config.crypto_profile,Object.keys(PROFILE),'cryptographic profile');
  for(const [key,value] of Object.entries(PROFILE))if(config.crypto_profile[key]!==value)
    fail('Unexpected cryptographic profile');
  if(!allowStagingProfile&&!config.crypto_profile.production_approved)
    fail('Cryptographic profile is not approved for production');
  const raw=unb64(config.receipt_public,32);
  if(raw.length!==32)fail('Invalid receipt verification key');
  const receiptKey=await crypto.subtle.importKey('raw',raw,'Ed25519',false,['verify']);
  return {release:config.release,profile:{...config.crypto_profile},receiptKey,
    receiptFingerprint:await digest(raw)};
}

export async function loadGatewayConfig(origin,options={}){
  const url=new URL('/ratchet/v3/config',origin);
  if(url.protocol!=='https:'&&!(url.protocol==='http:'&&url.hostname==='127.0.0.1'))
    fail('Secure gateway required');
  const response=await fetch(url,{credentials:'omit',redirect:'error',cache:'no-store',
    signal:AbortSignal.timeout(15_000)});
  if(!response.ok)fail(`Gateway rejected configuration request (${response.status})`);
  return verifyGatewayConfig(await response.json(),options);
}
async function post(origin,path,token,signed,signal=AbortSignal.timeout(15_000)){
  const url=new URL(path,origin);
  if(url.protocol!=='https:'&&!(url.protocol==='http:'&&url.hostname==='127.0.0.1'))fail('Secure gateway required');
  const response=await fetch(url,{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({session_token:token,signed}),
    signal});
  if(!response.ok)fail(`Gateway rejected request (${response.status})`);
  return response.json();
}

async function verifyCheckpoint(proof,known,receiptKey,domain,label){
  exact(proof,['known_size','entries','checkpoint','signature'],`${label} proof`);
  if(proof.known_size!==known.size||!Array.isArray(proof.entries)||proof.entries.length>100)fail(`Invalid ${label} proof`);
  const value=proof.checkpoint,current=now();
  exact(value,['size','head','issued','expires'],`${label} checkpoint`);
  if(!Number.isSafeInteger(value.size)||value.size!==known.size+proof.entries.length||!HEX64.test(value.head)||
      !Number.isSafeInteger(value.issued)||value.issued>current+30||
      !Number.isSafeInteger(value.expires)||value.expires<=current||value.expires>current+300||
      !await verify(receiptKey,proof.signature,domain,value))fail(`Invalid ${label} checkpoint`);
  return proof.entries;
}

export async function verifyBundleResponse(result,{contact,receiptKey,deviceCheckpoint,bundleCheckpoint,
  knownDevices={},knownBundles={}}){
  exact(result,['account','suite','bundles','device_transparency','bundle_transparency'],'bundle response');
  if(result.account!==contact||result.suite!==SUITE||!Array.isArray(result.bundles)||result.bundles.length>10)fail('Invalid bundle response');
  const deviceKnown=checkpoint(deviceCheckpoint,'device checkpoint');
  const bundleKnown=checkpoint(bundleCheckpoint,'bundle checkpoint');
  const devices=snapshot(knownDevices,'known devices');
  const bundleState=snapshot(knownBundles,'known bundles');
  const deviceEntries=await verifyCheckpoint(result.device_transparency,deviceKnown,receiptKey,
    DOMAINS.deviceCheckpoint,'device transparency');
  let deviceHead=deviceKnown.head;
  for(let offset=0;offset<deviceEntries.length;offset++){
    const entry=deviceEntries[offset];
    exact(entry,['sequence','account','operation','device_id','device_public','command','previous_digest','entry_digest','created'],'device entry');
    if(entry.sequence!==deviceKnown.size+offset+1||entry.account!==contact||
      !['ADD','REVOKE'].includes(entry.operation)||!HEX32.test(entry.device_id)||
      !HEX32.test(entry.command)||entry.previous_digest!==deviceHead||!HEX64.test(entry.entry_digest)||
      !Number.isSafeInteger(entry.created))fail('Invalid device consistency entry');
    const publicBytes=unb64(entry.device_public,32);
    if(publicBytes.length!==32||(await digest(publicBytes)).slice(0,32)!==entry.device_id)fail('Device identifier mismatch');
    const core={sequence:entry.sequence,account:entry.account,operation:entry.operation,
      device_id:entry.device_id,device_public:entry.device_public,command:entry.command,
      previous_digest:entry.previous_digest,created:entry.created};
    if(await digest(canonical(DOMAINS.deviceLog,core))!==entry.entry_digest)fail('Invalid device consistency digest');
    if(entry.operation==='ADD'){
      if(devices.has(entry.device_id))fail('Device key reuse in transparency log');
      devices.set(entry.device_id,entry.device_public);
    }else{
      if(devices.get(entry.device_id)!==entry.device_public)fail('Unknown device revocation');
      devices.delete(entry.device_id);
    }
    deviceHead=entry.entry_digest;
  }
  if(deviceHead!==result.device_transparency.checkpoint.head)fail('Device checkpoint head mismatch');

  const bundleEntries=await verifyCheckpoint(result.bundle_transparency,bundleKnown,receiptKey,
    DOMAINS.bundleCheckpoint,'bundle transparency');
  let bundleHead=bundleKnown.head;
  for(let offset=0;offset<bundleEntries.length;offset++){
    const entry=bundleEntries[offset];
    exact(entry,['sequence','account','device_id','revision','bundle_digest','previous_digest','entry_digest','created'],'bundle entry');
    if(entry.sequence!==bundleKnown.size+offset+1||entry.account!==contact||!HEX32.test(entry.device_id)||
      !Number.isSafeInteger(entry.revision)||entry.revision<1||!HEX64.test(entry.bundle_digest)||
      entry.previous_digest!==bundleHead||!HEX64.test(entry.entry_digest)||!Number.isSafeInteger(entry.created))fail('Invalid bundle consistency entry');
    const core={sequence:entry.sequence,account:entry.account,device_id:entry.device_id,
      revision:entry.revision,bundle_digest:entry.bundle_digest,
      previous_digest:entry.previous_digest,created:entry.created};
    if(await digest(canonical(DOMAINS.bundleLog,core))!==entry.entry_digest)fail('Invalid bundle consistency digest');
    const prior=bundleState.get(entry.device_id);
    if(prior&&entry.revision!==prior.revision+1)fail('Bundle revision discontinuity');
    if(!prior&&entry.revision!==1)fail('Unknown prior bundle revision');
    bundleState.set(entry.device_id,{revision:entry.revision,digest:entry.bundle_digest});
    bundleHead=entry.entry_digest;
  }
  if(bundleHead!==result.bundle_transparency.checkpoint.head)fail('Bundle checkpoint head mismatch');

  const returned=new Map();
  for(const item of result.bundles){
    exact(item,['device_id','device_public','bundle','revision','updated'],'device bundle');
    if(!HEX32.test(item.device_id)||devices.get(item.device_id)!==item.device_public||returned.has(item.device_id)||
      !Number.isSafeInteger(item.revision)||item.revision<1||!Number.isSafeInteger(item.updated))fail('Invalid device bundle');
    const bytes=unb64(item.bundle,45_000);
    if(bytes.length<64)fail('Invalid device bundle');
    const logged=bundleState.get(item.device_id);
    if(!logged||logged.revision!==item.revision||logged.digest!==await digest(bytes))fail('Bundle not bound to transparency log');
    returned.set(item.device_id,{...item,bundle:bytes});
  }
  if(returned.size!==devices.size||[...devices.keys()].some(id=>!returned.has(id)))fail('Missing active device bundle');
  return {bundles:[...returned.values()].sort((a,b)=>a.device_id.localeCompare(b.device_id)),
    deviceCheckpoint:{size:result.device_transparency.checkpoint.size,head:result.device_transparency.checkpoint.head},
    bundleCheckpoint:{size:result.bundle_transparency.checkpoint.size,head:result.bundle_transparency.checkpoint.head},
    knownDevices:mapObject(devices),knownBundles:mapObject(bundleState)};
}

export async function readBundles({origin,token,account,deviceId,contact,signingKey,receiptKey,
  deviceCheckpoint={size:0,head:ZERO},bundleCheckpoint={size:0,head:ZERO},knownDevices={},knownBundles={}}){
  const payload={account,device_id:deviceId,contact,suite:SUITE,expires:now()+90,
    known_device_size:deviceCheckpoint.size,known_device_head:deviceCheckpoint.head,
    known_bundle_size:bundleCheckpoint.size,known_bundle_head:bundleCheckpoint.head};
  const signed={payload,signature:await sign(signingKey,DOMAINS.read,payload)};
  const result=await post(origin,'/ratchet/v3/bundle/read',token,signed);
  return verifyBundleResponse(result,{contact,receiptKey,deviceCheckpoint,bundleCheckpoint,knownDevices,knownBundles});
}

export async function publishBundle({origin,token,account,deviceId,devicePublic,bundle,signingKey,
  command=crypto.randomUUID().replaceAll('-','')}){
  const payload={account,device_id:deviceId,device_public:devicePublic,suite:SUITE,
    bundle:b64(bundle),command,expires:now()+90};
  const result=await post(origin,'/ratchet/v3/bundle/publish',token,
    {payload,signature:await sign(signingKey,DOMAINS.publish,payload)});
  if(result?.accepted!==true||!Number.isSafeInteger(result.revision)||result.revision<1)fail('Invalid bundle publication response');
  return result;
}

export async function submitFanout({origin,token,sender,senderDevice,recipient,frames,command,
  signingKey,receiptKey}){
  if(!Array.isArray(frames)||!frames.length)fail('Fanout frames required');
  const envelope={suite:SUITE,sender,sender_device:senderDevice,recipient,command,
    frames:frames.map(frame=>({device_id:frame.deviceId,ciphertext:b64(frame.ciphertext)}))};
  const signed={envelope,signature:await sign(signingKey,DOMAINS.envelope,envelope)};
  const result=await post(origin,'/ratchet/v3/submit',token,signed);
  const receipt=result?.receipt,current=now();
  exact(receipt,['command','sender','sender_device','recipient','sequences','digest','expires'],'storage receipt');
  if(receipt.command!==command||receipt.sender!==sender||receipt.sender_device!==senderDevice||
    receipt.recipient!==recipient||!plain(receipt.sequences)||!HEX64.test(receipt.digest)||
    receipt.digest!==await digest(canonical('',envelope))||!Number.isSafeInteger(receipt.expires)||
    receipt.expires<=current||receipt.expires>current+300||
    !await verify(receiptKey,result.signature,DOMAINS.receipt,receipt))fail('Unverified fanout storage receipt');
  const expected=new Set(frames.map(frame=>frame.deviceId));
  if(Object.keys(receipt.sequences).length!==expected.size||Object.entries(receipt.sequences).some(([id,sequence])=>
    !expected.has(id)||!Number.isSafeInteger(sequence)||sequence<1))fail('Invalid receipt fanout coverage');
  return result;
}

export async function fetchFrames({origin,token,account,deviceId,after,signingKey}){
  const payload={account,device_id:deviceId,after,expires:now()+90};
  const result=await post(origin,'/ratchet/v3/inbox',token,{...payload,
    signature:await sign(signingKey,DOMAINS.inbox,payload)});
  if(!Array.isArray(result?.frames)||result.frames.length>10)fail('Invalid device inbox');
  return result.frames;
}

export async function acknowledgeFrames({origin,token,account,deviceId,through,signingKey}){
  const payload={account,device_id:deviceId,through,expires:now()+90};
  const result=await post(origin,'/ratchet/v3/ack',token,{...payload,
    signature:await sign(signingKey,DOMAINS.ack,payload)});
  if(result?.acknowledged!==through||!Number.isSafeInteger(result.removed)||result.removed<0)fail('Invalid device acknowledgement');
  return result;
}

export async function authenticateFrame(row,{sender,recipient,recipientDevice,senderDevicePublic}){
  exact(row,['sequence','signed','ciphertext'],'inbox frame');
  if(!Number.isSafeInteger(row.sequence)||row.sequence<1)fail('Invalid inbox sequence');
  exact(row.signed,['envelope','signature'],'signed fanout');
  const envelope=row.signed.envelope;
  exact(envelope,['suite','sender','sender_device','recipient','command','frames'],'fanout envelope');
  if(envelope.suite!==SUITE||envelope.sender!==sender||envelope.recipient!==recipient||
    !HEX32.test(envelope.sender_device)||!HEX32.test(envelope.command)||!Array.isArray(envelope.frames)||
    !await verify(senderDevicePublic,row.signed.signature,DOMAINS.envelope,envelope))fail('Unverified sender fanout');
  const targets=new Set();
  for(const frame of envelope.frames){
    exact(frame,['device_id','ciphertext'],'fanout frame');
    if(!HEX32.test(frame.device_id)||targets.has(frame.device_id))fail('Invalid fanout targets');
    unb64(frame.ciphertext,45_000); targets.add(frame.device_id);
  }
  const matches=envelope.frames.filter(frame=>plain(frame)&&frame.device_id===recipientDevice&&frame.ciphertext===row.ciphertext);
  if(matches.length!==1)fail('Inbox frame is not bound to recipient device');
  const bytes=unb64(row.ciphertext,45_000);
  if(bytes.length<2||![2,3].includes(bytes[0]))fail('Unsupported ratchet frame');
  return {sequence:row.sequence,senderDevice:envelope.sender_device,command:envelope.command,bytes};
}

export async function openHistoryPassage({origin,token,account,senderDevice,recipientDevice,
  transfer,passage,head,chunks,manifest,signingKey,receiptKey,issued=now(),profile=PASSAGE_PROFILE,freshness}){
  checkHistoryProfile(profile,chunks);
  if(!Number.isSafeInteger(issued)||!HEX64.test(head)||!HEX64.test(manifest)||
    !Number.isSafeInteger(chunks)||chunks<1||chunks>1000)fail('Invalid passage manifest');
  const expires=issued+PASSAGE_SECONDS;
  const envelope={suite:SUITE,profile,account,sender_device:senderDevice,
    recipient_device:recipientDevice,transfer,passage,head,chunks,manifest,issued,expires};
  if(profile===AURORA_HISTORY_PROFILE){
    if(typeof freshness!=='string'||!HEX64.test(freshness))fail('Missing Aurora freshness');
    envelope.freshness=freshness;
  }
  const signed={envelope,signature:await sign(signingKey,DOMAINS.passageOpen,envelope)};
  const result=await post(origin,'/ratchet/v3/history/open',token,signed);
  const receipt=result?.receipt,current=now();
  const fields=['profile','account','transfer','sender_device','recipient_device','passage',
    'head','chunks','manifest','issued','expires'];
  if(profile===AURORA_HISTORY_PROFILE)fields.push('freshness');
  exact(receipt,fields,'passage receipt');
  if(receipt.profile!==profile||receipt.account!==account||receipt.transfer!==transfer||
    receipt.sender_device!==senderDevice||
    receipt.recipient_device!==recipientDevice||receipt.passage!==passage||
    receipt.head!==head||receipt.chunks!==chunks||receipt.manifest!==manifest||receipt.issued!==issued||receipt.expires-receipt.issued!==PASSAGE_SECONDS||
    (profile===AURORA_HISTORY_PROFILE&&receipt.freshness!==freshness)||
    receipt.expires<=current||receipt.expires>current+PASSAGE_SECONDS+30||
    !await verify(receiptKey,result.signature,DOMAINS.passageReceipt,receipt))
    fail('Unverified Vorticavium passage');
  return {verified:true,receipt};
}

export async function submitHistoryChunk({origin,token,account,senderDevice,recipientDevice,
  transfer,passage,head,manifest,chunk,chunks,command,ciphertext,closes,signingKey,receiptKey,
  profile=PASSAGE_PROFILE}){
  checkHistoryProfile(profile,chunks);
  const fixed=profile===AURORA_HISTORY_PROFILE;
  if(fixed&&(!(ciphertext instanceof Uint8Array)||ciphertext.length!==AURORA_HISTORY_RECORD_BYTES))
    fail('Invalid Aurora history record length');
  const envelope={suite:SUITE,account,sender_device:senderDevice,
    recipient_device:recipientDevice,transfer,passage,head,manifest,chunk,chunks,command,
    ciphertext:b64(ciphertext),closes};
  if(fixed)envelope.profile=profile;
  const signed={envelope,signature:await sign(signingKey,DOMAINS.history,envelope)};
  const result=await post(origin,'/ratchet/v3/history/submit',token,signed);
  const receipt=result?.receipt,current=now();
  const fields=['command','transfer','head','manifest','chunk','account','sender_device','recipient_device',
    'sequence','digest','expires'];
  if(fixed)fields.push('profile');
  exact(receipt,fields,'history storage receipt');
  if(receipt.command!==command||receipt.transfer!==transfer||receipt.head!==head||receipt.manifest!==manifest||receipt.chunk!==chunk||
    receipt.account!==account||receipt.sender_device!==senderDevice||
    receipt.recipient_device!==recipientDevice||!Number.isSafeInteger(receipt.sequence)||
    receipt.sequence<1||(fixed&&(receipt.profile!==profile||receipt.sequence!==chunk+1))||
    receipt.digest!==await digest(canonical('',envelope))||
    !Number.isSafeInteger(receipt.expires)||receipt.expires<=current||receipt.expires>current+120||
    !await verify(receiptKey,result.signature,DOMAINS.historyReceipt,receipt))
    fail('Unverified history storage receipt');
  return result;
}

export async function authenticateHistoryFrame(row,{account,recipientDevice,senderDevicePublic,
  profile=PASSAGE_PROFILE}){
  exact(row,['sequence','signed','ciphertext'],'history inbox frame');
  if(!Number.isSafeInteger(row.sequence)||row.sequence<1)fail('Invalid history inbox sequence');
  exact(row.signed,['envelope','signature'],'signed history chunk');
  const envelope=row.signed.envelope;
  const fixed=profile===AURORA_HISTORY_PROFILE;
  const fields=['suite','account','sender_device','recipient_device','transfer','passage',
    'head','manifest','chunk','chunks','command','ciphertext','closes'];
  if(fixed)fields.push('profile');
  exact(envelope,fields,'history envelope');
  checkHistoryProfile(profile,envelope.chunks);
  const current=now();
  if(envelope.suite!==SUITE||envelope.account!==account||
    envelope.recipient_device!==recipientDevice||envelope.sender_device===recipientDevice||
    !HEX32.test(envelope.sender_device)||!HEX32.test(envelope.transfer)||
    !HEX32.test(envelope.passage)||!HEX64.test(envelope.head)||!HEX64.test(envelope.manifest)||
    !HEX32.test(envelope.command)||!Number.isSafeInteger(envelope.chunk)||
    !Number.isSafeInteger(envelope.chunks)||envelope.chunks<1||envelope.chunks>1000||
    envelope.chunk<0||envelope.chunk>=envelope.chunks||!Number.isSafeInteger(envelope.closes)||
    envelope.closes<=current||envelope.ciphertext!==row.ciphertext||
    (fixed&&(envelope.profile!==profile||row.sequence!==envelope.chunk+1))||
    !await verify(senderDevicePublic,row.signed.signature,DOMAINS.history,envelope))
    fail('Unverified history chunk');
  const bytes=unb64(row.ciphertext,fixed?AURORA_HISTORY_RECORD_BYTES:45_000);
  if(fixed){
    if(bytes.length!==AURORA_HISTORY_RECORD_BYTES)fail('Invalid Aurora history record length');
  }else if(bytes.length<2||![2,3].includes(bytes[0]))fail('Unsupported history ratchet frame');
  return {sequence:row.sequence,senderDevice:envelope.sender_device,
    recipientDevice:envelope.recipient_device,transfer:envelope.transfer,
    passage:envelope.passage,head:envelope.head,manifest:envelope.manifest,
    chunk:envelope.chunk,chunks:envelope.chunks,command:envelope.command,
    closes:envelope.closes,bytes};
}

function checkHistoryProfile(profile,chunks){
  if(profile!==PASSAGE_PROFILE&&(profile!==AURORA_HISTORY_PROFILE||chunks!==AURORA_HISTORY_SLOTS))
    fail('Invalid Aurora history profile');
}

function negotiationScope(account,passage,source,recipient,stage){
  if(typeof account!=='string'||!HEX32.test(passage)||!HEX32.test(source)||!HEX32.test(recipient)||
    source===recipient||!AURORA_NEGOTIATION_STAGES.includes(stage))fail('Invalid Aurora negotiation scope');
  return {profile:AURORA_NEGOTIATION_PROFILE,account,passage,source,recipient,stage};
}

export async function issueAuroraFreshness({origin,token,account,passage,source,recipient,transfer,head,manifest,signingKey}){
  const envelope={account,passage,source,recipient,transfer,head,manifest,expires:now()+30};
  const signature=await sign(signingKey,DOMAINS.auroraFreshnessRequest,envelope);
  return post(origin,'/ratchet/v3/history/freshness',token,{envelope,signature});
}

export async function verifyAuroraFreshness(result,{account,passage,source,recipient,transfer,head,manifest,
  passageExpires,currentCheckpoint,stateObservedAt,receiptKey}){
  exact(result,['receipt','signature'],'Aurora freshness response');
  const receipt=result.receipt;
  exact(receipt,['account','manifest','transfer','challenge'],'Aurora freshness receipt');
  const keys=['version','nonce','issuedAt','expiresAt','passage','head','epochId','checkpoint','sourceDevice','recipientDevice'];
  exact(receipt.challenge,keys,'Aurora freshness challenge');
  const challenge=Object.fromEntries(keys.map(key=>[key,receipt.challenge[key]]));
  const current=now();
  if(receipt.account!==account||receipt.manifest!==manifest||receipt.transfer!==transfer||
    challenge.version!==1||typeof challenge.nonce!=='string'||!HEX64.test(challenge.nonce)||
    typeof challenge.epochId!=='string'||!HEX64.test(challenge.epochId)||
    challenge.passage!==passage||challenge.head!==head||challenge.sourceDevice!==source||
    challenge.recipientDevice!==recipient||!Number.isSafeInteger(challenge.checkpoint)||
    challenge.checkpoint<0||challenge.checkpoint!==currentCheckpoint||
    !Number.isSafeInteger(stateObservedAt)||stateObservedAt<challenge.issuedAt||stateObservedAt>current||
    !Number.isSafeInteger(challenge.issuedAt)||challenge.issuedAt>current||
    challenge.expiresAt!==passageExpires||!Number.isSafeInteger(challenge.expiresAt)||
    challenge.expiresAt<=current||challenge.expiresAt-challenge.issuedAt>PASSAGE_SECONDS||
    !await verify(receiptKey,result.signature,DOMAINS.auroraFreshnessReceipt,receipt))
    fail('Unverified Aurora freshness');
  return challenge;
}

export async function putAuroraNegotiation({origin,token,account,passage,source,recipient,stage,issued,bytes,signingKey}){
  if(!Number.isSafeInteger(issued)||!(bytes instanceof Uint8Array)||
    !bytes.length||bytes.length>AURORA_NEGOTIATION_MAX_BYTES)fail('Invalid Aurora negotiation message');
  const envelope={...negotiationScope(account,passage,source,recipient,stage),issued,body:b64(bytes)};
  const signature=await sign(signingKey,DOMAINS.auroraNegotiationWrite,envelope);
  const response=await post(origin,'/ratchet/v3/history/negotiate/write',token,{envelope,signature});
  exact(response,['stored'],'Aurora negotiation write');
  if(response.stored!==true)fail('Aurora negotiation was not stored');
}

export async function readAuroraNegotiation({origin,token,account,passage,source,recipient,stage,signingKey,peerKey}){
  const scope=negotiationScope(account,passage,source,recipient,stage);
  const envelope={...scope,expires:now()+30};
  const signature=await sign(signingKey,DOMAINS.auroraNegotiationRead,envelope);
  const response=await post(origin,'/ratchet/v3/history/negotiate/read',token,{envelope,signature});
  exact(response,['message'],'Aurora negotiation read');
  if(response.message===null)return null;
  const message=response.message;
  exact(message,['envelope','signature'],'signed Aurora negotiation');
  const offered=message.envelope;
  exact(offered,[...Object.keys(scope),'issued','body'],'Aurora negotiation envelope');
  const current=now();
  if(Object.entries(scope).some(([key,value])=>offered[key]!==value)||
    !Number.isSafeInteger(offered.issued)||offered.issued>current+5||offered.issued<=current-PASSAGE_SECONDS||
    !await verify(peerKey,message.signature,DOMAINS.auroraNegotiationWrite,offered))
    fail('Unverified Aurora negotiation message');
  const bytes=unb64(offered.body,AURORA_NEGOTIATION_MAX_BYTES);
  if(!bytes.length)fail('Empty Aurora negotiation message');
  return {issued:offered.issued,bytes};
}

export async function fetchAuroraHistoryFrames({origin,token,account,deviceId,passage,manifest,after,signingKey}){
  if(!Number.isSafeInteger(after)||after<0||after>AURORA_HISTORY_SLOTS)fail('Invalid Aurora history cursor');
  const payload={account,device_id:deviceId,passage,manifest,after,expires:now()+90};
  const result=await post(origin,'/ratchet/v3/history/inbox',token,{...payload,
    signature:await sign(signingKey,DOMAINS.auroraInbox,payload)});
  exact(result,['frames'],'Aurora history inbox');
  if(!Array.isArray(result.frames)||result.frames.length>Math.min(10,AURORA_HISTORY_SLOTS-after)||
    result.frames.some((row,index)=>row?.sequence!==after+index+1))fail('Invalid Aurora history page');
  return result.frames;
}

export async function acknowledgeAuroraHistory({origin,token,account,deviceId,passage,manifest,through,signingKey}){
  if(through!==AURORA_HISTORY_SLOTS)fail('Incomplete Aurora history passage');
  const payload={account,device_id:deviceId,passage,manifest,through,expires:now()+90};
  const result=await post(origin,'/ratchet/v3/history/ack',token,{...payload,
    signature:await sign(signingKey,DOMAINS.auroraAck,payload)});
  exact(result,['passage','manifest','acknowledged','removed'],'Aurora history acknowledgement');
  if(result.passage!==passage||result.manifest!==manifest||result.acknowledged!==through||
    ![0,AURORA_HISTORY_SLOTS].includes(result.removed))fail('Invalid Aurora history acknowledgement');
  return result;
}

export {SUITE, ZERO, PROFILE, PASSAGE_PROFILE, PASSAGE_SECONDS, canonical, post, b64, unb64, sign, verify, digest};
