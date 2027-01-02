/* Eagle Point shared page script: lead forms and QR scan logging.
   Used by the service, landing and inquiry pages. The home page (index.html)
   keeps its own copy of the same lead form logic inside the page. */
(function(){
  // Same Apps Script lead web app as index.html. Empty = email draft fallback.
  var LEAD_FORM_URL='https://script.google.com/macros/s/AKfycbwvXBSsYk930swCCX3Qua5DZgE4MaNzr_qnVR20R7OcbtSIvOm6yHaJU8nuxKyO7DDZ/exec';
  // Same Scan Log web app as index.html. Empty = QR scans are not logged.
  var SCAN_LOG_URL='https://script.google.com/macros/s/AKfycbxjrfdKGZBQSZWsK7N2NzjQmlyILNBnJCmaoQ3qfk0SHBRIjXweNNmsHRDnAwd82roS/exec';

  try{var n=new URLSearchParams(location.search).get('notrack');if(n==='1')localStorage.setItem('va-disable','true');if(n==='0')localStorage.removeItem('va-disable')}catch(x){}

  // Remember the QR or campaign tag for this visit so a lead sent from any page carries it.
  function currentTag(){
    var tag='';
    try{var q=new URLSearchParams(location.search).get('utm_source');if(q)sessionStorage.setItem('ep_tag',q);tag=sessionStorage.getItem('ep_tag')||''}catch(x){}
    return tag;
  }
  currentTag();

  // QR scan logging, same rules as index.html.
  (function(){
    try{
      var tag=new URLSearchParams(location.search).get('utm_source')||'';
      if(!SCAN_LOG_URL||!/^qr\d/i.test(tag)||localStorage.getItem('va-disable')==='true')return;
      var k='ep_scan_'+tag;if(sessionStorage.getItem(k))return;
      // Wait 3 seconds with the tab visible, so previews and quick bots are not counted.
      setTimeout(function(){
        if(document.visibilityState!=='visible'||sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1');
        var p=new URLSearchParams({type:'scan',tag:tag,page:location.pathname,ref:document.referrer||'',ua:navigator.userAgent.slice(0,120)});
        fetch(SCAN_LOG_URL,{method:'POST',mode:'no-cors',body:p,keepalive:true});
      },3000);
    }catch(x){}
  })();

  // Lead forms. Each form[data-lead] sends the same fields as the home page form:
  // service, name, phone, email, address, source, note, usernote, consent, tag.
  // Fields marked data-extra="Label" are added to the note as "Label: value".
  // Checkboxes named "pick" become the service list (used by the Service Inquiry).
  function bind(f){
    var btn=f.querySelector('button[type=submit]'),msg=f.querySelector('.qmsg'),label=btn.textContent;
    var svcInput=f.querySelector('[name=service]'),baseService=svcInput?svcInput.value:'';
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var picks=[].slice.call(f.querySelectorAll('input[name=pick]:checked')).map(function(c){return c.value});
      var group=f.querySelector('.picks');
      if(group){
        if(!picks.length){msg.textContent='Please check at least one service.';msg.hidden=false;msg.classList.add('warn');group.scrollIntoView({behavior:'smooth',block:'center'});return}
        // A checked service with a "choose one" row needs one option picked.
        var missing=[].slice.call(f.querySelectorAll('.choose')).filter(function(c){
          var box=f.querySelector('input[name=pick][value="'+c.getAttribute('data-for')+'"]');
          return box&&box.checked&&!c.querySelector('input:checked');
        })[0];
        if(missing){msg.textContent='Please choose one option for '+missing.getAttribute('data-for')+'.';msg.hidden=false;msg.classList.add('warn');missing.scrollIntoView({behavior:'smooth',block:'center'});return}
        msg.classList.remove('warn');
      }
      var v=new FormData(f),tag=currentTag();
      v.delete('pick');
      var service=baseService;
      var planSel=f.querySelector('[data-service-from]');
      if(planSel){if(planSel.value)service=planSel.value;v.delete(planSel.name)}
      if(picks.length)service=baseService+': '+picks.join(', ');
      v.set('service',service);
      var userNote=v.get('note')||'';
      v.set('usernote',userNote);
      var parts=[];
      f.querySelectorAll('[data-extra]').forEach(function(el){
        if((el.type==='radio'||el.type==='checkbox')&&!el.checked)return;
        var val=el.value;if(val)parts.push(el.getAttribute('data-extra')+': '+val);
        v.delete(el.name);
      });
      if(picks.length)parts.unshift('Services: '+picks.join(', '));
      if(userNote)parts.push(userNote);
      if(tag)parts.push('Tag: '+tag);
      v.set('note',parts.join(' | '));
      v.set('tag',tag);
      if(!LEAD_FORM_URL){mailFallback(v);return}
      btn.disabled=true;btn.textContent='Sending...';
      var p=new URLSearchParams();v.forEach(function(val,k){p.append(k,val)});
      fetch(LEAD_FORM_URL,{method:'POST',mode:'no-cors',body:p}).then(function(){
        f.reset();msg.textContent=f.getAttribute('data-thanks')||'Thank you. We got your request and will reply within one business day.';msg.hidden=false;
        msg.scrollIntoView({behavior:'smooth',block:'center'});
      }).catch(function(){mailFallback(v)}).then(function(){btn.disabled=false;btn.textContent=label});
    });
  }
  // Picking an option in a "choose one" row checks its service; unchecking the service clears the option.
  document.querySelectorAll('.choose').forEach(function(c){
    var f=c.closest('form'),box=f&&f.querySelector('input[name=pick][value="'+c.getAttribute('data-for')+'"]');if(!box)return;
    c.addEventListener('change',function(){box.checked=true});
    box.addEventListener('change',function(){if(!box.checked)c.querySelectorAll('input').forEach(function(r){r.checked=false})});
  });
  function mailFallback(v){
    var body=['Service: '+v.get('service'),'Name: '+v.get('name'),'Phone: '+v.get('phone'),'Email: '+v.get('email'),'Address: '+v.get('address'),'Found us via: '+v.get('source'),'Note: '+(v.get('note')||''),'Marketing OK: '+(v.get('consent')?'Yes':'No')].join('\n');
    window.location.href='mailto:Eaglepointoutdoor@gmail.com?subject='+encodeURIComponent('Free quote request: '+v.get('service'))+'&body='+encodeURIComponent(body);
  }
  document.querySelectorAll('form[data-lead]').forEach(bind);

  // Buttons that scroll to the page's form and focus the first field.
  document.querySelectorAll('[data-to-form]').forEach(function(b){
    b.addEventListener('click',function(e){
      var f=document.getElementById('quote-form');if(!f)return;e.preventDefault();
      f.scrollIntoView({behavior:'smooth',block:'start'});
      setTimeout(function(){var i=f.querySelector('input:not([type=hidden]):not(.hp)');if(i)i.focus({preventScroll:true})},400);
    });
  });
})();
