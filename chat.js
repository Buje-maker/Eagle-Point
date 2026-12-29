(function(){
  var FALLBACK='I cannot answer that right now. Please call or text (507) 494-8960.';
  // The top questions are answered on the spot, so they work even if the AI service is down.
  var QUICK=[
    ['How do I get a price?','Every property is different, so the quote is free. Tap "Get my free quote" or call or text (507) 494-8960.'],
    ['What do you clear?','Driveways, alleyways, walkways, sidewalks and vehicles. Ask about vehicles when you book.'],
    ['What is a Season Pass?','Service starts on its own once snow reaches your selected height, when it is safe for the crew. The season runs Nov 1 to Apr 30.']
  ];
  var history=[],busy=false;
  function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}

  var fab=el('button','chat-fab');fab.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.7A8.4 8.4 0 1 1 21 11.5z"/><path d="M8.5 10h7M8.5 13.5h4.5"/></svg><span>Chat Now</span>';fab.type='button';fab.setAttribute('aria-expanded','false');
  var panel=el('div','chat-panel');panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Eagle Point customer service');
  var head=el('div','chat-head'),title=el('div');title.appendChild(el('b','','Customer Service'));title.appendChild(el('small','chat-live','Online'));
  var close=el('button','','×');close.type='button';close.setAttribute('aria-label','Close chat');var pic=el('img','chat-pic');pic.src='assets/eagle-logo-96.webp';pic.alt='';head.appendChild(pic);head.appendChild(title);head.appendChild(close);
  var log=el('div','chat-log');log.setAttribute('aria-live','polite');
  var form=el('form','chat-form'),input=el('input'),send=el('button');
  input.placeholder='Type your message...';input.maxLength=500;input.setAttribute('aria-label','Your question');send.type='submit';send.setAttribute('aria-label','Send');send.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>';
  form.appendChild(input);form.appendChild(send);
  panel.appendChild(head);panel.appendChild(log);panel.appendChild(form);
  document.body.appendChild(panel);document.body.appendChild(fab);

  function add(text,mine){var m=el('div','chat-msg'+(mine?' me':''),text);log.appendChild(m);log.scrollTop=log.scrollHeight;return m}
  add('Hi, welcome to Eagle Point! How can we help? Type your question below.');
  var chips=el('div','chat-chips');
  QUICK.forEach(function(q){var b=el('button','',q[0]);b.type='button';b.addEventListener('click',function(){
    if(busy)return;add(q[0],true);add(q[1]);history.push({role:'user',content:q[0]},{role:'assistant',content:q[1]});log.appendChild(chips);log.scrollTop=log.scrollHeight});chips.appendChild(b)});
  log.appendChild(chips);
  function toggle(open){panel.hidden=!open;fab.setAttribute('aria-expanded',String(open));if(open)input.focus();else fab.focus()}
  fab.addEventListener('click',function(){toggle(panel.hidden)});
  close.addEventListener('click',function(){toggle(false)});
  panel.addEventListener('keydown',function(e){if(e.key==='Escape')toggle(false)});

  // Tap buttons under an answer; they disappear once the visitor replies.
  var picks=el('div','chat-chips');
  function offer(choices){
    picks.textContent='';
    (choices||[]).forEach(function(c){var b=el('button','',c);b.type='button';b.addEventListener('click',function(){ask(c)});picks.appendChild(b)});
    if(picks.firstChild)log.appendChild(picks);
  }
  form.addEventListener('submit',function(e){e.preventDefault();var text=input.value.trim();if(!text||busy)return;input.value='';ask(text)});
  function ask(text){
    if(busy)return;busy=true;picks.remove();add(text,true);var wait=add('Typing...');
    var messages=history.concat({role:'user',content:text}).slice(-31);
    fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:messages})})
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
      .then(function(d){wait.textContent=d.reply;history.push({role:'user',content:text},{role:'assistant',content:d.reply});offer(d.choices)})
      .catch(function(){wait.textContent=FALLBACK})
      .then(function(){busy=false;log.scrollTop=log.scrollHeight});
  }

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
