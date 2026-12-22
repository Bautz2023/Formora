// Playwright-Tests für index.html. Aufruf: NODE_PATH=$(npm root -g) node tests/run.js
const {chromium}=require('playwright');
const {ok,done,newPage,tab,overflow}=require('./harness');
const T0='2026-11-24T09:00:00+01:00',D0='2026-11-24';   // Dienstag
const pickOpen=async(page)=>{if(await page.$('#wpEd .pick'))return;if(!(await page.isVisible('#wpBody')))await page.click('[data-orb="wp"]');await page.waitForTimeout(300);await page.click(`#wpBody [data-wpd="${D0}"]`);await page.waitForTimeout(200)};
const seed=async(page,settings={})=>{await page.evaluate(async([st,d])=>{
  await db.doc('settings/main').set({start:'2026-11-03',height:184,age:31,sched:{gym:[],run:[]},...st});
  await db.collection('body').doc(d).set({date:d,kg:83});},[settings,D0]);await page.waitForTimeout(400)};
const daily=(page,ds)=>page.evaluate(d=>(window.__store.daily&&window.__store.daily.get(d))||null,ds);

(async()=>{
  const browser=await chromium.launch();

  console.log('Grundfunktion');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});
   ok(await page.evaluate(()=>!!db&&typeof targetFor==='function'),'App startet mit Datenbank');
   for(const v of ['dash','gym','run','food','body']){await tab(page,v);const o=await overflow(page);ok(o<=0,'Tab '+v+' ohne Überlauf ('+o+'px)')}
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('1+2 · Heute: Joggen mit km, kcal live');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page);await tab(page,'dash');
   ok(!(await page.$('#todayCard [data-pk-type]'))&&!(await page.$('#todayCard .pick')),'Startseite schlank: keine Joggen/Gym-Auswahl in der Heute-Karte');
   await pickOpen(page);
   ok(await page.isVisible('#wpEd [data-pk-type="run"]')&&await page.isVisible('#wpEd [data-pk-type="gym"]'),'Wochenplanung (heute): Joggen und Gym wählbar');
   ok((await page.textContent('#wpEd .pick')).includes('Ruhetag'),'Ohne Plan: Ruhetag');
   const base=await page.evaluate(d=>targetFor(d).total,D0);
   await page.click('#wpEd [data-pk-type="run"]');await page.waitForTimeout(400);
   let dl=await daily(page,D0);ok(dl&&dl.pick&&dl.pick.run===5,'Joggen gewählt → 5 km vorgeschlagen und gespeichert');
   ok(await page.getAttribute('#wpEd [data-pk-type="run"]','aria-pressed')==='true','Joggen ist markiert');
   const exp5=await page.evaluate(()=>Math.round(runKcalNet(5,5*runPaceNow(),kgNow())));
   const shown=await page.textContent('#wpEd [data-pk-kcal]');
   ok(shown.replace(/\D/g,'')===String(exp5),'Joggen 5 km: angezeigt '+shown.trim()+' = MET netto ('+exp5+' kcal)');
   const T5=await page.evaluate(d=>targetFor(d),D0);
   ok(Math.round(T5.runK)===exp5&&T5.km===5&&T5.total>base&&/gewählt/.test(T5.src),'kcal-Ziel enthält den Lauf ('+base+' → '+T5.total+' kcal, '+T5.src+')');
   await page.fill('#wpEd [data-pk-kmin]','7,5');await page.dispatchEvent('#wpEd [data-pk-kmin]','input');
   const exp75=await page.evaluate(()=>Math.round(runKcalNet(7.5,7.5*runPaceNow(),kgNow())));
   ok((await page.textContent('#wpEd [data-pk-kcal]')).replace(/\D/g,'')===String(exp75),'Live: 7,5 km eingetippt → '+exp75+' kcal sofort');
   ok((await daily(page,D0)).pick.run===5,'… gespeichert erst beim Bestätigen');
   await page.press('#wpEd [data-pk-kmin]','Enter');await page.dispatchEvent('#wpEd [data-pk-kmin]','change');await page.waitForTimeout(400);
   ok((await daily(page,D0)).pick.run===7.5,'7,5 km gespeichert (Dezimalwert)');
   await page.click('#wpEd [data-pk-km="0.5"]');await page.waitForTimeout(400);
   ok((await daily(page,D0)).pick.run===8&&(await page.inputValue('#wpEd [data-pk-kmin]'))==='8','Stepper + → 8 km');
   await page.click('#wpEd [data-pk-km="-0.5"]');await page.click('#wpEd [data-pk-km="-0.5"]');await page.waitForTimeout(400);
   ok((await daily(page,D0)).pick.run===7,'Stepper − − → 7 km');
   await page.fill('#wpEd [data-pk-kmin]','99');await page.dispatchEvent('#wpEd [data-pk-kmin]','change');await page.waitForTimeout(200);
   ok((await page.textContent('#toastT')).includes('0,5 und 60')&&(await daily(page,D0)).pick.run===7,'99 km abgelehnt');
   await page.click('#wpEd [data-pk-type="run"]');await page.waitForTimeout(400);
   ok((await daily(page,D0)).pick.run===0&&await page.evaluate(d=>targetFor(d).runK===0,D0),'Joggen abgewählt → kein Lauf, keine Lauf-kcal');
   // Gewicht fehlt
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('1+2 · Heute: Gym mit Einheit, absolviert markiert');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page);await tab(page,'dash');await pickOpen(page);
   await page.click('#wpEd [data-pk-type="gym"]');await page.waitForTimeout(400);
   const lbl=await page.$$eval('#wpEd [data-pk-gym]',b=>b.map(x=>x.textContent.trim()));
   ok(lbl.join(',')==='Oberkörper,Unterkörper,Ganzkörper,Push,Pull,Beine','Gym: Oberkörper, Unterkörper, Ganzkörper, Push, Pull, Beine wählbar (ausgeschrieben)');
   await page.click('#wpEd [data-pk-gym="push"]');await page.waitForTimeout(400);
   ok((await daily(page,D0)).pick.gym==='push'&&await page.getAttribute('#wpEd [data-pk-gym="push"]','aria-pressed')==='true','Gym Push gewählt und markiert');
   const T=await page.evaluate(d=>targetFor(d),D0);
   ok(T.gymK===250&&(await page.textContent('#wpEd .pick')).includes('250 kcal'),'Gym Push: 250 kcal (Pauschale) im Ziel und angezeigt');
   for(const k of ['ok','uk','gk','beine']){await page.click(`#wpEd [data-pk-gym="${k}"]`);await page.waitForTimeout(300);
     ok(await page.evaluate(([d,k])=>planDay(d).gym===k&&!!TEMPLATES[k].ex.length&&targetFor(d).gymK===250,[D0,k]),'Einheit '+k+' wählbar, mit Übungen, 250 kcal')}
   await page.click('#todayCard [data-go="gym"]');await page.waitForTimeout(300);
   ok(await page.evaluate(()=>day==='beine'&&document.querySelector('#dayChips [data-day="beine"]').getAttribute('aria-pressed')==='true'),'„Jetzt eintragen“ öffnet die gewählte Einheit (Beine) im Gym-Tab');
   ok((await page.$$('#dayChips [data-day]')).length===6,'Gym-Tab: alle 6 Einheiten');
   await page.evaluate(async d=>{await db.collection('sessions').add({date:d,day:'beine',exercises:[{name:'Kniebeugen',sets:[{kg:80,reps:8}]}]})},D0);await page.waitForTimeout(400);
   await tab(page,'dash');await pickOpen(page);
   ok((await page.textContent('#wpEd [data-pk-type="gym"]')).includes('✓')&&(await page.textContent('#wpEd [data-pk-gym="beine"]')).includes('✓')&&await page.isDisabled('#wpEd [data-pk-gym="push"]'),'Absolviertes Workout mit ✓ markiert, Auswahl gesperrt');
   await page.evaluate(async d=>{await db.collection('runs').add({date:d,type:'Easy',km:6.2,sec:2280})},D0);await page.waitForTimeout(400);
   ok((await page.textContent('#wpEd .pick')).includes('Lauf eingetragen: 6,2 km'),'Eingetragener Lauf mit ✓ und km');
   ok(await page.evaluate(d=>{const t=targetFor(d);return Math.round(t.runK)===Math.round(runKcalNet(6.2,2280,83))},D0),'Eingetragener Lauf: kcal netto aus echter Zeit');
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Plan und alte Daten');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page,{sched:{gym:[0,2,4],run:[1,6]}});await tab(page,'dash');await pickOpen(page);
   ok(await page.evaluate(d=>planDay(d).run&&!planDay(d).pick,D0)&&await page.getAttribute('#wpEd [data-pk-type="run"]','aria-pressed')==='true','Geplanter Lauf (Di) ist vorausgewählt');
   const pk=await page.evaluate(d=>planDay(d).run.km,D0);
   ok((await page.inputValue('#wpEd [data-pk-kmin]'))===String(pk).replace('.',','),'Stepper zeigt die Plan-km ('+pk+')');
   await page.evaluate(async d=>{await db.doc('daily/'+d).set({date:d,skipRun:true,addGym:'pull'})},D0);await page.waitForTimeout(400);
   ok(await page.evaluate(d=>!planDay(d).run&&planDay(d).gym==='pull'&&targetFor(d).gymK===250,D0),'Alte Felder (skipRun, addGym) gelten weiter');
   await page.click('#wpEd [data-pk-type="run"]');await page.waitForTimeout(400);
   const dl=await daily(page,D0);
   ok(dl.pick.run===pk&&!('skipRun' in dl)&&dl.addGym==='pull','Neue Auswahl ersetzt nur die alten Lauf-Felder, Gym bleibt');
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Gym: Fester Plan / Individuell');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page,{sched:{gym:[0,2,4],run:[]}});await tab(page,'gym');
   const sess=(page)=>page.evaluate(()=>[...window.__store.sessions.values()]);
   ok(await page.getAttribute('#gymMode [data-gm="plan"]','aria-pressed')==='true'&&(await page.$$('#exList .ex')).length>=5,'Standard: Fester Plan, Übungen aus dem Plan');
   const planLen=await page.evaluate(()=>TEMPLATES.push.ex.length);
   await page.click('#gymMode [data-gm="free"]');await page.waitForTimeout(500);
   ok(await page.evaluate(()=>CFG.gymMode==='free'&&window.__store.settings.get('main').gymMode==='free'),'Individuell gewählt und gespeichert (settings.gymMode)');
   ok((await page.$$('#exList .ex')).length===0&&(await page.textContent('#exList')).includes('Individuelles Training'),'Individuell: Einheit startet leer');
   ok(await page.evaluate(n=>TEMPLATES.push.ex.length===n,planLen),'Trainingsplan bleibt unverändert');
   await page.fill('#newEx','Schräg');await page.waitForTimeout(200);
   const hits=await page.$$eval('#exAddList [data-ax]',b=>b.map(x=>x.dataset.ax));
   ok(hits.includes('Schrägbankdrücken Maschine'),'Suche „Schräg“ findet Übungen ('+hits.slice(0,3).join(', ')+')');
   await page.click('#exAddList [data-ax="Schrägbankdrücken Maschine"]');await page.waitForTimeout(250);
   ok((await page.$$('#exList .ex')).length===1&&await page.evaluate(()=>draft[0].name==='Schrägbankdrücken Maschine'&&draft[0].n===3),'Übung hinzugefügt (3 Sätze)');
   await page.click('#exAddGroups [data-axg="ruecken"]');await page.waitForTimeout(150);
   ok(await page.$$eval('#exAddList [data-ax]',b=>b.length>3),'Gruppen-Filter Rücken zeigt Übungen');
   await page.click('#exAddGroups [data-axg="ruecken"]');
   await page.evaluate(()=>{$('exNewBox').open=true});await page.fill('#gxName','Brustpresse Gym80 Schräg');await page.selectOption('#gxG','brust');await page.selectOption('#gxEq','ma');
   await page.$eval('#gxSave',b=>b.click());await page.waitForTimeout(600);
   ok(await page.evaluate(()=>EXI.has('Brustpresse Gym80 Schräg')&&EXI.get('Brustpresse Gym80 Schräg').g==='brust'&&draft.some(e=>e.name==='Brustpresse Gym80 Schräg')&&CFG.customEx.some(e=>e.name==='Brustpresse Gym80 Schräg')),'Eigenes Gerät angelegt (Muskelgruppe Brust) und hinzugefügt');
   await page.fill('#kg-0-0','60');await page.fill('#r-0-0','10');await page.fill('#kg-0-1','62,5');await page.fill('#r-0-1','8');await page.fill('#kg-0-2','62,5');await page.fill('#r-0-2','7');
   await page.click('[data-add="1"]');await page.fill('#kg-1-0','50');await page.fill('#r-1-0','12');await page.fill('#kg-1-1','50');await page.fill('#r-1-1','11');await page.fill('#kg-1-2','45');await page.fill('#r-1-2','12');await page.fill('#kg-1-3','45');await page.fill('#r-1-3','10');
   await page.evaluate(()=>{const b=document.querySelector('#exList [data-exdel="1"]');b.click()});await page.waitForTimeout(300);
   ok(await page.evaluate(n=>draft.length===1&&TEMPLATES.push.ex.length===n,planLen),'Übung entfernen ändert im Individuell-Modus nie den Plan');
   await page.click('#toastUndo');await page.waitForTimeout(300);
   await page.$eval('#saveGym',b=>b.click());await page.waitForTimeout(500);
   const S1=await sess(page);
   ok(S1.length===1&&S1[0].mode==='free'&&S1[0].exercises.length===2&&S1[0].exercises[0].sets.length===3&&S1[0].exercises[0].sets[1].kg===62.5&&S1[0].exercises[0].sets[1].reps===8&&S1[0].exercises[1].sets.length===4,'Einheit gespeichert: Gewicht, Sätze, Wiederholungen pro Satz ('+S1[0].exercises.map(e=>e.name+' '+e.sets.length+' Sätze').join(' · ')+')');
   ok((await page.$$('#exList .ex')).length===0,'Nach dem Speichern startet die nächste Einheit wieder leer');
   await page.fill('#newEx','Brustpresse Gym80');await page.waitForTimeout(150);
   ok(await page.$eval('#exAddList [data-ax]',b=>/schon gemacht/.test(b.textContent)),'Suche markiert Geräte, die du schon gemacht hast');
   await page.click('#exAddList [data-ax="Brustpresse Gym80 Schräg"]');await page.waitForTimeout(250);
   ok(await page.evaluate(()=>draft[0].n===4)&&(await page.getAttribute('#kg-0-1','placeholder'))==='50'&&(await page.getAttribute('#kg-0-2','placeholder'))==='45'&&(await page.textContent('#exList')).includes('Letztes Mal'),'Letzte Werte grau und Satzzahl wie letztes Mal');
   await page.click('#tplLoad');await page.waitForTimeout(250);
   ok(await page.evaluate(()=>draft.length>5&&draft.some(e=>e.name==='Brustpresse Gym80 Schräg')),'Vorlage laden ergänzt die Plan-Übungen');
   await page.evaluate(()=>{draft=draft.slice(0,2);renderEx()});
   await page.click('#tplSave');await page.waitForTimeout(500);
   ok(await page.evaluate(()=>{const g=window.__store.settings.get('main').gymPlan.push;return g.ex.length===2&&g.ex[0][0]==='Brustpresse Gym80 Schräg'}),'Als Vorlage speichern schreibt den Tag in den Plan');
   await page.click('#toastUndo');await page.waitForTimeout(400);
   ok(await page.evaluate(n=>TEMPLATES.push.ex.length===n,planLen),'… Rückgängig stellt den Plan wieder her');
   await tab(page,'dash');await page.evaluate(async()=>{await db.doc('daily/2026-11-24').set({date:'2026-11-24',pick:{gym:'push'}})});await page.waitForTimeout(400);
   ok(!(await page.$('#todayCard [data-tree]'))&&!(await page.$('#todayCard .pick')),'Startseite: keine Plan-Übungen und keine Trainingsauswahl');
   await tab(page,'gym');await page.click('#gymMode [data-gm="plan"]');await page.waitForTimeout(500);
   ok(await page.evaluate(()=>CFG.gymMode==='plan'&&draft.length>=5),'Zurück zu Fester Plan: Plan-Übungen wieder da');
   {const o=await overflow(page);ok(o<=0,'Gym-Tab ohne Überlauf ('+o+'px)')}
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Gym: Individuell startet mit leerer Vorlage');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page,{sched:{gym:[0,2,4],run:[]}});await tab(page,'gym');
   ok((await page.$$('#exList .ex')).length>=5,'Fester Plan: Plan-Übungen vorhanden');
   await page.fill('#kg-0-0','55');await page.fill('#r-0-0','9');await page.waitForTimeout(500);
   await page.click('#gymMode [data-gm="free"]');await page.waitForTimeout(500);
   const n1=await page.evaluate(()=>draft.map(e=>e.name));
   ok(n1.length===1&&(await page.$$('#exList .ex')).length===1,'Individuell: nur die Übung mit eingetragenen Werten bleibt, alle Plan-Übungen ohne Werte sind weg ('+n1.join(', ')+')');
   await page.evaluate(()=>{draft=[];renderEx();saveDraftNow()});
   await page.click('#gymMode [data-gm="plan"]');await page.waitForTimeout(500);
   await page.click('#gymMode [data-gm="free"]');await page.waitForTimeout(500);
   ok((await page.$$('#exList .ex')).length===0&&await page.evaluate(()=>draft.length===0),'Individuell ohne Werte: Einheit komplett leer');
   await page.reload();await page.waitForTimeout(100);
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Gym: Fortschritt pro Muskelgruppe');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page);
   const add=(date,ex)=>page.evaluate(async([d,e])=>{await db.collection('sessions').add({date:d,day:'push',exercises:e})},[date,ex]);
   const mk=(kg,r,n=3)=>[...Array(n)].map(()=>({kg,reps:r}));
   await add('2026-10-06',[{name:'Flachbankdrücken Maschine',sets:mk(60,8)},{name:'Latzug Maschine',sets:mk(50,10)}]);
   await add('2026-10-20',[{name:'Flachbankdrücken Maschine',sets:mk(60,8)},{name:'Latzug Maschine',sets:mk(50,10)}]);
   await add('2026-11-05',[{name:'Schrägbankdrücken Maschine',sets:mk(70,8)},{name:'Latzug Maschine',sets:mk(45,10)}]);
   await add('2026-11-18',[{name:'Brustpresse (Plate-loaded)',sets:mk(72.5,8)},{name:'Latzug Maschine',sets:mk(45,10)}]);
   await page.waitForTimeout(400);
   const R=await page.evaluate(()=>{const r=groupProgress(4);return r.list.map(x=>({g:x.g,state:x.state,vc:Math.round(x.vc),vp:Math.round(x.vp),ex:Object.keys(x.ex).sort()}))});
   const br=R.find(x=>x.g==='brust'),ru=R.find(x=>x.g==='ruecken');
   ok(br&&br.state==='up'&&br.ex.length===3&&br.vc>br.vp,'Brust ▲ – obwohl das Gerät gewechselt wurde ('+br.ex.join(', ')+'; Volumen '+br.vp+' → '+br.vc+' kg/Wo.)');
   ok(ru&&ru.state==='down','Rücken ▼ (weniger Gewicht bei gleichen Wiederholungen)');
   await tab(page,'gym');await page.click('[data-orb="gp"]');await page.waitForTimeout(300);
   const txt=await page.textContent('#gpBody');
   ok(/1 von 2 Muskelgruppen besser/.test(txt)&&/1 schlechter/.test(txt),'Zusammenfassung: 1 von 2 Muskelgruppen besser, 1 schlechter');
   ok((await page.$$('#gpBody [data-gpg]')).length===2&&/▲ besser/.test(txt)&&/▼ schlechter/.test(txt),'Zeile pro Muskelgruppe mit ▲ / ▼');
   await page.click('#gpBody [data-gpg="brust"] > summary');await page.waitForTimeout(200);
   const d=await page.textContent('#gpBody [data-gpg="brust"]');
   ok(/Schrägbankdrücken Maschine/.test(d)&&/Brustpresse \(Plate-loaded\)/.test(d)&&/Flachbankdrücken Maschine/.test(d)&&/Pro Woche/.test(d),'Details: alle Geräte, Vergleich jetzt/vorher, Wochen');
   ok(/Volumen \/ Woche/.test(d)&&/Beste Leistung/.test(d)&&/Sätze/.test(d),'Kennzahlen Volumen, Beste Leistung, Sätze');
   await page.click('#gpBody [data-gpw="8"]');await page.waitForTimeout(250);
   ok(await page.evaluate(()=>gp.w===8&&document.querySelector('#gpBody [data-gpg="brust"]').open),'8 Wochen wählbar, offene Gruppe bleibt offen');
   {const o=await overflow(page);ok(o<=0,'Fortschritt ohne Überlauf ('+o+'px)')}
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Kreise auf Lauf, Gewicht und Gym');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page,{sched:{gym:[0,2,4],run:[1,6]}});
   await page.evaluate(async()=>{await db.collection('runs').add({date:'2026-11-20',type:'Easy',km:6.2,sec:2280})});await page.waitForTimeout(400);
   const vis=(sel)=>page.$$eval(sel,b=>b.filter(x=>x.offsetParent).length);
   const closed=()=>page.evaluate(()=>[...document.querySelectorAll('.orbp')].every(p=>!p.classList.contains('open')));
   // Lauf
   await tab(page,'run');
   ok(await vis('#v-run [data-orb]')===6,'Lauf: sechs Kreise');
   ok(await page.evaluate(()=>['hmCard','testCard','effCard','rcCard','runsCard','rtCard'].every(id=>{const e=document.getElementById(id);return e&&e.closest('.orbp')})),'Lauf: alle sechs Karten stecken in Kreisen');
   const lv=await page.evaluate(()=>['hm','tst','eff','rc','runs','rt'].map(k=>document.getElementById('orbV-'+k).textContent));
   ok(/Aufbau/.test(lv[0])&&lv[1]==='5-km-Test fehlt'&&lv[4]==='6,2 km · 20.11.'&&/heute ca\. \d+ km/.test(lv[5]),'Lauf: Kennzahlen '+lv.join(' | '));
   ok(await page.evaluate(()=>!document.getElementById('orbD-tst').hidden),'Lauf: Punkt bei „5-km-Test fehlt“');
   ok(await page.evaluate(()=>{const R=[...document.querySelectorAll('#v-run .orbs')].map(g=>[...g.querySelectorAll('.orb')].map(o=>Math.round(o.getBoundingClientRect().width)));return R.length===2&&R.every(r=>r.length===3&&Math.abs(r[0]-r[1])<=1&&r[2]>r[0]*1.8)}),'Lauf: zwei Gruppen mit je drei Kacheln (2 + 1 breit)');
   const hLauf=await page.evaluate(()=>document.documentElement.scrollHeight);ok(hLauf<1500,'Lauf-Seite kompakt ('+hLauf+' px statt über 2100)');
   ok(await page.evaluate(()=>document.getElementById('saveRun').getBoundingClientRect().bottom<document.querySelector('#v-run [data-orb]').getBoundingClientRect().top),'Lauf: erst Lauf eintragen, darunter die Kreise');
   for(const [k,txt] of [['hm','Halbmarathon'],['tst','Zonen'],['eff','Schneller bei gleichem Puls'],['rc','Wettkampfrechner'],['runs','Letzte Läufe'],['rt','Strecke planen']]){
     await page.click(`[data-orb="${k}"]`);await page.waitForTimeout(450);
     const st=await page.evaluate(k=>{const p=document.getElementById('orbP-'+k);return {open:p.classList.contains('open'),h:p.getBoundingClientRect().height,t:p.innerText,n:document.querySelectorAll('.orbp.open').length}},k);
     ok(st.open&&st.h>50&&st.n===1&&st.t.includes(txt),'Lauf: Kreis '+k+' klappt auf („'+txt+'“, '+Math.round(st.h)+' px)');
     {const o=await overflow(page);ok(o<=0,'… ohne Überlauf ('+o+'px)')}}
   await page.click('[data-orbx="rt"]');await page.waitForTimeout(450);ok(await closed(),'Lauf: ✕ klappt zu');
   await page.click('[data-orb="rt"]');await page.waitForTimeout(450);await page.$eval('#rtOpen',b=>b.click());await page.waitForTimeout(300);
   ok(await page.isVisible('#rtSheet'),'Lauf: „Strecke finden“ im Kreis öffnet die Streckenplanung');await page.evaluate(()=>{document.querySelector('#rtSheet [data-rclose]').click()});
   // Gewicht
   await tab(page,'body');
   ok(await vis('#v-body [data-orb]')===5,'Gewicht: fünf Kreise');
   const gv=await page.evaluate(()=>['prog','ad','cow','avg','ent'].map(k=>document.getElementById('orbV-'+k).textContent));
   ok(/5 Messungen/.test(gv[0])&&gv[4]==='1 Wiegung'&&/Ø 83,0 kg/.test(gv[3])&&/Woche ab/.test(gv[2]),'Gewicht: Kennzahlen '+gv.join(' | '));
   ok(await page.evaluate(()=>{const g=[...document.querySelectorAll('#v-body .orbs')];const r=g[1].querySelectorAll('.orb');return g.length===2&&g[1].classList.contains('c2')&&r.length===2&&r[0].getBoundingClientRect().top===r[1].getBoundingClientRect().top}),'Gewicht: zweite Reihe mit zwei Kacheln nebeneinander');
   for(const [k,txt] of [['prog','Prognose'],['ad','kcal-Ziel'],['cow','Wochenbericht'],['avg','Wochendurchschnitt'],['ent','Einträge']]){
     await page.click(`[data-orb="${k}"]`);await page.waitForTimeout(450);
     ok(await page.evaluate(([k,t])=>{const p=document.getElementById('orbP-'+k);return p.classList.contains('open')&&p.getBoundingClientRect().height>40&&p.innerText.includes(t)},[k,txt]),'Gewicht: Kreis '+k+' klappt auf („'+txt+'“)')}
   ok(await page.evaluate(()=>document.getElementById('saveBody').getBoundingClientRect().bottom<document.querySelector('#v-body [data-orb]').getBoundingClientRect().top),'Gewicht: Eintragen bleibt oben');
   await page.fill('#bDate','2026-11-23');await page.fill('#bKg','82,4');await page.click('#saveBody');await page.waitForTimeout(400);
   ok(await page.evaluate(()=>/2 Wiegungen/.test(document.getElementById('orbV-ent').textContent)),'Gewicht: Kreis „Einträge“ zählt mit (2 Wiegungen)');
   {const o=await overflow(page);ok(o<=0,'Gewicht ohne Überlauf ('+o+'px)')}
   // Gym
   await tab(page,'gym');
   ok(await vis('#v-gym [data-orb]')===3,'Gym: drei Kreise');
   const yv=await page.evaluate(()=>['wu','gp','pe'].map(k=>document.getElementById('orbV-'+k).textContent));
   ok(/Min/.test(yv[0])&&/6 Einheiten/.test(yv[2]),'Gym: Kennzahlen '+yv.join(' | '));
   ok(await page.evaluate(()=>{const r=document.querySelector('#v-gym .orbs').getBoundingClientRect().top,e=document.querySelector('#exList').getBoundingClientRect().top;return r<e}),'Gym: Kreise stehen über den Übungen');
   for(const [k,txt] of [['wu','Warm-up'],['gp','Fortschritt'],['pe','Trainingsplan anpassen']]){
     await page.click(`[data-orb="${k}"]`);await page.waitForTimeout(500);
     ok(await page.evaluate(([k,t])=>{const p=document.getElementById('orbP-'+k);return p.classList.contains('open')&&p.getBoundingClientRect().height>40&&p.innerText.includes(t)},[k,txt]),'Gym: Kreis '+k+' klappt auf („'+txt+'“)')}
   ok(await page.evaluate(()=>/Fester Plan|Individuell/.test(document.getElementById('gymMode').innerText)&&!!document.getElementById('peBody').children.length),'Gym: Plan-Editor ist im Kreis befüllt');
   {const o=await overflow(page);ok(o<=0,'Gym ohne Überlauf ('+o+'px)')}
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Schritte: 10.000 angenommen, echte Zahl ersetzt');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page,{activity:1.3});await tab(page,'dash');
   const T=()=>page.evaluate(d=>{invalidate();const t=targetFor(d);return {k:t.stepK,a:t.stepAssumed,b:t.stepBase,src:t.src,total:t.total}},D0);
   const t0=await T(),exp=Math.round(Math.min(800,(10000-t0.b)*83*0.00035));
   ok(t0.a===true&&t0.k===exp&&exp>0&&/10\.000 Schritte \(angenommen\)/.test(t0.src),'Ohne Eingabe: 10.000 Schritte angenommen (+'+t0.k+' kcal, '+t0.src+')');
   ok((await page.textContent('#stKcal')).includes('vorab mit 10.000')&&!(await page.textContent('#stInfo')).includes('Ohne Eingabe'),'Schritte-Karte erklärt die Annahme (nur einmal)');
   {const bx=await page.evaluate(()=>{const r=document.querySelector('#stRing').getBoundingClientRect(),i=document.querySelector('#stIn').getBoundingClientRect();return {ring:r.width,dy:Math.abs((r.top+r.bottom)/2-(i.top+i.bottom)/2)}});ok(bx.ring<=70&&bx.dy<40,'Schritte kompakt: Ring, Zahl und Eingabe in einer Zeile '+JSON.stringify(bx))}
   // Erholung mit Smileys, klappt zusammen
   ok((await page.textContent('#recov')).includes('😄')&&!(await page.isVisible('#recovSum')),'Erholung: Smileys statt 1–5, offen solange nicht alles gesetzt');
   for(const sc of ['sleep:4','energy:3','soreness:1']){await page.click('[data-sc="'+sc+'"]');await page.waitForTimeout(250)}
   ok(await page.evaluate(d=>{const x=dailyOn(d);return x.sleep===4&&x.energy===3&&x.soreness===1},D0),'Erholung speichert weiter 1–5');
   ok(await page.isVisible('#recovSum')&&!(await page.isVisible('#dRest'))&&(await page.textContent('#recovSum')).includes('Schlaf gut')&&(await page.textContent('#recovSum')).includes('kein Muskelkater'),'Erholung klappt zur Zusammenfassung zusammen');
   await page.click('#recovSum');await page.waitForTimeout(150);ok(await page.isVisible('#dRest')&&await page.isVisible('#recov'),'✎ öffnet die Erholung wieder (mit Ruhepuls)');
   ok(await page.evaluate(d=>{invalidate();return targetFor('2026-11-20').stepK>0&&targetFor('2026-11-20').stepAssumed},D0),'Auch Tage ohne Eintrag zählen mit der Annahme');
   await page.evaluate(async d=>{await db.doc('daily/'+d).set({date:d,steps:16000})},D0);await page.waitForTimeout(400);
   const t1=await T();
   ok(t1.a===false&&t1.k===Math.round(Math.min(800,(16000-t1.b)*83*0.00035))&&t1.k>t0.k&&/16\.000 Schritte/.test(t1.src)&&!/angenommen/.test(t1.src),'Echte Zahl (16.000) ersetzt die Annahme: +'+t1.k+' kcal');
   ok((await page.textContent('#stInfo')).includes('passt das kcal-Ziel an'),'Schritte-Karte nach Eingabe: Hinweis ohne Annahme');
   await page.evaluate(async d=>{await db.doc('daily/'+d).set({date:d,steps:5000})},D0);await page.waitForTimeout(400);
   const t2=await T();ok(t2.a===false&&t2.k===0&&t2.total<t0.total,'Wenig Schritte (5.000): kein Zuschlag, Ziel sinkt gegenüber der Annahme ('+t0.total+' → '+t2.total+' kcal)');
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Ziel: Tempo in Gramm pro Woche');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page,{goal:'cut',deficit:450,goalKg:78});await tab(page,'dash');
   await page.evaluate(()=>{$('setCard').open=true});await page.waitForTimeout(200);
   const tot=()=>page.evaluate(d=>{invalidate();return targetFor(d).total},D0);
   ok((await page.$$('#sGoal [data-g]')).length===3&&await page.getAttribute('#sGoal [data-g="cut"]','aria-pressed')==='true','Einstellungen: Abnehmen / Halten / Zunehmen, Abnehmen gewählt');
   ok(await page.inputValue('#sRate')==='410'&&(await page.textContent('#sRateInfo')).includes('≈ 451 kcal weniger'),'Bisheriges Defizit (450 kcal) als Gramm gezeigt: '+await page.inputValue('#sRate')+' g pro Woche');
   ok(/bis 78 kg etwa \d+ Wochen/.test(await page.textContent('#sRateInfo')),'Hinweis zur Dauer bis zum Zielgewicht: '+(await page.textContent('#sRateInfo')));
   const t0=await tot();
   await page.fill('#sRate','600');await page.waitForTimeout(100);
   ok((await page.textContent('#sRateInfo')).includes('≈ 660 kcal weniger'),'Live-Hinweis beim Tippen (600 g → 660 kcal)');
   await page.click('#sRateSave');await page.waitForTimeout(500);
   ok(await page.evaluate(()=>window.__store.settings.get('main').deficit===660&&CFG.deficit===660),'600 g pro Woche gespeichert (Defizit 660 kcal)');
   const t1=await tot();ok(t1<t0&&t0-t1>=150,'Kalorienziel passt sich an ('+t0+' → '+t1+' kcal)');
   ok(await page.evaluate(()=>/−600 g\/Woche/.test($('fGoal').options[0].textContent)),'Auswahl in der Essen-Ansicht zeigt −600 g/Woche');
   await page.fill('#sRate','5000');await page.click('#sRateSave');await page.waitForTimeout(300);
   ok((await page.textContent('#toastT')).includes('50 bis 900')&&await page.evaluate(()=>CFG.deficit===660),'Unsinniges Tempo (5000 g) wird abgelehnt');
   await page.fill('#sRate','1200');ok((await page.textContent('#sRateInfo')).includes('sehr schnell'),'Warnung bei mehr als 1 % Körpergewicht pro Woche');
   await page.fill('#sRate','');await page.evaluate(()=>{delete $('sRate').dataset.dirty});
   await page.click('#sGoal [data-g="bulk"]');await page.waitForTimeout(500);
   ok(await page.evaluate(()=>CFG.goal==='bulk')&&await page.inputValue('#sRate')==='230','Zunehmen: eigenes Tempo (Überschuss 250 kcal = 230 g)');
   await page.fill('#sRate','300');await page.click('#sRateSave');await page.waitForTimeout(500);
   ok(await page.evaluate(()=>CFG.surplus===330&&CFG.deficit===660&&window.__store.settings.get('main').surplus===330),'Zunehmen: 300 g → Überschuss 330 kcal, Defizit bleibt unverändert');
   ok((await tot())>t1+500,'Kalorienziel steigt über das Abnehm-Ziel ('+(await tot())+' kcal)');
   await page.click('#sGoal [data-g="keep"]');await page.waitForTimeout(500);
   ok(await page.isDisabled('#sRate')&&(await page.textContent('#sRateInfo')).includes('Gewicht halten')&&await page.evaluate(()=>goalDelta(CFG)===0),'Halten: Tempo-Feld gesperrt, kein Defizit');
   {const o=await overflow(page);ok(o<=0,'Einstellungen ohne Überlauf ('+o+'px)')}
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Vorschlag und RIR');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page,{gymMode:'free'});await tab(page,'gym');
   const mk=(kg,r,rir,n=3)=>[...Array(n)].map(()=>({kg,reps:r,...(rir!=null?{rir}:{})}));
   const addS=(date,ex)=>page.evaluate(async([d,e])=>{await db.collection('sessions').add({date:d,day:'push',exercises:e})},[date,ex]);
   await addS('2026-11-17',[{name:'Schrägbankdrücken Maschine',sets:mk(60,8)},{name:'Kurzhantel-Bankdrücken',sets:mk(30,8,3)},{name:'Butterfly',sets:mk(40,10,0)},{name:'Seitheben',sets:[{kg:10,reps:12,rir:1},{kg:10,reps:11,rir:2},{kg:10,reps:10,rir:0}]}]);
   await page.waitForTimeout(300);
   const ph=async(i,k)=>({kg:await page.getAttribute('#kg-'+i+'-'+k,'placeholder'),r:await page.getAttribute('#r-'+i+'-'+k,'placeholder')});
   for(const n of ['Schrägbankdrücken Maschine','Kurzhantel-Bankdrücken','Butterfly','Seitheben'])await page.evaluate(n=>addToDraft(n),n);
   await page.waitForTimeout(300);
   const p0=await ph(0,0);ok(p0.kg==='60'&&p0.r==='9','Ohne RIR: gleiches Gewicht, +1 Wdh. als Vorschlag ('+p0.kg+' × '+p0.r+')');
   const p1=await ph(1,0);ok(p1.kg==='32,5'&&/^\d+$/.test(p1.r),'Letztes Mal leicht (RIR 3+): +2,5 kg als Vorschlag ('+p1.kg+' × '+p1.r+')');
   ok((await page.textContent('#exList')).includes('war es leicht (RIR 3+)'),'Begründung steht im Vorschlag');
   const p2=await ph(2,0);ok(p2.kg==='40'&&p2.r==='10','Letztes Mal am Limit (RIR 0): gleiches Gewicht und gleiche Wdh. ('+p2.kg+' × '+p2.r+')');
   ok((await page.textContent('#exList')).includes('am Limit (RIR 0)'),'Begründung „am Limit“');
   ok(/Letztes Mal[^:]*: 10 × 12 \(RIR 1\)/.test(await page.textContent('#exList')),'„Letztes Mal“ zeigt den RIR je Satz');
   // Vorschlag übernehmen
   await page.click('[data-sug="1"]');await page.waitForTimeout(250);
   ok(await page.inputValue('#kg-1-0')==='32,5'&&await page.inputValue('#r-1-0')===p1.r&&await page.inputValue('#kg-1-2')==='32,5','„Vorschlag übernehmen“ füllt alle Sätze (32,5 kg)');
   // RIR umschalten
   const b=()=>page.textContent('[data-rir="0-0"]');
   const seq=[await b()];for(let i=0;i<5;i++){await page.click('[data-rir="0-0"]');seq.push(await b())}
   ok(seq.join('|')==='–|0|1|2|3+|–','RIR-Knopf: – → 0 → 1 → 2 → 3+ → –');
   await page.click('[data-rir="0-0"]');await page.click('[data-rir="0-0"]');   // 0, 1
   await page.fill('#kg-0-0','60');await page.fill('#r-0-0','9');
   await page.click('[data-done="0-1"]');await page.waitForTimeout(250);   // ✓ ohne Eingabe → Vorschlag
   ok(await page.inputValue('#kg-0-1')==='60'&&await page.inputValue('#r-0-1')==='9','✓ ohne Eingabe übernimmt den Vorschlag (60 × 9)');
   await page.fill('#kg-0-2','60');await page.fill('#r-0-2','8');
   await page.evaluate(()=>{draft=draft.slice(0,2);renderEx()});await page.waitForTimeout(150);
   await page.fill('#kg-0-0','60');await page.fill('#r-0-0','9');await page.fill('#kg-0-1','60');await page.fill('#r-0-1','8');await page.fill('#kg-0-2','60');await page.fill('#r-0-2','8');
   await page.fill('#kg-1-0','32,5');await page.fill('#r-1-0','6');await page.fill('#kg-1-1','32,5');await page.fill('#r-1-1','6');await page.fill('#kg-1-2','32,5');await page.fill('#r-1-2','6');
   await page.$eval('#saveGym',x=>x.click());await page.waitForTimeout(500);
   const sv=await page.evaluate(()=>[...window.__store.sessions.values()].find(s=>s.date==='2026-11-24'));
   ok(sv&&sv.exercises[0].sets[0].rir===1&&sv.exercises[0].sets[0].kg===60&&sv.exercises[0].sets[1].rir===undefined&&sv.exercises[0].sets[1].reps===8,'RIR wird je Satz gespeichert (nur wo gesetzt): Satz 1 RIR 1');
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Workout-Uhr');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page,{gymMode:'free'});await tab(page,'gym');
   ok(await page.isVisible('#wcCard')&&(await page.textContent('#wcBtn')).includes('starten')&&(await page.textContent('#wcTime'))==='0:00','Gym: Workout-Uhr mit „Workout starten“');
   await page.click('#wcBtn');await page.waitForTimeout(200);
   ok((await page.textContent('#wcBtn')).includes('beenden')&&/läuft seit \d\d:\d\d Uhr/.test(await page.textContent('#wcInfo')),'Start: Uhr läuft ('+await page.textContent('#wcInfo')+')');
   await page.clock.fastForward(1200000);await page.clock.runFor(1500);await page.waitForTimeout(200);
   const t1=await page.textContent('#wcTime');ok(/^20:0\d$/.test(t1),'Uhr zählt hoch (nach 20 Min.: '+t1+')');
   ok(await page.evaluate(()=>!!ls.get('gymClock')),'Start wird im Gerät gemerkt (überlebt Neuladen)');
   await tab(page,'dash');ok((await page.textContent('#todayCard')).includes('Workout läuft seit'),'Startseite zeigt „Workout läuft“');
   await tab(page,'gym');await page.click('#wcBtn');await page.waitForTimeout(200);
   ok((await page.textContent('#wcInfo')).includes('beendet · 20 Min.')&&(await page.textContent('#wcBtn')).includes('Neu starten'),'Beenden: 20 Min. festgehalten');
   await page.evaluate(()=>addToDraft('Schrägbankdrücken Maschine'));await page.waitForTimeout(200);
   await page.fill('#kg-0-0','60');await page.fill('#r-0-0','8');
   await page.$eval('#saveGym',x=>x.click());await page.waitForTimeout(500);
   const se=await page.evaluate(()=>[...window.__store.sessions.values()][0]);
   ok(se&&se.durationSec>=1195&&se.durationSec<=1215,'Dauer wird an der Einheit gespeichert ('+(se&&se.durationSec)+' s)');
   ok((await page.textContent('#toastT')).includes('20 Min.')&&(await page.textContent('#wcTime'))==='0:00'&&await page.evaluate(()=>ls.get('gymClock')==null),'Nach dem Speichern: Uhr zurückgesetzt');
   // zu kurz: wird nicht gespeichert
   await page.click('#wcBtn');await page.clock.fastForward(60000);await page.evaluate(()=>addToDraft('Butterfly'));await page.fill('#kg-0-0','40');await page.fill('#r-0-0','10');
   await page.$eval('#saveGym',x=>x.click());await page.waitForTimeout(500);
   const s2=await page.evaluate(()=>[...window.__store.sessions.values()].filter(s=>s.exercises[0].name==='Butterfly')[0]);
   ok(s2&&s2.durationSec===undefined,'Unter 5 Minuten: Dauer wird nicht gespeichert');
   {const o=await overflow(page);ok(o<=0,'Workout-Uhr ohne Überlauf ('+o+'px)')}
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Umfänge');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page);await tab(page,'body');
   await page.evaluate(()=>setBodySub('meas'));await page.waitForTimeout(200);
   ok(await page.isVisible('#measForm')&&(await page.$$('#mFields input')).length===9,'Gewicht-Tab: Bereich „Umfänge“ mit 9 Messstellen');
   ok((await page.textContent('#measSum')).includes('Noch keine Umfänge'),'Leer: Hinweis');
   await page.fill('#mDate','2026-11-17');await page.dispatchEvent('#mDate','change');
   await page.fill('#m-taille','88');await page.fill('#m-armL','37,5');await page.click('#mSave');await page.waitForTimeout(400);
   await page.fill('#mDate','2026-11-24');await page.dispatchEvent('#mDate','change');await page.waitForTimeout(150);
   ok(await page.inputValue('#m-taille')==='','Anderes Datum: Felder leer');
   await page.fill('#m-taille','86,5');await page.fill('#m-armL','38');await page.fill('#m-brust','104');await page.click('#mSave');await page.waitForTimeout(400);
   const d1=await page.evaluate(()=>window.__store.measures.get('2026-11-24'));
   ok(d1&&d1.taille===86.5&&d1.armL===38&&d1.brust===104&&d1.nacken===undefined,'Gespeichert (measures/Datum), leere Felder fehlen');
   const sum=await page.textContent('#measSum');
   ok(/Taille/.test(sum)&&/86,5 cm/.test(sum)&&/−1,5 zuletzt/.test(sum)&&/Oberarm links/.test(sum)&&/\+0,5 zuletzt/.test(sum)&&/erste Messung/.test(sum),'Stand und Veränderung: Taille 86,5 cm (−1,5), Oberarm +0,5, Brust erste Messung');
   ok((await page.$$('#measChart [data-msel]')).length===3&&await page.$('#measChart svg'),'Diagramm mit Auswahl der Messstellen');
   ok((await page.$$('#measHist [data-mdel]')).length===2,'Einträge-Liste (2)');
   await page.fill('#m-wade','500');await page.click('#mSave');await page.waitForTimeout(200);
   ok((await page.textContent('#toastT')).includes('5 bis 300'),'Unsinniger Wert (500 cm) wird abgelehnt');
   await page.fill('#m-wade','');
   await page.fill('#mDate','2026-11-17');await page.dispatchEvent('#mDate','change');await page.waitForTimeout(150);
   ok(await page.inputValue('#m-taille')==='88'&&await page.inputValue('#m-armL')==='37,5','Vorhandenes Datum füllt die Felder zum Ändern');
   await page.fill('#m-taille','87,8');await page.click('#mSave');await page.waitForTimeout(400);
   ok(await page.evaluate(()=>window.__store.measures.get('2026-11-17').taille===87.8&&window.__store.measures.get('2026-11-17').armL===37.5),'Änderung speichert, andere Werte bleiben');
   await page.click('[data-mdel="2026-11-17"]');await page.waitForTimeout(300);
   ok(await page.evaluate(()=>!window.__store.measures.has('2026-11-17')),'Eintrag löschen');
   await page.click('#toastUndo');await page.waitForTimeout(300);
   ok(await page.evaluate(()=>window.__store.measures.has('2026-11-17')),'… Rückgängig');
   ok(await page.evaluate(()=>{const a=sanitizeImport('measures',{id:'2026-11-20',date:'2026-11-20',taille:90,foo:5,nacken:9999});return a&&a.id==='2026-11-20'&&a.o.taille===90&&a.o.foo===undefined&&a.o.nacken===undefined&&sanitizeImport('measures',{date:'2026-11-20',foo:1})===null}),'Import: nur gültige Messwerte, ohne Werte verworfen');
   ok(await page.evaluate(()=>COLS.includes('measures')&&impKey('measures',{date:'2026-11-20'})==='2026-11-20'),'Umfänge sind in Export und Import enthalten');
   {const o=await overflow(page);ok(o<=0,'Umfänge ohne Überlauf ('+o+'px)')}
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Gegenprüfung kcal-Tagesziel');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page,{sched:{gym:[],run:[]},activity:1.3});
   const T=(d=D0)=>page.evaluate(d=>{invalidate();const t=targetFor(d);return {...t}},d);
   const rest=await T();
   ok(Math.abs(rest.bmr-(10*83+6.25*184-5*31+5))<1,'Grundumsatz = Mifflin-St-Jeor: '+Math.round(rest.bmr)+' kcal (184 cm, 31 J., 83 kg)');
   ok(Math.abs(rest.alltag-rest.bmr*1.3)<1&&Math.abs(rest.tdee-(rest.alltag+rest.gymK+rest.runK+rest.otherK+rest.stepK))<1,'Verbrauch = Grundumsatz × Alltag + Training + Schritte (nichts doppelt)');
   ok(rest.total===Math.max(Math.ceil(rest.bmr/10)*10,Math.round((rest.tdee-450)/10)*10),'Tagesziel = Verbrauch − Defizit, auf 10 gerundet: '+rest.total+' kcal');
   // Lauf 8 km in 54 Min. (Garmin-kcal fehlen → Rechnung nach MET)
   await page.evaluate(async d=>{await db.collection('runs').add({date:d,type:'Easy',km:8,sec:3240})},D0);await page.waitForTimeout(300);
   const run=await T();const perKm=run.runK/83/8;
   ok(perKm>=.75&&perKm<=1.05,'Lauf netto '+Math.round(run.runK)+' kcal = '+perKm.toFixed(2)+' kcal pro kg und km (üblich: 0,75–1,05)');
   // Garmin-kcal vorhanden: brutto minus Ruheumsatz der Laufzeit
   await page.evaluate(async d=>{const r=[...window.__store.runs.keys()][0];await db.doc('runs/'+r).set({date:d,type:'Easy',km:8,sec:3240,kcal:700})},D0);await page.waitForTimeout(300);
   const g=await T();{const kg=await page.evaluate(()=>kgNow());ok(Math.abs(g.runK-(700-3240/60*1.3*kg/60))<1,'Garmin-Kalorien: 700 brutto − Alltagsumsatz (Faktor × kg pro Std.) = '+Math.round(g.runK)+' netto')}
   await page.evaluate(async d=>{const r=[...window.__store.runs.keys()][0];await db.doc('runs/'+r).set({date:d,type:'Easy',km:8,sec:3240})},D0);await page.waitForTimeout(300);
   // Schritte enthalten die Laufschritte: kein doppeltes Zählen
   await page.evaluate(async d=>{await db.doc('daily/'+d).set({date:d,steps:16000})},D0);await page.waitForTimeout(300);
   const sr=await T();
   ok(sr.stepRun===9200&&sr.stepK===Math.round((16000-9200-sr.stepBase)*83*0.00035),'16.000 Schritte inkl. 8 km Lauf: 9.200 Laufschritte abgezogen, nur der Rest über '+sr.stepBase+' zählt (stepK '+sr.stepK+')');
   await page.evaluate(async d=>{await db.doc('daily/'+d).set({date:d,steps:22000})},D0);await page.waitForTimeout(300);
   const s3=await T();ok(s3.stepK===Math.round((22000-9200-s3.stepBase)*83*0.00035)&&s3.stepK>0,'22.000 Schritte inkl. Lauf: nur die übrigen 12.800 zählen, +'+s3.stepK+' kcal');
   await page.evaluate(async()=>{for(const r of [...window.__store.runs.keys()])await db.doc('runs/'+r).delete()});await page.waitForTimeout(300);
   const s4=await T();ok(s4.stepRun===0&&s4.stepK>s3.stepK,'Ohne Lauf zählen alle 22.000 Schritte (+'+s4.stepK+' kcal)');
   // Gym: pauschal 250 kcal
   await page.evaluate(async d=>{await db.collection('sessions').add({date:d,day:'push',exercises:[{name:'Butterfly',sets:[{kg:40,reps:10}]}]})},D0);await page.waitForTimeout(300);
   const gy=await T();ok(gy.gymK===250,'Gym-Einheit: 250 kcal pauschal');
   // Ruhetag vs. Trainingstag: Unterschied = Lauf + Gym
   await page.evaluate(async d=>{await db.collection('runs').add({date:d,type:'Easy',km:8,sec:3240})},D0);await page.waitForTimeout(300);
   const tr=await T();const rest2=await T('2026-11-20');
   ok(Math.abs((tr.tdee-rest2.tdee)-(tr.runK+tr.gymK+(tr.stepK-rest2.stepK)))<1,'Trainingstag − Ruhetag = Lauf + Gym (+ Schrittunterschied): '+Math.round(tr.tdee-rest2.tdee)+' kcal');
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Lauf-Tab: Laufen diese Woche und 5-km-Test');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page,{sched:{gym:[0,2,4],run:[1,6]}});await tab(page,'dash');
   ok(await page.evaluate(()=>!document.getElementById('tKm').offsetParent&&!document.getElementById('tLeft').offsetParent),'Startseite: Kacheln „Laufen diese Woche“ und „5-km-Test“ weg');
   await page.evaluate(async()=>{await db.collection('runs').add({date:'2026-11-23',type:'Easy',km:6,sec:2400})});await page.waitForTimeout(400);
   await tab(page,'run');
   const o=await page.evaluate(()=>{const sv=document.getElementById('saveRun').getBoundingClientRect().bottom,k=document.getElementById('tKm'),l=document.getElementById('tLeft'),hm=document.getElementById('hmCard').getBoundingClientRect().top;
     return {vis:!!k.offsetParent&&!!l.offsetParent,afterSave:k.getBoundingClientRect().top>=sv-1,beforeHm:l.getBoundingClientRect().bottom<=hm+1,km:k.textContent,sub:document.getElementById('tKmSub').textContent}});
   ok(o.vis&&o.afterSave&&o.beforeHm,'Lauf-Tab: Kacheln direkt unter „Lauf speichern“ (zweiter Punkt)');
   ok(/6/.test(o.km)&&/Ziel/.test(o.sub),'Laufen diese Woche zeigt '+o.km.trim()+' · '+o.sub);
   {const w=await overflow(page);ok(w<=0,'Lauf-Tab ohne Überlauf ('+w+'px)')}
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Startseite: Trainingsplan-Karte weg');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page);await tab(page,'dash');
   ok(await page.evaluate(()=>!document.getElementById('planCard').offsetParent&&![...document.querySelectorAll('#v-dash h2')].some(h=>h.offsetParent&&h.textContent.trim()==='Trainingsplan')),'Karte „Trainingsplan“ ist auf der Startseite ausgeblendet');
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('4+5 · Kreise auf der Startseite');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page,{sched:{gym:[0,2,4],run:[1,6]}});await tab(page,'dash');
   const orbs=await page.$$eval('#v-dash [data-orb]',b=>b.map(x=>x.dataset.orb+':'+Math.round(x.getBoundingClientRect().width)+'x'+Math.round(x.getBoundingClientRect().height)));
   ok(orbs.length===5,'5 Kacheln: '+orbs.join(' '));
   ok(await page.evaluate(()=>{const o=document.querySelector('[data-orb]'),r=o.getBoundingClientRect(),i=o.querySelector('.oi').getBoundingClientRect(),l=o.querySelector('.ol').getBoundingClientRect();return r.width>r.height*1.6&&getComputedStyle(o).borderRadius!=='50%'&&i.right<=l.left}),'Listenkacheln statt Kreise: Icon links, Text rechts');
   ok(await page.evaluate(()=>{const R=[...document.querySelectorAll('#v-dash .orbs')].map(g=>[...g.querySelectorAll('[data-orb]')].map(x=>x.getBoundingClientRect()));const [a,b]=R;return R.length===2&&a.length===3&&a[0].top===a[1].top&&a[2].top>a[0].top&&Math.abs(a[2].width-(a[1].right-a[0].left))<2&&b.length===2&&b[0].top===b[1].top}),'Training: zwei Kacheln + eine breite; Planung: zwei nebeneinander');
   ok(!(await page.$('[data-orb="pa"]'))&&!(await page.$('#orbP-pa')),'Kein Plan-Assistent mehr oben auf der Startseite');
   const v=await page.evaluate(()=>['tr','coach','wp','wk','vol'].map(k=>document.getElementById('orbV-'+k).textContent));
   ok(/Woche: \d+ von \d+ Einheiten/.test(v[0])&&v[1]==='noch nie'&&/Heute frei: [\d.]+ kcal/.test(v[2])&&v[3]==='3× Gym · 2× Lauf'&&v[4]==='noch keine Einheit','Kennzahlen: '+v.join(' | '));
   ok(await page.evaluate(()=>[...document.querySelectorAll('[data-orb]')].map(x=>x.textContent).join('|')).then(t=>/Training prüfen/.test(t)&&/Coach-Check/.test(t)&&/Trainings.?volumen/.test(t)&&!/Plan-Assistent/.test(t)&&/Plan dieser Woche/.test(t)&&/Trainings.?woche/.test(t)),'Label in den Kreisen');
   ok(await page.evaluate(()=>[...document.querySelectorAll('.orbp')].every(p=>!p.classList.contains('open')&&p.getBoundingClientRect().height<1)),'Alle zu: nehmen keinen Platz ein');
   const h=await page.evaluate(()=>{const a=document.querySelectorAll('.orbs')[0].getBoundingClientRect().top,b=document.querySelectorAll('.orbs')[1].getBoundingClientRect().bottom;return Math.round(b-a)});
   ok(h<420,'Fünf Funktionen brauchen nur '+h+' px Höhe');
   for(const [k,txt] of [['tr','Training prüfen'],['coach','Coach-Check'],['vol','Trainingsvolumen'],['wp','Diese Woche'],['wk','Gym-Tage']]){
     await page.click(`[data-orb="${k}"]`);await page.waitForTimeout(450);
     const st=await page.evaluate(k=>{const p=document.getElementById('orbP-'+k);return {open:p.classList.contains('open'),h:p.getBoundingClientRect().height,txt:p.innerText,exp:document.querySelector(`[data-orb="${k}"]`).getAttribute('aria-expanded'),others:[...document.querySelectorAll('.orbp.open')].length}},k);
     ok(st.open&&st.h>60&&st.exp==='true'&&st.others===1&&st.txt.includes(txt),'Kreis '+k+' klappt auf (Inhalt „'+txt+'“, '+Math.round(st.h)+' px)');
     const o=await overflow(page);ok(o<=0,'… ohne Überlauf ('+o+'px)');
   }
   await page.click('[data-orbx="wk"]');await page.waitForTimeout(450);
   ok(await page.evaluate(()=>!document.querySelector('.orbp.open')),'✕ klappt wieder zu');
   await page.click('[data-orb="tr"]');await page.waitForTimeout(100);await page.click('[data-orb="tr"]');await page.waitForTimeout(450);
   ok(await page.evaluate(()=>!document.querySelector('.orbp.open')),'Erneuter Tap klappt zu');
   ok(await page.evaluate(()=>{const p=document.getElementById('orbP-coach');return getComputedStyle(p).transitionDuration.split(',').some(x=>parseFloat(x)>0)}),'Aufklappen ist animiert');
   await page.evaluate(()=>{$('setCard').open=true});await page.waitForTimeout(200);await page.click('#setCard [data-pa-open]');await page.waitForTimeout(300);
   ok(await page.isVisible('#paSheet'),'Plan-Assistent startet aus den Einstellungen');await page.click('#paSheet .sheet-x');
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('3 · Tagesplanung im Voraus');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page);await tab(page,'dash');
   const F='2026-11-27';
   await page.click('[data-orb="wp"]');await page.waitForTimeout(450);
   ok((await page.$$('#wpBody [data-wpd]')).length===7,'Wochenansicht mit 7 Tagen');
   await page.click('#wpBody [data-wpw="1"]');await page.waitForTimeout(150);
   ok((await page.textContent('#wpBody .wpnav')).includes('Nächste Woche')&&await page.$('#wpBody [data-wpd="2026-12-04"]'),'Nächste Woche planbar');
   await page.click('#wpBody [data-wpw="-1"]');await page.waitForTimeout(150);
   await page.click(`#wpBody [data-wpd="${F}"]`);await page.waitForTimeout(200);
   ok(await page.isVisible('#wpEd'),'Tagesansicht für Fr 27.11. geöffnet');
   await page.click('#wpEd [data-pk-type="run"]');await page.waitForTimeout(400);
   await page.fill('#wpEd [data-pk-kmin]','10');await page.dispatchEvent('#wpEd [data-pk-kmin]','change');await page.waitForTimeout(400);
   ok((await daily(page,F)).pick.run===10,'Workout für einen zukünftigen Tag: Joggen 10 km');
   await page.click('#wpEd [data-pk-type="gym"]');await page.waitForTimeout(400);await page.click('#wpEd [data-pk-gym="pull"]');await page.waitForTimeout(400);
   ok((await daily(page,F)).pick.gym==='pull','… plus Gym Pull');
   // Mahlzeit frei
   const meals0=await page.evaluate(()=>(window.__store.meals||new Map()).size);
   await page.$eval('#wpEd [data-wp-add]',b=>b.click());await page.waitForTimeout(250);
   ok(await page.isVisible('#mealSheet')&&(await page.textContent('#sheetSub')).includes('Planen für'),'Essens-Fenster im Planungsmodus');
   await page.evaluate(()=>{$('qkBox').open=true});await page.fill('#qkName','Pasta Bolognese');await page.fill('#qkK','800');await page.fill('#qkP','40');await page.$eval('#qkGo',b=>b.click());await page.waitForTimeout(400);
   // Mahlzeit aus gespeicherten Lebensmitteln (Suche)
   await page.fill('#fdQ','Skyr');await page.waitForTimeout(300);
   await page.waitForTimeout(300);const sel=(await page.$('#mealSheet [data-fq]'))?'#mealSheet [data-fq]':(await page.$('#mealSheet .fdres button'))?'#mealSheet .fdres button':null;
   let fromDb=false;if(sel){await page.$eval(sel,b=>b.click());await page.waitForTimeout(400);fromDb=true}
   await page.click('#mealSheet .sheet-x');await page.waitForTimeout(300);
   const pm=(await daily(page,F)).planMeals||[];
   ok(pm.length>=1&&pm[0].name==='Pasta Bolognese'&&pm[0].kcal===800&&pm[0].p===40,'Mahlzeit frei geplant (Pasta 800 kcal)');
   ok(!fromDb||pm.length===2,'Mahlzeit aus der Lebensmittel-Suche geplant'+(fromDb?' ('+(pm[1]&&pm[1].name)+', '+(pm[1]&&pm[1].kcal)+' kcal)':' (Suchtreffer nicht gefunden)'));
   ok(await page.evaluate(()=>(window.__store.meals||new Map()).size)===meals0,'Geplant ≠ gegessen: nichts im Tagebuch');
   const B=await page.evaluate(d=>{const t=targetFor(d);return {total:t.total,runK:t.runK,gymK:t.gymK,planned:dayBudget(d).planned,free:dayBudget(d).free}},F);
   const sumP=pm.reduce((a,x)=>a+x.kcal,0);
   ok(B.planned===sumP&&B.free===B.total-sumP&&B.gymK===250&&B.runK>500,'Budget: Ziel '+B.total+' (inkl. Lauf '+Math.round(B.runK)+' + Gym 250) − geplant '+sumP+' = '+B.free+' kcal');
   ok((await page.textContent('#wpEd [data-wp-free]')).replace(/\D/g,'')===String(B.free),'„Verfügbar“ zeigt '+B.free+' kcal');
   ok((await page.textContent(`#wpBody [data-wpd="${F}"]`)).includes(f0s(B.free)+' frei'),'Tageszeile zeigt das Budget');
   ok(!(await page.$('#wpEd .notice.warn')),'Noch keine Warnung');
   await page.$eval('#wpEd [data-wp-add]',b=>b.click());await page.waitForTimeout(250);await page.evaluate(()=>{$('qkBox').open=true});
   await page.fill('#qkK','2900');await page.$eval('#qkGo',b=>b.click());await page.waitForTimeout(400);await page.click('#mealSheet .sheet-x');await page.waitForTimeout(300);
   ok((await page.textContent('#wpEd .notice.warn')).includes('Über dem Budget')&&await page.$('#wpEd .wpfree.over'),'Überschreitung: Warnung und roter Balken');
   await page.click('#wpEd [data-wp-del="'+(pm.length)+'"]');await page.waitForTimeout(400);
   ok(((await daily(page,F)).planMeals||[]).length===pm.length,'Geplante Mahlzeit entfernen');
   // Kopieren und Vorlage
   await page.click('#wpEd details summary');await page.fill('#wpCopyTo','2026-12-04');await page.click('#wpEd [data-wp-copy]');await page.waitForTimeout(400);
   const cp=await daily(page,'2026-12-04');ok(cp&&cp.pick.run===10&&cp.pick.gym==='pull'&&cp.planMeals.length===pm.length,'Tag kopiert nach Fr 04.12.');
   await page.fill('#wpTplName','Lauftag');await page.click('#wpEd [data-wp-tsave]');await page.waitForTimeout(400);
   ok(await page.evaluate(()=>window.__store.settings.get('main').dayTemplates.some(x=>x.name==='Lauftag'&&x.pick.run===10)),'Als Vorlage gespeichert');
   await page.click('#wpBody [data-wpd="2026-11-28"]');await page.waitForTimeout(250);
   ok(await page.evaluate(()=>document.querySelector('#wpEd [data-wpfold]').open),'„Kopieren und Vorlagen“ bleibt offen');
   await page.click('#wpEd [data-wp-tuse="0"]');await page.waitForTimeout(400);
   const ap=await daily(page,'2026-11-28');ok(ap&&ap.pick.run===10&&ap.planMeals.length===pm.length,'Vorlage auf Sa 28.11. angewendet');
   // Morgen: als gegessen eintragen
   await page.click('#wpBody [data-wpd="2026-11-25"]');await page.waitForTimeout(250);await page.$eval('#wpEd [data-wp-add]',b=>b.click());await page.waitForTimeout(250);
   await page.evaluate(()=>{$('qkBox').open=true});await page.fill('#qkName','Haferflocken');await page.fill('#qkK','450');await page.$eval('#qkGo',b=>b.click());await page.waitForTimeout(400);await page.click('#mealSheet .sheet-x');await page.waitForTimeout(300);
   await page.$eval('#wpEd [data-wp-eat]',b=>b.click());await page.waitForTimeout(500);
   ok(await page.evaluate(()=>[...window.__store.meals.values()].some(m=>m.date==='2026-11-25'&&m.name==='Haferflocken'&&m.kcal===450))&&!((await daily(page,'2026-11-25')).planMeals),'Morgen: „Als gegessen eintragen“ überträgt ins Tagebuch');
   ok(await page.evaluate(()=>{const b=dayBudget('2026-11-25');return b.eaten===450&&b.planned===0&&b.free===b.total-450}),'… Budget zählt es einmal (gegessen statt geplant)');
   {const o=await overflow(page);ok(o<=0,'Wochenplanung ohne Überlauf ('+o+'px)')}
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Produktsuche Supermärkte');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page);await tab(page,'food');
   await page.evaluate(()=>openMealSheet('Frühstück'));await page.waitForTimeout(250);
   await page.fill('#fdQ','skyr');await page.waitForFunction(()=>OFFI&&OFFI.length>100000,null,{timeout:15000});await page.waitForTimeout(200);
   ok(await page.evaluate(()=>OFFI.filter(x=>x.store==='Aldi').length>15000&&OFFI.filter(x=>x.store==='Lidl').length>15000&&OFFI.filter(x=>x.store==='Kaufland').length>5000&&OFFI.filter(x=>x.store==='Rewe').length>5000),'Index mit über 100.000 Produkten, je Tausende von Aldi, Lidl, Kaufland, Rewe');
   ok(await page.isVisible('#fdStores')&&await page.evaluate(()=>$('fdStores').querySelectorAll('[data-store]').length===12),'Supermarkt-Filter unter der Suche');
   await page.click('#fdStores [data-store="Lidl"]');await page.waitForTimeout(200);
   ok(await page.evaluate(()=>fdView.o.length>3&&fdView.o.every(x=>x.store==='Lidl')&&fdView.s.length===0),'Filter Lidl: nur Lidl-Produkte');
   ok(/Milbona · Lidl/.test(await page.textContent('#fdList')),'Eigenmarke mit Supermarkt angezeigt („Milbona · Lidl“)');
   await page.click('#fdStores [data-store="Lidl"]');await page.waitForTimeout(150);
   ok(await page.evaluate(()=>fdStore===''&&fdView.s.length>0),'Nochmal tippen hebt den Filter auf');
   await page.fill('#fdQ','aldi joghurt');await page.waitForTimeout(250);
   ok(await page.evaluate(()=>fdView.o.length>3&&fdView.o.every(x=>x.store==='Aldi')),'Suche „aldi joghurt“ findet Aldi-Eigenmarken (z. B. Milsani)');
   await page.fill('#fdQ','');await page.evaluate(()=>bcLookup('4056489012788'));await page.waitForTimeout(600);
   ok(await page.evaluate(()=>fdSel&&fdSel.x.ean==='4056489012788'&&fdSel.x.store==='Lidl'),'Barcode-Treffer kennt den Supermarkt');
   await page.click('#fdAdd');await page.waitForTimeout(400);
   ok(await page.evaluate(()=>[...window.__store.meals.values()].some(m=>m.food&&m.food.ean==='4056489012788'&&m.food.src==='off')),'Produkt eingetragen');
   {const o=await overflow(page);ok(o<=0,'Suche ohne Überlauf ('+o+'px)')}
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Meine Mahlzeiten: neu, Portionen, eintragen, kopieren');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page);
   await page.evaluate(async()=>{await db.collection('foods').add({name:'Alter Shake',kcal:300,p:40,c:20,f:5})});await page.waitForTimeout(200);
   await tab(page,'food');await page.evaluate(()=>openMealSheet('Frühstück'));await page.waitForTimeout(250);
   await page.click('#fdTabs [data-tab="fav"]');await page.waitForTimeout(200);
   ok(await page.isVisible('#favNew'),'„+ Neue Mahlzeit erstellen“ sichtbar');
   ok(await page.isVisible('#favList .mcard'),'Bestehende Mahlzeit als Karte');
   await page.click('#favNew');await page.waitForTimeout(250);
   ok(await page.evaluate(()=>editing&&editing.kind==='foods'&&!editing.id&&$('secMix').open&&!$('mixMeta').hidden),'Neue Mahlzeit: leerer Baukasten mit Portionen und „Passt zu“');
   ok(await page.getAttribute('#mixSlots [data-mslot="Frühstück"]','aria-pressed')==='true','Passt zu: Frühstück vorgewählt');
   ok((await page.textContent('#sheetTitle')).includes('Neue Mahlzeit'),'Titel „Neue Mahlzeit“');
   await page.fill('#fdQ','Haferflocken');await page.waitForTimeout(200);await page.click('#fdList [data-fq="s:0"]');await page.waitForTimeout(200);
   await page.evaluate(()=>addToMix({name:'Milch 1,5 %',kcal:47,c:4.9,f:1.5,p:3.4,src:'db'},300));await page.waitForTimeout(100);
   ok(await page.evaluate(()=>mix.items.length===2),'Zutaten über die Suche hinzugefügt');
   await page.fill('#mixName','Porridge groß');await page.fill('#mixPort','2');await page.waitForTimeout(100);
   ok(/pro Portion/.test(await page.textContent('#mixRes')),'Anzeige pro Portion');
   const tot=await page.evaluate(()=>mixTot().kcal);
   await page.click('#mixGo');await page.waitForTimeout(400);
   const fav=await page.evaluate(()=>[...window.__store.foods.values()].find(x=>x.name==='Porridge groß'));
   ok(fav&&fav.portions===2&&fav.slot==='Frühstück'&&fav.kcal===Math.round(tot/2)&&fav.items.length===2,'Gespeichert: 2 Portionen, Frühstück, kcal pro Portion ('+(fav&&fav.kcal)+')');
   ok(await page.evaluate(()=>!editing&&fdTab==='fav'),'Zurück in „Meine Mahlzeiten“');
   // Eintragen 1½ Portionen
   const i=await page.evaluate(()=>favView.findIndex(x=>x.name==='Porridge groß'));
   ok(i===0,'Passende Mahlzeiten (Frühstück) stehen oben');
   // Direkt eintragen: 1 Portion ins geöffnete Frühstück, ohne Zwischenschritt
   await page.click(`#favList [data-fl="${i}"]`);await page.waitForTimeout(400);
   {const d=await page.evaluate(()=>[...window.__store.meals.values()].filter(x=>x.name==='Porridge groß'));
    ok(d.length===1&&d[0].kcal===fav.kcal&&d[0].meal==='Frühstück'&&!(await page.$('#favList .mlog')),'„Eintragen“ trägt direkt 1 Portion ins Frühstück ein (ohne Portionen-Schritt)');
    await page.evaluate(async()=>{for(const [k,v] of window.__store.meals)if(v.name==='Porridge groß')await db.doc('meals/'+k).delete()});await page.waitForTimeout(200);}
   await page.click(`#favList [data-fm="${i}"]`);await page.waitForTimeout(200);
   await page.click('#favList [data-flk="1.5"]');await page.waitForTimeout(150);await page.click('#flGo');await page.waitForTimeout(400);
   let m=await page.evaluate(()=>[...window.__store.meals.values()].find(x=>x.name.startsWith('Porridge groß')));
   ok(m&&m.kcal===Math.round(fav.kcal*1.5)&&m.meal==='Frühstück'&&Math.abs(m.items[0].g-fav.items[0].g*0.75)<0.2,'1½ Portionen eingetragen, Zutaten anteilig ('+(m&&m.kcal)+' kcal)');
   // Gramm
   await page.click(`#favList [data-fm="${i}"]`);await page.waitForTimeout(200);await page.click('#favList [data-flk="g"]');await page.waitForTimeout(150);
   const pg=await page.evaluate(()=>favGrams(FOODS.find(x=>x.name==='Porridge groß')));
   await page.fill('#flG',String(Math.round(pg)));await page.waitForTimeout(100);await page.click('#flGo');await page.waitForTimeout(400);
   ok(await page.evaluate(k=>[...window.__store.meals.values()].some(x=>/\(\d+ g\)$/.test(x.name)&&Math.abs(x.kcal-k)<=2),fav.kcal),'In Gramm eingetragen (1 Portion ≈ '+Math.round(pg)+' g)');
   // Alte Mahlzeit ohne Portionen
   const j=await page.evaluate(()=>favView.findIndex(x=>x.name==='Alter Shake'));
   await page.click(`#favList [data-fl="${j}"]`);await page.waitForTimeout(400);
   ok(await page.evaluate(()=>[...window.__store.meals.values()].some(x=>x.name==='Alter Shake'&&x.kcal===300)),'Alte Mahlzeit ohne Portionen trägt wie bisher ein');
   // Kopieren
   await page.click(`#favList [data-fc="${i}"]`);await page.waitForTimeout(400);
   ok(await page.evaluate(()=>[...window.__store.foods.values()].some(x=>x.name==='Porridge groß (Kopie)'&&x.portions===2)),'Kopieren legt „(Kopie)“ an');
   // Bearbeiten: Portionen auf 4
   const i2=await page.evaluate(()=>favView.findIndex(x=>x.name==='Porridge groß'));
   await page.click(`#favList [data-fe="${i2}"]`);await page.waitForTimeout(300);
   ok(await page.evaluate(()=>editing&&editing.id&&$('mixPort').value==='2'&&mix.items.length===2&&!$('favDel').hidden),'Bearbeiten lädt Zutaten und Portionen');
   await page.fill('#mixPort','4');await page.click('#mixGo');await page.waitForTimeout(400);
   ok(await page.evaluate(k=>{const x=[...window.__store.foods.values()].find(x=>x.name==='Porridge groß');return x.portions===4&&Math.abs(x.kcal-k/2)<=1},fav.kcal),'Auf 4 Portionen geändert → kcal pro Portion halbiert');
   // Nur heute anpassen
   const i3=await page.evaluate(()=>favView.findIndex(x=>x.name==='Porridge groß'));
   await page.click(`#favList [data-fm="${i3}"]`);await page.waitForTimeout(150);await page.click('#flAdj');await page.waitForTimeout(250);
   ok(await page.evaluate(()=>!editing&&mix.items.length===2&&mix.name==='Porridge groß'&&$('secMix').open),'„Nur heute anpassen“ lädt die Zutaten in den Baukasten');
   await page.evaluate(()=>{mix.items.splice(1,1);renderMix()});await page.click('#mixGo');await page.waitForTimeout(400);
   ok(await page.evaluate(()=>[...window.__store.foods.values()].find(x=>x.name==='Porridge groß').items.length===2&&[...window.__store.meals.values()].some(x=>x.name==='Porridge groß'&&x.items.length===1)),'Angepasst eingetragen, gespeicherte Mahlzeit unverändert');
   // Aus heute übernehmen
   await page.click('#fdTabs [data-tab="fav"]');await page.waitForTimeout(200);
   ok(await page.isVisible('#favFromDay'),'„Aus heute übernehmen“ sichtbar');
   await page.click('#favFromDay');await page.waitForTimeout(250);
   ok(await page.evaluate(()=>editing&&editing.kind==='foods'&&!editing.id&&mix.items.length>=3),'Heutiges Frühstück als neue Mahlzeit geladen');
   await page.click('#eb-food [data-cancel="food"]');await page.waitForTimeout(200);
   // Filter
   await page.click('#fdTabs [data-tab="fav"]');await page.waitForTimeout(150);await page.click('#favSlots [data-fs="Abend"]');await page.waitForTimeout(150);
   ok(await page.evaluate(()=>favView.length===0),'Filter „Abendessen“: nichts zugeordnet');
   await page.click('#favSlots [data-fs="Abend"]');await page.waitForTimeout(100);
   {const o=await overflow(page);ok(o<=0,'Meine Mahlzeiten ohne Überlauf ('+o+'px)')}
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Gewicht: Wochenverlauf');
  {const {page,ctx,errs}=await newPage(browser,{time:'2026-11-26T09:00:00+01:00'});await seed(page);
   await page.evaluate(async()=>{const w={'2026-11-17':84.1,'2026-11-18':83.9,'2026-11-20':83.6,'2026-11-23':83.4,'2026-11-24':83.1,'2026-11-26':82.9};
     for(const [d,kg] of Object.entries(w))await db.collection('body').doc(d).set({date:d,kg});});await page.waitForTimeout(300);
   await tab(page,'body');
   ok(await page.isVisible('#kgWeek svg'),'Diagramm direkt unter „Gewicht eintragen“');
   ok(await page.evaluate(()=>$('bodyKg').children[1].id==='kgWeek'),'… an zweiter Stelle');
   const sub=await page.textContent('#kgWeekSub');ok(/Ø 83,1 kg aus 3 Wiegungen/.test(sub)&&/−0,7 kg zur Vorwoche/.test(sub),'Ø Woche und Vergleich zur Vorwoche: '+sub);
   ok(await page.evaluate(()=>$('kgWeek').querySelectorAll('circle').length===3),'Drei Punkte diese Woche');
   await page.click('[data-kgw="-1"]');await page.waitForTimeout(100);
   ok((await page.textContent('#kgWeek h2')).includes('Letzte Woche'),'Zur letzten Woche blättern');
   ok(await page.isDisabled('[data-kgw="1"]')===false,'… und wieder vor');
   {const o=await overflow(page);ok(o<=0,'Ohne Überlauf ('+o+'px)')}
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Vorermüdung: Reihenfolge der Übungen');
  {const {page,ctx,errs}=await newPage(browser,{time:T0});await seed(page,{gymMode:'free'});
   await page.evaluate(async()=>{
     const S3=n=>[{kg:n,reps:8},{kg:n,reps:8},{kg:n,reps:8}];
     // 10.11.: Bankdrücken frisch 80 kg; 17.11.: als 4. Übung nach 3 Brust-/Schulterübungen 70 kg
     await db.collection('sessions').add({date:'2026-11-10',day:'push',exercises:[{name:'Bankdrücken (Langhantel)',sets:S3(80)},{name:'Butterfly',sets:S3(40)}]});
     await db.collection('sessions').add({date:'2026-11-17',day:'push',exercises:[{name:'Schrägbankdrücken Maschine',sets:S3(60)},{name:'Butterfly',sets:S3(40)},{name:'Schulterdrücken',sets:S3(40)},{name:'Bankdrücken (Langhantel)',sets:S3(70)}]});
   });await page.waitForTimeout(300);
   ok(await page.evaluate(()=>JSON.stringify(sessPre({exercises:[{name:'Schrägbankdrücken Maschine',sets:[1,2,3]},{name:'Butterfly',sets:[1,2,3]},{name:'Schulterdrücken',sets:[1,2,3]},{name:'Bankdrücken (Langhantel)',sets:[1,2,3]}]}))==='[0,3,3,7.5]'),'Sätze vorher: gleiche Muskeln voll, mitarbeitende halb (0 · 3 · 3 · 7,5)');
   ok(await page.evaluate(()=>JSON.stringify(sessPre({exercises:[{name:'Kniebeugen',sets:[1,2,3,4]},{name:'Bankdrücken (Langhantel)',sets:[1,2,3]}]}))==='[0,0]'),'Beine vorher ermüden die Brust nicht');
   await tab(page,'gym');
   // Heute frisch: Bankdrücken als erste Übung → Vorschlag aus dem frischen Mal (80 kg)
   await page.evaluate(()=>{addToDraft('Bankdrücken (Langhantel)');addToDraft('Butterfly')});await page.waitForTimeout(250);
   let ph=await page.evaluate(()=>{const p=phSets(draft[0],today(),null);return {pre:p.pre,kg:N(p.last[0].kg),same:p.same}});
   ok(ph.pre===0&&ph.kg===80&&ph.same,'Heute als 1. Übung: Vergleich mit dem letzten frischen Mal (80 kg statt 70 kg)');
   ok(/Frisch/.test(await page.textContent('#exList .ex:first-child .fatb')),'Hinweis „Frisch“ an der Übung');
   // Reihenfolge umdrehen: erst 3 Brustübungen, dann Bankdrücken
   await page.evaluate(()=>{draft.length=0;['Schrägbankdrücken Maschine','Butterfly','Schulterdrücken','Bankdrücken (Langhantel)'].forEach(n=>addToDraft(n))});await page.waitForTimeout(250);
   ph=await page.evaluate(()=>{const p=phSets(draft[3],today(),null);return {pre:p.pre,kg:N(p.last[0].kg),same:p.same}});
   ok(ph.pre>=7&&ph.kg===70&&ph.same,'Als 4. Übung: Vergleich mit dem letzten vorermüdeten Mal (70 kg)');
   ok(/vorermüdet/.test(await page.textContent('#exList .ex:nth-child(4) .fatb')),'Hinweis „vorermüdet“ mit Anzahl Sätze');
   // Fortschritt
   const r=await page.evaluate(()=>{const R=groupProgress(4),b=R.list.find(x=>x.g==='brust'),X=b.ex['Bankdrücken (Langhantel)'];
     return {fresh:!!X.fresh.cur,fat:!!X.fat.cur,adj:X.fat.cur.adj,raw:X.fat.cur.sc,rate:fatRate().rate}});
   ok(r.fresh&&r.fat,'Fortschritt: Bankdrücken getrennt nach frisch und vorermüdet');
   ok(r.adj>r.raw,'Vorermüdeter Satz wird auf frisch hochgerechnet ('+Math.round(r.raw)+' → '+Math.round(r.adj)+' kg)');
   ok(Math.abs(r.rate-0.015)<1e-9,'Ohne genug eigene Vergleiche: Standard 1,5 % pro Satz');
   ok(await page.evaluate(()=>{fatCache=null;const t=[0,1,2].map(i=>({date:'2026-10-0'+(i+1),exercises:[{name:'Rudern',sets:[{kg:60,reps:10}]}]})).concat([0,1,2].map(i=>({date:'2026-10-0'+(i+4),exercises:[{name:'Latzug breit',sets:[{kg:50,reps:10},{kg:50,reps:10},{kg:50,reps:10},{kg:50,reps:10}]},{name:'Rudern',sets:[{kg:54,reps:10}]}]})));
     const keep=S.sessions;S.sessions=keep.concat(t);const f=fatRate();S.sessions=keep;fatCache=null;return f.own&&f.n===4&&f.rate>0.02&&f.rate<0.026}),'Mit eigenen Daten gelernt (z. B. 10 % weniger nach 4 Sätzen ≈ 2,5 % pro Satz)');
   await page.evaluate(()=>{$('gpCard').open=true;gp.open.add('brust');renderProgress()});await page.waitForTimeout(200);
   const gt=await page.textContent('#gpBody');ok(/frisch:/.test(gt)&&/vorermüdet:/.test(gt)&&/Frischwert/.test(gt),'Anzeige: frisch / vorermüdet / Frischwert');
   {const o=await overflow(page);ok(o<=0,'Ohne Überlauf ('+o+'px)')}
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Heute essen: Zeitplan nach Trainingszeit, Tipps, Loading');
  {const {page,ctx,errs}=await newPage(browser,{time:'2026-11-24T13:00:00+01:00'});await seed(page,{sched:{gym:[1],run:[3]}});
   await page.evaluate(async()=>{await db.collection('meals').add({date:'2026-11-24',meal:'Mittag',name:'Hähnchen',kcal:400,p:20,c:40,f:8})});await page.waitForTimeout(300);
   await tab(page,'food');
   ok(await page.isVisible('#eatPlan'),'Karte „Heute essen“ auf der Essen-Seite');
   ok(await page.evaluate(()=>$('diaryCard').nextElementSibling.id==='eatPlan'),'… direkt unter dem Tagebuch');
   let t=await page.textContent('#epBody');
   ok(/Gym-Tag · Krafttraining ca\. 17 Uhr/.test(t),'Gym-Tag, Standard 17 Uhr');
   ok(/Snack vor dem Training/.test(t)&&/Abendessen \(nach dem Training\)/.test(t),'Snack vorher, Abendessen danach');
   ok(/Vor dem Schlafen/.test(t)&&/Magerquark/.test(t),'Eiweiß vor dem Schlafen');
   ok(/eingetragen 20 g Eiweiß – 15 g fehlen/.test(t),'Fortschritt pro Mahlzeit (Mittag 20/35 g)');
   ok(/gut belegt/.test(t)&&/Koffein: ca\. 3 mg pro kg \(≈ 250 mg/.test(t),'Tipps mit Evidenz und Koffein nach Gewicht (83 kg ≈ 250 mg)');
   ok(await page.evaluate(()=>[...document.querySelectorAll('#epBody details.ep-tip')].every(d=>!d.open)),'Tipps sind zugeklappt');
   ok(await page.getAttribute('#epBody [data-tat="17"]','aria-pressed')==='true','Chip 17 Uhr aktiv');
   // Uhrzeit für den Tag ändern: morgens
   await page.click('#epBody [data-tat="7"]');await page.waitForTimeout(300);
   ok((await daily(page,'2026-11-24')).trainAt===7,'daily.trainAt = 7 gespeichert');
   t=await page.textContent('#epBody');
   ok(/Krafttraining ca\. 7 Uhr/.test(t)&&/Frühstück \(nach dem Training\)/.test(t)&&/Vorher \(optional\)/.test(t)==false&&/^((?!Snack vor dem Training).)*$/s.test(t),'Morgens: Frühstück danach, kein Snack-vorher');
   await page.click('#epBody [data-tat="7"]');await page.waitForTimeout(300);
   ok((await daily(page,'2026-11-24')).trainAt==null,'Nochmal tippen: zurück auf Standard');
   // Lauftag morgens (Do), Standard Lauf 7 Uhr
   await page.evaluate(()=>{$('fDate').value='2026-11-26';renderFood()});await page.waitForTimeout(150);
   t=await page.textContent('#epBody');
   ok(/Lauftag · Lauf/.test(t)&&/ca\. 7 Uhr/.test(t)&&/Frühstück \(nach dem Lauf\)/.test(t),'Lauftag: Standard morgens, Frühstück danach');
   ok(/Vorher/.test(t)&&/Kohlenhydrate/.test(t),'Vorher-Hinweis mit Kohlenhydraten');
   // Standardzeit Laufen auf 17 Uhr
   await page.evaluate(()=>$('eatPlan').querySelector('details.more').open=true);await page.selectOption('#epRun','17');await page.waitForTimeout(300);
   ok(await page.evaluate(()=>CFG.trainTime&&CFG.trainTime.run===17&&CFG.trainTime.gym===17),'settings.trainTime gespeichert');
   t=await page.textContent('#epBody');ok(/Snack vor dem Lauf/.test(t)&&/Abendessen \(nach dem Lauf\)/.test(t),'17 Uhr: Snack vorher mit Kohlenhydraten, Abendessen danach');
   ok(/ca\. 80 g Kohlenhydrate \(1,0 g\/kg\)/.test(t),'Kohlenhydrate vorher ≈ 1 g/kg');
   // Ruhetag
   await page.evaluate(()=>{$('fDate').value='2026-11-25';renderFood()});await page.waitForTimeout(150);
   t=await page.textContent('#epBody');ok(/Ruhetag/.test(t)&&!/Training:/.test(t),'Ruhetag ohne Uhrzeit-Chips');
   // Halbmarathon: Loading an den 2 Tagen davor, Defizit pausiert
   const L=await page.evaluate(()=>{const a=targetFor('2026-11-25');CFG.race={date:'2026-11-27',goal:7200};cache&&invalidate();const b=targetFor('2026-11-25'),c=targetFor('2026-11-24'),kg=b.kg;
     const r={load:b.load,cKg:b.c/kg,def:b.def,more:b.total>a.total,prevNo:!c.load};renderFood();return r});
   ok(L.load&&L.cKg>=7.9&&L.def===0&&L.more&&L.prevNo,'Loading 2 Tage vorher: ≥ 8 g/kg Kohlenhydrate, kein Defizit ('+L.cKg.toFixed(1)+' g/kg)');
   t=await page.textContent('#epBody');ok(/Kohlenhydrat-Loading/.test(t)&&/Halbmarathon in 2 Tagen/.test(t),'Hinweis Halbmarathon in 2 Tagen');
   await page.evaluate(()=>{CFG.race=null;invalidate();renderFood()});
   {const o=await overflow(page);ok(o<=0,'Ohne Überlauf ('+o+'px)')}
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Schritte: Ziel vorab mit 10.000, nach Eintrag angepasst');
  {const {page,ctx,errs}=await newPage(browser,{time:'2026-11-24T20:00:00+01:00'});await seed(page,{activity:1.3});
   await tab(page,'dash');
   const T0k=await page.evaluate(()=>targetFor(today()).total);
   let t=await page.textContent('#stKcal');ok(/vorab mit 10\.000 Schritten/.test(t)&&t.includes(f0s0(T0k)),'Ohne Eintrag: Ziel vorab mit 10.000 Schritten ('+t.trim()+')');
   await page.fill('#stIn','15000');await page.click('#stSave');await page.waitForTimeout(400);
   const T1k=await page.evaluate(()=>targetFor(today()).total);
   ok(T1k>T0k,'15.000 Schritte erhöhen das Ziel ('+T0k+' → '+T1k+')');
   t=await page.textContent('#stKcal');ok(/mit deinen 15\.000 Schritten angepasst/.test(t)&&/\+\d+ kcal gegenüber 10\.000/.test(t),'Anzeige angepasst: '+t.trim());
   ok(await page.evaluate(()=>[...document.querySelectorAll('.toast')].some(x=>/Kalorienziel .* → .* kcal/.test(x.textContent))),'Hinweis zeigt Ziel vorher → nachher');
   await page.fill('#stIn','4000');await page.click('#stSave');await page.waitForTimeout(400);
   ok(await page.evaluate(k=>targetFor(today()).total<k,T0k),'4.000 Schritte senken das Ziel unter den Vorab-Wert');
   await tab(page,'food');ok(/mit 4\.000 Schritten angepasst/.test(await page.textContent('#fTarget')),'Essen-Seite: „mit 4.000 Schritten angepasst“');
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('Schmal (320 px)');
  {const {page,ctx,errs}=await newPage(browser,{time:T0,width:320});await seed(page);await tab(page,'dash');
   {const o=await overflow(page);ok(o<=0,'Startseite bei 320 px ohne Überlauf ('+o+'px)')}
   await pickOpen(page);await page.click('#wpEd [data-pk-type="gym"]');await page.waitForTimeout(300);await page.click('#wpEd [data-pk-type="run"]');await page.waitForTimeout(300);
   {const o=await overflow(page);ok(o<=0,'Wochenplanung bei 320 px ohne Überlauf ('+o+'px)')}
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('v89 · Prüfung');
  {const {page,ctx,errs}=await newPage(browser,{time:T0,width:320});
   await page.evaluate(async()=>{await db.doc('settings/main').set({start:'2026-11-03',height:184,age:31,sched:{gym:[],run:[]}})});await page.waitForTimeout(400);
   await tab(page,'food');ok((await page.textContent('#fBasis')).includes('angenommen – trag dein Gewicht'),'Ohne Gewicht: Hinweis „angenommen“');
   ok(await page.evaluate(()=>{const e=document.querySelector('.kcaleq'),c=e.closest('.kcalbox').getBoundingClientRect();return [...e.children].every(x=>{const r=x.getBoundingClientRect();return r.width>0&&r.right<=c.right+0.5})}),'320 px: kcal-Rechnung inkl. Minus passt in die Box');
   await tab(page,'run');ok(await page.evaluate(()=>{const t=[...document.querySelectorAll('#v-run .tiles>.tile')].filter(x=>x.offsetParent);return t.length===2&&Math.abs(t[0].getBoundingClientRect().top-t[1].getBoundingClientRect().top)<1}),'Lauf: Wochen-km und 5-km-Test nebeneinander');
   await page.evaluate(async()=>{await db.doc('settings/main').set({start:'2026-10-01',height:184,age:31,goal:'cut',deficit:400,sched:{gym:[],run:[]}});
     for(let i=1;i<=14;i++){const d=new Date('2026-11-24T12:00:00');d.setDate(d.getDate()-i);const ds=d.toISOString().slice(0,10);await db.collection('body').doc(ds).set({date:ds,kg:84-(14-i)*0.1});await db.collection('meals').add({date:ds,meal:'Mittagessen',name:'X',kcal:1800,p:120,c:200,f:60})}});
   await page.waitForTimeout(500);await tab(page,'body');
   ok(/unter deinem Ziel/.test(await page.textContent('#adCard')),'kcal-Ziel prüfen: Hinweis, wenn deutlich unter dem Ziel gegessen wird');
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('v90 · Muskelkarte, Anleitung, kleine Handys');
  {const {page,ctx,errs}=await newPage(browser,{time:T0,width:320});await seed(page,{sched:{gym:[0,1,2,3,4,5,6],run:[]}});await tab(page,'gym');
   ok(await page.evaluate(()=>[...EXI.keys()].every(n=>musclesOf(n).p.length>0)),'Jede Übung hat Hauptmuskeln');
   ok(await page.evaluate(()=>{const a=musclesOf('Kreuzheben'),b=musclesOf('Beinstrecker'),c=musclesOf('Butterfly');return a.p.includes('lower-back')&&b.p.join()==='quadriceps'&&c.p.join()==='chest'&&c.s.includes('deltoids')}),'Zuordnung: Kreuzheben → unterer Rücken, Beinstrecker → Quadrizeps, Butterfly → Brust (+ Schultern)');
   await page.click('#exList [data-exinfo="0"]');await page.waitForTimeout(300);
   const n0=await page.evaluate(()=>draft[0].name);
   ok(await page.isVisible('#exiSheet')&&(await page.textContent('#exiTitle'))===n0,'Info öffnet sich mit dem Übungsnamen');
   ok(await page.evaluate(()=>document.querySelectorAll('#exiBody svg.bmap').length===2&&[...document.querySelectorAll('#exiBody svg.bmap path')].some(p=>p.getAttribute('fill')==='var(--accent)')),'Muskelkarte vorne und hinten, Hauptmuskeln markiert');
   const href=await page.getAttribute('#exiVid','href');ok(href.startsWith('https://www.youtube.com/results?search_query=')&&decodeURIComponent(href).includes(n0)&&(await page.getAttribute('#exiVid','target'))==='_blank','„Anleitung ansehen“ → YouTube-Suche im neuen Fenster');
   {const o=await overflow(page);ok(o<=0,'Info-Fenster bei 320 px ohne Überlauf ('+o+'px)')}
   await page.keyboard.press('Escape');await page.waitForTimeout(200);ok(!(await page.isVisible('#exiSheet')),'Esc schließt das Info-Fenster');
   await page.click('[data-orb="pe"]');await page.waitForTimeout(450);
   ok(await page.evaluate(()=>[...document.querySelectorAll('#peRows .pb button')].every(b=>{const r=b.getBoundingClientRect();return r.width>=36&&r.height>=36})),'Plan anpassen: ↑ ↓ ✕ mind. 36 px groß');
   await tab(page,'food');ok(await page.isVisible('.macros .sh')&&!(await page.isVisible('.macros .lg')),'320 px: Kohlenhydrate als „KH“');
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('v91 · Essen per Sprache');
  {const {page,ctx,errs}=await newPage(browser,{time:'2026-11-24T19:00:00+01:00',width:320});await seed(page);
   await page.evaluate(async()=>{await db.collection('meals').add({date:'2026-11-23',meal:'Frühstück',name:'Skyr-Bowl',kcal:420,p:35,c:45,f:8,items:[{n:'Skyr',g:250,k:150,p:27,c:10,f:1}]});
     await db.collection('meals').add({date:'2026-11-23',meal:'Frühstück',name:'Kaffee',kcal:30,p:2,c:3,f:1});await db.collection('meals').add({date:'2026-11-23',meal:'Snack 2',name:'Quark',kcal:180,p:25,c:8,f:4})});
   await page.waitForTimeout(300);await tab(page,'food');
   ok(await page.isVisible('#vcOpen'),'Tagebuch: Knopf „Per Sprache eintragen“');
   await page.click('#vcOpen');await page.waitForTimeout(200);ok(await page.isVisible('#vcSheet'),'Sprach-Fenster öffnet sich');
   await page.fill('#vcText','Das gleiche Frühstück wie gestern. Mittags Döner ca. 700 kcal');await page.click('#vcGo');await page.waitForTimeout(300);
   let n=await page.$$eval('#vcRes .vclist li',x=>x.length);ok(n===3,'Ohne Claude: Frühstück von gestern (2 Einträge) + Döner erkannt ('+n+')');
   ok(/1\.150 kcal/.test(await page.textContent('#vcRes')),'Vorschau-Summe 1.150 kcal');
   {const o=await overflow(page);ok(o<=0,'Sprach-Fenster bei 320 px ohne Überlauf ('+o+'px)')}
   await page.click('#vcSave');await page.waitForTimeout(400);
   const M=await page.evaluate(()=>[...window.__store.meals.values()].filter(m=>m.date==='2026-11-24'));
   ok(M.length===3&&M.filter(m=>m.meal==='Frühstück').length===2&&M.some(m=>m.meal==='Mittag'&&m.kcal===700)&&M.some(m=>m.name==='Skyr-Bowl'&&Array.isArray(m.items)),'Gespeichert: 2× Frühstück (mit Zutaten) + Döner 700 kcal mittags');
   ok(!(await page.isVisible('#vcSheet'))&&/3 eingetragen/.test(await page.textContent('#toastT')),'Fenster zu, Meldung „3 eingetragen“');
   await page.click('#toastUndo');await page.waitForTimeout(400);
   ok(await page.evaluate(()=>[...window.__store.meals.values()].filter(m=>m.date==='2026-11-24').length===0),'Rückgängig entfernt alle 3');
   // mit Claude (simuliert)
   await page.evaluate(()=>{window.__vcP=null;VC_S={json:async p=>{window.__vcP=p;return {date:'2026-11-24',items:[{type:'copy',fromDate:'2026-11-23',fromMeal:'Snack 2',meal:'Snack 2',plan:true},{type:'food',meal:'Abend',name:'Lachs mit Reis',kcal:650,p:40,c:60,f:25,plan:true},{type:'food',meal:'Abend',name:'Unsinn',kcal:99999,plan:false}],note:''}}}});
   await page.click('#vcOpen');await page.waitForTimeout(200);await page.fill('#vcText','Heute Abend plane ich Lachs mit Reis und danach den gleichen Snack wie gestern');await page.click('#vcGo');await page.waitForTimeout(300);
   ok(await page.evaluate(()=>/Skyr-Bowl/.test(window.__vcP)&&/Lachs mit Reis/.test(window.__vcP)&&/2026-11-24/.test(window.__vcP)),'Claude bekommt Notiz, Datum und letzte Einträge');
   n=await page.$$eval('#vcRes .vclist li',x=>x.length);ok(n===2,'Unplausible Werte (99.999 kcal) werden verworfen ('+n+' Zeilen)');
   ok(await page.getAttribute('#vcRes [data-vcplan="1"]','aria-pressed')==='true','„Werde essen“ → als geplant markiert');
   await page.selectOption('#vcRes [data-vcmeal="1"]','Mittag');await page.click('#vcSave');await page.waitForTimeout(400);
   const pm=await page.evaluate(()=>planMealsOf('2026-11-24'));
   ok(pm.length===2&&pm.some(x=>x.name==='Quark'&&x.meal==='Snack 2')&&pm.some(x=>x.name==='Lachs mit Reis'&&x.meal==='Mittag'&&x.kcal===650),'Geplant (planMeals): Quark + Lachs, Mahlzeit änderbar');
   ok(await page.evaluate(()=>[...window.__store.meals.values()].filter(m=>m.date==='2026-11-24').length===0),'Geplantes landet nicht im Tagebuch');
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('v94 · Startseite „Gold weich“');
  for(const w of [390,320]){const {page,ctx,errs}=await newPage(browser,{time:T0,width:w});await seed(page,{activity:1.3,sched:{gym:[],run:[]}});
   await page.evaluate(async d=>{await db.doc('daily/'+d).set({date:d,steps:9400});await db.collection('meals').doc('m1').set({date:d,meal:'Frühstück',name:'Hafer',kcal:500,p:30,c:60,f:10})},D0);await page.waitForTimeout(400);await tab(page,'dash');
   const T=await page.evaluate(d=>{invalidate();return targetFor(d)},D0);
   ok((await page.textContent('#todayCard .trc b')).replace(/\D/g,'')===String(T.total-500),w+' px: Ring zeigt übrige kcal ('+(T.total-500)+')');
   ok(await page.$$eval('#todayCard .tmac',x=>x.length)===3,'Makros als 3 Pillen');
   ok(await page.$$eval('#todayCard .tmac',x=>new Set(x.map(e=>Math.round(e.getBoundingClientRect().top))).size===1),'Makro-Pillen in einer Zeile');
   const rows=await page.$$eval('#todayCard .trow',x=>x.map(e=>e.dataset.go));ok(rows.join()==='steps,gym,food,body','Zeilen: Schritte, Training, Essen, Gewicht ('+rows+')');
   ok(/9\.400/.test(await page.textContent('#todayCard .trow[data-go="steps"]')),'Schritte-Zeile zeigt 9.400');
   {const o=await overflow(page);ok(o<=0,'Startseite ohne Überlauf ('+o+'px)')}
   const nb=await page.$eval('nav.tabs',e=>{const r=e.getBoundingClientRect();return {l:r.left,b:innerHeight-r.bottom,rad:parseFloat(getComputedStyle(e).borderTopLeftRadius)}});ok(nb.l>=8&&nb.b>=8&&nb.rad>=24,'Tab-Leiste schwebt, rund');
   if(w===390){await page.click('#todayCard .trow[data-go="steps"]');await page.waitForTimeout(600);ok(await page.evaluate(()=>document.activeElement&&document.activeElement.id==='stIn'),'Tipp auf Schritte: Eingabefeld fokussiert');
    await page.click('#todayCard .trow[data-go="food"]');await page.waitForTimeout(300);ok(await page.isVisible('#v-food'),'Tipp auf Gegessen: Essen-Tab');
    await tab(page,'dash');await page.evaluate(async d=>{await db.collection('meals').doc('m2').set({date:d,meal:'Mittag',name:'Pizza',kcal:3000,p:0,c:0,f:0})},D0);await page.waitForTimeout(400);
    ok(/Drüber/.test(await page.textContent('#todayCard .trc')),'Über dem Ziel: „Drüber“');}
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  console.log('v92 · Schritte ohne Doppelzählung, Training ohne Übungen');
  {const {page,ctx,errs}=await newPage(browser,{time:'2026-11-24T18:00:00+01:00',width:320});await seed(page,{activity:1.5,sched:{gym:[1],run:[]}});
   const T=d=>page.evaluate(d=>{invalidate();const t=targetFor(d);return {...t}},d||D0);
   await page.evaluate(async d=>{await db.doc('daily/'+d).set({date:d,steps:15000})},D0);await page.waitForTimeout(300);
   let t=await T();ok(t.stepBase>=17000&&t.stepK===Math.round((15000-t.stepBase)*83*0.00035)&&t.stepK<0,'Faktor 1,5 enthält schon ca. '+t.stepBase+' Schritte: 15.000 Schritte → '+t.stepK+' kcal (kein doppelter Zuschlag)');
   {const a=t.total;await page.evaluate(async d=>{await db.doc('daily/'+d).set({date:d,steps:18000})},D0);await page.waitForTimeout(300);
    const b=(await T());ok(b.total-a>=80&&b.stepK-t.stepK===Math.round((18000-t.stepBase)*83*0.00035)-t.stepK,'15.000 → 18.000 Schritte: Ziel steigt '+a+' → '+b.total+' kcal');
    await page.evaluate(async d=>{await db.doc('daily/'+d).set({date:d,steps:15200})},D0);await page.waitForTimeout(300);
    ok((await T()).total!==a,'Auch 200 Schritte mehr ändern das Ziel (auf 10 kcal gerundet)');
    await page.evaluate(async d=>{await db.doc('daily/'+d).set({date:d,steps:15000})},D0);await page.waitForTimeout(300);
    await page.fill('#stIn','18000');await page.click('#stSave');await page.waitForTimeout(400);
    ok(/→/.test(await page.textContent('#toastT')),'Toast nach Schritt-Eingabe zeigt neues Ziel: '+(await page.textContent('#toastT')));
    await page.evaluate(async d=>{await db.doc('daily/'+d).set({date:d,steps:15000})},D0);await page.waitForTimeout(300);}
   ok(await page.evaluate(()=>/Faktor 1,3 genauer/.test(document.getElementById('stInfo').textContent)),'Schritte-Karte erklärt, dass Faktor 1,5 die Schritte schon enthält');
   await page.evaluate(async()=>{await db.doc('settings/main').set({start:'2026-11-03',height:184,age:31,activity:1.3,sched:{gym:[1],run:[]}})});await page.waitForTimeout(300);
   t=await T();ok(t.stepBase===5000&&t.stepK===Math.round((15000-5000)*83*0.00035),'Faktor 1,3: Schritte über 5.000 zählen, 0,35 kcal/kg je 1.000 (+'+t.stepK+' kcal)');
   await page.evaluate(async d=>{await db.doc('daily/'+d).set({date:d,steps:15000,pick:{run:6}})},D0);await page.waitForTimeout(300);
   t=await T();ok(t.km===6&&t.stepRun===6900&&t.stepK===Math.round((15000-6900-5000)*83*0.00035),'Geplanter Lauf (noch nicht eingetragen): Laufschritte trotzdem abgezogen, nichts doppelt');
   await page.evaluate(async d=>{await db.doc('daily/'+d).set({date:d})},D0);await page.waitForTimeout(300);
   const g0=await T();ok(g0.gymK===250,'Gym geplant: 250 kcal');
   await tab(page,'gym');ok(await page.isVisible('#woCard'),'Gym-Tab: „Training ohne Übungen“');
   await page.click('#woFold summary');await page.waitForTimeout(150);
   ok(await page.$$eval('#woType option',o=>o.length)>=12,'Viele Trainingsarten wählbar');
   await page.selectOption('#woType','hyrox');await page.fill('#woMin','60');await page.dispatchEvent('#woMin','input');
   const est=await page.textContent('#woEst'),exp=Math.round((8-1.3)*83);ok(est.replace(/\D/g,'')===String(exp),'HYROX 60 Min: '+est.trim()+' = (8 MET − 1,3) × 83 kg');
   ok(/ersetzt die geplante Gym-Einheit/.test(await page.textContent('#woEstSub')),'Hinweis: ersetzt die geplante Gym-Einheit');
   await page.click('#woSave');await page.waitForTimeout(400);
   let dl=await daily(page,D0);ok(Array.isArray(dl.workouts)&&dl.workouts[0].t==='hyrox'&&dl.workouts[0].min===60&&dl.workouts[0].i===2,'Gespeichert in daily.workouts (Art, Dauer, Intensität)');
   t=await T();ok(t.gymK===0&&t.woK===exp&&Math.abs(t.total-g0.total-(exp-250))<=50&&/HYROX/.test(t.src),'Ziel: HYROX statt geplantem Gym ('+g0.total+' → '+t.total+')');
   ok(/HYROX/.test(await page.textContent('#woList'))&&/HYROX/.test(await page.textContent('#woSum')),'Liste und Kopfzeile zeigen das Training');
   await page.click('#woFold summary');await page.waitForTimeout(150);await page.selectOption('#woType','swim');await page.fill('#woMin','45');await page.click('[data-woi="3"]');await page.fill('#woKcal','520');await page.dispatchEvent('#woKcal','input');await page.click('#woSave');await page.waitForTimeout(400);
   dl=await daily(page,D0);t=await T();const kg=83,sw=Math.round(520-45*1.3*kg/60);
   ok(dl.workouts.length===2&&dl.workouts[1].kcal===520&&dl.workouts[1].i===3&&t.woK===exp+sw,'Mit Uhr-kcal: 520 − Alltag in 45 Min = '+sw+' netto');
   await page.click('#woFold summary');await page.waitForTimeout(150);await page.fill('#woMin','2');await page.click('#woSave');await page.waitForTimeout(200);
   ok((await daily(page,D0)).workouts.length===2&&/5 bis 600/.test(await page.textContent('#toastT')),'2 Minuten abgelehnt');
   await page.fill('#woMin','60');await page.selectOption('#woType','kraft');
   await page.fill('#woDate','2026-11-25');await page.click('#woSave');await page.waitForTimeout(400);
   ok(await page.evaluate(()=>{invalidate();const t=targetFor('2026-11-25');return t.woK>0&&/Krafttraining 60 Min.*\(geplant\)/.test(t.src)}),'Für morgen planbar: Krafttraining zählt im Ziel von morgen');
   {const o=await overflow(page);ok(o<=0,'Gym-Tab mit Trainings bei 320 px ohne Überlauf ('+o+'px)')}
   await page.click('#woList [data-wo-del="2026-11-24|0"]');await page.waitForTimeout(400);
   ok((await daily(page,D0)).workouts.length===1,'✕ löscht ein Training');await page.click('#toastUndo');await page.waitForTimeout(400);
   ok((await daily(page,D0)).workouts.length===2,'… Rückgängig stellt es wieder her');
   ok(await page.evaluate(()=>weekUnits().done>=2),'Trainings zählen als erledigte Einheiten der Woche');
   ok(errs.length===0,'Keine JS-Fehler '+errs.join(' | '));await ctx.close();}

  await browser.close();done();
})();
function f0s0(v){return Math.round(v).toLocaleString('de-DE')}
function f0s(v){return Math.round(v).toLocaleString('de-DE')}
