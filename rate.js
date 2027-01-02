(function(){
  const LW=398, LH=224;               // ゲームの画面の大きさ（canvas 1592x896 の 1/4）
  const cv=document.getElementById('c');
  const btn=document.getElementById('rate-btn');
  const view=document.getElementById('rate-view');
  const list=document.getElementById('rate-items');
  const ttl=document.getElementById('rate-title');
  const backBtn=document.getElementById('rate-back');

  function _clearStaleBootOverlays(){
    try{
      const pt=document.getElementById('pre-tap-ov');
      if(pt&&(pt.classList.contains('hide')||window.__orePreTapped)){pt.style.pointerEvents='none';pt.remove();}
      const ts=document.getElementById('tap-start');
      if(ts&&ts.classList.contains('fc-out')){ts.style.pointerEvents='none';}
      const sp=document.getElementById('fc-logo-splash');
      if(sp&&!sp.classList.contains('show')){sp.style.pointerEvents='none';}
      const cr=document.getElementById('fc-credits');
      if(cr&&!cr.classList.contains('show')){cr.style.pointerEvents='none';}
    }catch(e){}
  }
  function place(){
    if(typeof st!=='undefined'&&st==='title')_clearStaleBootOverlays();
    const cmtOv=document.getElementById('ingame-cmt-ov');
    const sumOv=document.getElementById('rate-sum-ov');
    const ts=document.getElementById('tap-start');
    const tsGone=!ts||ts.classList.contains('fc-out');
    const show=(typeof st!=='undefined'&&st==='title'&&!setOpen&&!MANUAL_OPEN&&!NEWS_OPEN&&view.style.display!=='block'&&!cmtOv&&!sumOv&&tsGone);
    if(!show){btn.style.display='none';return}
    const r=cv.getBoundingClientRect();
    const _vw=(typeof VW!=='undefined'&&VW)?VW:LW;
    const _vh=(typeof VH!=='undefined'&&VH)?VH:LH;
    const _ox=(_vw-256)/2;
    const sx=r.width/_vw, sy=r.height/_vh;
    btn.style.display='block';
    btn.style.zIndex='9200';
    btn.style.pointerEvents='auto';
    btn.style.left=(r.left+(_ox+150)*sx)+'px';
    btn.style.top=(r.top+140*sy)+'px';
    btn.style.width=(96*sx)+'px';
    btn.style.height=(20*sy)+'px';
    btn.style.opacity='1';
    btn.style.color='transparent';
    btn.style.background='rgba(0,0,0,0.004)';
    btn.style.touchAction='manipulation';
    btn.style.border='0';
    btn.style.padding='0';
    btn.style.cursor='pointer';
  }

  function waitThenRender(){
    if(RT.busy){setTimeout(waitThenRender,300);return}
    renderList();
  }

  function postReply(item,text,btnEl){
    const t=text.replace(/☆/g,'').trim();
    if(!t)return;
    btnEl.disabled=true;
    ghFetch('https://api.github.com/repos/'+GH_OWNER+'/'+GH_REPO+'/issues/'+GH_ISSUE+'/comments',{
      method:'POST',headers:ghHeaders(true),
      body:JSON.stringify({body:'[REPLY:'+item.id+']\nプレイヤー: '+t})
    }).then(r=>{if(!r.ok)throw new Error(r.status);rtFetch();setTimeout(waitThenRender,400)})
      .catch(()=>{alert('返信を送信できませんでした');btnEl.disabled=false});
  }

  function postNew(stars,text,btnEl){
    btnEl.disabled=true;
    if(/"grid"\s*:/.test(text))statInc('code');
    ghPost(stars,text.replace(/☆/g,'').trim()).then(id=>{
      if(!id){alert('投稿できませんでした');btnEl.disabled=false;return}
      rtFetch();setTimeout(waitThenRender,400);
    });
  }

  function fmtRowDate(iso){
    if(!iso)return '';
    const d=new Date(iso);
    if(isNaN(d))return '';
    const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(d);
    const g=t=>(parts.find(x=>x.type===t)||{}).value||'';
    return g('year')+'/'+g('month')+'/'+g('day')+'/'+g('weekday')+'/'+g('hour')+':'+g('minute')+'/'+g('second');
  }
  function mkHr(){const h=document.createElement('div');h.style.cssText='border-top:1px solid #888;margin:6px 0';return h}

  function renderList(){
    ttl.textContent='評価一覧（'+RT.items.length+'件）';
    list.innerHTML='';

    // 新規投稿
    const nb=document.createElement('div');
    nb.style.cssText='border:1px solid #ffd84a;border-radius:8px;padding:10px;margin-bottom:12px';
    const nh=document.createElement('div');nh.textContent='新しく投稿する';nh.style.cssText='color:#ffd84a;font-weight:bold;margin-bottom:6px';
    const stars=document.createElement('div');stars.style.cssText='margin-bottom:6px';
    let pick=5;
    for(let n=1;n<=5;n++){
      const b=document.createElement('button');b.type='button';b.textContent='☆'+n;
      b.style.cssText='margin-right:4px;font:bold 13px sans-serif;padding:4px 6px;'+(n===pick?'background:#ffd84a;color:#111;':'');
      b.addEventListener('click',()=>{pick=n;[...stars.children].forEach((x,i)=>{x.style.background=(i+1===pick)?'#ffd84a':'';x.style.color=(i+1===pick)?'#111':''})});
      stars.appendChild(b);
    }
    const nt=document.createElement('textarea');nt.placeholder='自由回答（任意）';nt.maxLength=200;
    nt.style.cssText='width:100%;box-sizing:border-box;min-height:50px;font:14px sans-serif;background:#111;color:#fff;border:1px solid #666;padding:6px';
    const ns=document.createElement('button');ns.type='button';ns.textContent='投稿する';
    ns.style.cssText='margin-top:6px;font:bold 13px sans-serif;padding:6px 14px';
    ns.addEventListener('click',()=>postNew(pick,nt.value,ns));
    nb.append(nh,stars,nt,ns);
    list.appendChild(nb);

    if(!RT.items.length){const e=document.createElement('div');e.textContent='評価はまだありません';list.appendChild(e);return}

    RT.items.slice().reverse().forEach(it=>{
      const row=document.createElement('div');
      row.style.cssText='border-bottom:1px solid #444;padding:8px 0';

      const head=document.createElement('div');
      head.style.cssText='font-weight:bold;color:#fff;word-break:break-all';
      head.textContent=(it.n||'（名前なし）')+' ';
      const stars=document.createElement('span');
      stars.style.cssText='color:#ffd84a';
      const sc=Math.max(0,Math.min(5,+it.s||0));
      stars.textContent='★'.repeat(sc)+'☆'.repeat(5-sc);
      head.appendChild(stars);

      const body=document.createElement('div');
      body.style.cssText='margin-top:2px;white-space:pre-wrap;word-break:break-word';
      body.textContent=it.t||'詳細なし。';

      const date=document.createElement('div');
      date.style.cssText='font-size:12px;color:#aaa';
      date.textContent=fmtRowDate(it.d);

      row.append(head,mkHr(),body,mkHr(),date);

      ((/** @type {any} */ (window)).RT?.replies?.[it.id]||[]).forEach(rp=>{
        const q=document.createElement('div');
        q.style.cssText='margin:8px 0 0 12px;padding-left:8px;border-left:3px solid #4aa3ff;color:#bfe0ff;white-space:pre-wrap';
        q.textContent=rp.t+'\n'+fmtRowDate(rp.d);
        row.appendChild(q);
      });

      const rb=document.createElement('div');rb.style.cssText='margin-top:6px';
      const rt=document.createElement('textarea');rt.placeholder='返信を書く';rt.maxLength=200;
      rt.style.cssText='width:100%;box-sizing:border-box;min-height:40px;font:13px sans-serif;background:#111;color:#fff;border:1px solid #555;padding:6px;display:none';
      const rbtn=document.createElement('button');rbtn.type='button';rbtn.textContent='返信';
      rbtn.style.cssText='font:bold 12px sans-serif;padding:4px 10px;margin-top:4px';
      rbtn.addEventListener('click',()=>{
        if(rt.style.display==='none'){rt.style.display='block';rt.focus();return}
        postReply(it,rt.value,rbtn);
      });
      rb.append(rbtn,rt);
      row.appendChild(rb);

      list.appendChild(row);
    });
    const bottomBack=document.createElement('button');
    bottomBack.type='button';bottomBack.textContent='戻る';
    bottomBack.style.cssText='font:bold 14px sans-serif;background:#000;color:#ffd84a;border:2px solid #ffd84a;padding:6px 12px;margin:12px 0';
    bottomBack.addEventListener('click',()=>{view.style.display='none'});
    list.appendChild(bottomBack);
    try{if(RT.items.length&&typeof window.oreFetchSummaryBg==='function'&&(!window.__oreSum||window.__oreSum.state==='idle'||window.__oreSum.state==='err'))window.oreFetchSummaryBg(false);}catch(e){}
  }

  function openRateView(){
    renderList();
    view.style.display='block';
    view.style.zIndex='10025';
  }
  window.openRateView=openRateView;
  function _trigRate(e){if(e){e.stopPropagation();if(e.cancelable&&e.type==='touchend')e.preventDefault();}const now=Date.now();if(window.__oreCardTapT&&now-window.__oreCardTapT<350)return;window.__oreCardTapT=now;openRateView();}
  btn.addEventListener('pointerdown',_trigRate);
  btn.addEventListener('touchend',_trigRate,{passive:false});
  btn.addEventListener('click',_trigRate);
  backBtn.addEventListener('click',()=>{view.style.display='none'});
  setInterval(place,150);
})();
;
(async function(){
  const b=document.getElementById('save-full');
  let dl=null;
  try{ if(window.claude&&claude.use) dl=await claude.use('downloads'); }catch(e){}
  if(!dl) return;
  b.style.display='block';
  b.addEventListener('click', async()=>{
    const clone=document.documentElement.cloneNode(true);
    ['save-full','save-script','rate-view','rate-btn','ed-export-box'].forEach(id=>{const el=clone.querySelector('#'+id);if(el)el.remove()});
    const html='<!DOCTYPE html>\n'+clone.outerHTML;
    try{
      await dl.save({filename:'しずくの冒険V11_9.html', data:new Blob([html],{type:'text/html'})});
    }catch(e){
      alert('保存できませんでした');
    }
  });
})();
/* 物理キーボード検出：タッチ非対応の端末で起動時に隠し、物理キーの入力があれば隠す。左下のボタンで再表示（手動表示後は自動で隠さない） */
(function(){
  let manual=false;
  const setHide=on=>{document.body.dataset.kbhide=on?'on':'off'};
  if(!navigator.maxTouchPoints)setHide(true);
  window.addEventListener('keydown',e=>{if(!e.isTrusted||manual)return;setHide(true)},true);
  document.getElementById('pad-show').addEventListener('click',()=>{manual=true;setHide(false)});
})();
;
/* === 起動時からのFPS監視：15FPS以下でスペック不足表示／32bit時40FPS未満で16bit提案 === */
(function(){
  const FATAL_FPS_THRESHOLD=15;   // これ以下なら「スペック不足の為、読み込むことが出来ません」
  const LOW_FPS_THRESHOLD=40;     // 32bitプレイ中にこれ未満が続くと16bitモードを提案
  const SAMPLE_MS=1500;           // 計測ウィンドウ
  const BOOT_WARMUP_MS=2000;      // ページ起動直後の初回デコード待機
  const DEPTH_WARMUP_MS=3200;     // 32bit切替直後のスパイク無視
  const NEEDED_BAD_WINDOWS=2;     // 連続2回（約3秒）で判定
  const COOLDOWN_MS=120000;       // 「いいえ」後の再提案待ち（2分）

  const bootAt=performance.now();
  let lastTs=0,winStart=0,winFrames=0;
  let fatalBad=0,lowBad=0;
  let fatalShown=false,fatalIgnored=false,modalOpen=false;
  let lastDepthSeen=null,depthWarmupUntil=0,cooldownUntil=0;

  function showPerfToast(msg){
    const t=document.createElement('div');
    t.textContent=msg;
    t.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9990;background:rgba(16,24,44,.94);color:#e8f2ff;border:1px solid rgba(138,180,248,.45);border-radius:999px;padding:10px 20px;font-size:13px;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,.5);pointer-events:none;transition:opacity .25s ease';
    document.body.appendChild(t);
    setTimeout(()=>{t.style.opacity='0';setTimeout(()=>{try{t.remove()}catch(e){}},260)},2200);
  }

  function showFatalSpecError(fpsVal){
    if(fatalShown||document.getElementById('ai-spec-err'))return;
    fatalShown=true;
    const prev=document.getElementById('ai-fps-ov');
    if(prev)try{prev.remove()}catch(e){}
    const ov=document.createElement('div');
    ov.id='ai-spec-err';
    ov.style.cssText='position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;padding:20px;background:radial-gradient(circle at 50% 40%,#1d1522 0%,#0b0d14 68%,#05060a 100%);opacity:0;transition:opacity .25s ease';

    const box=document.createElement('div');
    box.className='gm-pop';
    box.style.cssText='width:min(92vw,400px);border-radius:22px;padding:24px 22px;box-sizing:border-box;text-align:center;color:#f3f4f6;font-family:system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';

    const badge=document.createElement('div');
    badge.innerHTML='<i class="gm-sparkle">✦</i>Gemini · FPS ' + Math.round(fpsVal);
    badge.style.cssText='display:inline-flex;align-items:center;margin-bottom:14px;padding:3px 11px;border-radius:999px;background:rgba(248,113,113,.14);border:1px solid rgba(248,113,113,.38);color:#fca5a5;font-size:11px;font-weight:700;letter-spacing:.04em';

    const msg=document.createElement('div');
    msg.style.cssText='font-size:17px;font-weight:700;line-height:1.55;color:#ffffff;margin-bottom:20px;text-shadow:1px 1px 0 #24182a,2px 2px 0 #160e1a,3px 3px 0 #0a060c';

    const btnRow=document.createElement('div');
    btnRow.style.cssText='display:flex;flex-direction:column;gap:10px';

    const contBtn=document.createElement('button');
    contBtn.type='button';contBtn.textContent='プレイを続けます';
    contBtn.style.cssText='width:100%;background:linear-gradient(100deg,#3b82f6 0%,#7c6ad6 58%,#c95e75 100%);color:#fff;border:0;border-radius:999px;padding:11px 18px;font-size:13.5px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(66,133,244,.35)';

    const exitBtn=document.createElement('button');
    exitBtn.type='button';exitBtn.textContent='ゲームを終了します';
    exitBtn.style.cssText='width:100%;background:#282a32;color:#e5e7eb;border:1px solid #3f4452;border-radius:999px;padding:10px 18px;font-size:13px;font-weight:600;cursor:pointer';

    let errStream=null;
    contBtn.addEventListener('click',()=>{
      if(errStream)errStream.stop();
      fatalIgnored=true;
      ov.style.opacity='0';
      setTimeout(()=>{try{ov.remove()}catch(e){}},220);
    });

    exitBtn.addEventListener('click',()=>{
      if(errStream)errStream.stop();
      try{if(typeof tmStop==='function')tmStop()}catch(e){}
      try{if(typeof mpStop==='function')mpStop()}catch(e){}
      try{window.close()}catch(e){}
      ov.textContent='';
      const endBox=document.createElement('div');
      endBox.className='gm-pop';
      endBox.style.cssText='width:min(92vw,360px);border-radius:20px;padding:24px 20px;text-align:center;color:#e5e7eb;font-family:system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
      const endMsg=document.createElement('div');
      endMsg.style.cssText='font-size:15px;font-weight:600;line-height:1.6';
      endBox.appendChild(endMsg);
      ov.appendChild(endBox);
      const bye='ゲームを終了しました。このタブを閉じてください。';
      if(typeof streamTextQueue==='function')streamTextQueue([{el:endMsg,text:bye,chars:Array.from(bye)}],{ms:16});
      else endMsg.textContent=bye;
    });

    btnRow.append(contBtn,exitBtn);
    box.append(badge,msg,btnRow);
    ov.appendChild(box);
    document.body.appendChild(ov);
    requestAnimationFrame(()=>{ov.style.opacity='1'});

    const textStr='スペック不足の為、読み込むことが出来ません';
    if(typeof streamTextQueue==='function'){
      errStream=streamTextQueue([{el:msg,text:textStr,chars:Array.from(textStr)}],{ms:18});
    }else{
      msg.textContent=textStr;
    }
  }

  function showFpsPrompt(fpsVal){
    if(fatalShown||modalOpen||document.getElementById('ai-fps-ov'))return;
    modalOpen=true;
    const ov=document.createElement('div');
    ov.id='ai-fps-ov';
    ov.style.cssText='position:fixed;inset:0;z-index:9980;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(6,10,20,.48);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);opacity:0;transition:opacity .2s ease';

    const box=document.createElement('div');
    box.className='gm-pop';
    box.style.cssText='width:min(92vw,360px);border-radius:20px;padding:18px 20px;box-sizing:border-box;color:#ececf1;font-family:system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;transform:translateY(8px) scale(.97);transition:transform .2s cubic-bezier(.22,1,.36,1)';

    const tag=document.createElement('div');
    tag.innerHTML='<i class="gm-sparkle">✦</i>Gemini · FPS ' + Math.round(fpsVal);
    tag.style.cssText='display:inline-block;margin-bottom:10px;padding:2px 9px;border-radius:999px;background:rgba(138,180,248,.16);border:1px solid rgba(138,180,248,.32);color:#a8c7fa;font-size:11px;font-weight:600';

    const q1=document.createElement('div');
    q1.style.cssText='font-size:16px;font-weight:700;color:#ffffff;margin-bottom:6px;text-shadow:1px 1px 0 #1a2034,2px 2px 0 #121726,3px 3px 0 #0a0d16';

    const q2=document.createElement('div');
    q2.style.cssText='font-size:13.5px;color:#d6d8dd;line-height:1.6;margin-bottom:16px';

    const row=document.createElement('div');
    row.style.cssText='display:flex;justify-content:flex-end;gap:10px';

    const noBtn=document.createElement('button');
    noBtn.type='button';noBtn.textContent='いいえ';
    noBtn.style.cssText='background:#2b2f3c;color:#e3e5ea;border:1px solid #3f4558;border-radius:999px;padding:9px 18px;font-size:13px;font-weight:600;cursor:pointer';

    const yesBtn=document.createElement('button');
    yesBtn.type='button';yesBtn.textContent='はい';
    yesBtn.style.cssText='background:linear-gradient(100deg,#3b82f6 0%,#6366f1 100%);color:#fff;border:0;border-radius:999px;padding:9px 22px;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(59,130,246,.38)';

    let stRef=null;
    function close(){
      if(stRef)stRef.stop();
      ov.style.opacity='0';
      box.style.transform='translateY(8px) scale(.97)';
      setTimeout(()=>{try{ov.remove()}catch(e){}modalOpen=false},200);
    }

    noBtn.addEventListener('click',()=>{
      cooldownUntil=performance.now()+COOLDOWN_MS;
      lowBad=0;
      close();
    });

    yesBtn.addEventListener('click',()=>{
      try{
        if(typeof setDepth==='function')setDepth('16',true);
      }catch(e){}
      lowBad=0;
      close();
      showPerfToast('16bitモードに変更しました');
    });

    row.append(noBtn,yesBtn);
    box.append(tag,q1,q2,row);
    ov.appendChild(box);
    document.body.appendChild(ov);
    requestAnimationFrame(()=>{ov.style.opacity='1';box.style.transform='none'});

    if(typeof streamTextQueue==='function'){
      stRef=streamTextQueue([
        {el:q1,text:'動作が重いですか？',chars:Array.from('動作が重いですか？')},
        {el:q2,text:'16bitモードを推奨します。設定を変更しますか？',chars:Array.from('16bitモードを推奨します。設定を変更しますか？')}
      ],{ms:16});
    }else{
      q1.textContent='動作が重いですか？';
      q2.textContent='16bitモードを推奨します。設定を変更しますか？';
    }
  }

  function tickFps(now){
    if(fatalShown)return;
    requestAnimationFrame(tickFps);
    const curDepth=(typeof DEPTH!=='undefined')?DEPTH:null;
    if(curDepth!==lastDepthSeen){
      lastDepthSeen=curDepth;
      lowBad=0;
      depthWarmupUntil=now+DEPTH_WARMUP_MS;
      if(curDepth==='32')cooldownUntil=0;
    }
    if(lastTs===0){lastTs=now;winStart=now;return}
    const dt=now-lastTs;lastTs=now;
    // バックグラウンドタブ復帰時の極端な空白のみ除外（15FPS判定のため上限は1000ms）
    if(dt<=0||dt>1000||document.hidden){
      winStart=now;winFrames=0;return;
    }
    if(now<bootAt+BOOT_WARMUP_MS){
      winStart=now;winFrames=0;return;
    }
    winFrames++;
    const elapsed=now-winStart;
    if(elapsed>=SAMPLE_MS){
      const fps=(winFrames*1000)/elapsed;
      winStart=now;winFrames=0;
      // 1) 起動直後から常時監視：15FPS以下ならスペック不足エラー表示
      if(!fatalIgnored&&fps<=FATAL_FPS_THRESHOLD){
        fatalBad++;
        if(fatalBad>=NEEDED_BAD_WINDOWS){
          showFatalSpecError(fps);
          return;
        }
      }else{
        fatalBad=0;
      }
      // 2) 32bitプレイ中：40FPS未満が続いたら16bit切り替えを提案
      const playing=(typeof st==='undefined')||st==='play';
      if(curDepth==='32'&&playing&&!modalOpen&&now>=depthWarmupUntil&&now>=cooldownUntil){
        if(fps<LOW_FPS_THRESHOLD){
          lowBad++;
          if(lowBad>=NEEDED_BAD_WINDOWS){
            lowBad=0;
            showFpsPrompt(fps);
          }
        }else{
          lowBad=0;
        }
      }else{
        lowBad=0;
      }
    }
  }
  requestAnimationFrame(tickFps);
})();
;
/* === ディスク画面右下：「スペックが低いデバイスの方」15秒フラッシュレート計測 === */
(function(){
  const BENCH_MS=15000;

  function addBenchButton(){
    const ov=document.getElementById('tap-start');
    if(!ov||document.getElementById('dc-lowspec-btn'))return;
    const btn=document.createElement('button');
    btn.type='button';
    btn.id='dc-lowspec-btn';
    btn.textContent='スペックが低いデバイスの方';
    btn.style.cssText='position:fixed;right:14px;bottom:14px;z-index:9560;background:rgba(18,24,42,.88);color:#cfe0ff;border:1px solid rgba(125,211,252,.42);border-radius:999px;padding:9px 14px;font-size:11px;font-weight:600;letter-spacing:.03em;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.45);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);transition:transform .12s ease,background .15s ease,filter .15s ease';
    btn.addEventListener('pointerenter',()=>{btn.style.filter='brightness(1.15)'});
    btn.addEventListener('pointerleave',()=>{btn.style.filter='none'});
    btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();runSpecBench()});
    ov.appendChild(btn);
  }

  function pickRecommend(avgFps,lateFps){
    // 後半の高負荷時の伸びも含めて判定
    const scoreFps=avgFps*0.45+lateFps*0.55;
    if(scoreFps>=50)return '32';
    if(scoreFps>=34)return '16';
    return '8';
  }

  function runSpecBench(){
    if(document.getElementById('spec-bench-ov'))return;
    const ov=document.createElement('div');
    ov.id='spec-bench-ov';
    ov.style.cssText='position:fixed;inset:0;z-index:10040;background:#070a14;display:flex;flex-direction:column;font-family:system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;color:#eef2ff';

    // 上部HUDバー
    const hud=document.createElement('div');
    hud.style.cssText='flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;background:rgba(12,18,34,.92);border-bottom:1px solid rgba(138,180,248,.28);z-index:2';
    const title=document.createElement('div');
    title.textContent='フラッシュレート計測中…';
    title.style.cssText='font-size:13px;font-weight:700;color:#93c5fd';
    const stats=document.createElement('div');
    stats.textContent='FPS: -- / 残り 15.0s';
    stats.style.cssText='font-size:12px;font-weight:600;color:#e2e8f0;font-variant-numeric:tabular-nums';
    hud.append(title,stats);

    const progWrap=document.createElement('div');
    progWrap.style.cssText='flex:none;height:5px;background:#161e34;width:100%';
    const progBar=document.createElement('div');
    progBar.style.cssText='height:100%;width:0%;background:linear-gradient(90deg,#38bdf8,#818cf8,#f472b6);transition:width .08s linear';
    progWrap.appendChild(progBar);

    const cv=document.createElement('canvas');
    cv.id='spec-bench-cv';
    cv.style.cssText='flex:1;width:100%;height:100%;display:block';

    ov.append(hud,progWrap,cv);
    document.body.appendChild(ov);

    const dpr=Math.min(window.devicePixelRatio||1,2);
    let W=0,H=0,cols=1,rows=1,cell=36;
    function resize(){
      const r=cv.getBoundingClientRect();
      W=Math.max(1,Math.floor(r.width));
      H=Math.max(1,Math.floor(r.height));
      cv.width=Math.floor(W*dpr);
      cv.height=Math.floor(H*dpr);
      cell=Math.max(28,Math.min(48,Math.floor(W/10)));
      cols=Math.max(1,Math.floor(W/cell));
      rows=Math.max(1,Math.floor(H/cell));
    }
    resize();
    const ctx=cv.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0);

    // 表示に使うゲーム内画像（優先：Shizuku顔アイコン → ?ブロック → 代替チップ）

    let cursor=0,totalDrawn=0,frames=0,lateFrames=0,lateTime=0,lastPipTs=0;
    try{if(typeof tmStop==='function')tmStop()}catch(e){}
    let startTs=performance.now(),lastTs=startTs,rafId=0,done=false;
    let fpsAcc=0,fpsCnt=0,dispFps=60;

    // 実際のゲームと同じ3Dブロック（上面・側面・斜め落ち影）を描いて実負荷で計測
    const B3_PALETTES=[
      {front:'#b85a2e',top:'#f5bfa0',side:'#6b341c',mark:'brick'},   // レンガ
      {front:'#f2ad2e',top:'#ffe28a',side:'#9c6012',mark:'q'},       // ハテナブロック
      {front:'#7f93ad',top:'#bfd2e8',side:'#344259',mark:'iron'},    // 鉄床（城）
      {front:'#8f6544',top:'#f5faff',side:'#5c3e24',mark:'ground'}   // 地面ブロック
    ];
    function drawOneTile(idx){
      const col=idx%cols;
      const row=Math.floor(idx/cols)%rows;
      const sz=Math.max(18,Math.floor(cell*0.66));
      const dx=Math.max(4,Math.round(sz*0.20));
      const dy=Math.max(5,Math.round(sz*0.24));
      const sx=Math.max(4,Math.round(sz*0.24));
      const sy=Math.max(6,Math.round(sz*0.30));
      const x=col*cell+Math.floor((cell-sz)/2)-1;
      const y=row*cell+Math.floor((cell-sz)/2)+2;
      const pal=B3_PALETTES[idx%B3_PALETTES.length];

      // 1) 右下への斜め落ち影
      ctx.fillStyle='rgba(2,6,18,.42)';
      ctx.beginPath();
      ctx.moveTo(x+sz,y);
      ctx.lineTo(x+sz+sx,y+sy);
      ctx.lineTo(x+sz+sx,y+sz+sy);
      ctx.lineTo(x+sx,y+sz+sy);
      ctx.lineTo(x,y+sz);
      ctx.closePath();
      ctx.fill();

      // 2) 上面（斜め押し出し）
      ctx.fillStyle=pal.top;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(x+dx,y-dy);
      ctx.lineTo(x+sz+dx,y-dy);
      ctx.lineTo(x+sz,y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle='rgba(0,0,0,.38)';ctx.lineWidth=.8;ctx.stroke();

      // 3) 右側面（斜め押し出し）
      ctx.fillStyle=pal.side;
      ctx.beginPath();
      ctx.moveTo(x+sz,y);
      ctx.lineTo(x+sz+dx,y-dy);
      ctx.lineTo(x+sz+dx,y+sz-dy);
      ctx.lineTo(x+sz,y+sz);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle='rgba(0,0,0,.42)';ctx.lineWidth=.8;ctx.stroke();

      // 4) 正面フェイス＋模様
      ctx.fillStyle=pal.front;
      ctx.fillRect(x,y,sz,sz);
      if(pal.mark==='brick'){
        ctx.fillStyle='rgba(60,22,8,.55)';
        ctx.fillRect(x,y+Math.floor(sz*.33),sz,1.2);
        ctx.fillRect(x,y+Math.floor(sz*.66),sz,1.2);
        ctx.fillRect(x+Math.floor(sz*.5),y,1.2,Math.floor(sz*.33));
        ctx.fillRect(x+Math.floor(sz*.25),y+Math.floor(sz*.33),1.2,Math.floor(sz*.33));
        ctx.fillRect(x+Math.floor(sz*.75),y+Math.floor(sz*.33),1.2,Math.floor(sz*.33));
        ctx.fillRect(x+Math.floor(sz*.5),y+Math.floor(sz*.66),1.2,sz-Math.floor(sz*.66));
      }else if(pal.mark==='q'){
        ctx.fillStyle='#5c3206';
        ctx.font='bold '+Math.max(10,Math.round(sz*.68))+'px monospace';
        ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText('?',x+sz/2+.5,y+sz/2+1);
        ctx.fillStyle='#fff6cc';
        ctx.fillText('?',x+sz/2,y+sz/2);
      }else if(pal.mark==='iron'){
        ctx.fillStyle='rgba(255,255,255,.26)';
        ctx.fillRect(x+2,y+2,2,2);ctx.fillRect(x+sz-4,y+2,2,2);
        ctx.fillRect(x+2,y+sz-4,2,2);ctx.fillRect(x+sz-4,y+sz-4,2,2);
      }else if(pal.mark==='ground'){
        ctx.fillStyle='#46b846';
        ctx.fillRect(x,y,sz,Math.max(3,Math.floor(sz*.26)));
      }
      ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=.9;
      ctx.strokeRect(x+.4,y+.4,sz-.8,sz-.8);
      ctx.fillStyle='rgba(255,255,255,.32)';
      ctx.fillRect(x+1,y+1,sz-2,1);

      totalDrawn++;
    }

    function showResult(avgFps,lateFps,rec){
      done=true;
      cancelAnimationFrame(rafId);
      progBar.style.width='100%';
      title.textContent='計測完了';
      stats.textContent='平均 '+Math.round(avgFps)+' FPS / 終盤 '+Math.round(lateFps)+' FPS';

      const modal=document.createElement('div');
      modal.id='spec-bench-modal';
      modal.style.cssText='position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(5,8,18,.68);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);opacity:0;transition:opacity .22s ease';

      const box=document.createElement('div');
      box.className='gm-pop';
      box.style.cssText='width:min(92vw,370px);border-radius:20px;padding:22px 20px;box-sizing:border-box;text-align:center;color:#f1f5f9';

      const badge=document.createElement('div');
      badge.innerHTML='<i class="gm-sparkle">✦</i>計測結果 · '+Math.round(avgFps)+' FPS（描画 '+totalDrawn+' 枚）';
      badge.style.cssText='display:inline-block;margin-bottom:12px;padding:3px 10px;border-radius:999px;background:rgba(56,189,248,.16);border:1px solid rgba(56,189,248,.36);color:#7dd3fc;font-size:11px;font-weight:700';

      const recText=document.createElement('div');
      recText.style.cssText='font-size:20px;font-weight:800;color:#ffffff;margin-bottom:10px;text-shadow:1px 1px 0 #1f2844,2px 2px 0 #151b30,3px 3px 0 #0a0d18';

      const sub=document.createElement('div');
      sub.textContent='平均 '+Math.round(avgFps)+' FPS / 高負荷時 '+Math.round(lateFps)+' FPS の結果をもとに判定しました。';
      sub.style.cssText='font-size:12.5px;color:#cbd5e1;line-height:1.55;margin-bottom:18px';

      const row=document.createElement('div');
      row.style.cssText='display:flex;justify-content:center;gap:10px;flex-wrap:wrap';

      const closeBtn=document.createElement('button');
      closeBtn.type='button';closeBtn.textContent='とじる';
      closeBtn.style.cssText='background:#2b3142;color:#e2e8f0;border:1px solid #434c66;border-radius:999px;padding:10px 18px;font-size:13px;font-weight:600;cursor:pointer';
      closeBtn.addEventListener('click',()=>{try{modal.remove();ov.remove()}catch(e){}});

      const applyBtn=document.createElement('button');
      applyBtn.type='button';applyBtn.textContent=rec+'bitに設定して戻る';
      applyBtn.style.cssText='background:linear-gradient(100deg,#3b82f6 0%,#6366f1 100%);color:#fff;border:0;border-radius:999px;padding:10px 20px;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(59,130,246,.42)';
      applyBtn.addEventListener('click',()=>{
        try{if(typeof setDepth==='function')setDepth(rec,true)}catch(e){}
        try{modal.remove();ov.remove()}catch(e){}
      });

      row.append(closeBtn,applyBtn);
      box.append(badge,recText,sub,row);
      modal.appendChild(box);
      document.body.appendChild(modal);
      requestAnimationFrame(()=>{modal.style.opacity='1'});

      const msgStr=rec+'bitをおすすめします。';
      if(typeof streamTextQueue==='function'){
        streamTextQueue([{el:recText,text:msgStr,chars:Array.from(msgStr)}],{ms:22});
      }else{
        recText.textContent=msgStr;
      }
    }

    function step(now){
      if(done)return;
      const elapsed=now-startTs;
      const dt=Math.max(1,now-lastTs);
      lastTs=now;
      frames++;
      const instFps=Math.min(240,1000/dt);
      fpsAcc+=instFps;fpsCnt++;
      if(elapsed>=BENCH_MS*0.65){lateFrames++;lateTime+=dt}

      // 徐々に速度を上げる（序盤: 1〜3枚/F → 中盤: 6〜18枚/F → 終盤: 最大56枚/F）
      const tNorm=Math.min(1,elapsed/BENCH_MS);
      // ブロックが出現するリズムに合わせて選択音（pip）を鳴らす（加速に合わせて間隔を短縮）
      const pipInterval=Math.max(55,190-tNorm*135);
      if(now-lastPipTs>=pipInterval){
        lastPipTs=now;
        try{if(typeof uiPlay==='function')uiPlay('pip')}catch(e){}
      }
      const burst=Math.max(1,Math.round(1+Math.pow(tNorm,2.15)*55));
      for(let i=0;i<burst;i++){
        drawOneTile(cursor++);
        if(cursor>=cols*rows){
          cursor=0;
          ctx.fillStyle='rgba(7,10,20,.26)';
          ctx.fillRect(0,0,W,H);
        }
      }

      if(fpsCnt>=8){
        dispFps=fpsAcc/fpsCnt;
        fpsAcc=0;fpsCnt=0;
      }
      const rem=Math.max(0,(BENCH_MS-elapsed)/1000);
      stats.textContent='FPS: '+Math.round(dispFps)+' / 描画 '+totalDrawn+' / 残り '+rem.toFixed(1)+'s';
      progBar.style.width=(tNorm*100).toFixed(1)+'%';

      if(elapsed>=BENCH_MS){
        const avgFps=(frames*1000)/Math.max(1,elapsed);
        const lateFps=lateTime>0?(lateFrames*1000)/lateTime:avgFps;
        const rec=pickRecommend(avgFps,lateFps);
        showResult(avgFps,lateFps,rec);
        return;
      }
      rafId=requestAnimationFrame(step);
    }
    rafId=requestAnimationFrame(step);
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addBenchButton);
  else addBenchButton();
  setTimeout(addBenchButton,200);
})();
;
/* === スタート画面：本家Gemini完全再現のあいさつレスポンス（生成中も完了後もGeminiデザイン） === */
(function(){
  if(!document.getElementById('gm-greet-css')){
    const st=document.createElement('style');
    st.id='gm-greet-css';
    st.textContent=
      '.gm-reply-card{width:min(92vw,390px);box-sizing:border-box;display:flex;align-items:flex-start;gap:12px;padding:13px 16px;border-radius:20px;background:rgba(30,31,32,.78);border:1px solid rgba(255,255,255,.09);box-shadow:0 10px 28px rgba(0,0,0,.38);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);text-align:left;font-family:"Google Sans",system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif!important}'
      +'.gm-reply-icon{flex:none;width:22px;height:22px;margin-top:1px;display:flex;align-items:center;justify-content:center}'
      +'.gm-reply-icon svg{width:22px;height:22px;display:block;transition:filter .35s ease,transform .35s ease}'
      +'.gm-reply-icon.thinking svg{animation:gmStarSpin 1.6s linear infinite;filter:drop-shadow(0 0 7px rgba(155,114,203,.75))}'
      +'.gm-reply-icon.done svg{animation:none;transform:scale(1);filter:drop-shadow(0 0 4px rgba(66,133,244,.38))}'
      +'.gm-reply-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}'
      +'.gm-reply-meta{font-size:12px;font-weight:500;color:#c4c7c5;letter-spacing:.01em}'
      +'.gm-reply-text{font-size:14px;font-weight:400;line-height:1.6;color:#e3e3e3;letter-spacing:.01em;word-break:break-word;text-shadow:none!important}'
      +'.gm-reply-bars{display:flex;flex-direction:column;gap:8px;padding-top:1px}'
      +'.gm-reply-bar{height:10px;border-radius:999px;background:linear-gradient(90deg,rgba(44,54,78,.92) 0%,rgba(92,80,128,.95) 35%,rgba(128,96,150,.92) 50%,rgba(66,102,158,.92) 68%,rgba(44,54,78,.92) 100%);background-size:220% 100%;animation:gmBarShimmer 1.5s linear infinite}'
      +'.gm-reply-bar.b1{width:88%}'
      +'.gm-reply-bar.b2{width:64%;animation-delay:.16s}.gm-reply-bar.b3{width:42%;animation-delay:.32s}';
    document.head.appendChild(st);
  }

  function starSvg(gid){
    return '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true">'
      +'<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">'
      +'<stop offset="0%" stop-color="#4285f4"/><stop offset="52%" stop-color="#9b72cb"/><stop offset="100%" stop-color="#d96570"/>'
      +'</linearGradient></defs>'
      +'<path d="M14 2C14.8 9.2 18.8 13.2 26 14C18.8 14.8 14.8 18.8 14 26C13.2 18.8 9.2 14.8 2 14C9.2 13.2 13.2 9.2 14 2Z" fill="url(#'+gid+')"/>'
      +'</svg>';
  }

  function getTimeGreeting(h){
    if(h>=23||h<5)return '今晩は夜更かしですか？';
    if(h<11)return 'おはようございます！';
    if(h<17)return 'こんにちは！';
    return 'こんばんは！';
  }
  function getSeasonGreeting(now){
    const m=now.getMonth()+1,d=now.getDate();
    if(m===12&&d>=28)return '良いお年を！';
    if(m===1&&d<=3)return '明けましておめでとうございます！今年もよろしくお願いします！';
    return '';
  }
  function fallbackWeatherLine(now){
    const m=now.getMonth()+1;
    if(m===12||m===1||m===2)return '明日は冷え込む見込みです。暖かい服装で、風邪をひかないよう気をつけてください。';
    if(m===6||m===7)return '明日は雨の見込みです。傘を持って、足元に気をつけてください。';
    if(m===8)return '明日は暑くなる見込みです。こまめに水分をとり、熱中症に気をつけてください。';
    return '明日は穏やかな天気の見込みです。';
  }
  function weatherComment(code,minTemp,maxTemp,snowCm){
    const cold=minTemp!=null&&minTemp<=6;
    if((code>=71&&code<=77)||code===85||code===86){
      const amount=Number.isFinite(snowCm)&&snowCm>=1?' 多いところでは積雪が'+Math.round(snowCm)+'cmになる見込みです。':'';
      if(code===75||code===86||snowCm>=10)return '明日は雪が強まり、広い範囲で吹雪になる見込みです。'+amount+'防寒対策をしっかりして、外出時は十分に気をつけてください。';
      return '明日は雪が降る見込みです。'+amount+'暖かくして、足元に気をつけてください。';
    }
    if(code>=95)return '明日は雷を伴う荒れた天気になる見込みです。外出時は安全に気をつけてください。';
    if((code>=51&&code<=67)||(code>=80&&code<=82))return '明日は雨が降る見込みです。傘を持って、足元に気をつけてください。';
    if(cold)return '明日は'+Math.round(minTemp)+'°まで下がる見込みです。防寒対策をしっかりして、風邪をひかないよう気をつけてください。';
    if(maxTemp!=null&&maxTemp>=28)return '明日は'+Math.round(maxTemp)+'°まで上がる見込みです。こまめに水分をとり、熱中症に気をつけてください。';
    if(code<=1)return '明日は晴れる見込みです。';
    if(code<=3)return '明日はくもりの見込みです。';
    return '明日は過ごしやすい天気の見込みです。';
  }

  async function initGreeting(){
    if(window.__gmInlineGreetStarted)return;
    const host=document.getElementById('dc-top-txt');
    if(!host)return;
    host.style.cssText='width:min(92vw,390px);min-height:66px;display:flex;align-items:center;justify-content:center;padding:0;background:none;border:none;text-shadow:none';
    host.innerHTML='';

    // 本家Geminiと同じ左スパークル＋右コンテンツのダークカード
    const card=document.createElement('div');
    card.className='gm-reply-card';

    const icon=document.createElement('div');
    icon.className='gm-reply-icon thinking';
    icon.innerHTML=starSvg('gm-top-star');

    const body=document.createElement('div');
    body.className='gm-reply-body';

    const meta=document.createElement('div');
    meta.className='gm-reply-meta';
    meta.textContent='考えています';

    const bars=document.createElement('div');
    bars.className='gm-reply-bars';
    bars.innerHTML='<div class="gm-reply-bar b1"></div><div class="gm-reply-bar b2"></div><div class="gm-reply-bar b3"></div>';

    const txt=document.createElement('div');
    txt.className='gm-reply-text';
    txt.style.display='none';

    body.append(meta,bars,txt);
    card.append(icon,body);
    host.appendChild(card);

    const now=new Date();
    const g=getTimeGreeting(now.getHours());
    const s=getSeasonGreeting(now);
    const t0=performance.now();

    let wLine=fallbackWeatherLine(now);
    try{
      const ac=typeof AbortController!=='undefined'?new AbortController():null;
      const ft=ac?setTimeout(()=>ac.abort(),2500):null;
      const resp=await fetch('https://api.open-meteo.com/v1/forecast?latitude=42.634&longitude=141.605&daily=weather_code,temperature_2m_min,temperature_2m_max,snowfall_sum&forecast_days=2&timezone=Asia%2FTokyo',ac?{signal:ac.signal}:undefined);
      if(ft)clearTimeout(ft);
      if(resp.ok){
        const data=await resp.json();
        if(data&&data.daily&&Array.isArray(data.daily.weather_code)&&data.daily.weather_code.length>1){
          wLine=weatherComment(Number(data.daily.weather_code[1]),Number(data.daily.temperature_2m_min?.[1]),Number(data.daily.temperature_2m_max?.[1]),Number(data.daily.snowfall_sum?.[1]));
        }
      }
    }catch(e){}

    // 少なくとも1秒間は「考えています」＋シマー棒を見せる
    const waitLeft=Math.max(0,1000-(performance.now()-t0));
    setTimeout(()=>{
      const cleanGreeting=g.replace(/[！!。？?]$/,'');
      const full=[cleanGreeting+'。',wLine,s].filter(Boolean).join(' ');
      meta.style.display='none';
      bars.style.display='none';
      txt.style.display='block';
      const chars=Array.from(full);
      const caret=document.createElement('span');
      caret.className='ai-caret';
      let i=0;
      function step(){
        if(i>=chars.length){
          try{caret.remove()}catch(e){}
          // 生成完了後もGeminiデザインを維持：スパークルを静かに左に残す
          icon.classList.remove('thinking');
          icon.classList.add('done');
          return;
        }
        const ch=chars[i++];
        const sp=document.createElement('span');
        sp.className='ai-sc';
        sp.textContent=ch;
        txt.appendChild(sp);
        txt.appendChild(caret);
        let d=19;
        if(ch==='。'||ch==='！'||ch==='？')d=85;
        else if(ch==='、')d=45;
        setTimeout(step,d);
      }
      step();
    },waitLeft);
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initGreeting);
  else initGreeting();
})();
;
(function(){
  const cv=document.getElementById('c');
  const btn=document.getElementById('ingame-cmt-btn');

  function fmtNow(){
    const t=new Date();
    const p=n=>String(n).padStart(2,'0');
    return t.getFullYear()+'/'+p(t.getMonth()+1)+'/'+p(t.getDate())+'/'+p(t.getHours())+':'+p(t.getMinutes())+'/'+p(t.getSeconds());
  }

  function parseComments(arr){
    const out=[];
    (arr||[]).forEach(c=>{
      const raw=String(c.body||'').replace(/\r\n/g,'\n');
      if(raw.indexOf('<comment>')===-1)return;
      const mTime=raw.match(/^time:\s*(.+)$/m);
      const mName=raw.match(/^name:\s*(.+)$/m);
      const idx=raw.indexOf('#:');
      if(idx===-1)return;
      const body=raw.slice(idx+2).trim();
      if(!body)return;
      out.push({
        time:mTime?mTime[1].trim():(c.created_at?c.created_at.slice(0,19).replace('T',' '):''),
        name:mName?mName[1].trim():'名無し',
        body:body,
        created:c.created_at||''
      });
    });
    return out.reverse();
  }

  function fetchAllComments(){
    const base='https://api.github.com/repos/'+GH_OWNER+'/'+GH_REPO+'/issues/'+GH_ISSUE+'/comments?per_page=100&page=';
    const rh={Accept:'application/vnd.github+json'};
    let all=[];
    const loop=p=>ghFetch(base+p,{headers:rh}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(arr=>{
      if(!Array.isArray(arr))throw new Error('Invalid response');
      all=all.concat(arr);
      if(arr.length===100)return loop(p+1);
      return all;
    });
    return loop(1);
  }

  function openIngameComments(){
    if(document.getElementById('ingame-cmt-ov'))return;
    const ov=document.createElement('div');
    ov.id='ingame-cmt-ov';
    const box=document.createElement('div');
    box.className='ic-box gm-pop';

    const head=document.createElement('div');head.className='ic-head';
    const hL=document.createElement('div');
    const title=document.createElement('div');title.className='ic-title';
    title.innerHTML='<svg class="gm-load-star settled" viewBox="0 0 24 24" width="18" height="18" fill="url(#icG)"><defs><linearGradient id="icG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4285f4"/><stop offset="50%" stop-color="#9b72cb"/><stop offset="100%" stop-color="#d96570"/></linearGradient></defs><path d="M12 2C12 7.5 16.5 12 22 12C16.5 12 12 16.5 12 22C12 16.5 7.5 12 2 12C7.5 12 12 7.5 12 2Z"/></svg><span>ゲーム内コメント</span>';
    const sub=document.createElement('div');sub.className='ic-sub';sub.textContent='GitHub 中継に接続中...';
    hL.append(title,sub);
    const closeBtn=document.createElement('button');closeBtn.type='button';closeBtn.className='ic-close';closeBtn.textContent='✕';
    closeBtn.addEventListener('click',()=>ov.remove());
    head.append(hL,closeBtn);

    const body=document.createElement('div');body.className='ic-body';

    const foot=document.createElement('div');foot.className='ic-foot';
    const row1=document.createElement('div');row1.className='ic-row';
    const nickIn=document.createElement('input');nickIn.type='text';nickIn.className='ic-nick';nickIn.maxLength=20;nickIn.placeholder='なまえ';
    try{nickIn.value=localStorage.getItem('shizuku_nick')||(typeof window.getPalcadePlayerName==='function'?window.getPalcadePlayerName():'')||''}catch(e){}
    const statusMsg=document.createElement('span');statusMsg.style.cssText='font-size:11px;color:#9aa0a6;flex:1;text-align:right';
    row1.append(nickIn,statusMsg);

    const row2=document.createElement('div');row2.className='ic-row';
    const txtIn=document.createElement('textarea');txtIn.className='ic-input';txtIn.maxLength=300;txtIn.placeholder='自由にコメントを書いてね…';
    const sendBtn=document.createElement('button');sendBtn.type='button';sendBtn.className='ic-send';sendBtn.textContent='送信';
    row2.append(txtIn,sendBtn);
    foot.append(row1,row2);

    box.append(head,body,foot);
    ov.appendChild(box);
    ov.addEventListener('click',e=>{if(e.target===ov)ov.remove()});
    document.body.appendChild(ov);

    function showLoader(){
      sub.textContent='GitHub 中継に接続中...';
      body.innerHTML='<div style="padding:18px 4px"><div class="gm-load-head"><svg class="gm-load-star" viewBox="0 0 24 24" width="20" height="20" fill="url(#icLdG)"><defs><linearGradient id="icLdG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4285f4"/><stop offset="50%" stop-color="#9b72cb"/><stop offset="100%" stop-color="#d96570"/></linearGradient></defs><path d="M12 2C12 7.5 16.5 12 22 12C16.5 12 12 16.5 12 22C12 16.5 7.5 12 2 12C7.5 12 12 7.5 12 2Z"/></svg><span class="gm-load-label">考えています</span></div><div class="gm-load-bars"><div class="gm-bar b1"></div><div class="gm-bar b2"></div><div class="gm-bar b3"></div></div><div class="gm-cmd-log"><div class="gm-cmd-line dim">&gt; relay.connect github/issues/'+GH_ISSUE+'/comments</div><div class="gm-cmd-line">&gt; filter --tag &lt;comment&gt;</div></div></div>';
    }

    function load(){
      showLoader();
      const t0=Date.now();
      fetchAllComments().then(raw=>{
        const items=parseComments(raw);
        const wait=Math.max(0,700-(Date.now()-t0));
        setTimeout(()=>{
          if(!document.body.contains(ov))return;
          body.innerHTML='';
          sub.textContent=items.length+'件のコメント';
          if(!items.length){
            const em=document.createElement('div');em.className='ic-empty';em.textContent='まだコメントはありません。最初のひとことを書いてみましょう！';
            body.appendChild(em);return;
          }
          items.forEach((it,i)=>{
            const card=document.createElement('div');card.className='ic-card';
            card.style.animationDelay=Math.min(i*45,360)+'ms';
            const meta=document.createElement('div');meta.className='ic-meta';
            const nm=document.createElement('span');nm.className='ic-name';nm.textContent=it.name;
            const tm=document.createElement('span');tm.className='ic-time';tm.textContent=it.time;
            meta.append(nm,tm);
            const tx=document.createElement('div');tx.className='ic-text';tx.textContent=it.body;
            card.append(meta,tx);
            body.appendChild(card);
          });
        },wait);
      }).catch(()=>{
        if(!document.body.contains(ov))return;
        sub.textContent='接続エラー';
        body.innerHTML='<div class="ic-empty" style="color:#fca5a5">コメントを取得できませんでした（'+(err&&err.message?err.message:'通信エラー')+'）</div>';
      });
    }

    sendBtn.addEventListener('click',()=>{
      const msg=txtIn.value.trim();
      const name=(nickIn.value||'').trim()||'名無し';
      if(!msg){statusMsg.textContent='内容を入力してね';return}
      sendBtn.disabled=true;statusMsg.textContent='送信中...';
      const payload='<comment>\ntime:'+fmtNow()+'\nname:'+name+'\n#:'+msg;
      ghFetch('https://api.github.com/repos/'+GH_OWNER+'/'+GH_REPO+'/issues/'+GH_ISSUE+'/comments',{
        method:'POST',
        headers:{Accept:'application/vnd.github+json','Content-Type':'application/json'},
        body:JSON.stringify({body:payload})
      }).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(()=>{
        txtIn.value='';
        statusMsg.textContent='送信しました！';
        sendBtn.disabled=false;
        load();
      }).catch(()=>{
        statusMsg.textContent='送信に失敗しました';
        sendBtn.disabled=false;
      });
    });

    load();
  }

  function placeCmt(){
    const cmtOv=document.getElementById('ingame-cmt-ov');
    const sumOv=document.getElementById('rate-sum-ov');
    const rv=document.getElementById('rate-view');
    const ts=document.getElementById('tap-start');
    const tsGone=!ts||ts.classList.contains('fc-out');
    const show=(typeof st!=='undefined'&&st==='title'&&!setOpen&&!MANUAL_OPEN&&!NEWS_OPEN&&(!rv||rv.style.display!=='block')&&!cmtOv&&!sumOv&&tsGone);
    if(!show){btn.style.display='none';return}
    const r=cv.getBoundingClientRect();
    const _vw=(typeof VW!=='undefined'&&VW)?VW:398;
    const _vh=(typeof VH!=='undefined'&&VH)?VH:224;
    const _ox=(_vw-256)/2;
    const sx=r.width/_vw, sy=r.height/_vh;
    btn.style.display='block';
    btn.style.zIndex='9200';
    btn.style.pointerEvents='auto';
    btn.style.opacity='1';
    btn.style.color='transparent';
    btn.style.background='rgba(0,0,0,0.004)';
    btn.style.touchAction='manipulation';
    btn.style.left=(r.left+(_ox+150)*sx)+'px';
    btn.style.top=(r.top+202*sy)+'px';
    btn.style.width=(96*sx)+'px';
    btn.style.height=(18*sy)+'px';
  }

  window.openIngameComments=openIngameComments;
  function _trigCmt(e){if(e){e.stopPropagation();if(e.cancelable&&e.type==='touchend')e.preventDefault();}const now=Date.now();if(window.__oreCardTapT&&now-window.__oreCardTapT<350)return;window.__oreCardTapT=now;openIngameComments();}
  btn.addEventListener('pointerdown',_trigCmt);
  btn.addEventListener('touchend',_trigCmt,{passive:false});
  btn.addEventListener('click',_trigCmt);
  setInterval(placeCmt,150);
})();

/* === タイトル「✦ 評価要約」タップ判定 ＆ Geminiデザイン要約モーダル === */
(function(){
  const SUMMARY_RELAY_URL='https://script.google.com/macros/s/AKfycbza7N2M4GNitQDEyGpbf4qgX3tsbG1RfuQUhfq5wxORxK0PAlpXvg312O54z9HxSMpoJA/exec';
  const cv=document.getElementById('c');
  if(!cv)return;

  let sbtn=document.getElementById('sum-btn');
  if(!sbtn){
    sbtn=document.createElement('button');
    sbtn.id='sum-btn';
    sbtn.type='button';
    sbtn.setAttribute('aria-label','評価要約を開く');
    sbtn.style.cssText='position:fixed;display:none;z-index:9200;opacity:1;color:transparent;background:rgba(0,0,0,0.004);border:0;padding:0;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent';
    document.body.appendChild(sbtn);
  }

  function ensureStyle(){
    if(document.getElementById('rate-sum-style'))return;
    const st=document.createElement('style');
    st.id='rate-sum-style';
    st.textContent=
      '#rate-sum-ov{position:fixed;inset:0;z-index:10030;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(6,8,18,.78);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font-family:"Noto Sans JP",system-ui,-apple-system,sans-serif}'
      +'#rate-sum-card{width:min(94vw,430px);max-height:84vh;display:flex;flex-direction:column;border-radius:20px;overflow:hidden;background:linear-gradient(155deg,#131624 0%,#1c162c 60%,#191422 100%);border:1.2px solid transparent;background-clip:padding-box;position:relative;box-shadow:0 20px 54px rgba(0,0,0,.68);color:#e8eaed}'
      +'#rate-sum-card::before{content:"";position:absolute;inset:0;border-radius:20px;padding:1.2px;background:linear-gradient(125deg,#4285f4,#9b72cb,#d96570);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}'
      +'.rs-head{display:flex;align-items:center;justify-content:space-between;padding:14px 16px 12px;border-bottom:1px solid rgba(168,199,250,.14);position:relative;z-index:1}'
      +'.rs-title{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700;letter-spacing:.03em}'
      +'.rs-actions{display:flex;align-items:center;gap:8px}'
      +'.rs-icon-btn{background:rgba(255,255,255,.08);color:#dbeafe;border:1px solid rgba(168,199,250,.22);border-radius:999px;padding:5px 11px;font-size:12px;font-weight:600;cursor:pointer}'
      +'.rs-body{padding:14px 16px 18px;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:12px;position:relative;z-index:1}'
      +'.rs-summary{font-size:13.5px;line-height:1.68;color:#f1f5f9;background:rgba(255,255,255,.04);border:1px solid rgba(168,199,250,.15);border-radius:14px;padding:12px 13px;white-space:pre-wrap}'
      +'.rs-sec{border-radius:14px;padding:10px 12px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.09)}'
      +'.rs-sec-ttl{font-size:12px;font-weight:700;margin-bottom:6px;display:flex;align-items:center;gap:6px}'
      +'.rs-sec.praise .rs-sec-ttl{color:#6ee7b7}'
      +'.rs-sec.req .rs-sec-ttl{color:#93c5fd}'
      +'.rs-sec.bug .rs-sec-ttl{color:#fca5a5}'
      +'.rs-ul{margin:0;padding-left:18px;font-size:12.5px;line-height:1.6;color:#e2e8f0}'
      +'.rs-ul li{margin:2px 0}'
      +'.rs-meta{font-size:11px;color:#9aa0a6;text-align:right}'
      +'.rs-err{font-size:12.5px;line-height:1.6;color:#fca5a5;background:rgba(248,113,113,.09);border:1px solid rgba(248,113,113,.32);border-radius:12px;padding:10px 12px;white-space:pre-wrap}';
    document.head.appendChild(st);
  }

  // 中継への要約リクエスト（タイムアウト付き・応答を検証）
  async function callSummaryRelay(reviews){
    const ctl=new AbortController();
    const timer=setTimeout(()=>ctl.abort(),60000);
    let res,text;
    try{
      res=await fetch(SUMMARY_RELAY_URL,{
        method:'POST',
        headers:{'Content-Type':'text/plain;charset=utf-8'},
        body:JSON.stringify({action:'summarizeRatings',reviews:reviews}),
        signal:ctl.signal
      });
      text=await res.text();
    }catch(e){
      if(e&&e.name==='AbortError')throw new Error('中継の応答がタイムアウトしました（60秒）');
      throw new Error('中継に接続できませんでした: '+(e&&e.message?e.message:e));
    }finally{clearTimeout(timer)}
    let data=null;
    try{data=JSON.parse(text)}catch(e){
      throw new Error('中継の応答がJSONではありません（デプロイ設定を確認）: '+String(text).replace(/\s+/g,' ').slice(0,100));
    }
    if(!data||typeof data!=='object')throw new Error('中継の応答が空です');
    if(data.usage)window.__aiUsage=data.usage;
    if(!data.ok)throw new Error(data.error||('要約に失敗しました（中継HTTP '+res.status+'）'));
    return data;
  }

  function escHtml(s){
    return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function getReviewsFromRT(){
    try{
      if(typeof RT!=='undefined'&&Array.isArray(RT.items)&&RT.items.length){
        const repliesMap=(RT.replies&&typeof RT.replies==='object')?RT.replies:{};
        return RT.items.slice().reverse().slice(0,50).map(it=>{
          const s=(it&&it.s)?('☆'+it.s):'';
          const body=String((it&&(it.t||it.text||it.body))||'').trim()||'（コメントなし）';
          const reps=(it&&it.id&&Array.isArray(repliesMap[it.id]))?repliesMap[it.id]
            .map(rp=>String((rp&&rp.t)||'').trim())
            .filter(Boolean):[];
          return (s?s+' ':'')+body+(reps.length?' / 返信: '+reps.join(' / '):'');
        }).filter(Boolean);
      }
    }catch(e){}
    return [];
  }
  async function waitForRT(){
    if(typeof RT==='undefined')return [];
    if(RT.busy&&RT.promise){
      try{await RT.promise;}catch(e){}
    }else if((!RT.state||RT.state==='err')&&typeof rtFetch==='function'){
      try{await rtFetch();}catch(e){}
    }
    return getReviewsFromRT();
  }

  function openRatingSummary(){
    ensureStyle();
    try{if(typeof uiPlay==='function')uiPlay('menuopen')}catch(e){}
    const old=document.getElementById('rate-sum-ov');
    if(old)old.remove();

    const ov=document.createElement('div');
    ov.id='rate-sum-ov';
    ov.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target===ov)close()});
    ov.addEventListener('keydown',e=>e.stopPropagation());

    const card=document.createElement('div');
    card.id='rate-sum-card';

    const head=document.createElement('div');
    head.className='rs-head';
    const title=document.createElement('div');
    title.className='rs-title';
    title.innerHTML='<svg class="gm-load-star settled" viewBox="0 0 24 24" width="18" height="18"><defs><linearGradient id="rsG" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#4285f4"/><stop offset="52%" stop-color="#9b72cb"/><stop offset="100%" stop-color="#d96570"/></linearGradient></defs><path d="M12 2C12.7 8.1 15.9 11.3 22 12C15.9 12.7 12.7 15.9 12 22C11.3 15.9 8.1 12.7 2 12C8.1 11.3 11.3 8.1 12 2Z" fill="url(#rsG)"/></svg><span>評価要約</span>';

    const actions=document.createElement('div');
    actions.className='rs-actions';
    const reBtn=document.createElement('button');
    reBtn.className='rs-icon-btn';reBtn.type='button';reBtn.textContent='更新';
    const clBtn=document.createElement('button');
    clBtn.className='rs-icon-btn';clBtn.type='button';clBtn.textContent='閉じる';
    actions.append(reBtn,clBtn);
    head.append(title,actions);

    const body=document.createElement('div');
    body.className='rs-body';
    card.append(head,body);
    ov.appendChild(card);
    document.body.appendChild(ov);

    function close(){
      try{if(typeof uiPlay==='function')uiPlay('menuclose')}catch(e){}
      ov.remove();
    }
    clBtn.addEventListener('click',close);

    function showLoading(msg){
      body.innerHTML=
        '<div style="padding:12px 2px">'
        +'<div class="gm-load-head"><svg class="gm-load-star" viewBox="0 0 24 24" width="18" height="18"><defs><linearGradient id="rsGL" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#4285f4"/><stop offset="52%" stop-color="#9b72cb"/><stop offset="100%" stop-color="#d96570"/></linearGradient></defs><path d="M12 2C12.7 8.1 15.9 11.3 22 12C15.9 12.7 12.7 15.9 12 22C11.3 15.9 8.1 12.7 2 12C8.1 11.3 11.3 8.1 12 2Z" fill="url(#rsGL)"/></svg>'
        +'<span style="font-size:13px;color:#c4c7c5">'+escHtml(msg||'Geminiで評価を要約しています…')+'</span></div>'
        +'<div class="gm-load-bars" style="margin-top:12px"><div class="gm-load-bar b1"></div><div class="gm-load-bar b2"></div><div class="gm-load-bar b3"></div></div>'
        +'</div>';
    }

    function renderSec(cls,label,arr){
      if(!Array.isArray(arr)||!arr.length)return '';
      return '<div class="rs-sec '+cls+'"><div class="rs-sec-ttl">'+escHtml(label)+'</div><ul class="rs-ul">'
        +arr.map(x=>'<li>'+escHtml(x)+'</li>').join('')+'</ul></div>';
    }

    async function loadSummary(){
      reBtn.disabled=true;
      showLoading('評価コメントを読み込み中…');
      try{
        const reviews=await waitForRT();
        if(!reviews.length){
          throw new Error('★評価のデータがまだ取得できていません。少し待ってから再度お試しください。');
        }
        showLoading('★評価で取得した '+reviews.length+' 件をGeminiで要約しています…');
        const data=await callSummaryRelay(reviews);
        window.__oreSum={state:'ok',summary:String(data.summary||'').trim(),data:data,err:'',lastT:Date.now()};
        let html='<div class="rs-summary">'+escHtml(data.summary||'要約結果がありません。')+'</div>';
        html+=renderSec('praise','✦ 良い点・感想',data.praise);
        html+=renderSec('req','✦ 主な要望',data.requests);
        html+=renderSec('bug','✦ 主なバグ報告',data.bugs);
        const dt=data.updatedAt?new Date(data.updatedAt).toLocaleString('ja-JP'):'';
        html+='<div class="rs-meta">対象 '+(data.count||0)+' 件'+(dt?' ／ '+escHtml(dt):'')+'</div>';
        body.innerHTML=html;
      }catch(err){
        body.innerHTML='<div class="rs-err">要約を取得できませんでした。\n'+escHtml(err&&err.message?err.message:err)+'</div>';
      }finally{
        reBtn.disabled=false;
      }
    }

    reBtn.addEventListener('click',loadSummary);
    loadSummary();
  }

  if(!window.__oreSum){window.__oreSum={state:'idle',summary:'',data:null,err:'',lastT:0};}
  async function oreFetchSummaryBg(force){
    const S=window.__oreSum;
    if(S.state==='loading'&&Date.now()-(S.lastT||0)<90000)return;
    if(!force&&S.state==='ok'&&(Date.now()-S.lastT<600000))return;
    if(typeof RT==='undefined'||RT.busy||RT.state!=='ok')return;
    const reviews=getReviewsFromRT();
    if(!reviews.length){
      S.state='none';S.summary='';S.err='';
      return;
    }
    S.state='loading';
    S.lastT=Date.now();
    try{
      const data=await callSummaryRelay(reviews);
      S.data=data;
      S.summary=String(data.summary||'').trim();
      S.state='ok';
      S.err='';
      S.lastT=Date.now();
    }catch(err){
      S.state='err';
      S.err=err&&err.message?err.message:String(err);
      S.lastT=Date.now(); // 失敗から一定時間後に自動で再試行する
    }
  }
  window.oreFetchSummaryBg=oreFetchSummaryBg;

  function placeSum(){
    const cmtOv=document.getElementById('ingame-cmt-ov');
    const sumOv=document.getElementById('rate-sum-ov');
    const rv=document.getElementById('rate-view');
    const ts=document.getElementById('tap-start');
    const tsGone=!ts||ts.classList.contains('fc-out');
    const show=(typeof st!=='undefined'&&st==='title'&&!setOpen&&!MANUAL_OPEN&&!NEWS_OPEN&&(!rv||rv.style.display!=='block')&&!cmtOv&&!sumOv&&tsGone);
    if(!show){sbtn.style.display='none';return}
    const r=cv.getBoundingClientRect();
    const _vw=(typeof VW!=='undefined'&&VW)?VW:398;
    const _vh=(typeof VH!=='undefined'&&VH)?VH:224;
    const _ox=(_vw-256)/2;
    const sx=r.width/_vw, sy=r.height/_vh;
    sbtn.style.display='block';
    sbtn.style.zIndex='9200';
    sbtn.style.pointerEvents='auto';
    sbtn.style.left=(r.left+(_ox+150)*sx)+'px';
    sbtn.style.top=(r.top+163*sy)+'px';
    sbtn.style.width=(96*sx)+'px';
    sbtn.style.height=(36*sy)+'px';
  }

  function _trigSum(e){if(e){e.stopPropagation();if(e.cancelable&&e.type==='touchend')e.preventDefault();}const now=Date.now();if(window.__oreCardTapT&&now-window.__oreCardTapT<350)return;window.__oreCardTapT=now;openRatingSummary();}
  sbtn.addEventListener('pointerdown',_trigSum);
  sbtn.addEventListener('touchend',_trigSum,{passive:false});
  sbtn.addEventListener('click',_trigSum);
  window.openRatingSummary=openRatingSummary;
  // 要約を自動取得（描画ループに依存しない）：評価が揃っていて未取得・失敗済みなら取りに行く
  function autoSummary(){
    if(typeof RT==='undefined'||RT.busy||RT.state!=='ok'||!Array.isArray(RT.items)||!RT.items.length)return;
    const S=window.__oreSum;
    if(!S||S.state==='idle'||(S.state==='err'&&Date.now()-(S.lastT||0)>15000)){
      if(typeof window.oreFetchSummaryBg==='function')window.oreFetchSummaryBg(false);
    }
  }
  setInterval(autoSummary,2000);
  setInterval(placeSum,150);
})();
