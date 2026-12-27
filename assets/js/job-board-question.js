(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const choices = id => by(id).selectedOptions[0];
  const get = id => choices(id).value;
  const label = id => choices(id).textContent.trim();
  const money = {All:'any', Remote:'remote', Hybrid:'hybrid', 'On site':'onsite'};
  const titles = {en:'nurse or nurses',sg:'sjuksköterska',pl:'sjuksköterskor',short:'ssk',district:'distriktssköterska',med:'medicinsjuksköterska',"surgery":"kirurgisjuksköterska","contact":"kontaktsjuksköterska","anaesthesia":"anestesisjuksköterska","theatre":"operationssjuksköterska","intensive":"intensivvårdssjuksköterska"};
  const sampleLink = suffix => 'https://howthtechnologyfactory.pro'+location.pathname+'#'+suffix;
  const recipes = {
    filters() {
      const fields=['country','work','pay'];
      if (get('currency')!=='any') fields.push('currency');
      return ['Jobs feed filters',fields.map(label).join(' · '),by('count').textContent+' out of 500 sample records matched.',
        'Which settings should I use to keep this feed up to date?',sampleLink('mix/'+fields.map(id=>encodeURIComponent(get(id))).join('/'))];
    },
    salary() {
      const amount=label('minimum');
      return ['US pay filter',amount+' minimum annual starting pay in USD · '+label('pattern'),by('solid-count').textContent+' sample adverts meet the starting pay rule.',
        'How do I keep a job out of my alert if only the top of the range reaches '+amount+'?',sampleLink('pay/'+get('minimum')+'/'+money[get('pattern')])];
    },
    clock() {
      const when=label('day')+' 2027 at '+label('hour')+' GMT';
      const hours=get('room');
      const hold=by('mid-hold')?.checked;
      return ['Teaching jobs in England',when+' · '+label('room')+(hold?' · 35 midnight adverts set aside':''),by('remaining').textContent+' out of 440 sample links passed the time check.',
        hours==='0'?'How do I check that each advert is still open when the email goes out?':'How can I leave readers more than '+hours+' hours to apply?',sampleLink('time/'+['day','hour','room'].map(get).join('/')+(hold?'/midnight':''))];
    },
    words() {
      const keys=Object.keys(titles).filter(k=>by(k)?.checked);
      if(!keys.length) return null;
      return ['Swedish nursing job titles',keys.map(k=>titles[k]).join(' · '),by('figure').textContent+' out of 500 sample titles matched.',
        'How would I use these words in a saved search without repeating adverts?',sampleLink('words/'+keys.join('+'))];
    }
  };
  const init = panel => {
    const make=recipes[panel.dataset.boardAsk];
    if(!make) return;
    const find=selector=>panel.querySelector(selector);
    const mail=find('a'), choice=find('.jq-choice'), copy=find('button'), status=find('[role=status]'), fallback=find('textarea');
    let note='';
    function render() {
      const recipe=make();
      panel.hidden=!recipe;
      if(!recipe) {note='';fallback.value='';mail.removeAttribute('href');return;}
      const [subject,criteria,result,question,page]=recipe;
      const email=['Hi Shane,','',question,'',criteria,result,page,'','My job board or import format is '].join('\r\n');
      mail.href='mailto:shane@howthtechnologyfactory.pro?subject='+encodeURIComponent(subject+' | The Ultimate Jobs App')+'&body='+encodeURIComponent(email);
      const next=[subject+' | The Ultimate Jobs App',criteria,result,'These are example counts. Live coverage can change.',page,'',question,'Please suggest a setup for review. Explain the cost and which fields to check before importing. Do not start a search, publish, spend money or change the board.','', 'The Ultimate Jobs App on Apify\nhttps://apify.com/apifmcpfactory/jobs-api-all-sources'].join('\n');
      if(next!==note) {
        note=next;
        choice.textContent=criteria;
        status.textContent='';
        fallback.value=note;
        fallback.hidden=true;
      }
    }
    const widgets = {
      filters: ['country','work','pay','currency'], salary: ['minimum','pattern'],
      clock: ['day','hour','room','mid-hold'], words: [...Object.keys(titles),'pair','english','all','plus']
    };
    for (const id of widgets[panel.dataset.boardAsk]) by(id)?.addEventListener(by(id).tagName==='BUTTON'?'click':'change', render);
    if(panel.dataset.boardAsk==='clock') document.querySelectorAll('[data-choice]').forEach(x=>x.addEventListener('click',render));
    if(panel.dataset.boardAsk==='filters') document.querySelectorAll('[data-example]').forEach(x=>x.addEventListener('click',render));
    mail.addEventListener('focus',render);
    mail.addEventListener('click',render);
    for (const event of ['hashchange','pageshow']) window.addEventListener(event,render);
    copy.addEventListener('click',async()=>{
      render();
      const text=note;
      if(!text)return;
      try{
        await navigator.clipboard.writeText(text);
        if(note===text)status.textContent='Copied. Your choices, sample count and a link are ready to share.';
      } catch {
        if(note===text){fallback.hidden=false;fallback.focus();fallback.select();status.textContent='Select and copy the brief below.';}
      }
    });
    render();
  };
  document.querySelectorAll('[data-board-ask]').forEach(init);
})();
