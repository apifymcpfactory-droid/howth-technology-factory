'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const aad = new TextEncoder().encode('HTF-private-checklist-v1');
  const attachmentLabel = 'HTF-private-worklist-attachment-v1:';
  const encode = a => btoa(String.fromCharCode(...new Uint8Array(a)));
  const decode = s => Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')), c=>c.charCodeAt(0));
  const el = (tag, text, cls) => { const n=document.createElement(tag); if(text!==undefined)n.textContent=text; if(cls)n.className=cls; return n; };
  const numberedGroup='apify-numbered';
  let secret, data, ticks={}, saveChain=Promise.resolve(), numbered=new Map(), approvedBatch=new Map();
  let active=new URLSearchParams(location.search).get('view')==='apify'?numberedGroup:'live';
  const collapsedPlatforms=new Set(['Apify','MCPize']);
  const openedPlatforms=new Set();
  const storageKey='htf-private-worklist-ticks-v1';
  const isLive = entry => entry.status === 'Available for Purchase' || entry.published_on_marketplace === true;
  const isInReview = entry => entry.status === 'Developed and in Review' && !isLive(entry);
  const hasPack = entry => entry.status === 'Developed but not submitted' && !isLive(entry) && Boolean(entry.submission_pack);
  const groups=[
    [numberedGroup,'Apify submission list',e=>numbered.has(e.id)||approvedBatch.has(e.id)],
    ['live','Live products',isLive],
    ['review','Developed and in Review',isInReview],
    ['built','Developed but not submitted',e=>e.status==='Developed but not submitted'],
    ['development','Coming Soon - in development',e=>e.status==='Coming Soon - in development']
  ];
  async function decrypt(envelope){
    if(envelope.v!==1)throw Error('version');
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(envelope.iv),additionalData:aad},secret,decode(envelope.data));
    return JSON.parse(new TextDecoder().decode(plain));
  }
  function renderSubmissionPack(pack, isDraft = false){
    if(!pack || !/^[a-z0-9-]+\.zip$/.test(pack.name) || !/^[a-f0-9]{64}$/.test(pack.sha256) ||
      !Number.isInteger(pack.bytes) || pack.bytes < 1 || pack.bytes > 5 * 1024 * 1024) return null;
    const control=el('div',undefined,'detail row-detail');
    const button=el('button',isDraft?'Download draft pack':'Download submission pack','row-toggle');
    const status=el('span',undefined,'meta');
    button.type='button';
    status.setAttribute('aria-live','polite');
    button.addEventListener('click',async()=>{
      button.disabled=true;
      status.textContent='Preparing download…';
      try{
        const response=await fetch(`submission-${pack.sha256}.enc`,{credentials:'omit',referrerPolicy:'no-referrer'});
        if(!response.ok)throw Error('fetch');
        const encrypted=new Uint8Array(await response.arrayBuffer());
        if(encrypted.byteLength!==pack.bytes+28)throw Error('size');
        const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:encrypted.subarray(0,12),
          additionalData:new TextEncoder().encode(attachmentLabel+pack.sha256)},secret,encrypted.subarray(12));
        const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',plain)),b=>b.toString(16).padStart(2,'0')).join('');
        if(digest!==pack.sha256)throw Error('checksum');
        const link=el('a');
        const url=URL.createObjectURL(new Blob([plain],{type:'application/zip'}));
        link.href=url;
        link.download=pack.name;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
        status.textContent='Download prepared.';
      }catch{
        status.textContent='The pack could not be downloaded. Reload the checklist and try again.';
      }finally{
        button.disabled=false;
      }
    });
    control.append(button,status);
    return control;
  }
  async function saveTicks(){
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},secret,new TextEncoder().encode(JSON.stringify(ticks)));
    localStorage.setItem(storageKey,JSON.stringify({v:1,iv:encode(iv),data:encode(cipher)}));
    $('#save-status').textContent='Your extra ticks are saved on this device.';
  }
  function filter(){
    const ordered=active===numberedGroup;
    const term=$('#search').value.trim().toLowerCase(), platform=ordered?'all':$('#platform').value;
    const predicate=groups.find(g=>g[0]===active)[2];let shown=0;
    for(const row of $('#rows').querySelectorAll('.compact-row')){const e=data.entries[Number(row.dataset.index)];const matches=predicate(e)&&(platform==='all'||e.platform===platform)&&row.textContent.toLowerCase().includes(term);const collapsed=!ordered&&collapsedPlatforms.has(e.platform)&&!openedPlatforms.has(e.platform);row.hidden=!(matches&&!collapsed);if(matches)shown++;}
    for(const summary of $('#rows').querySelectorAll('.platform-summary')){const name=summary.dataset.platform;const entries=data.entries.filter(predicate).filter(e=>e.platform===name&&(platform==='all'||platform===name)&&(!term||e.platform.toLowerCase().includes(term)||e.product.toLowerCase().includes(term)));summary.hidden=ordered||entries.length===0;summary.querySelector('.platform-summary-count').textContent=`${entries.length} products in this status`;}
    $('#count').textContent=ordered?`${shown} of ${numbered.size+approvedBatch.size} Apify entries shown`:`${shown} of ${data.entries.length} entries shown`;
    $('#empty').hidden=shown>0;
  }
  function selectGroup(id){
    active=id;
    for(const button of $('#tabs').children)button.setAttribute('aria-current',String(button.dataset.group===id));
    $('#platform').disabled=id===numberedGroup;
    const body=$('#rows');
    const rows=[...body.querySelectorAll('.compact-row')];
    function order(row){
      const index=Number(row.dataset.index);
      if(id!==numberedGroup)return index;
      const entryId=data.entries[index].id;
      const original=numbered.get(entryId);
      if(original?.deferred_for_live_data_permission)return numbered.size+approvedBatch.size+original.number;
      return original?.number ?? approvedBatch.get(entryId) ?? Number.MAX_SAFE_INTEGER;
    }
    body.append(...rows.sort((left,right)=>order(left)-order(right)));
    filter();
  }
  function renderNumberedSummary(){
    const reference=Array.isArray(data.apify_numbered_queue)?data.apify_numbered_queue:[];
    const allowedIds=new Set(data.entries.filter(e=>e.platform==='Apify').map(e=>e.id));
    numbered=new Map(reference.filter(item=>allowedIds.has(item.entry_id)).map(item=>[item.entry_id,item]));
    const extra=Array.isArray(data.apify_approved_release_batch)?data.apify_approved_release_batch:[];
    approvedBatch=new Map(extra.filter(id=>allowedIds.has(id)&&!numbered.has(id)).map((id,index)=>[id,numbered.size+index+1]));
    const section=$('#apify-numbered-summary');
    section.hidden=numbered.size===0;
    if(!numbered.size){if(active===numberedGroup)active='live';return;}
    const entries=data.entries.filter(e=>numbered.has(e.id));
    const live=entries.filter(isLive).length, inReview=entries.filter(isInReview).length, ready=entries.filter(e=>hasPack(e)&&!e.apify_commercial_review_pending).length;
    const pending=entries.filter(e=>hasPack(e)&&e.apify_commercial_review_pending).length;
    const counts=[`${entries.length} original items`,`${live} live`,`${ready} ready to submit`];
    if(pending)counts.push(String(pending)+' packs staged, commercial review open');
    if(inReview)counts.push(`${inReview} in review`);
    counts.push(`${entries.length-live-inReview-ready-pending} need more work`);
    const deferred=entries.filter(e=>!isLive(e)&&numbered.get(e.id)?.deferred_for_live_data_permission).length;
    if(deferred)counts.push(`${deferred} deferred for live data access or rights`);
    $('#apify-numbered-counts').textContent=counts.join(' · ');
    const additions=data.entries.filter(entry=>approvedBatch.has(entry.id));
    const addedLive=additions.filter(isLive).length;
    const addedReady=additions.filter(entry=>hasPack(entry)&&entry.release_milestone==='Ready to submit').length;
    const batchSummary=$('#apify-approved-batch-counts');
    if(batchSummary){
      batchSummary.hidden=additions.length===0;
      batchSummary.textContent=`Approved additions · ${additions.length} items · ${addedLive} live · ${addedReady} ready to submit`;
    }
    $('#open-apify-numbered').onclick=()=>{
      $('#search').value='';selectGroup(numberedGroup);
      $('#tabs').scrollIntoView({block:'start'});
    };
  }
  function renderRisingStars(){
    const snapshot=data.apify_rising_stars_follow_on;
    const items=Array.isArray(snapshot?.items)?snapshot.items:[];
    const section=$('#apify-rising-stars');
    const list=$('#apify-rising-stars-items');
    list.replaceChildren();
    for(const item of items){
      if(!/^https:\/\/apify\.com\/[a-z0-9_-]+\/[a-z0-9_-]+$/.test(item.url))continue;
      const link=el('a',item.title);
      link.href=item.url;
      const row=el('li');
      row.append(link,el('p',item.description));
      list.append(row);
    }
    section.hidden=list.childElementCount===0;
    $('#apify-rising-stars-heading').textContent='Rising Stars · '+list.childElementCount+' references';
    $('#apify-rising-stars-date').textContent=snapshot?.captured_on??'';
  }
  function renderMarketplaceReadiness(){
    const audit = data.marketplace_readiness;
    const section = $('#marketplace-readiness');
    section.hidden = !audit || !Array.isArray(audit.platforms);
    if(section.hidden) return;
    const entries = new Map(data.entries.filter(entry => entry.marketplace_review).map(entry => [entry.platform, entry.marketplace_review]));
    const container = $('#readiness-platforms');
    const openLists = new Set(Array.from(container.querySelectorAll('.readiness-list[open]'), list => list.dataset.status));
    const openEntries = new Set(Array.from(container.querySelectorAll('.readiness-entry[open]'), entry => entry.dataset.platform));
    const rowsByStatus = new Map(['Live', 'Blocked', 'Paused', 'Not started'].map(status => [status, []]));
    for(const platform of audit.platforms){
      const review = entries.get(platform);
      if(!review) continue;
      const statusName = review.status || 'Unclassified';
      const detail = el('details', undefined, 'readiness-entry');
      detail.dataset.platform = platform;
      detail.open = openEntries.has(platform);
      const summary = el('summary');
      const name = el('strong', platform, 'readiness-name');
      summary.append(name);
      const status = el('span', statusName, 'readiness-status');
      status.dataset.status = statusName;
      summary.append(status);
      for(const [label, value] of [['Customer payments', review.payment_label], ['Irish sole trader', review.seller_label], ['Next requirement', review.next_label]]){
        const cell = el('span', undefined, 'readiness-cell');
        cell.append(el('small', label), el('span', value || '—'));
        summary.append(cell);
      }
      detail.append(summary);
      const evidence = el('div', undefined, 'readiness-detail');
      const facts = el('dl');
      const profile = audit.publisher_profiles?.[platform];
      for(const [label, value] of [['Publisher branding', profile?.status], ['Public profile check', profile?.detail], ['First product intake', review.intake], ['HTF setup', review.stage], ['Customer payments', review.checkout], ['Irish sole trader', review.eligibility], ['What remains', review.gate], ['Business email', review.mail]]){
        if(!value) continue;
        facts.append(el('dt', label), el('dd', value));
      }
      evidence.append(facts);
      const links = el('ul', undefined, 'readiness-links');
      const sources = [...(review.sources || [])];
      if(profile?.url) sources.unshift({label:'Public publisher profile',url:profile.url});
      for(const source of sources){
        const url = new URL(source.url);
        if(url.protocol !== 'https:') continue;
        const link = el('a', source.label);
        link.href = url.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        const item = el('li');
        item.append(link);
        links.append(item);
      }
      if(links.childElementCount) evidence.append(links);
      detail.append(evidence);
      if(!rowsByStatus.has(statusName)) rowsByStatus.set(statusName, []);
      rowsByStatus.get(statusName).push(detail);
    }
    const lists = [];
    for(const [statusName, rows] of rowsByStatus){
      if(!rows.length) continue;
      const list = el('details', undefined, 'readiness-list');
      list.dataset.status = statusName;
      list.open = openLists.has(statusName);
      const title = statusName === 'Not started' ? 'Platforms not started' : statusName + ' platforms';
      list.append(el('summary', title + ' (' + rows.length + ')'), $('#readiness-columns').content.cloneNode(true), ...rows);
      lists.push(list);
    }
    container.replaceChildren(...lists);
    $('#readiness-overview').textContent = audit.overview;
    $('#readiness-context').textContent = audit.context;
    $('#readiness-evidence').textContent = audit.basis;
    if(new URLSearchParams(location.search).get('view') === 'platforms') section.open = true;
  }
  const passwordDialog = $('#staff-password');
  const keyFile = $('#staff-key-file');
  const passwordValue = $('#staff-password-value');
  const passwordStatus = $('#staff-password-status');
  const closePassword = $('#staff-password-close');
  let selectedMailbox = null, revealAttempt = 0, hideTimer;

  function clearPassword(){
    revealAttempt++;
    clearTimeout(hideTimer);
    keyFile.value = '';
    passwordValue.textContent = '';
    passwordValue.hidden = true;
    passwordStatus.textContent = '';
    closePassword.textContent = 'Close';
  }
  function closePasswordDialog(){
    clearPassword();
    selectedMailbox = null;
    if(passwordDialog.open) passwordDialog.close();
  }
  closePassword.addEventListener('click',closePasswordDialog);
  passwordDialog.addEventListener('cancel',closePasswordDialog);
  window.addEventListener('pagehide',closePasswordDialog);
  window.addEventListener('beforeprint',closePasswordDialog);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden) return;
    if(passwordValue.hidden) clearPassword();
    else closePasswordDialog();
  });
  $('#staff-mail').addEventListener('toggle',event=>{
    if(!event.currentTarget.open) closePasswordDialog();
  });
  keyFile.addEventListener('change',async ()=>{
    const file = keyFile.files[0];
    const mailbox = selectedMailbox;
    clearPassword();
    if(!file || !mailbox) return;
    if(file.size !== 32){
      passwordStatus.textContent = 'Choose the 32-byte HTF staff mailbox key file.';
      return;
    }
    const attempt = revealAttempt;
    let keyBytes, plaintext;
    try{
      keyBytes = new Uint8Array(await file.arrayBuffer());
      const key = await crypto.subtle.importKey('raw',keyBytes,'AES-GCM',false,['decrypt']);
      const envelope = mailbox.temporary_password;
      const iv = decode(envelope.iv);
      if(envelope.v !== 1 || iv.length !== 12) throw Error();
      const additionalData = new TextEncoder().encode('htf-private-mailbox-v1:' + mailbox.address);
      plaintext = new Uint8Array(await crypto.subtle.decrypt(
        {name:'AES-GCM',iv,additionalData,tagLength:128},key,decode(envelope.ciphertext)
      ));
      if(attempt !== revealAttempt || !passwordDialog.open || document.hidden) return;
      passwordValue.textContent = new TextDecoder('utf-8',{fatal:true}).decode(plaintext);
      passwordValue.hidden = false;
      passwordStatus.textContent = 'Password visible for 30 seconds.';
      closePassword.textContent = 'Hide password';
      hideTimer = setTimeout(closePasswordDialog,30000);
    }catch{
      if(attempt === revealAttempt) passwordStatus.textContent = 'Could not unlock this password. Choose the matching staff mailbox key file.';
    }finally{
      if(keyBytes) keyBytes.fill(0);
      if(plaintext) plaintext.fill(0);
    }
  });

  function renderStaffMail(){
    closePasswordDialog();
    const section = $('#staff-mail');
    const list = $('#staff-mailboxes');
    list.replaceChildren();
    function addMailbox(mailbox,pending){
      if(!mailbox.person || !mailbox.provider) return;
      const row = el('li');
      const awaitingSignup = pending && !mailbox.account_created;
      const address = awaitingSignup ? 'Requested address · '+mailbox.address : mailbox.address;
      const status = pending ? mailbox.status || 'Awaiting manual signup' : 'Verified inbox';
      row.append(el('strong',mailbox.person),el('span',status),el('span',mailbox.provider));
      if(mailbox.address){
        const label = mailbox.login_name === mailbox.address ? 'Email and login · ' : 'Email · ';
        row.append(el('span',awaitingSignup ? address : label + address));
      }
      if(mailbox.login_name && mailbox.login_name !== mailbox.address) row.append(el('span','Login · '+mailbox.login_name));
      if(mailbox.detail) row.append(el('span',mailbox.detail));
      if(pending && mailbox.signup_url){
        const link = el('a','Sign up with '+mailbox.provider);
        link.href = mailbox.signup_url;
        link.referrerPolicy = 'no-referrer';
        row.append(link);
      }
      if(mailbox.temporary_password?.v === 1){
        const button = el('button',awaitingSignup ? 'Show password for signup' : 'Show temporary password');
        button.type = 'button';
        button.addEventListener('click',()=>{
          clearPassword();
          selectedMailbox = mailbox;
          $('#staff-password-title').textContent = awaitingSignup ? 'Temporary password for signup' : 'Temporary password';
          $('#staff-password-address').textContent = address;
          passwordDialog.showModal();
        });
        row.append(button);
      }
      list.append(row);
    }
    for(const mailbox of data.staff_mailboxes || []) addMailbox(mailbox,false);
    for(const mailbox of data.pending_staff_mailboxes || []) addMailbox(mailbox,true);
    const priorAttempts = $('#staff-prior-attempts');
    const meetingList = priorAttempts.querySelector('ul');
    meetingList.replaceChildren(...(data.staff_prior_attempts || []).map(note=>el('li',note)));
    priorAttempts.hidden = !meetingList.children.length;
    section.hidden = !list.children.length && priorAttempts.hidden;
  }
  function renderMcpDistribution(){
    const section=$('#mcp-distribution'), register=data.mcp_distribution;
    section.hidden=!register || !Array.isArray(register.directories);
    if(section.hidden)return;
    const rows=register.products||[], total=rows.reduce((n,p)=>n+(p.directories||[]).length,0);
    const live=rows.reduce((n,p)=>n+(p.directories||[]).filter(d=>d.status==='published_verified').length,0);
    const unhealthy=rows.reduce((n,p)=>n+(p.directories||[]).filter(d=>d.provider_reported_health==='unhealthy').length,0);
    $('#mcp-distribution-overview').textContent=`${rows.length} products · ${register.directories.length} directories · ${live} live pages · ${unhealthy} failed directory health checks`;
    $('#mcp-distribution-context').textContent=`${register.context||''} Updated ${register.checked_at||'not recorded'}. ${total} product/directory assessments. Expenditure: ${register.expenditure||'0'}. Submitted and pending entries are not verified publication.`;
    const discovery=register.health_readiness?.native_authenticated_discovery;
    if(discovery)$('#mcp-distribution-context').textContent+=` Authenticated native discovery: ${discovery.passed}/${discovery.actors} passed at ${discovery.checked_at}. This did not execute Actors.`;
    $('#mcp-distribution-context').textContent+=` Separate shared launchers: ${register.coverage?.verified_shared_launcher_listings||0} public, ${register.coverage?.pending_shared_launcher_submissions||0} awaiting review.`;
    const container=$('#mcp-distribution-directories');container.replaceChildren();
    const labels={not_started:'Not started',draft_prepared:'Draft prepared',draft_pull_request:'Draft pull request',submitted:'Submitted',pending_review:'Pending review',pending_sync:'Awaiting directory import',pending_downstream_verification:'Awaiting public import verification',pending_upstream_publication:'Awaiting Registry publication',pending_security_scan:'Awaiting security scan',pending_client_test:'Client installation test needed',snapshot_record_verified:'Verified in directory snapshot',conditional_eligibility:'Eligibility requirements remain',nomination_preparation:'Nomination preparation',ready_to_submit:'Ready to submit',published_verified:'Verified live',blocked:'Blocked',blocked_rate_limit:'Waiting for the submission window',blocked_external_publish_transport:'Publishing endpoint unavailable',not_eligible:'Not eligible',rejected:'Rejected',unassessed:'Not yet assessed'};
    Object.assign(labels,{blocked_security_consent:'Security approval needed',conditional_shared_launcher_route:'Shared launcher requirements remain',shared_launcher_listed_not_direct_actor_listing:'Covered by a shared launcher listing',blocked_ambiguous_update_target:'Exact listing update target unresolved',blocked_rate_limit:'Waiting for submission quota'});
    labels.shared_launcher_pending_review_not_direct_actor_submission='Shared launcher awaiting review';
    labels.public_redirected_to_other_actor='Redirects to a different product';
    const link=(title,url)=>{try{const u=new URL(url);if(u.protocol!=='https:')return el('span',title);const a=el('a',title);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a;}catch{return el('span',title);}};
    const review=register.productisation_review;
    const reviewContainer=$('#mcp-productisation');reviewContainer.replaceChildren();
    if(review){
      const detail=el('details',undefined,'mcp-directory');
      detail.append(el('summary',`Future distribution product: ${review.issues?.length||0} observed issues`));
      const body=el('div',undefined,'mcp-directory-body');body.append(el('p',review.scope));
      const issues=el('ul');
      for(const issue of review.issues||[]){
        const item=el('li',undefined,'mcp-product');item.append(el('strong',issue.id.replaceAll('-',' ')),el('p',issue.observed),el('p',`Practical handling: ${issue.practical_handling}`));
        for(const url of issue.source_urls||[]){const source=el('p');source.append(link('Source: '+url,url));item.append(source);}
        if(issue.evidence_paths?.length){const evidence=el('details');evidence.append(el('summary','Saved evidence'));for(const path of issue.evidence_paths)evidence.append(el('p',path));item.append(evidence);}
        issues.append(item);
      }
      body.append(issues);detail.append(body);reviewContainer.append(detail);
    }
    for(const directory of register.directories){
      const detail=el('details',undefined,'mcp-directory');
      detail.append(el('summary',directory.name));
      const facts=el('div',undefined,'mcp-directory-body');
      facts.append(link('Open directory',directory.url));
      for(const [label,value]of [['Account',directory.account_status],['Eligibility',directory.eligibility],['Free submission route',directory.submission_route],['Blocker',directory.blocker],['Traffic metrics',directory.metrics?.reason]])if(value)facts.append(el('p',`${label}: ${value}`));
      if(directory.profile_url)facts.append(link('Profile',directory.profile_url));
      if(directory.shared_listing){const shared=directory.shared_listing;facts.append(el('p','Shared launcher listing: separate from individual product listings.'));if(shared.live_url||shared.url)facts.append(link('Shared launcher',shared.live_url||shared.url));}
      for(const shared of (register.shared_submissions||[]).filter(s=>s.directory_id===directory.id)){facts.append(el('p',`${shared.title}: shared launcher awaiting review; not an individual Actor submission.`),link('Submission route',shared.submission_url),el('p',shared.next_action));}
      const list=el('ul');
      for(const product of rows){
        const item=(product.directories||[]).find(d=>d.directory_id===directory.id);
        const li=el('li',undefined,'mcp-product');
        const displayStatus=item?.status==='published_verified'&&item?.provider_reported_health==='unhealthy'?'Listed · directory health check failed':labels[item?.status]||item?.status||'Not yet assessed';
        li.append(link(product.title,product.apify_url),el('p',displayStatus));
        if(product.website_url)li.append(link('HTF product guide',product.website_url));
        if(item?.commercial_and_guide_links_verified && item?.thumbnail_saved)li.append(el('p','Public Apify link, HTF guide and thumbnail verified.'));
        else if(item?.publication_verified && item?.acceptance_status==='corrections_required')li.append(el('p','The live listing still needs corrections.'));
        if(item?.ownership_claim?.status==='claimed_verified')li.append(el('p','Ownership verified.'));
        if(item?.ownership_claim?.status==='proof_verified_pending_review')li.append(el('p','Ownership proof accepted. Directory review pending.'));
        if(item?.public_redirect)li.append(link('Original listing address',item.public_redirect.url),link('Current redirect destination',item.public_redirect.destination));
        if(item?.provider_reported_health)li.append(el('p',`Directory health report: ${item.provider_reported_health.replaceAll('_',' ')}. This is separate from authenticated native checks.`));
        if(item?.publisher_profile_verified && item?.internal_support_contact_verified)li.append(el('p','Public publisher details and saved support contact verified.'));
        for(const [label,value]of [['Submitted',item?.submitted_at],['Verified',item?.verified_at],['Next step',item?.next_action],['Blocker',item?.blocker],['Metrics',item?.metrics?.reason]])if(value)li.append(el('p',`${label}: ${value}`));
        if(item?.live_url)li.append(link(item.status==='published_verified'?'Verified listing':'Recorded destination (not verified live)',item.live_url));
        if(item?.submission_url)li.append(link('Submission record',item.submission_url));
        list.append(li);
      }
      facts.append(list);detail.append(facts);container.append(detail);
    }
    const filterDistribution=()=>{const term=$('#mcp-distribution-search').value.toLowerCase().trim();for(const entry of container.children)entry.hidden=!entry.textContent.toLowerCase().includes(term);};
    $('#mcp-distribution-search').oninput=filterDistribution;filterDistribution();
  }
  function render(){
    renderNumberedSummary();
    renderRisingStars();
    renderStaffMail();
    renderMarketplaceReadiness();
    renderMcpDistribution();
    const blueprints=$('#blueprints');blueprints.replaceChildren();
    const blueprintRoutes = new Map([
      ['/private/production-platform/', 'Open blueprint and feature checklist'],
      ['/private/specification/', 'Read the product specification']
    ]);
    for (const item of data.blueprints || []) {
      if (!blueprintRoutes.has(item.route)) continue;
      const card = el('article');
      const link = el('a', blueprintRoutes.get(item.route));
      link.href = item.route + location.hash;
      card.append(el('h2', item.title), el('p', item.description), el('p', item.status), link);
      blueprints.append(card);
    }
    blueprints.hidden = !blueprints.children.length;
    const specification = data.blueprints?.find(item => item.route === '/private/specification/');
    const shortcut = $('#spec-shortcut');
    if (specification) shortcut.href = specification.route + location.hash;
    shortcut.hidden = !specification;
    $('#updated').textContent='Shared progress updated '+data.as_of+' · '+(data.focus||'Work one eligible release at a time.');
    const verified=data.entries.reduce((n,e)=>n+e.completed.length,0);
    const remaining=data.entries.reduce((count,entry)=>count+entry.tasks.filter(task=>task.done!==true).length,0);
    const metrics=[[data.platform_count,'retained platforms'],[data.product_entry_count,'product entries'],[verified,'verified completed steps'],[remaining,'remaining shared steps']];
    $('#summary').replaceChildren(...metrics.map(([v,label])=>{const n=el('div');n.append(el('strong',v),el('span',label));return n;}));
    $('#tabs').replaceChildren(...groups.filter(([id])=>id!==numberedGroup||numbered.size).map(([id,label,predicate])=>{const b=el('button',label);b.type='button';b.dataset.group=id;b.setAttribute('aria-current',String(active===id));b.append(el('span',data.entries.filter(predicate).length,'tab-count'));b.addEventListener('click',()=>selectGroup(id));return b;}));
    const previous=$('#platform').value;$('#platform').replaceChildren(new Option('All platforms','all'),...[...new Set(data.entries.map(e=>e.platform))].sort().map(p=>new Option(p,p)));$('#platform').value=previous;if(!$('#platform').value)$('#platform').value='all';
    const rows=data.entries.map((e,i)=>{
      const row=el('tr');row.dataset.index=i;const info=el('td'),done=el('td'),todo=el('td');
      const compact=true;
      row.classList.add('compact-row');
      const original=numbered.get(e.id);
      const addition=approvedBatch.get(e.id);
      const label=original?`Apify #${original.number}`:addition?`Apify · approved addition ${addition-numbered.size}`:`${i+1} · ${e.platform}`;
      info.append(el('div',label,'platform'),el('div',e.product,'product'));
      if(original?.deferred_for_live_data_permission&&!isLive(e))info.append(el('p','Deferred pending live data access or rights.','detail blocker'));
      const cls=isLive(e)?'live':e.status==='Developed and in Review'?'review':e.status==='Developed but not submitted'?'built':'development';
      info.append(el('span',(e.apify_commercial_review_pending && !isLive(e) ? 'Commercial review open' : e.release_milestone) || e.status,'badge '+cls),el('p',e.setup,'detail'+(['Waiting','Blocked','Owner action'].includes(e.lane)?' blocker':'')));
      if(original&&/^https:\/\/apify\.com\/[\w-]+\/[\w-]+$/.test(original.reference_url)){
        const paragraph=el('p',undefined,'detail');
        const link=el('a',original.label);link.href=original.reference_url;link.target='_blank';link.rel='noopener noreferrer';
        paragraph.append('Original reference · ',link);info.append(paragraph);
      }
      if(compact){const toggle=el('button','View checklist','row-toggle');toggle.type='button';toggle.setAttribute('aria-expanded','false');toggle.addEventListener('click',()=>{const open=row.classList.toggle('expanded');toggle.textContent=open?'Hide checklist':'View checklist';toggle.setAttribute('aria-expanded',String(open));});info.append(toggle);}
      if(e.note)info.append(el('p',e.note,'detail row-detail'));
      const submission=e.submission_pack?renderSubmissionPack(e.submission_pack):renderSubmissionPack(e.draft_pack,true);
      if(submission)info.append(submission);
      if(e.completed.length)for(const text of e.completed){const item=el('div',undefined,'task');item.append(el('span','✓','done-icon'),el('span',text));done.append(item);}else done.append(el('p','No completed step recorded.','detail'));
      for(const task of e.tasks){
        const sharedDone=task.done===true;
        const label=el('label',undefined,'task'),box=el('input'),text=el('span');
        const mark=el('span',sharedDone?'Verified in shared checklist':'Marked done on this device','local-mark');
        box.type='checkbox';
        box.dataset.task=task.id;
        box.checked=sharedDone||ticks[task.id]===true;
        box.disabled=sharedDone;
        mark.hidden=!box.checked;
        text.append(el('span',task.text,'task-text'),el('span',task.owner+(task.dependency?' · After: '+task.dependency:''),'meta'),mark);
        if(!sharedDone)box.addEventListener('change',()=>{
          ticks[task.id]=box.checked;
          mark.hidden=!box.checked;
          saveChain=saveChain.then(saveTicks).catch(()=>{$('#save-status').textContent='This browser could not save your latest tick. Shared progress is unchanged.';});
        });
        label.append(box,text);
        todo.append(label);
      }
      if(!e.tasks.length)todo.append(el('p','Historical release. No maintenance task authorised.','detail'));
      row.append(info,done,todo);return row;
    });
    const output=[];
    for(const name of ['Apify','MCPize']){const summary=el('tr',undefined,'platform-summary');summary.dataset.platform=name;summary.dataset.index=data.entries.findIndex(e=>e.platform===name);const cell=el('td');cell.colSpan=3;const button=el('button',undefined,'platform-toggle');button.type='button';button.append(el('strong',name),el('span','Products collapsed to keep the active list short','platform-summary-note'),el('span','','platform-summary-count'));button.addEventListener('click',()=>{if(openedPlatforms.has(name))openedPlatforms.delete(name);else openedPlatforms.add(name);button.setAttribute('aria-expanded',String(openedPlatforms.has(name)));filter();});button.setAttribute('aria-expanded','false');cell.append(button);summary.append(cell);output.push(summary);}
    output.push(...rows);$('#rows').replaceChildren(...output);$('#standards').replaceChildren(...data.shared_release_checklist.map(t=>el('li',t)));
    $('#locked').hidden=true;$('#board').hidden=false;selectGroup(active);
  }
  async function load(){
    $('#reload').disabled=true;
    try{const response=await fetch('snapshot.enc.json?v='+Date.now(),{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});if(!response.ok)throw Error('fetch');const next=await decrypt(await response.json());if(!Array.isArray(next.entries)||next.entries.length<1)throw Error('data');data=next;render();}
    catch{if(data){$('#save-status').textContent='The shared update could not be loaded. The previous snapshot remains visible.';}else{$('#board').hidden=true;$('#locked').replaceChildren(el('h2','Private access link required'),el('p','Use the complete private link supplied by HTF, including the part after #. An invalid key or damaged snapshot will not display private data.'));}}
    finally{$('#reload').disabled=false;}
  }
  async function start(){
    try{const raw=new URLSearchParams(location.hash.slice(1)).get('k');if(!raw||!/^[A-Za-z0-9_-]{43}$/.test(raw))throw Error('key');secret=await crypto.subtle.importKey('raw',decode(raw),{name:'AES-GCM'},false,['encrypt','decrypt']);try{const stored=localStorage.getItem(storageKey);if(stored){const parsed=await decrypt(JSON.parse(stored));if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))ticks=parsed;}}catch{}await load();}
    catch{$('#locked').replaceChildren(el('h2','Private access link required'),el('p','Open the complete private link supplied by HTF. The public page contains no readable checklist data.'));}
  }
  $('#search').addEventListener('input',filter);$('#platform').addEventListener('change',filter);$('#reload').addEventListener('click',load);start();
})();
