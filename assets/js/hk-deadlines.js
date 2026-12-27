(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const rows = JSON.parse(by('counts').textContent);
  const runDays = rows.map(r => r[0]).concat(['2027-01-15']);
  const day = by('day');
  const hour = by('hour');
  const pretty = d => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Hong_Kong' }).format(new Date(d+'T09:00:00+08:00'));
  const two = n => String(n).padStart(2, '0');
  const onDay = (d,h) => rows.reduce((n,[close,early,late]) => n+(close>d ? early+late : (close===d ? late+(h<18?early:0) : 0)),0);
  const reader = by('readers');
  const city = by('city'), language = by('reader-lang');
  const places = new Map(Array.from(city.options, option=>[option.value,{name:option.textContent, zone:option.dataset.zone}]));
  const words = {
    en: {
      locale:'en-GB',title:'What time will your readers see?',
      help:'A Monday deadline in Hong Kong can fall on Tuesday in Seoul. Compare both clocks before you send.',
      city:'Reader’s city',lang:'Panel language',test:'Try 28 Dec 2026 in Hong Kong',
      scope:'Deadlines on the selected Hong Kong date',source:'Hong Kong',send:'Alert',closed:'Past deadline',open:'Time left',
      count:n=>n===1?'1 advert':n+' adverts',none:'No fixed deadlines on this date in the sample.',
      note:'Snapshot from 27 Dec 2026. The 28 rolling notices stay separate. Check the original advert before you send.',
      demo:'Free fictional demo on Apify ↗',copy:'Copy link to both clocks',copied:'Link copied. It keeps both clocks and the language.',manual:'Copy this link'
    },
    ko: {
      locale:'ko-KR',title:'구독자에게는 몇 시로 보일까요?',
      help:'홍콩에서 월요일에 마감하는 공고가 서울에서는 화요일에 마감할 수 있습니다. 발송 시각을 바꿔 보세요.',
      city:'구독자 도시',lang:'표시 언어',test:'2026년 12월 28일 홍콩 발송 시각',
      scope:'선택한 날짜에 마감하는 공고 · 홍콩 기준',source:'홍콩',send:'알림 발송',closed:'마감 지남',open:'마감 전',
      count:n=>'공고 '+n+'건',none:'이 날짜에 마감하는 공고가 표본에 없습니다.',
      note:'2026년 12월 27일 기준 예시입니다. 별도 공지 시까지 접수하는 28건은 제외했습니다. 발송 전 원문을 확인하세요.',
      demo:'Apify에서 가상 공고로 무료 체험 ↗',copy:'두 도시의 시각이 담긴 링크 복사',copied:'두 도시의 시각과 표시 언어를 담은 링크를 복사했습니다.',manual:'링크 복사'
    },
    zh: {
      locale:'zh-Hant-HK',title:'讀者看到的是幾點？',
      help:'香港星期一截止的職位，在首爾可能是星期二才截止。試試更改發送時間，比較兩地的時鐘。',
      city:'讀者所在城市',lang:'顯示語言',test:'2026 年 12 月 28 日發送時間（香港時間）',
      scope:'所選日期截止的職位（以香港時間為準）',source:'香港',send:'發送通知',closed:'已截止',open:'尚未截止',
      count:n=>n+' 則招聘廣告',none:'這批招聘廣告中，沒有職位在所選日期截止申請。',
      note:'以 2026 年 12 月 27 日的資料為例。28 則接受申請直至另行通知的廣告另作處理。發送前請核對原文。',
      demo:'在 Apify 免費試用模擬職位示例 ↗',copy:'複製兩地時間的連結',copied:'已複製連結，保留兩地時間及所選語言。',manual:'複製連結'
    }
  };
  // This frozen example only spans 28 Dec 2026 to 15 Jan 2027. No transition
  // occurs in these cities in that window. IANA tzdb 2026f, minutes from UTC.
  // Some devices still use Vancouver's former winter offset. Pin every clock
  // so recipients opening the same example see exactly the same times.
  const snapshotOffsets = new Map([
    ['Pacific/Auckland',780],
    ['Asia/Bangkok',420],
    ['Europe/Berlin',60],
    ['America/Chicago',-360],
    ['Asia/Kolkata',330],
    ['Asia/Dubai',240],
    ['Europe/Dublin',0],
    ['Asia/Hong_Kong',480],
    ['Asia/Jakarta',420],
    ['Africa/Johannesburg',120],
    ['Asia/Kathmandu',345],
    ['Africa/Lagos',60],
    ['Europe/London',0],
    ['America/Los_Angeles',-480],
    ['Asia/Manila',480],
    ['America/Mexico_City',-360],
    ['Africa/Nairobi',180],
    ['America/New_York',-300],
    ['Europe/Paris',60],
    ['America/Sao_Paulo',-180],
    ['Asia/Seoul',540],
    ['Asia/Singapore',480],
    ['Australia/Sydney',660],
    ['Asia/Taipei',480],
    ['Asia/Tokyo',540],
    ['America/Toronto',-300],
    ['America/Vancouver',-420]
  ]);
  const timeFormats = new Map();
  function atClock(isoDay, hm, lang, zone) {
    if(!timeFormats.has(lang)) timeFormats.set(lang, new Intl.DateTimeFormat(lang, {
      timeZone:'UTC', month:'short', day:'numeric', year:'numeric',
      hour:'2-digit', minute:'2-digit', hourCycle:'h23'
    }));
    const instant = Date.parse(isoDay+'T'+hm+':00+08:00');
    return timeFormats.get(lang).format(instant+snapshotOffsets.get(zone)*60000);
  }
  function showClocks(d,h,same){
    const place=places.get(city.value), w=words[language.value];
    if(!place || !w) return;
    reader.lang=w.locale;
    const set=(id,value)=>{by(id).textContent=value;};
    for (const [id,label] of [['reader-title','title'],['reader-help','help'],['city-label','city'],['lang-label','lang'],['two-times','test'],['reader-scope','scope'],['reader-check','note'],['reader-copy','copy'],['reader-demo','demo']]) set(id,w[label]);
    set('reader-note','');
    const cards=[];
    function pair(hm,label,state) {
      const row=document.createElement('div');
      row.className='r-clock '+state;
      for(const [tag,text] of [['strong',label],['span',w.source+' · '+atClock(d,hm,w.locale,'Asia/Hong_Kong')],['b',place.name+' · '+atClock(d,hm,w.locale,place.zone)]]) {
        const cell=document.createElement(tag);cell.textContent=text;row.append(cell);
      }
      cards.push(row);
    }
    pair(two(h)+':30',w.send,'sent');
    if(same[1])pair('18:00',w.count(same[1])+' · '+(h>=18?w.closed:w.open),h>=18?'past':'left');
    if(same[2])pair('23:59',w.count(same[2])+' · '+w.open,'left');
    if(!same[1]&&!same[2]){const empty=document.createElement('p');empty.textContent=w.none;cards.push(empty);}
    by('reader-rows').replaceChildren(...cards);
    reader.hidden=false;
  }
  function paint() {
    const d = day.value, h = Number(hour.value);
    const keep = onDay(d,h);
    const same = rows.find(row=> row[0]===d) || [d,0,0];
    const thisEvening = same[2] + (h<18 ? same[1] : 0);
    showClocks(d,h,same);
    by('clock').textContent = two(h)+':30';
    by('fixed').textContent = keep;
    by('gone').textContent = 22-keep;
    by('active-pipe').style.width = (2*keep)+'%';
    by('closed-pipe').style.width = (2*(22-keep))+'%';
    const when = pretty(d)+' at '+two(h)+':30';
    const closing = thisEvening===1 ? 'One is due to close later today.' : thisEvening>1 ? thisEvening+' are due to close later today.' : 'No more dated adverts close today.';
    const edge = same[1]&&h>=18 ? 'The 6pm advert has passed its deadline. ' : same[1] ? 'The first deadline today is 6pm. ' : '';
    by('readout').textContent = edge+closing+' Check the official notices before sending.';
    by('stamp').textContent = when+' HKT';
    by('summary').textContent = when+' Hong Kong time. '+keep+' with time left, '+(22-keep)+' past the deadline and 28 open until further notice.';
    by('ask-shane').href = askLink(when);
    hour.setAttribute('aria-valuetext',two(h)+':30 Hong Kong time');
    for (const b of document.querySelectorAll('[data-hour]')) b.setAttribute('aria-pressed',String(d==='2026-12-28'&&Number(b.dataset.hour)===h));
    by('feedback').textContent = '';
  }
  function askLink(when) {
    const lines = ['Hi Shane,','','How would I set up a Hong Kong government jobs alert in The Ultimate Jobs App? I want to keep rolling adverts separate from fixed deadlines.','','I tried the '+when+' HKT example.','','My usual send time and time zone: ','My job board or import format: '];
    return 'mailto:shane@howthtechnologyfactory.pro?subject='+encodeURIComponent('Hong Kong job alerts | The Ultimate Jobs App')+'&body='+encodeURIComponent(lines.join('\r\n'));
  }
  function urlForView(panel=false) {
    const prefix=location.origin+location.pathname;
    const include=panel||city.value!=='seoul'||language.value!=='en';
    return prefix+(include?'#clocks/':'#time/')+day.value+'/'+hour.value+(include?'/'+city.value+'/'+language.value:'');
  }
  function restore(){
    const m=/^#time\/(\d{4}-\d{2}-\d{2})\/(\d{1,2})$/.exec(location.hash);
    const c=/^#clocks\/(\d{4}-\d{2}-\d{2})\/(\d{1,2})\/([a-z-]+)\/(en|ko|zh)$/.exec(location.hash);
    const x=m||c;
    const valid=x&&runDays.includes(x[1])&&+x[2]>=0&&+x[2]<=23&&(!c||places.has(c[3]));
    if(valid){
      day.value=x[1];hour.value=String(+x[2]);
      city.value=c?c[3]:'seoul';language.value=c?c[4]:'en';
    }
    paint();
    if(valid&&c)reader.scrollIntoView({block:'start'});
  }
  function update(){
    paint();
    try {history.replaceState(null,'',urlForView());} catch (_) {}
  }
  city.addEventListener('change',update);
  language.addEventListener('change',update);
  by('reader-copy').addEventListener('click',async ()=>{
    const w=words[language.value],url=urlForView(true);
    try {await navigator.clipboard.writeText(url);by('reader-note').textContent=w.copied;}
    catch (_) {by('reader-note').textContent=w.manual+' '+url;}
  });
  for(const b of document.querySelectorAll('[data-hour]'))b.addEventListener('click',()=>{day.value='2026-12-28';hour.value=b.dataset.hour;update();});
  day.addEventListener('change',update);
  hour.addEventListener('input',update);
  by('share').addEventListener('click',async ()=>{
    try {await navigator.clipboard.writeText(urlForView());by('feedback').textContent='Link copied. It opens at this date and time.';}
    catch (_) {by('feedback').textContent='Copy this link '+urlForView();}
  });
  window.addEventListener('hashchange',restore);
  restore();
})();
