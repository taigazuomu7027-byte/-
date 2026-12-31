(function(){
  const LW=398, LH=224;               // ゲームの画面の大きさ（canvas 1592x896 の 1/4）
  const cv=document.getElementById('c');
  const btn=document.getElementById('rate-btn');
  const view=document.getElementById('rate-view');
  const list=document.getElementById('rate-items');
  const ttl=document.getElementById('rate-title');
  const backBtn=document.getElementById('rate-back');

  function place(){
    const show=(typeof st!=='undefined'&&st==='title'&&RT.state==='ok'&&view.style.display!=='block');
    if(!show){btn.style.display='none';return}
    const r=cv.getBoundingClientRect();
    const sx=r.width/LW, sy=r.height/LH;
    btn.style.display='block';
    btn.style.left=(r.left+80*sx)+'px';      // 評価の文字の右
    btn.style.top=(r.top+184*sy)+'px';       // ☆の行（y=200）の少し上
    btn.style.height=(8*sy)+'px';
    btn.style.fontSize=(6*sy)+'px';
    btn.style.lineHeight=(8*sy)+'px';
    btn.style.padding='0 '+(2*sx)+'px';
    btn.style.width='auto';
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
      const a=document.createElement('div');a.style.cssText='color:#ffd84a;font-weight:bold';a.textContent='☆'+it.s;
      const b=document.createElement('div');b.style.cssText='margin-top:4px;white-space:pre-wrap;word-break:break-word';b.textContent=it.t||'（コメントなし）';
      const c=document.createElement('div');c.style.cssText='font-size:11px;color:#888;margin-top:4px';c.textContent=it.d?new Date(it.d).toLocaleString('ja-JP'):'';
      row.append(a,b,c);

      (RT.replies[it.id]||[]).forEach(rp=>{
        const q=document.createElement('div');
        q.style.cssText='margin:8px 0 0 12px;padding-left:8px;border-left:3px solid #4aa3ff;color:#bfe0ff;white-space:pre-wrap';
        q.textContent=rp.t+'\n'+(rp.d?new Date(rp.d).toLocaleString('ja-JP'):'');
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
  }

  btn.addEventListener('click',()=>{
    renderList();
    view.style.display='block';
  });
  backBtn.addEventListener('click',()=>{view.style.display='none'});
  setInterval(place,150);
})();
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