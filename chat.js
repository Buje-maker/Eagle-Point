(function(){
  var FALLBACK='I cannot answer that right now. Please call or text (507) 494-8960.';
  // Common questions are answered on the spot, so they work even if the AI service is down.
  var QUICK=[
    ['What do you clear?','Driveways, alleyways, walkways, sidewalks and vehicles. Ask about vehicles when you book.'],
    ['Can you clear a steep driveway?','Yes, slopes up to 15 degrees.'],
    ['Do you mow lawns?','Lawn mowing is coming in spring. Tap "Early sign-up" under the services on this page. Early sign-up ending Feb 1.'],
    ['How do I get a price?','Every property is different, so the quote is free. Tap "Get my free quote" or call or text (507) 494-8960.'],
    ['How does Per-Push work?','Request it at least 8 hours before the snow starts. We cannot guarantee every request. Visits are billed monthly.'],
    ['What is a Season Pass?','Service starts on its own once snow reaches your selected height, when it is safe for the crew. The season runs Nov 1 to Apr 30.']
  ];
  var history=[],busy=false;
  function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}

  var fab=el('button','chat-fab','Ask us');fab.type='button';fab.setAttribute('aria-expanded','false');
  var panel=el('div','chat-panel');panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Eagle Point assistant');
  var head=el('div','chat-head'),title=el('div');title.appendChild(el('b','','Eagle Point assistant'));title.appendChild(el('small','','Quotes and questions. Your quote confirms the details.'));
  var close=el('button','','×');close.type='button';close.setAttribute('aria-label','Close chat');head.appendChild(title);head.appendChild(close);
  var log=el('div','chat-log');log.setAttribute('aria-live','polite');
  var form=el('form','chat-form'),input=el('input'),send=el('button','','Send');
  input.placeholder='Type your question';input.maxLength=500;input.setAttribute('aria-label','Your question');send.type='submit';
  form.appendChild(input);form.appendChild(send);
  panel.appendChild(head);panel.appendChild(log);panel.appendChild(form);
  document.body.appendChild(panel);document.body.appendChild(fab);

  function add(text,mine){var m=el('div','chat-msg'+(mine?' me':''),text);log.appendChild(m);log.scrollTop=log.scrollHeight;return m}
  add('Hi, welcome to Eagle Point! How can we help? I can set up a quote or have someone call you.');
  var chips=el('div','chat-chips');
  QUICK.forEach(function(q){var b=el('button','',q[0]);b.type='button';b.addEventListener('click',function(){
    if(busy)return;add(q[0],true);add(q[1]);clearRows();menu();log.appendChild(chips);history.push({role:'user',content:q[0]},{role:'assistant',content:q[1]})});chips.appendChild(b)});
  log.appendChild(chips);

  function toggle(open){panel.hidden=!open;fab.setAttribute('aria-expanded',String(open));if(open)input.focus();else fab.focus()}
  fab.addEventListener('click',function(){toggle(panel.hidden)});
  close.addEventListener('click',function(){toggle(false)});
  panel.addEventListener('keydown',function(e){if(e.key==='Escape')toggle(false)});

  form.addEventListener('submit',function(e){
    e.preventDefault();var text=input.value.trim();if(!text||busy)return;
    // While booking, a typed line answers the current step unless it is a question.
    if(step&&text.slice(-1)!=='?'){input.value='';step.typed(text);return}
    busy=true;input.value='';add(text,true);var wait=add('Typing...');
    var messages=history.concat({role:'user',content:text}).slice(-9);
    fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:messages})})
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
      .then(function(d){wait.textContent=d.reply;history.push({role:'user',content:text},{role:'assistant',content:d.reply})})
      .catch(function(){wait.textContent=FALLBACK})
      .then(function(){busy=false;if(step)step.again();else{clearRows();menu()}log.scrollTop=log.scrollHeight});
  });

  // Booking helper: asks a few questions, shows a summary, sends only on the visitor's OK.
  var step=null,lead={},mode='';
  function options(list,pick){
    var row=el('div','chat-chips');
    list.forEach(function(t){var b=el('button','',t);b.type='button';b.addEventListener('click',function(){pick(t,b,row)});row.appendChild(b)});
    log.appendChild(row);log.scrollTop=log.scrollHeight;return row;
  }
  function clearRows(){log.querySelectorAll('.chat-chips').forEach(function(r){r.remove()})}
  function setInput(type,hint){input.type=type;input.value='';input.placeholder=hint}
  function stop(text){step=null;clearRows();setInput('text','Type your question');if(text)add(text);menu()}
  var MENU=['Get a quote','Call me back'];
  function menu(){var row=options(MENU,function(t){if(t===MENU[0])start();else callBack()});row.classList.add('lead');log.scrollTop=log.scrollHeight;return row}
  function ask(question,cfg,next){
    function show(){
      clearRows();add(question);
      setInput(cfg.type||'text',cfg.options?'Choose above':cfg.hint||'Type your answer');
      var row=options((cfg.options||[]).concat(cfg.extra?[cfg.extra,'Cancel']:['Cancel']),function(t,b){
        if(t==='Cancel'){add(t,true);stop('No problem, nothing was sent.');return}
        done(cfg.extra&&t===cfg.extra?'':t);
      });
      if(cfg.type==='date')input.focus();
      return row;
    }
    function done(value){add(value===''?'Skip':value,true);step=null;next(value)}
    step={again:show,typed:function(text){
      if(cfg.options){
        var hit=cfg.options.filter(function(o){return o.toLowerCase()===text.toLowerCase()})[0];
        if(hit)done(hit);else{add(text,true);add('Please tap one of the choices.');show()}
        return;
      }
      if(cfg.ok&&!cfg.ok(text)){add(text,true);add(cfg.bad);show();return}
      done(text);
    }};
    show();
  }
  function start(){
    if(busy)return;lead={};clearRows();add('Get a quote',true);
    ask('Is this a residential or commercial property?',{options:['Residential','Commercial']},function(k){lead.kind=k+' property';
    ask('Is this for snow or lawn?',{options:['Snow','Lawn']},function(v){
      if(v==='Lawn'){mode='lawn';services();return}
      plan();
    })});
  }
  function plan(){
    ask('Which plan? Season Pass runs Nov 1 to Apr 30. Per-Push is one visit at a time.',{options:['Season Pass','Per-Push'],extra:'Not sure'},function(p){
      if(!p){add('If you want it handled every snowfall without asking, the Season Pass is the better fit, with discounted rates and priority service. If you only need us now and then, pick Per-Push.');plan();return}
      mode=p==='Per-Push'?'visit':'season';contact();
    });
  }
  function begin(label,kind){
    if(busy)return false;lead={};mode=kind;clearRows();add(label,true);return true;
  }
  function callBack(){
    if(!begin('Call me back','season'))return;
    lead.service='Call back request';
    ask('When is the best time to call?',{options:['Morning','Afternoon','Evening','Anytime']},function(v){lead.ask='CALL BACK requested: '+v;contact()});
  }
  function later(t){var today=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(t)&&t>=today}
  function services(){
    var names=[].map.call(document.querySelectorAll('#quote-form [name=lawnsvc]'),function(c){return c.value}),picked=[];
    function show(){
      clearRows();add('Which lawn services? Tap all you want, then Done.');setInput('text','Choose above');
      options(names.concat('Done','Cancel'),function(t,b){
        if(t==='Cancel'){add(t,true);stop('No problem, nothing was sent.');return}
        if(t==='Done'){
          if(!picked.length){add('Please pick at least one service.');show();return}
          add(picked.join(', '),true);lead.lawnsvc=picked;step=null;contact();return;
        }
        var i=picked.indexOf(t);if(i>-1)picked.splice(i,1);else picked.push(t);b.classList.toggle('on',i<0);b.setAttribute('aria-pressed',String(i<0));
      });
    }
    step={again:function(){picked=[];show()},typed:function(t){add(t,true);add('Please tap the services, then Done.');picked=[];show()}};
    show();
  }
  function contact(){
    ask('What is your full name?',{},function(v){lead.name=v;
    ask('Best phone number?',{type:'tel',ok:function(t){return t.replace(/\D/g,'').length>=10},bad:'Please include the area code.'},function(v){lead.phone=v;
    ask('Email?',{type:'email',ok:function(t){return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t)},bad:'That email does not look complete.'},function(v){lead.email=v;
    ask('Street address for the service?',{},function(v){lead.address=v;
    if(mode==='visit')visit();else finish()})})})});
  }
  function visit(){
    var today=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
    ask('Property size?',{options:['Small','Medium','Large','Not sure']},function(v){lead.size=v;
    ask('Do you want salt?',{options:['Yes','No']},function(v){lead.salt=v;
    ask('Which day do you need us?',{type:'date',ok:function(t){return /^\d{4}-\d{2}-\d{2}$/.test(t)&&t>=today},bad:'Please pick today or a later day.'},function(v){lead.whendate=v;
    ask('What time of day?',{options:['Morning','Afternoon','Evening','Anytime']},function(v){lead.whentime=v;
    ask('Requests need at least 8 hours before snowfall, and service is not guaranteed. Is that okay?',{options:['I understand']},function(){lead.ack=true;finish()})})})})});
  }
  function finish(){
    var sources=[].map.call(document.querySelector('#quote-form [name=source]').options,function(o){return o.value}).filter(Boolean);
    ask('Where did you find us?',{options:sources},function(v){lead.source=v;
    ask('Anything we should know about the property? Type it, or tap Skip.',{hint:'Gates, pets, slopes',extra:'Skip'},function(v){lead.note=v;
    if(mode==='lawn'||lead.service){consent();return}
    ask('Want to get on the spring lawn list too?',{options:['Yes','No']},function(y){if(y==='Yes')lead.also='Also wants spring lawn services';consent()})})});
  }
  function consent(){
    ask('Can we send you updates and offers? You can unsubscribe at any time.',{options:['Yes','No']},function(v){lead.consent=v==='Yes';summary()});
  }
  function summary(){
    var what=lead.ask?lead.ask:mode==='lawn'?'Lawn: '+lead.lawnsvc.join(', '):mode==='visit'?'Per-Push, '+lead.whendate+' '+lead.whentime+', '+lead.size+', salt '+lead.salt:'Season Pass';
    ask('Please check:\n'+[what,lead.kind||'',lead.also||'',lead.name,lead.phone,lead.email,lead.address,lead.note?'Notes: '+lead.note:'','Updates: '+(lead.consent?'Yes':'No')].filter(Boolean).join('\n'),{options:['Send request','Start over']},function(v){
      if(v==='Start over'){start();return}
      busy=true;clearRows();setInput('text','Type your question');var wait=add('Sending...');
      var data={},request=lead.ask;Object.keys(lead).forEach(function(k){if(k!=='ask'&&k!=='also'&&k!=='kind')data[k]=lead[k]});
      data.note=[request,lead.kind,lead.also,lead.note].filter(Boolean).join(' | ');
      window.epLead(mode,data).then(function(r){
        busy=false;wait.textContent=r.ok?(request?(r.text.indexOf('Preview')===0?'Preview only, nothing was sent. ':'')+'Thank you. We will reach out to confirm a time. Nothing is booked until we confirm.':r.text):'That did not go through. Please call or text (507) 494-8960.';menu();
      });
    });
  }
  if(window.epLead||document.getElementById('quote-form'))log.insertBefore(menu(),chips)

  var top=document.querySelector('.top');
  function solid(){top.classList.toggle('solid',window.scrollY>40)}
  window.addEventListener('scroll',solid,{passive:true});solid();
})();

// Service card videos: play silently while on screen.
(function(){
  var vids=document.querySelectorAll('.sc video');
  if(!vids.length||!window.IntersectionObserver)return;
  if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    var v=e.target;v.muted=true;
    if(e.isIntersecting){var p=v.play();if(p)p.catch(function(){})}else v.pause();
  })},{threshold:.25});
  vids.forEach(function(v){io.observe(v)});
})();
