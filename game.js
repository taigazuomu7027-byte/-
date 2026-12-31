const C=document.getElementById('c');let X=C.getContext('2d');
let S=4;const AS=4;/* 元のドット絵の拡大率（表示サイズ用・固定） */const T=16,H=14,VH=224,VER='V13.2';/* ★更新ルール：HTMLを更新するたびに、このVERを+0.1する（V3.2→V3.3→V3.4…）。タイトル画面右下に表示される */let VW=398,NT=26,ratio='16:9',setOpen=0,W=190,GOAL=182;
const SPD=[.95,1.1,1.25,1.35],JMP=[1,1,1,1.08],CPU=['Core i5 6th Gen','Core i5 8th Gen','Core i7 8th Gen','Ryzen 9 9950X'];
const PW=12,PH=30,CH=20,SW=176,SH=144,SCV=[100,200,400,500,800,1000,2000,4000,5000,8000],TL={1:400,2:300,3:360,4:360,5:360,6:360};
const JF='"Hiragino Sans","Noto Sans JP","Yu Gothic",Meiryo,sans-serif';
let stg=1,ct=0,SL,M,E,IT,FL,PS,ES,CN,PL=[],p,hp,cpu,score,coins,time,cam,star,ot=0,pops=[],bu={},st='title',tick=0,keys={};

/* ---------- Original stages (data driven) ---------- */
const EH={rb:12,sl:12,av:24,ar:22,bk:12};
function mkE(k,x,r=12){const h=EH[k];return{k,h,w:16,x:x*T,y:r*T-h,vx:k=='rb'?-.45:k=='av'?-.74:k=='ar'?-.57:k=='bk'?-.5:0,vy:0,dead:0,t:0,f:-1,cd:60+(x*7%60),hc:40+(x*13%50),edge:1,on:0}}
var STG_KEY=-1,STG_KILLS=0,STG_COIN0=0,LAVA_ZONES=[];
function mk(c){LAVA_ZONES=c.lava||[];if(STG_KEY!==stg){STG_KEY=stg;STG_KILLS=0;STG_COIN0=coins}BG_KIND=c.bg||'default';W=c.W;GOAL=c.goal;GOAL_Y=(c.goalY!=null?c.goalY:12);SPAWN_ROW=(c.spawnY!=null?c.spawnY:12);CN=[];M=Array.from({length:H},()=>Array(W).fill(0));const set=(x,y,t)=>{if(x>=0&&x<W&&y>=0&&y<H)M[y][x]=t};
  c.ground.forEach(([a,b])=>{for(let x=a;x<=b;x++){set(x,12,c.groundTile||1);set(x,13,c.groundTile||1)}});
  (c.raise||[]).forEach(([a,b,h])=>{for(let x=a;x<=b;x++)for(let k=1;k<=h;k++)set(x,12-k,c.groundTile||1)});
  (c.plat||[]).forEach(([a,b,r])=>{for(let x=a;x<=b;x++)set(x,r,11)});
  (c.blocks||[]).forEach(a=>set(...a));
  (c.pipes||[]).forEach(([cc,h])=>{for(let y=12-h;y<12;y++){set(cc,y,5);set(cc+1,y,5)}});
  FL=(c.fl||[]).map(([cc,h],i)=>({c:cc,pt:(12-h)*T,t:i*70,o:0,dead:0}));
  PL=(c.bars||[]).map(([cc,yy,len,axis='x',amp=0,speed=.025],i)=>({x:cc*T,y:yy*T,x0:cc*T,y0:yy*T,w:len*T,h:5,axis,amp:amp*T,speed,t:i*17}));
  E=(c.en||[]).map(([k,x,r])=>mkE(k,x,r));
  (c.bat||[]).forEach(([cc,r])=>CN.push({x:cc*T+4,y:r*T+3,g:0}));
  if(c.grid)M=c.grid.map(r=>r.slice());
  IT=[];PS=[];ES=[]}
/* block types: 2 brick, 3 ? battery, 4 ? Core i7, 8 hidden (HP+1), 9 brick with Ryzen */
const CFG={
1:{W:190,goal:182,ground:[[0,44],[48,89],[93,135],[139,189]],
  raise:[[18,21,1],[22,25,2],[26,29,1],[60,66,1],[67,70,2],[71,74,3],[75,78,2],[79,82,1],[100,104,1],[105,108,2],[118,124,1],[150,153,1],[154,157,2],[158,161,1]],
  blocks:[[10,8,3],[11,8,2],[12,8,4],[13,8,2],[30,8,8],[34,8,3],[35,8,3],[52,7,2],[53,7,3],[54,7,2],[84,6,3],[85,6,9],[86,6,3],[110,8,3],[111,8,4],[112,8,3],[128,5,3],[129,5,3],[168,8,3],[169,8,2],[170,8,3]],
  pipes:[[40,2],[56,3],[96,2],[120,3]],fl:[[56,3],[120,3]],
  en:[['rb',14],['rb',31],['sl',38],['rb',50],['rb',62,11],['sl',69,10],['rb',86],['sl',98],['rb',102,11],['ar',107,10],['rb',114],['sl',126],['av',131],['rb',143],['sl',146],['rb',152,11],['sl',160,11],['rb',166],['ar',174],['sl',178]],
  bat:[[3,10],[4,10],[5,10],[44,7],[45,6],[46,5],[47,6],[48,7],[89,7],[90,6],[91,5],[92,6],[93,7],[135,7],[136,6],[137,5],[138,6],[139,7]]},
2:{W:200,goal:192,ground:[[0,30],[34,58],[62,70],[76,104],[108,140],[144,199]],plat:[[72,73,10]],
  raise:[[8,12,1],[13,16,2],[17,20,3],[21,24,2],[40,44,1],[45,49,2],[80,84,2],[85,89,4],[90,94,2],[112,116,1],[117,121,3],[122,126,5],[127,131,3]],
  blocks:[[6,8,3],[7,8,4],[8,8,3],[26,8,2],[27,8,3],[28,8,2],[52,6,3],[53,6,3],[66,8,2],[67,8,9],[68,8,2],[96,8,3],[97,8,4],[98,8,3],[136,8,3],[137,8,3],[160,8,2],[161,8,3],[162,8,2],[180,8,3]],
  pipes:[[36,2],[100,3],[150,2],[166,4]],fl:[[36,2],[100,3],[166,4]],
  en:[['sl',10,11],['rb',19,9],['rb',28],['sl',42,11],['ar',47,10],['rb',54],['ar',65],['sl',68],['rb',82,10],['ar',87,8],['sl',92,10],['sl',103],['rb',110],['sl',114,11],['ar',124,7],['rb',129,9],['av',135],['sl',146],['rb',154],['ar',158],['sl',164],['rb',172],['av',176],['sl',184],['ar',187]],
  bat:[[3,10],[4,10],[5,10],[30,7],[31,6],[32,5],[33,6],[34,7],[58,7],[59,6],[60,5],[61,6],[62,7],[70,8],[72,8],[73,8],[74,7],[75,7],[104,7],[105,6],[106,5],[107,6],[108,7],[140,7],[141,6],[142,5],[143,6],[144,7]]},
3:{W:156,goal:152,goalY:12,spawnY:12,bg:'circuit',
  /* 城ステージ：基盤背景＋鉄床。走行ラインは平らに保ち、上空に城壁と回収ルートを配置 */
  groundTile:12,
  ground:[[0,23],[27,50],[54,77],[81,104],[108,131],[135,155]],
  raise:[],plat:[],
  /* 城壁・塔のシルエット（プレイヤーのジャンプ空間より高い位置） */
  blocks:[
    [7,1,12],[8,1,12],[9,1,12],[10,1,12],[11,1,12],[12,1,12],[13,1,12],[14,1,12],[15,1,12],[16,1,12],[17,1,12],[18,1,12],[19,1,12],[20,1,12],
    [8,0,12],[11,0,12],[14,0,12],[17,0,12],[20,0,12],
    [31,1,12],[32,1,12],[33,1,12],[34,1,12],[35,1,12],[36,1,12],[37,1,12],[38,1,12],[39,1,12],[40,1,12],[41,1,12],[42,1,12],[43,1,12],[44,1,12],[45,1,12],[46,1,12],
    [32,0,12],[35,0,12],[38,0,12],[41,0,12],[44,0,12],
    [58,1,12],[59,1,12],[60,1,12],[61,1,12],[62,1,12],[63,1,12],[64,1,12],[65,1,12],[66,1,12],[67,1,12],[68,1,12],[69,1,12],[70,1,12],[71,1,12],[72,1,12],[73,1,12],
    [59,0,12],[62,0,12],[65,0,12],[68,0,12],[71,0,12],
    [85,1,12],[86,1,12],[87,1,12],[88,1,12],[89,1,12],[90,1,12],[91,1,12],[92,1,12],[93,1,12],[94,1,12],[95,1,12],[96,1,12],[97,1,12],[98,1,12],[99,1,12],[100,1,12],
    [86,0,12],[89,0,12],[92,0,12],[95,0,12],[98,0,12],
    [112,1,12],[113,1,12],[114,1,12],[115,1,12],[116,1,12],[117,1,12],[118,1,12],[119,1,12],[120,1,12],[121,1,12],[122,1,12],[123,1,12],[124,1,12],[125,1,12],[126,1,12],[127,1,12],
    [113,0,12],[116,0,12],[119,0,12],[122,0,12],[125,0,12],
    [139,1,12],[140,1,12],[141,1,12],[142,1,12],[143,1,12],[144,1,12],[145,1,12],[146,1,12],[147,1,12],[148,1,12],[149,1,12],[150,1,12],[151,1,12],[152,1,12],[153,1,12],[154,1,12],
    [140,0,12],[143,0,12],[146,0,12],[149,0,12],[152,0,12],
    /* はてなボックス：床から4マス上。電池・CPU強化・HP回復を混ぜる */
    [8,8,3],[16,8,3],[34,8,4],[42,8,3],
    [58,8,3],[68,8,10],[85,8,4],[96,8,3],
    [113,8,3],[122,8,4],[138,8,3],[148,8,10],
    /* 見えない隠しHPブロック。ジャンプで叩くと出現 */
    [22,8,8],[76,8,8],[103,8,8],[131,8,8],
    /* レンガの中に隠れたRyzen強化アイテム */
    [38,7,9],[91,7,9],[127,7,9]
  ],
  pipes:[],fl:[],
  lava:[[24,26],[51,53],[78,80],[105,107],[132,134]],
  /* 敵は各エリアに小隊で配置。最後は城門前に大群 */
  en:[
    ['rb',12,12],['sl',20,12],['rb',31,12],['ar',36,12],['rb',46,12],['sl',48,12],
    ['bk',57,12],['rb',61,12],['ar',70,12],['sl',74,12],['rb',84,12],['av',88,12],
    ['sl',98,12],['rb',102,12],['bk',111,12],['rb',116,12],['ar',124,12],['sl',129,12],
    ['rb',136,12],['sl',138,12],['ar',140,12],['bk',142,12],['rb',144,12],['sl',146,12],['ar',148,12],['bk',150,12]
  ],
  /* バッテリーを連続した列・ジャンプ弧・溶岩越えのご褒美として大量配置 */
  bat:[
    [3,10],[4,10],[5,10],[6,9],[10,8],[12,9],[14,10],[17,10],[20,9],[22,8],[23,8],
    [25,8],[26,8],[27,8],[28,9],[29,10],[31,9],[33,8],[35,8],[36,9],[39,8],[40,9],[44,8],[45,9],[48,8],[49,9],
    [51,8],[52,8],[53,8],[54,8],[56,9],[57,8],[60,8],[63,9],[65,8],[66,10],[70,9],[72,8],[74,9],[75,8],[77,8],
    [79,8],[80,8],[81,8],[83,9],[84,8],[87,8],[89,9],[90,8],[93,8],[95,9],[97,8],[99,9],[101,8],[104,8],
    [106,8],[108,8],[110,9],[111,8],[114,8],[116,9],[118,8],[120,8],[121,9],[124,9],[126,8],[128,9],[130,8],
    [133,8],[135,8],[136,9],[137,8],[139,8],[142,9],[144,8],[145,9],[147,8],[149,8],[151,8],[153,9]
  ]},
4:{W:200,goal:192,ground:[[0,34],[38,62],[66,100],[104,131],[135,199]],
  raise:[[14,17,1],[18,21,2],[22,25,3],[26,29,2],[30,32,1],[78,81,1],[82,85,2],[86,89,3],[90,93,2],[140,143,1],[144,147,2],[148,151,3],[152,155,4],[156,159,3],[160,163,2],[164,166,1]],
  plat:[[44,47,9],[116,119,8]],
  blocks:[[12,8,3],[13,8,2],[14,8,4],[15,8,2],[16,8,3],[38,8,8],[39,8,3],[40,8,2],[50,7,2],[51,7,3],[52,7,9],[53,7,2],[66,6,3],[86,6,3],[87,6,4],[88,6,8],[96,8,2],[97,8,3],[98,8,8],[99,8,2],[110,8,3],[111,8,4],[112,8,3],[124,6,2],[125,6,3],[126,6,2],[136,8,3],[137,8,2],[166,7,3],[167,7,4],[168,7,3],[180,8,2],[181,8,3],[182,8,8],[186,6,3],[187,6,2]],
  pipes:[[58,2],[96,3],[122,2],[174,4]],fl:[[58,2],[174,4]],
  en:[['rb',10],['sl',16,11],['rb',23,9],['sl',30,11],['rb',42],['sl',54],['ar',60],['rb',46,9],['rb',72],['sl',80,11],['rb',92,10],['sl',106],['sl',117,8],['rb',118,8],['ar',128],['sl',140,11],['rb',150,9],['sl',158,9],['rb',170],['sl',186]],
  bat:[[8,10],[9,10],[10,10],[30,10],[31,10],[46,7],[47,6],[48,5],[74,10],[100,6],[101,5],[102,6],[120,6],[121,5],[146,7],[147,6],[176,6],[177,5],[178,6]]},5:{W:210,goal:204,ground:[[0,44],[48,80],[84,128],[132,160],[164,209]],
  raise:[[98,101,1],[102,105,2],[106,109,3],[110,113,4],[114,117,5],[118,121,4],[122,125,3],[126,128,2],[136,139,1],[140,143,2],[144,147,3],[148,151,2],[166,169,1],[170,173,2],[174,177,3],[178,181,4],[182,185,3],[186,189,2]],
  plat:[[56,59,9],[62,65,8],[190,193,9]],
  blocks:[[10,8,3],[11,8,4],[12,8,2],[27,8,8],[28,8,3],[29,8,3],[30,8,2],[44,6,3],[45,6,4],[46,6,3],[90,6,3],[91,5,2],[92,6,9],[93,6,3],[150,7,3],[151,7,4],[152,7,3],[200,8,3]],
  pipes:[[24,2],[66,3]],fl:[[66,3]],
  en:[['rb',6],['sl',18],['rb',30],['sl',38],['rb',57,9],['sl',60],['rb',76],['sl',88],['sl',111,8],['rb',99,11],['bk',134],['sl',139,11],['rb',145,9],['ar',149,10],['bk',171,10],['sl',183,9],['rb',191,9],['sl',199]],
  bat:[[8,10],[9,10],[30,6],[31,6],[62,6],[63,6],[88,5],[89,5],[121,6],[140,7],[141,7],[185,6],[196,7]]},6:{W:230,goal:222,goalY:9,ground:[],plat:[],raise:[],blocks:[],pipes:[],fl:[],en:[['rb',20,9],['rb',49,10],['rb',79,10],['rb',109,10],['rb',139,10],['rb',169,10],['rb',199,10]],
  /* 完全浮遊アスレチック：緑の棒だけで構成。支柱・地面なし */
  bars:[
    [2,11,5,'x',0,0], [10,10,5,'x',1.2,.035], [18,9,4,'x',0,0], [25,10,5,'y',1.5,.03],
    [33,8,4,'x',0,0], [40,9,5,'x',1.4,.04], [48,10,4,'x',0,0], [55,8,5,'c',1.5,.03],
    [63,7,4,'x',0,0], [70,9,5,'y',1.3,.04], [78,10,4,'x',0,0], [85,8,5,'x',1.6,.03],
    [93,7,4,'c',1.5,.025], [100,9,5,'x',1.4,.035], [108,10,4,'x',0,0], [115,8,5,'y',1.5,.04],
    [123,7,4,'x',0,0], [130,9,5,'c',1.4,.03], [138,10,4,'x',0,0], [145,8,5,'x',1.5,.04],
    [153,7,4,'y',1.4,.03], [160,9,5,'x',1.4,.035], [168,10,4,'x',0,0], [175,8,5,'c',1.5,.025],
    [183,7,4,'x',0,0], [190,9,5,'y',1.4,.04], [198,10,4,'x',0,0], [205,8,5,'x',1.5,.03],
    [213,7,4,'c',1.5,.025], [220,9,6,'x',0,0]
  ],
  bat:[[5,10],[6,10],[7,10],[20,8],[21,8],[36,7],[37,7],[52,9],[53,9],[68,6],[69,6],[84,7],[85,7],[100,8],[101,8],[116,7],[117,7],[132,8],[133,8],[148,7],[149,7],[164,8],[165,8],[180,6],[181,6],[196,8],[197,8],[212,6],[213,6],[224,8]]}};
/* CPUごとのHP上限：i5第6世代=1 / i5第8世代=2 / i7第8世代=3 / Ryzen=4 */
const CAP=[1,2,3,4];
function respawn(){mk(CUR_LV?levelCfg(CUR_LV):CFG[stg]);cpu=1;hp=CAP[1];star=0;time=CUR_LV?300:TL[stg];cam=0;pops=[];bu={};
  p={x:40,y:stg===6?120:150,vx:0,vy:0,g:0,f:1,inv:0,jh:1,h:PH,cr:0,ah:1,ch:0,rt:0,bar:null}}
let lives=3,rsp=0;
let DEV_INF=false,DEV_FLY=false,SFC_MODE=false,DEV_OK=false;
function death(){setTimeout(progSave,0);if(DEV_INF){sfx('hurt');st='respawn';rsp=0;return}lives--;sfx('hurt');if(lives<=0){lives=0;st='over';ot=0;sfx('gameover');palcadeFinish();return}st='respawn';rsp=0}
function newGame(){GOAL_TEST=false;stg=1;score=0;coins=0;lives=3;respawn();st='play';bgmStart()}
function nextStage(){mapMusicStop();setTimeout(progSave,0);const h=hp,c=cpu;clearedMax=Math.max(clearedMax,stg);stg++;mapMax=Math.max(mapMax,clearedMax+1);respawn();cpu=c;hp=h;st='map';mapSel=STAGE_NODE[stg];mapAnim=null;mpStop();ME={u:0,d:0,l:0,r:0}}

/* ---------- Sound v3: 重低音サブベース / サイドチェイン / リバーブ / ピンポンディレイ ---------- */
let AC,ENG=null,slotSoundTick=0;
/* SFCモード用の音源処理：SPC700/S-DSPの『32kHz・やわらかい高域・エコー』を近似（実機の波形再現ではない） */
let SFC_IN=null,SFC_LP=null,SFC_WET=null,SFC_CRUSH=null;
const _nodeConnect=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(d,...r){if(SFC_IN&&AC&&d===AC.destination)d=SFC_IN;return _nodeConnect.call(this,d,...r)};
/* SPC700風 8ボイス：16bit/SFCモードでは同時に鳴る音を8つまでにし、超えたら一番古い音を止める */
const SPC_VOICES=[];const SPC_MAX=8;
function spcVoice(n){if(!(DEPTH==='16'||SFC_MODE))return;SPC_VOICES.push(n);
  n.addEventListener('ended',()=>{const i=SPC_VOICES.indexOf(n);if(i>=0)SPC_VOICES.splice(i,1)});
  while(SPC_VOICES.length>SPC_MAX){const k=SPC_VOICES.findIndex(v=>!v._bgm);if(k<0)break;const o=SPC_VOICES.splice(k,1)[0];try{o.stop()}catch(e){}}}
{const _os=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...a){spcVoice(this);return _os.apply(this,a)}}
{const _bs=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){spcVoice(this);return _bs.apply(this,a)}}
/* BRR風サンプル：16サンプルごとに4bit量子化（ブロック単位のスケール）。BGMを16bit/SFCモードで変換して再生 */
function brrBuf(buf){if(buf._brr)return buf._brr;const a=audio();const out=a.createBuffer(buf.numberOfChannels,buf.length,buf.sampleRate);
  for(let c=0;c<buf.numberOfChannels;c++){const x=buf.getChannelData(c),y=out.getChannelData(c);
    for(let b=0;b<x.length;b+=16){let m=0;const e=Math.min(b+16,x.length);for(let i=b;i<e;i++){const v=Math.abs(x[i]);if(v>m)m=v}
      let k=Math.ceil(Math.log2(m/7+1e-9));k=Math.max(-12,Math.min(0,k));const st=Math.pow(2,k);
      for(let i=b;i<e;i++){let q=Math.round(x[i]/st);q=q<-8?-8:q>7?7:q;y[i]=q*st}}}
  buf._brr=out;return out}
function spcBuf(buf){return (DEPTH==='16'||SFC_MODE)?brrBuf(buf):buf}
let CRUSH_CURVE=null;
function sfcChain(){if(SFC_IN||!AC)return;const a=AC;
  CRUSH_CURVE=new Float32Array(65536);for(let i=0;i<65536;i++){const x=i/32768-1;CRUSH_CURVE[i]=Math.round(x*32)/32}
  SFC_IN=a.createGain();SFC_CRUSH=a.createWaveShaper();SFC_LP=a.createBiquadFilter();SFC_LP.type='lowpass';SFC_LP.Q.value=.7;
  const dl=a.createDelay(1);dl.delayTime.value=.12;const fb=a.createGain();fb.gain.value=.3;SFC_WET=a.createGain();
  SFC_IN.connect(SFC_CRUSH);SFC_CRUSH.connect(SFC_LP);
  _nodeConnect.call(SFC_LP,a.destination);
  SFC_LP.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(SFC_WET);
  _nodeConnect.call(SFC_WET,a.destination);
  sfcSetAudio(SFC_MODE||DEPTH==='16')}
/* SFC風の音源：on=trueでサンプリング帯域・量子化・エコーをSPC700風にする */
function sfcSetAudio(on){if(!SFC_IN)return;SFC_LP.frequency.value=on?11000:22050;SFC_WET.gain.value=on?.25:0;SFC_CRUSH.curve=on?CRUSH_CURVE:null}
function audio(){AC=AC||new (window.AudioContext||/** @type {any} */ (window).webkitAudioContext)();if(AC.state!=='running')AC.resume().catch(()=>{});if(!SFC_IN)sfcChain();return AC}
const mtof=m=>440*Math.pow(2,(m-69)/12);
const NPC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function nmidi(n){let pc=NPC[n[0]],i=1;if(n[i]==='#'){pc++;i++}else if(n[i]==='b'){pc--;i++}return 12*(parseInt(n.slice(i),10)+1)+pc}
function parseMel(str,tr){const ev=[];let s=0;for(const tk of str.trim().split(/\s+/)){const q=tk.split(':'),len=+q[1];if(q[0]!=='R')ev.push({s,m:nmidi(q[0])+tr,len});s+=len}return{ev,total:s}}

/* ===== 曲データ（8小節=128ステップ・16分音符グリッド） ===== */
const MEL1="A5:3 F#5:1 A5:2 D6:2 C#6:2 A5:2 F#5:4 E5:2 A5:2 C#6:4 B5:2 A5:2 E5:4 D5:2 F#5:2 B5:4 A5:2 F#5:2 D5:2 F#5:2 B5:3 G5:1 B5:2 D6:2 E6:2 D6:2 B5:4 D6:3 A5:1 D6:2 F#6:2 E6:2 D6:2 A5:4 C#6:2 E6:2 A6:4 E6:2 C#6:2 A5:2 C#6:2 B5:2 D6:2 G6:4 F#6:2 D6:2 B5:4 E6:2 C#6:2 A5:2 E5:2 C#6:2 E6:2 A6:4";
const MEL2="E6:3 C#6:1 E6:2 A6:2 G#6:2 E6:2 C#6:4 B5:2 E6:2 G#6:4 F#6:2 E6:2 B5:4 C#6:2 F#6:2 A6:4 G#6:2 F#6:2 C#6:2 A5:2 A5:3 D6:1 F#6:2 A6:2 B6:2 A6:2 F#6:4 A6:3 E6:1 A6:2 C#7:2 B6:2 A6:2 E6:4 G#6:2 B6:2 G#6:4 F#6:2 E6:2 B5:2 E6:2 F#6:2 A6:2 D6:4 F#6:2 A6:2 B6:4 G#6:2 B6:2 E6:2 G#6:2 B6:2 G#6:2 E6:4";
const PRG1=[[2,0],[9,0],[11,1],[7,0],[2,0],[9,0],[7,0],[9,0]];   // D A Bm G D A G A
const PRG2=[[9,0],[4,0],[6,1],[2,0],[9,0],[4,0],[2,0],[4,0]];   // A E F#m D A E D E
const KICK_A=[1,0,0,0,1,0,0,0,1,0,.6,0,1,0,0,0];
const KICK_B=[1,0,0,0,1,0,.7,0,1,0,0,0,1,0,.7,0];
const SNARE=[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0];
const MUSLIB={
  1:   {bpm:150,leadTr:0, keyTr:0, mel:MEL1,prg:PRG1,k:KICK_A,bp:{2:0,6:0,10:0,14:12,15:7},hv:1,av:1,dbl:0},
  2:   {bpm:162,leadTr:-12,keyTr:0, mel:MEL2,prg:PRG2,k:KICK_B,bp:{2:0,3:0,6:0,7:12,10:0,11:0,14:12,15:7},hv:1.1,av:1.1,dbl:0},
  star:{bpm:180,leadTr:-5,keyTr:-5,mel:MEL2,prg:PRG2,k:KICK_B,bp:{2:0,3:0,6:0,7:12,10:0,11:0,14:12,15:7},hv:1.5,av:1.4,dbl:1}
};
const CFGC={};
function buildCfg(d){
  const sd=60/d.bpm/4,lead=new Array(128).fill(null);
  const pm=parseMel(d.mel,d.leadTr);
  for(const e of pm.ev)lead[e.s]=e;
  const chords=d.prg.map(([pc0,mn])=>{
    const pc=((pc0+d.keyTr)%12+12)%12,th=mn?3:4;
    let ab=54+pc;if(ab>=66)ab-=12;
    return{bassM:36+pc,pad:[48+pc,48+pc+th,48+pc+7,48+pc+12],arp:[ab,ab+th,ab+7,ab+12]};
  });
  return Object.assign({sd,lead,chords},d);
}
function getCfg(mode,s){const k=mode==='star'?'star':(MUSLIB[s]?s:1);return CFGC[k]||(CFGC[k]=buildCfg(MUSLIB[k]))}

/* ===== オーディオエンジン（マスターバス） ===== */
function audioEngine(a){
  if(ENG&&ENG.a===a)return ENG;
  const E={a,mv:.55},mk=v=>{const g=a.createGain();g.gain.value=v;return g};
  E.master=mk(.9);
  const ws=a.createWaveShaper(),cv=new Float32Array(2048);
  for(let i=0;i<2048;i++){const x=i/1024-1;cv[i]=Math.tanh(x*1.6)/Math.tanh(1.6)}
  ws.curve=cv;ws.oversample='2x';
  const cp=a.createDynamicsCompressor();
  cp.threshold.value=-16;cp.knee.value=10;cp.ratio.value=5;cp.attack.value=.004;cp.release.value=.18;
  E.master.connect(ws);ws.connect(cp);cp.connect(seOut(a));
  E.music=mk(E.mv);E.music.connect(E.master);
  E.bass=mk(1);E.bass.connect(E.music);
  E.pad=mk(1);E.pad.connect(E.music);
  E.lead=mk(1);E.lead.connect(E.music);
  E.drum=mk(1);E.drum.connect(E.music);
  E.sfx=mk(.95);E.sfx.connect(E.master);
  // サブベース用サチュレーション（小さなスピーカーでも低音の倍音が聞こえる）
  E.subIn=mk(1);
  const sw=a.createWaveShaper(),sc=new Float32Array(1024);
  for(let i=0;i<1024;i++){const x=i/512-1;sc[i]=Math.tanh(x*2.4)/Math.tanh(2.4)}
  sw.curve=sc;E.subOut=mk(.6);E.subIn.connect(sw);sw.connect(E.subOut);E.subOut.connect(E.bass);
  // ノイズ素材
  const nb=a.createBuffer(1,a.sampleRate,a.sampleRate),nd=nb.getChannelData(0);
  for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  E.nb=nb;
  // リバーブ（生成インパルス）
  const len=Math.floor(a.sampleRate*1.8),ir=a.createBuffer(2,len,a.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<len;i++){const t=i/len,n=Math.random()*2-1;lp+=(n-lp)*(.35+.5*(1-t));d[i]=lp*Math.pow(1-t,2.6)}}
  E.conv=a.createConvolver();E.conv.buffer=ir;E.revSend=mk(1);E.revOut=mk(.5);
  E.revSend.connect(E.conv);E.conv.connect(E.revOut);E.revOut.connect(E.master);
  // ピンポンディレイ
  E.dIn=mk(1);E.dL=a.createDelay(1);E.dR=a.createDelay(1);E.fb=mk(.36);
  E.dLP=a.createBiquadFilter();E.dLP.type='lowpass';E.dLP.frequency.value=3200;
  const mer=a.createChannelMerger(2);
  E.dIn.connect(E.dL);E.dL.connect(E.dR);E.dR.connect(E.dLP);E.dLP.connect(E.fb);E.fb.connect(E.dL);
  E.dL.connect(mer,0,0);E.dR.connect(mer,0,1);
  E.dOut=mk(.5);mer.connect(E.dOut);E.dOut.connect(E.master);
  E.dL.delayTime.value=E.dR.delayTime.value=.3;
  ENG=E;return E;
}
function sfSends(E,node,rev,del){
  if(rev){const g=E.a.createGain();g.gain.value=rev;node.connect(g);g.connect(E.revSend)}
  if(del){const g=E.a.createGain();g.gain.value=del;node.connect(g);g.connect(E.dIn)}
}
// 単音（ピッチスイープ付きのエンベロープ音）
function sfVo(E,o){
  const a=E.a,osc=a.createOscillator(),g=a.createGain(),at=o.at||.004;
  osc.type=o.type||'sine';osc.frequency.setValueAtTime(o.f1,o.t);
  if(o.f2&&o.f2!==o.f1)osc.frequency.exponentialRampToValueAtTime(o.f2,o.t+o.dur);
  if(o.det)osc.detune.value=o.det;
  g.gain.setValueAtTime(.0001,o.t);g.gain.linearRampToValueAtTime(o.vol,o.t+at);g.gain.exponentialRampToValueAtTime(.0001,o.t+o.dur);
  let out=g;osc.connect(g);
  if(o.lp){const f=a.createBiquadFilter();f.type='lowpass';f.Q.value=o.q||1;f.frequency.setValueAtTime(o.lp,o.t);f.frequency.exponentialRampToValueAtTime(o.lp2||o.lp,o.t+o.dur);g.connect(f);out=f}
  out.connect(o.dest||E.sfx);sfSends(E,out,o.rev,o.del);
  osc.start(o.t);osc.stop(o.t+o.dur+.03);
}
// ノイズバースト
function sfNz(E,o){
  const a=E.a,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();
  s.buffer=E.nb;s.loop=true;f.type=o.type||'bandpass';f.Q.value=o.q||.8;
  f.frequency.setValueAtTime(o.f1,o.t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,o.t+o.dur);
  g.gain.setValueAtTime(.0001,o.t);g.gain.linearRampToValueAtTime(o.vol,o.t+(o.at||.002));g.gain.exponentialRampToValueAtTime(.0001,o.t+o.dur);
  s.connect(f);f.connect(g);g.connect(o.dest||E.sfx);sfSends(E,g,o.rev,o.del);
  s.start(o.t,Math.random()*.5);s.stop(o.t+o.dur+.03);
}
// FMベル（キラキラ・水滴系）
function sfFm(E,o){
  const a=E.a,c=a.createOscillator(),m=a.createOscillator(),mg=a.createGain(),g=a.createGain();
  c.type='sine';m.type='sine';c.frequency.value=o.f;m.frequency.value=o.f*(o.ratio||3.5);
  mg.gain.setValueAtTime(o.f*(o.idx||2),o.t);mg.gain.exponentialRampToValueAtTime(o.f*.05,o.t+o.dur*.6);
  m.connect(mg);mg.connect(c.frequency);
  g.gain.setValueAtTime(.0001,o.t);g.gain.linearRampToValueAtTime(o.vol,o.t+.003);g.gain.exponentialRampToValueAtTime(.0001,o.t+o.dur);
  c.connect(g);g.connect(o.dest||E.sfx);sfSends(E,g,o.rev,o.del);
  c.start(o.t);m.start(o.t);c.stop(o.t+o.dur+.03);m.stop(o.t+o.dur+.03);
}
// スーパーソー系リード（デチューンsaw×2 + square、フィルターエンベロープ、ビブラート）
function sfSaw(E,o){
  const a=E.a,lp=a.createBiquadFilter(),g=a.createGain(),t=o.t,len=o.len;
  lp.type='lowpass';lp.Q.value=o.q||2;
  lp.frequency.setValueAtTime(o.lp0||Math.min(o.hz*2.5,2500),t);
  lp.frequency.linearRampToValueAtTime(o.lp1||Math.min(o.hz*7,8500),t+.03);
  lp.frequency.exponentialRampToValueAtTime(o.lp2||Math.min(o.hz*3.5,4500),t+len*.9);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.vol,t+.006);
  g.gain.linearRampToValueAtTime(o.vol*.8,t+len*.8);g.gain.linearRampToValueAtTime(.0001,t+len);
  lp.connect(g);g.connect(o.dest||E.lead);sfSends(E,g,o.rev,o.del);
  let lfo=null,lg=null;
  if(o.vib&&len>.16){lfo=a.createOscillator();lg=a.createGain();lfo.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(9,t+.18);lfo.connect(lg);lfo.start(t);lfo.stop(t+len+.03)}
  for(const [ty,dt,v] of [['sawtooth',-9,.5],['sawtooth',9,.5],['square',0,.28]]){
    const os=a.createOscillator(),og=a.createGain();
    os.type=ty;os.frequency.value=o.hz;os.detune.value=dt;og.gain.value=v;os.connect(og);og.connect(lp);
    if(lg)lg.connect(os.detune);
    os.start(t);os.stop(t+len+.03);
  }
}
const sfSv=(E,o)=>sfSaw(E,Object.assign({dest:E.sfx},o));
function mDuckMusic(E,t,amt,dur){const g=E.music.gain;g.cancelScheduledValues(t);g.setValueAtTime(E.mv*amt,t);g.linearRampToValueAtTime(E.mv,t+dur)}

/* ===== ドラム・ベース・パッド（BGM用） ===== */
function mKick(E,t,v){
  const a=E.a,o=a.createOscillator(),g=a.createGain();
  o.type='sine';o.frequency.setValueAtTime(200,t);o.frequency.exponentialRampToValueAtTime(50,t+.06);o.frequency.exponentialRampToValueAtTime(36,t+.34);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.72*v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.36);
  o.connect(g);g.connect(E.drum);o.start(t);o.stop(t+.4);
  sfNz(E,{t,dur:.025,vol:.3*v,type:'bandpass',f1:3000,q:.7,dest:E.drum});
  sfNz(E,{t,dur:.05,vol:.25*v,type:'lowpass',f1:300,dest:E.drum});
}
function mSnare(E,t,v){
  sfNz(E,{t,dur:.2,vol:.3*v,type:'bandpass',f1:2200,q:.7,dest:E.drum,rev:.22});
  sfVo(E,{t,type:'sine',f1:210,f2:130,dur:.11,vol:.38*v,dest:E.drum});
  for(const d of [0,.011,.022])sfNz(E,{t:t+d,dur:.025,vol:.12*v,type:'bandpass',f1:1500,q:.9,dest:E.drum,rev:.15});
}
function mHat(E,t,v,open){sfNz(E,{t,dur:open?.16:.04,vol:(open?.13:.16)*v,type:'highpass',f1:8000,q:.5,dest:E.drum})}
function mCrash(E,t,v){sfNz(E,{t,dur:1.4,vol:.16*v,type:'highpass',f1:5500,q:.5,dest:E.drum,rev:.3})}
function mDuck(E,t,amt){for(const b of [E.bass,E.pad]){const p=b.gain;p.cancelScheduledValues(t);p.setValueAtTime(amt,t);p.linearRampToValueAtTime(1,t+.15)}}
function mSub(E,t,m,len,vol){
  const a=E.a,o=a.createOscillator(),g=a.createGain();
  o.type='sine';o.frequency.value=mtof(m);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.setValueAtTime(vol,t+len-.06);g.gain.linearRampToValueAtTime(.0001,t+len);
  o.connect(g);g.connect(E.subIn);o.start(t);o.stop(t+len+.03);
}
function mBass(E,t,m,len,vol){
  const a=E.a,f=mtof(m),lp=a.createBiquadFilter(),g=a.createGain();
  lp.type='lowpass';lp.Q.value=5;lp.frequency.setValueAtTime(1500,t);lp.frequency.exponentialRampToValueAtTime(320,t+Math.max(.06,len*.8));
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.setValueAtTime(vol,t+len*.7);g.gain.linearRampToValueAtTime(.0001,t+len);
  lp.connect(g);g.connect(E.bass);
  for(const [ty,dt,v] of [['sawtooth',0,.55],['square',4,.3]]){const o=a.createOscillator(),og=a.createGain();o.type=ty;o.frequency.value=f;o.detune.value=dt;og.gain.value=v;o.connect(og);og.connect(lp);o.start(t);o.stop(t+len+.03)}
}
function mPad(E,t,notes,len){
  const a=E.a;
  for(const m of notes){
    const f=mtof(m),lp=a.createBiquadFilter(),g=a.createGain();
    lp.type='lowpass';lp.frequency.value=1800;
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.05,t+.08);g.gain.setValueAtTime(.05,t+len-.2);g.gain.linearRampToValueAtTime(.0001,t+len+.05);
    lp.connect(g);g.connect(E.pad);sfSends(E,g,.4,0);
    for(const d of [-8,8]){const o=a.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;o.connect(lp);o.start(t);o.stop(t+len+.08)}
  }
}
function mPluck(E,t,f,v){sfFm(E,{t,f,ratio:2,idx:1.1,dur:.28,vol:.12*v,dest:E.lead,rev:.35,del:.4})}

/* ===== 1ステップ分の演奏 ===== */
function playStep(a,cf,i,t){
  const E=audioEngine(a),sd=cf.sd,bar=Math.floor(i/16)%8,s=i%16,cyc=Math.floor(i/128),ch=cf.chords[bar];
  const fill=(bar===7&&s>=12);
  // ドラム
  const kv=fill&&s===12?0:cf.k[s];
  if(kv){mKick(E,t,kv);mDuck(E,t,.2)}
  if(fill){mSnare(E,t,.45+.17*(s-12))}else if(SNARE[s])mSnare(E,t,1);
  if(bar===0&&s===0)mCrash(E,t,1);
  if(s%4===2)mHat(E,t,cf.hv,true);else if(s%4===0)mHat(E,t,.7*cf.hv,false);else mHat(E,t,.32*cf.hv,false);
  // 重低音（サブベース: 1小節ドローン + ミッドベース）
  if(s===0){mSub(E,t,ch.bassM-12,sd*16*.98,.34);mPad(E,t,ch.pad,sd*16)}
  const off=cf.bp[s];
  if(off!==undefined)mBass(E,t,ch.bassM+off,(cf.bp[s+1]!==undefined?1:2)*sd*.9,.27);
  // きらめくアルペジオ（水滴）
  const ap=[0,1,2,3,2,1,2,3,0,1,2,3,2,1,3,2][s];
  mPluck(E,t,mtof(ch.arp[ap]+(cyc%2===1&&s%8===0?12:0)),(s%4===0?1:.7)*cf.av);
  // リード
  const L=cf.lead[i%128];
  if(L){
    const hz=mtof(L.m),len=L.len*sd*.95;
    sfSaw(E,{t,hz,len,vol:.3,rev:.28,del:.3,vib:1});
    if(cyc%2===1)sfVo(E,{t,type:'triangle',f1:hz*2,dur:len,vol:.09,dest:E.lead,at:.01,rev:.2});
    if(cf.dbl)sfSaw(E,{t,hz:hz/2,len,vol:.14,rev:.15});
  }
}

/* ===== スケジューラー（ゲームのフレームとは独立した正確なタイミング） ===== */
const BGM3={step:0,next:0,timer:null,mode:'stage',stg:0};
function bgmSched(){
  if(st!=='play'&&st!=='card'){BGM3.next=0;return}
  const mode=(st==='play'&&star>0)?'star':'stage';
  if(stg!==BGM3.stg){BGM3.stg=stg;BGM3.step=0;BGM3.next=0}
  BGM3.mode=mode;
  let a;try{a=audio()}catch(e){return}
  if(a.state!=='running')return;
  const cf=getCfg(mode,stg),E=audioEngine(a);
  if(!BGM3.next||BGM3.next<a.currentTime-.1)BGM3.next=a.currentTime+.06;
  E.dL.delayTime.value=E.dR.delayTime.value=cf.sd*3;
  while(BGM3.next<a.currentTime+.3){
    try{playStep(a,cf,BGM3.step,BGM3.next)}catch(e){}
    BGM3.step++;BGM3.next+=cf.sd;
  }
}
/* ---- ファミコン方式BGM：8bit=NES（nes_inst.bin + nes_score.z）、16bit=SPC700（spc_inst.bin + spc_score.z）。
   音色は1周期分の波形、楽譜は音程と長さだけ。再生時に音へ変換して、ループ用のバッファにする ---- */
const FC_DATA={
  nes:{inst:'BQAgAP////8AAAAAAAAAAAAAAAAAIAD//////////wAAAAAAAAAAACAA//8AAAAAAAAAAAAAAAAAAAAgAIdlQyEBI0VniavN7//ty6kBAAIAAAABERER4RERERIiIt0iIiIiIiPDwzMzMzMzzMwzNERERLREtERERES7RLtEVVVVpaWlpVVVVaqqqqpVVVWlVVVWlmZmmWZmZplmZpaWZmaWlmaZmWZmmZlmlmaWZpZmlplmmXeId4iHh4eHh4eHeIiIiIiIiHh3d3d3d3eIh3d3d3d3h3h3d3d3d4h4h3d3d3eHiHh3d3d3iIeIh3d3d4d4h3h3d3eIeHh4h3d3h4iIiHh3d4iHd3eIh3eHeHd3h3h3iHiHd4h4h4eIeHeHiHiIh4iHiIeId3iHeId4h4d4eHh4eHiIeIiIiIiId4h3d3d3d4eHh3d3d3eIiIh3',score:'eNrtlcFqwkAURWdeX0sGJt34E4UuWoogYgiihIQgkRCRgls/pz/TL2yfN5khWWQRRV0YkMudmzfnXWZjUf2oZ/WrcrYp2Zzslm1BdiOebYKkYBwRbslWbEuYDdusDt1AxrbNkbGKbMknQo6ZwkFEM6zY4KvM5C9WkUqRyN2KG6wM7xgcakKBNyuouesL1xdLt8LrrpWXqJFDSyzNXYd9t/8jv8N2YvVBqT+ltIrZLMjEZNZsVmSW4tnMkawYR4RrMimbBGbJJqpDNxCxaXNkLCWT8IkQY2blIKIRVizxVWbiFyP1FkjkbsoNVoYzBoeaUODNCmru+sL1xcSt8Jq18gQ1YmiCpbHrkAthYkjprQ4qHex1cIB635fnOih0UOJYtnxfvnGob6j3fXnmPu2g3vfl1+4/tM+jvc+1+w/tMzR/0vqdwhmFol9Q7+UXQ+dd/0bhFPrR9Z8URtBZ1w/l93Hu1Wcov4/T58f3v/P7T0LWNNWv8ud41IFooq335+W1Xs4Z+SP/ZvyjZvGiknt/Xl7r5ZyRP/Jvwxf/D259h38='},
  spc:{inst:'BwS0jDxAAMAFdlZ2ZmZmZsBmZmZmZnZWdcALmrqaqqqqqsGqqqqqqpq6mwr6eDxAAMAFdlZ2ZmZmZsBmZmZmZnZWdcALmrqaqqqqqsGqqqqqqpq6mwI8KB5AAMABI0Vnd3d3ZsBlVEQzMyIhEMAA/+7t3dzMu8GqqZmZmavN7wKMPB5AAMAAESIzRFVmd8B3dmVUQzIhEMAA/+7dzLuqmcGZmqu8zd7v8AE8AApAAMABEjNFVmZ3d8B3d3ZmVUMyEcAP/t3LuqqZmcGZmZqqu83e/wFaABQAAcAmTNWVQN3PAcB0J8spkAYgDMCcPOlb1gUkocAF4a7bXnEiO8D8+nwtUrVmG8DGG2Ie/JUB1MCem3LwXhPgRsC2lFv1kkA8zsC+ce1/cAZB9cD2rwfEMyfvycDGWiAS1wIrr8BFOmRQaZnMscCRs51hUiwZR8BZ7aJNVLRsEsAqIlTTVrksFsHs8q6yXuHM7wESAAZAAMBu7moAB6BewsBMO2AP3UKxIsAZFfEv/9LFAMHvDX3xLUG+Ug==',score:'eNrtVsFq21AQ3N1sbD146sW/0EOgh4YQCCFGGAdVQhgbIRNKc8mh59JPCD333Hs/oZCP6F+165GekCkqFa0xNAIzzJs3Ozs8dHBVfaan9++m9Ia/UaE+E1+I36hfi18ZV59CWSuOEDfiK/UlyEp9XovBkKvv5pitEl/qLqGAZx1CDHOsWOHWPMXEk1AGxWYrbWLNvFXkSCNaeLNCmtm2cD1YhhUtbjt6iRoFsMTSInS42+//nN9hM/P8xPdEP4iYEnU34hJxt+qW4hbG1V1DWSqOEG/FZepSkIW6eS0Gw1xdN8dsmbhUdwkJPMsQYjjHigVuzZNMnBW8gWKzmTaxZs4VOdKIFt6skGa2LVwPpmFFi3lHT1EjAaZYmoQOhSXMnHxn4g1HFUd3HN0DW96nFxytOSpxLDu8T1+FqLfAlvfpebjaAlvepx+6/9A+z+19Dt1/aJ+h+skjMb+S+Epiwwtgy+2XAK/3+ZnEl8DX+/xc4jnwap8Pze/LOVafofl9OX18fP8jv/8s1kf6Si/5BU1/QQaejrf/w+3pB/pEpJSyt8sRj4MnO5x8oY9sf8seODLhdzj9A8/orJ2791Qjhvbd/yXv4r/KHPPH/MPl/wSxhYnQ'}
};
const FCM=(()=>{
function mtof(m){return 440*Math.pow(2,(m-69)/12)}

async function inflate(bytes){const s=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(s).arrayBuffer())}

function nesParse(d){let p=0;const n=d[p++],out=[];
  for(let k=0;k<n;k++){const typ=d[p],L=d[p+1]|(d[p+2]<<8);p+=3;const w=new Float64Array(L);
    for(let i=0;i<L;i+=2){const b=d[p+(i>>1)];w[i]=b>>4;if(i+1<L)w[i+1]=b&15}
    p+=L>>1;out.push({typ,w,L})}
  return out}

function parseScore(d){const bpm=d[2]|(d[3]<<8),n=d[4];let p=5;const chs=[];
  for(let c=0;c<n;c++){const inst=d[p],cnt=d[p+1]|(d[p+2]<<8);p+=3;const ev=[];
    for(let k=0;k<cnt;k++)ev.push([d[p+3*k],d[p+3*k+1],d[p+3*k+2]]);p+=3*cnt;chs.push({inst,ev})}
  return{bpm,chs}}
function nesRender(insts,sc,SR){const{bpm,chs}=parseScore(sc),tick=60/bpm/4*SR;
  let total=0;for(const c of chs){let s=0;for(const e of c.ev)s+=e[1];total=Math.max(total,s)}
  const out=new Float64Array(Math.floor(total*tick)+SR);
  for(const c of chs){const I=insts[c.inst],L=I.L,w=I.w;let cur=0;
    for(const [note,dur,vol] of c.ev){
      const start=Math.floor(cur*tick+.5),n=Math.floor(dur*tick+.5),on=Math.floor(n*.9);cur+=dur;
      if(note===0||vol===0)continue;
      const amp=vol/15*.5;
      if(I.typ===1){const r=mtof(note)/mtof(69);
        for(let i=0;i<on;i++){const idx=Math.floor(i*r);if(idx>=L)break;out[start+i]+=((w[idx]-7.5)/7.5)*amp}}
      else{const f=mtof(note)*L/SR;
        for(let i=0;i<on;i++){const idx=Math.floor(i*f)%L;out[start+i]+=((w[idx]-7.5)/7.5)*amp}}
    }}
  let mx=0;for(const v of out)mx=Math.max(mx,Math.abs(v));
  for(let i=0;i<out.length;i++)out[i]=out[i]/mx*.8;
  return out}

function brrDecode(d,p,nb){const v=[];for(let b=0;b<nb;b++){const s=d[p+b*9]>>4;
  for(let k=1;k<=8;k++){const byt=d[p+b*9+k];for(const n0 of [byt>>4,byt&15]){let n=n0;if(n>=8)n-=16;v.push(n*Math.pow(2,s-1))}}}
  return v}

function spcParse(d){let p=1;const n=d[0],out=[];
  for(let k=0;k<n;k++){const a=d[p],dd=d[p+1],sus=d[p+2]/255,r=d[p+3],L=d[p+4]|(d[p+5]<<8);p+=6;
    const nb=Math.floor((L+15)/16);const w=brrDecode(d,p,nb).slice(0,L);p+=nb*9;
    out.push({a,d:dd,sus,r,w:Float64Array.from(w),L})}
  return out}

function spcRender(insts,sc){
  const SR=32000,bpm=sc[2]|(sc[3]<<8),ecms=sc[4],ecfb=sc[5],ecvol=sc[6],nch=sc[7];
  const tick=60/bpm/4*SR;let p=8;const chs=[];
  for(let c=0;c<nch;c++){const inst=sc[p],pan=sc[p+1],echo=sc[p+2],cnt=sc[p+3]|(sc[p+4]<<8);p+=5;
    const ev=[];for(let k=0;k<cnt;k++)ev.push([sc[p+3*k],sc[p+3*k+1],sc[p+3*k+2]]);p+=3*cnt;chs.push({inst,pan,echo,ev})}
  let total=0;for(const c of chs){let s=0;for(const e of c.ev)s+=e[1];total=Math.max(total,s)}
  const size=Math.floor(total*tick)+SR;
  const OL=new Float64Array(size),OR=new Float64Array(size),EL=new Float64Array(size),ER=new Float64Array(size);
  for(const c of chs){const I=insts[c.inst],th=c.pan/255*Math.PI/2,gl=Math.cos(th),gr=Math.sin(th);let cur=0;
    const aS=Math.max(1,I.a*SR/1000),dS=Math.max(1,I.d*SR/1000),rS=Math.max(1,I.r*SR/1000);
    for(const [note,dur,vol] of c.ev){
      const start=Math.floor(cur*tick+.5),n=Math.floor(dur*tick+.5);cur+=dur;
      if(note===0||vol===0||n===0)continue;
      const amp=vol/15*.5,f=mtof(note)*I.L/SR;
      for(let i=0;i<n;i++){
        const att=Math.min(i/aS,1),rel=Math.min(Math.max((n-i)/rS,0),1);
        const env=att*(I.sus+(1-I.sus)*Math.exp(-i/dS))*rel;
        const idx=Math.floor(i*f)%I.L;
        const sig=I.w[idx]*env*amp;
        OL[start+i]+=sig*gl;OR[start+i]+=sig*gr;
        if(c.echo){EL[start+i]+=sig*gl;ER[start+i]+=sig*gr}
      }}}
  const D=Math.floor(ecms*SR/1000),fb=ecfb/255,ev=ecvol/255;
  function echoFx(e){const y=Float64Array.from(e);
    for(let s=D;s<e.length;s+=D){const end=Math.min(s+D,e.length),m=end-s;
      for(let i=0;i<m;i++){let v=0.6*y[s-D+i];if(i>0)v+=0.2*y[s-D+i-1];if(i<D-1&&s-D+i+1<s)v+=0.2*y[s-D+i+1];
        y[s+i]+=fb*v}}
    return y}
  const wL=echoFx(EL),wR=echoFx(ER);
  const L=new Float64Array(size),R=new Float64Array(size);let pk=0;
  for(let i=0;i<size;i++){L[i]=OL[i]+ev*wL[i];R[i]=OR[i]+ev*wR[i];pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]))}
  for(let i=0;i<size;i++){L[i]=L[i]/pk*.8;R[i]=R[i]/pk*.8}
  return{L,R}}

function unb64(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
return {unb64,inflate,nesParse,nesRender,spcParse,spcRender};
})();
const FC_CACHE={},FC_LOAD={};
function fcKey(){return (DEPTH==='16'||SFC_MODE)?'spc':null}
async function fcBuild(k){
  const d=FC_DATA[k],inst=FCM.unb64(d.inst),sc=await FCM.inflate(FCM.unb64(d.score)),a=audio();
  if(k==='nes'){const y=FCM.nesRender(FCM.nesParse(inst),sc,22050);const b=a.createBuffer(1,y.length,22050);b.copyToChannel(Float32Array.from(y),0);return b}
  const o=FCM.spcRender(FCM.spcParse(inst),sc);const b=a.createBuffer(2,o.L.length,32000);
  b.copyToChannel(Float32Array.from(o.L),0);b.copyToChannel(Float32Array.from(o.R),1);return b}
function fcLoad(k){if(FC_CACHE[k]||FC_LOAD[k])return;FC_LOAD[k]=1;
  fcBuild(k).then(b=>{FC_CACHE[k]=b;FC_LOAD[k]=0;if(MP.want)mpPlay();if(st==='goal')goalMusicPlay(audio())}).catch(()=>{FC_LOAD[k]=0})}

/* ---- BGM：アップロードされたmp3をループ再生。Ryzenの無敵中は再生速度を上げ（＝音程も上がる） ---- */
const BGM_B64='./assets/audio/bgm.mp3';
const MP={buf:null,src:null,gain:null,want:0,rate:1,loading:0};
/* GBCモード専用ステージBGM */
const GBC_BGM_B64='./assets/audio/gbc-bgm.mp3';
const GBC_MUSIC={buf:null,loading:0};
function gbcMusicLoad(){if(GBC_MUSIC.buf||GBC_MUSIC.loading)return;GBC_MUSIC.loading=1;const a=audio();fetch(GBC_BGM_B64).then(r=>r.arrayBuffer()).then(ab=>a.decodeAudioData(ab)).then(b=>{GBC_MUSIC.buf=b;GBC_MUSIC.loading=0;if(st==='goal'&&DEPTH==='gbc')goalMusicPlay(a);else if(MP.want&&DEPTH==='gbc'&&st==='play')mpPlay()}).catch(()=>{GBC_MUSIC.loading=0;if(st==='goal'&&DEPTH==='gbc')GOAL_MUSIC.done=true})}
const BGM_STAR_RATE=1.122;/* 約+2半音・テンポUP */

/* ゴール専用BGM：アップロードされた goal_song.mp3 をHTML内に同梱 */
const GOAL_SONG_B64='./assets/audio/goal-song.mp3';
const GOAL_MUSIC={buf:null,src:null,gain:null,loading:false,done:false};
const GOAL_WALK_SPEED=SPD[0]+0.40; // 決めポーズ後の退場速度（低性能の歩行速度+0.40）
const GOAL_SHEET_B64='./assets/images/goal-sheet.webp';
const GOAL_SHEET=new Image();GOAL_SHEET.src=GOAL_SHEET_B64;
let goalElapsedFrames=0,goalWalkSpeed=GOAL_WALK_SPEED,goalCam=0,goalWalkStarted=false,goalAnimTick=0;
/* 10列×2段のゴール用スプライト。曲の長さ約2.66秒に20コマを同期 */
const GOAL_FRAME_W=307.2,GOAL_FRAME_H=512,GOAL_ANIM_DURATION_TICKS=160;

/* ===== ゴールの決めポーズ：クラッカーのテープ🎉を降らせる ===== */
const CF=[],CF_COL=['#ff4d6d','#ffd23c','#4dd2ff','#7cff6b','#c77dff','#ff9f43','#ffffff'];
let cfOn=false,cfT=0;
function cfReset(){CF.length=0;cfOn=false;cfT=0}
function cfAdd(x,y,vx,vy,burst){const r=Math.random,tape=r()<.72;
  CF.push({x,y,vx,vy,ph:r()*6.28,sp:.1+r()*.12,rot:(r()-.5)*.9,vr:(r()-.5)*.03,c:CF_COL[Math.floor(r()*CF_COL.length)],
    tape,L:tape?12+r()*14:0,w:tape?1.3+r()*.7:1.6+r()*1.6,amp:1.5+r()*2.2,vt:.55+r()*.55,burst})}
function cfFire(){cfOn=true;cfT=0;
  /* 左右からクラッカーが弾ける */
  for(const sx of [VW*.22,VW*.78]){for(let i=0;i<26;i++){const a=-Math.PI/2+(Math.random()-.5)*1.5,v=2+Math.random()*3.2;cfAdd(sx,VH*.55,Math.cos(a)*v,Math.sin(a)*v,1)}}}
function cfStep(){
  if(!cfOn&&goalAnimTick>=136)cfFire();
  if(cfOn){cfT++;if(cfT<170&&cfT%2==0)for(let i=0;i<3;i++)cfAdd(Math.random()*VW,-6-Math.random()*10,(Math.random()-.5)*.4,.3+Math.random()*.4,0)}
  for(const q of CF){q.ph+=q.sp;q.rot+=q.vr;q.x+=q.vx+Math.sin(q.ph)*.18;q.y+=q.vy;
    q.vy+=.07;if(q.vy>q.vt)q.vy=q.vy*.9+q.vt*.1;q.vx*=.985}
  for(let i=CF.length-1;i>=0;i--)if(CF[i].y>VH+30)CF.splice(i,1)}
function cfDraw(){if(!CF.length)return;X.save();X.lineCap='round';X.lineJoin='round';
  for(const q of CF){X.save();X.translate(q.x,q.y);X.rotate(q.rot);
    if(q.tape){X.strokeStyle=q.c;X.lineWidth=q.w;X.beginPath();
      for(let i=0;i<=6;i++){const px=Math.sin(q.ph+i*.75)*q.amp,py=i*q.L/6;if(i)X.lineTo(px,py);else X.moveTo(px,py)}X.stroke()}
    else{X.fillStyle=q.c;X.scale(Math.cos(q.ph*1.3),1);X.fillRect(-q.w/2,-q.w/2,q.w,q.w*1.5)}
    X.restore()}
  X.restore()}
function drawGoalPose(){
  if(!GOAL_SHEET.complete||!GOAL_SHEET.naturalWidth)return;
  const frame=Math.min(19,Math.floor(Math.min(goalAnimTick,GOAL_ANIM_DURATION_TICKS-1)*20/GOAL_ANIM_DURATION_TICKS));
  const sx=(frame%10)*GOAL_FRAME_W,sy=Math.floor(frame/10)*GOAL_FRAME_H;
  /* 通常キャラ(約34px高)と同じ大きさ。足元=プレイヤーの接地位置(p.y+p.h)、ジャンプはコマ内で上に動く */
  const dw=29.5,dh=GOAL_FRAME_H*(dw/GOAL_FRAME_W);
  X.drawImage(GOAL_SHEET,sx,sy,GOAL_FRAME_W,GOAL_FRAME_H,
    Math.round((p.x-cam+PW/2-dw/2)*S)/S,
    Math.round((p.y+p.h-dh)*S)/S,dw,dh);
}
/* ---- 8bit用ゴール曲：元のゴール曲（ヘ長調・160BPM・2.63秒）をNES音源風に再現。矩形波2ch＋三角波（4bit量子化） ---- */
const NES_GOAL={buf:null};
function nesGoalRender(SR){
  const st=60/160/4,len=Math.floor(2.63*SR),out=new Float32Array(len),f=m=>440*Math.pow(2,(m-69)/12);
  const MEL=[[0,2,84],[2,1,81],[3,1,77],[4,2,84],[6,1,81],[7,1,77],[8,2,86],[10,2,84],[12,2,81],[14,2,84],[16,1,77],[17,1,81],[18,1,84],[19,9,89]];
  const BASS=[[0,8,41],[8,4,46],[12,4,48],[16,12,41]];
  const CH=[[0,8,[65,69,72]],[8,4,[62,65,70]],[12,4,[64,67,72]],[16,12,[65,69,72]]];
  const rel=(i,n)=>{const r=Math.floor(.012*SR);return i>n-r?Math.max(0,(n-i)/r):1};
  for(const [s,l,m] of MEL){const a=Math.floor(s*st*SR),n=Math.min(Math.floor(l*st*SR),len-a),fr=f(m);let ph=0;
    for(let i=0;i<n;i++){ph+=fr/SR;const t=i/n,end=s+l>=28?Math.min(1,(n-i)/(.45*SR)):1;
      out[a+i]+=((ph%1)<.5?1:-1)*.34*(1-.22*t)*end*rel(i,n)}}
  for(const [s,l,ns] of CH){const a=Math.floor(s*st*SR),n=Math.min(Math.floor(l*st*SR),len-a);let ph=0;
    for(let i=0;i<n;i++){const k=Math.floor(i/SR*60)%ns.length;ph+=f(ns[k])/SR;
      const end=s+l>=28?Math.min(1,(n-i)/(.45*SR)):1;out[a+i]+=((ph%1)<.25?1:-1)*.14*end*rel(i,n)}}
  for(const [s,l,m] of BASS){const a=Math.floor(s*st*SR),n=Math.min(Math.floor(l*st*SR),len-a),fr=f(m);let ph=0;
    for(let i=0;i<n;i++){ph+=fr/SR;const tri=1-4*Math.abs((ph%1)-.5),q=Math.round((tri*.5+.5)*15)/15*2-1;
      const end=s+l>=28?Math.min(1,(n-i)/(.45*SR)):1;out[a+i]+=q*.38*end*rel(i,n)}}
  let mx=0;for(let i=0;i<len;i++)mx=Math.max(mx,Math.abs(out[i]));
  for(let i=0;i<len;i++)out[i]=out[i]/mx*.8;
  return out}
function nesGoalBuf(a){if(!NES_GOAL.buf){const SR=44100,y=nesGoalRender(SR),b=a.createBuffer(1,y.length,SR);b.copyToChannel(y,0);NES_GOAL.buf=b}return NES_GOAL.buf}
/* ---- 16bit用ゴール曲：元のゴール曲をSNES（SPC700）風に再現。ステージBGMと同じ音色（リード・パッド・きらきらアルペジオ・ベース・ドラム）＋エコーで鳴らす ---- */
const SPC_GOAL={buf:null};
function spcGoalScore(){
  const T=3,chs=[];/* 1拍=16分音符=3ティック（BPM480換算＝160BPMの16分音符） */
  const mk=(inst,pan,echo,ev)=>{const o=[];let cur=0;ev.sort((a,b)=>a[0]-b[0]);
    for(const [s,l,n,v] of ev){if(s>cur)o.push([0,s-cur,0]);o.push([n,l,v]);cur=s+l}return{inst,pan,echo,ev:o}};
  const MEL=[[0,2,84],[2,1,81],[3,1,77],[4,2,84],[6,1,81],[7,1,77],[8,2,86],[10,2,84],[12,2,81],[14,2,84],[16,1,77],[17,1,81],[18,1,84],[19,9,89]];
  chs.push(mk(0,110,1,MEL.map(([s,l,n])=>[s*T,l*T,n,12])));
  const PAD1=[[0,8,69],[8,4,74],[12,4,76],[16,12,69]],PAD2=[[0,8,72],[8,4,77],[12,4,79],[16,12,72]];
  chs.push(mk(1,180,1,PAD1.map(([s,l,n])=>[s*T,l*T,n,8])));
  chs.push(mk(1,70,1,PAD2.map(([s,l,n])=>[s*T,l*T,n,7])));
  const ARP=[[16,[77,81,84,89,84,81]],[24,[77,81,84,89,84,81]]],sp=[];
  for(let t=16*T;t<28*T;t++){const a=ARP[0][1];sp.push([t,1,a[(t-16*T)%a.length],7])}
  chs.push(mk(2,200,1,sp));
  const BR=[[0,8,41],[8,4,46],[12,4,48],[16,8,41]],bs=[];
  for(const [s,l,r] of BR){for(let k=0;k<l;k++){const n=[r,r+12,r,r+7][k%4];bs.push([(s+k)*T,T,n,13])}}
  bs.push([24*T,4*T,41,13]);
  chs.push(mk(3,128,0,bs));
  const kk=[];for(const s of [0,4,8,12,16])kk.push([s*T,1,36,14]);chs.push(mk(4,128,0,kk));
  const hh=[];for(let s=0;s<16;s+=2)hh.push([s*T,1,96,5]);chs.push(mk(6,150,0,hh));
  let n=0;for(const c of chs)n+=5+3*c.ev.length;
  const sc=new Uint8Array(8+n);sc.set([83,83,480&255,480>>8,150,90,80,chs.length]);let p=8;
  for(const c of chs){sc[p]=c.inst;sc[p+1]=c.pan;sc[p+2]=c.echo;sc[p+3]=c.ev.length&255;sc[p+4]=c.ev.length>>8;p+=5;
    for(const e of c.ev){sc[p]=e[0];sc[p+1]=e[1];sc[p+2]=e[2];p+=3}}
  return sc}
function spcGoalBuf(a){if(!SPC_GOAL.buf){
  const o=FCM.spcRender(FCM.spcParse(FCM.unb64(FC_DATA.spc.inst)),spcGoalScore()),SR=32000,len=Math.min(o.L.length,Math.floor(3.4*SR)),fd=Math.floor(.6*SR);
  const L=new Float32Array(len),R=new Float32Array(len);
  for(let i=0;i<len;i++){const g=i>len-fd?(len-i)/fd:1;L[i]=o.L[i]*g;R[i]=o.R[i]*g}
  const b=a.createBuffer(2,len,SR);b.copyToChannel(L,0);b.copyToChannel(R,1);SPC_GOAL.buf=b}return SPC_GOAL.buf}
function goalMusicPlay(a){
  const gb=fcKey()==='nes'?nesGoalBuf(a):fcKey()==='spc'?spcGoalBuf(a):(DEPTH==='gbc'?GBC_MUSIC.buf:GOAL_MUSIC.buf);
  if(st!=='goal'||!gb||GOAL_MUSIC.src)return;
  const src=a.createBufferSource();
  if(DEPTH==='gbc')src.loop=false;
  if(!GOAL_MUSIC.gain){GOAL_MUSIC.gain=a.createGain();GOAL_MUSIC.gain.connect(a.destination)}
  GOAL_MUSIC.gain.gain.setTargetAtTime(bgmLevel(),a.currentTime,.04);
  src.buffer=gb;src.connect(GOAL_MUSIC.gain);
  src.onended=()=>{if(GOAL_MUSIC.src===src){GOAL_MUSIC.src=null;GOAL_MUSIC.done=true}};
  GOAL_MUSIC.src=src;src.start();
}
function goalMusicStart(){if(DM.on)return;
  mpStop();GOAL_MUSIC.done=false;goalElapsedFrames=0;goalWalkStarted=false;goalWalkSpeed=GOAL_WALK_SPEED;goalAnimTick=0;goalCam=cam;cfReset();
  try{
    const a=audio();
    const fk=fcKey();if(fk==='nes'||fk==='spc'){goalMusicPlay(a);return}
    if(DEPTH==='gbc'){if(GBC_MUSIC.buf){goalMusicPlay(a);return}gbcMusicLoad();return}
    if(GOAL_MUSIC.buf){goalMusicPlay(a);return}
    if(!GOAL_MUSIC.loading){
      GOAL_MUSIC.loading=true;
      fetch(GOAL_SONG_B64).then(r=>r.arrayBuffer()).then(ab=>a.decodeAudioData(ab)).then(b=>{
        GOAL_MUSIC.buf=b;GOAL_MUSIC.loading=false;
        if(st==='goal')goalMusicPlay(a);
      }).catch(()=>{GOAL_MUSIC.loading=false;GOAL_MUSIC.done=true});
    }
  }catch(e){GOAL_MUSIC.done=true}
}
function goalMusicStop(){cfReset();
  if(GOAL_MUSIC.src){try{GOAL_MUSIC.src.stop()}catch(e){}GOAL_MUSIC.src=null}
  GOAL_MUSIC.done=false;goalElapsedFrames=0;goalWalkStarted=false;goalWalkSpeed=GOAL_WALK_SPEED;
}

function mpLoad(){if(!AUDIO_UNLOCKED)return;if(fcKey()){fcLoad(fcKey());return}if(MP.buf||MP.loading)return;MP.loading=1;const a=audio();
  fetch(BGM_B64).then(r=>r.arrayBuffer()).then(ab=>a.decodeAudioData(ab)).then(b=>{MP.buf=b;if(DEPTH==='16'||SFC_MODE)brrBuf(b);if(MP.want)mpPlay()}).catch(()=>{MP.loading=0})}
function mpPlay(){const k=fcKey(),isGBC=DEPTH==='gbc';const buf=k?FC_CACHE[k]:(isGBC?GBC_MUSIC.buf:MP.buf);if(k&&!buf){fcLoad(k);return}if(isGBC&&!buf){gbcMusicLoad();return}if(!k&&!isGBC&&!buf){mpLoad();return}if(!buf||MP.src)return;const a=audio();if(!MP.gain){MP.gain=a.createGain();MP.gain.gain.value=bgmLevel();MP.gain.connect(a.destination)}
  const src=a.createBufferSource();src.buffer=(k||isGBC)?buf:spcBuf(buf);src._bgm=1;src.loop=true;src.playbackRate.value=MP.rate;src.connect(MP.gain);src.start();MP.src=src;MP.key=isGBC?'gbc':(k||'mp3')}
function mpStop(){if(MP.src){try{MP.src.stop()}catch(e){}MP.src=null}MP.want=0}
function bgmStart(){goalMusicStop();MP.want=1;if(!AUDIO_UNLOCKED)return;try{audio()}catch(e){}if(DEPTH!=='gbc')mpLoad();mpPlay()}
function bgmTick(){if(DISC_READY&&((st=='title'&&TAP_DONE)||DM.on)){try{if(AC&&AC.state!=='running')AC.resume().catch(()=>{})}catch(e){}tmPlay()}else tmStop();if(DM.on||st=='title'||st=='over'||st=='editor'||st=='levels'||st=='respawn'){mpStop();return}
  {const fk=DEPTH==='gbc'?'gbc':(fcKey()||'mp3');if(MP.src&&MP.key!==fk){try{MP.src.stop()}catch(e){}MP.src=null}if(MP.want&&!MP.src)mpPlay()}
  if(MP.gain&&AC)MP.gain.gain.setTargetAtTime(st=='respawn'?0:bgmLevel(),AC.currentTime,.05);/* リスポーン中はBGMを止める（再開時は続きから） */
  const target=(star>0&&st=='play')?BGM_STAR_RATE:1;MP.rate=target;
  if(MP.src&&AC)MP.src.playbackRate.setTargetAtTime(target,AC.currentTime,.25)}

/* ===== マップ画面専用BGM：アップロード音源 ===== */
const MAP_BGM_B64='./assets/audio/map-bgm.mp3';
const MAP_MUSIC={buf:null,src:null,gain:null,loading:0};
function mapMusicStop(){
  if(MAP_MUSIC.src){try{MAP_MUSIC.src.stop()}catch(e){}MAP_MUSIC.src=null}
}
function mapMusicStart(){
  if(st!=='map'||MAP_MUSIC.src)return;
  try{
    const a=audio();
    if(!MAP_MUSIC.buf){
      if(MAP_MUSIC.loading)return;
      MAP_MUSIC.loading=1;
      fetch(MAP_BGM_B64).then(r=>r.arrayBuffer()).then(ab=>a.decodeAudioData(ab)).then(b=>{
        MAP_MUSIC.buf=b;MAP_MUSIC.loading=0;
        if(st==='map')mapMusicStart();
      }).catch(()=>{MAP_MUSIC.loading=0});
      return;
    }
    if(!MAP_MUSIC.gain){
      MAP_MUSIC.gain=a.createGain();
      MAP_MUSIC.gain.connect(a.destination);
    }
    MAP_MUSIC.gain.gain.setTargetAtTime(bgmLevel(),a.currentTime,.04);
    const src=a.createBufferSource();
    src.buffer=MAP_MUSIC.buf;src.loop=true;src.connect(MAP_MUSIC.gain);
    MAP_MUSIC.src=src;
    src.onended=()=>{if(MAP_MUSIC.src===src)MAP_MUSIC.src=null};
    src.start();
  }catch(e){}
}
function mapMusicTick(){
  if(st==='map'){if(MP.src)mpStop();
    if(!MAP_MUSIC.src)mapMusicStart();
    if(MAP_MUSIC.gain&&AC)MAP_MUSIC.gain.gain.setTargetAtTime(bgmLevel(),AC.currentTime,.08);
  }else mapMusicStop();
}
/* ===== 効果音 ===== */
function sfFanfare(E,t,R,big){
  [12,16,19,24].forEach((n,i)=>sfSv(E,{t:t+i*(big?.1:.06),hz:mtof(R+n),len:.14,vol:.14,rev:.3,del:.25,lp1:6000,lp2:3500}));
  const T=t+(big?.42:.28);
  [0,4,7,12,16].forEach(n=>sfSv(E,{t:T,hz:mtof(R+n),len:big?1.5:.9,vol:.1,rev:.45,lp0:3000,lp1:5000,lp2:1500,q:1}));
  [24,28,31,36,40].forEach((n,i)=>sfFm(E,{t:T+.05+i*.07,f:mtof(R+n),ratio:3.5,idx:1.4,dur:big?.6:.4,vol:.12,rev:.4}));
  sfVo(E,{t:T,type:'sine',f1:130,f2:mtof(24+R%12),dur:big?1.1:.7,vol:.6});
  sfNz(E,{t:T,dur:big?1.3:.8,vol:.12,type:'highpass',f1:5500,q:.5,rev:.35});
}
const SFXLIB={
  coin(E,t){
    sfFm(E,{t,f:987.8,ratio:3.5,idx:1.6,dur:.16,vol:.26,rev:.18});
    sfFm(E,{t:t+.07,f:1318.5,ratio:3.5,idx:1.8,dur:.4,vol:.26,rev:.3});
    sfVo(E,{t:t+.07,type:'sine',f1:2637,dur:.25,vol:.05,rev:.3});
  },
  jump(E,t){
    sfVo(E,{t,type:'triangle',f1:300,f2:760,dur:.17,vol:.2,lp:2600,lp2:3500});
    sfVo(E,{t,type:'square',f1:150,f2:380,dur:.13,vol:.07,lp:1500,lp2:2200});
    sfNz(E,{t,dur:.12,vol:.05,type:'highpass',f1:1800,f2:5000});
  },
  water(E,t){
    sfVo(E,{t,type:'sine',f1:520,f2:1500,dur:.09,vol:.24,rev:.2});
    sfVo(E,{t:t+.045,type:'sine',f1:950,f2:320,dur:.13,vol:.12,rev:.2});
    sfNz(E,{t,dur:.15,vol:.1,type:'bandpass',f1:3200,f2:1200,rev:.2});
    sfVo(E,{t,type:'sine',f1:150,f2:70,dur:.12,vol:.22});
  },
  gameover(E,t){
    [[440,0],[349.2,.34],[293.7,.68],[220,1.02]].forEach(([f,d],i)=>{
      const dur=i===3?1.3:.46;
      sfSv(E,{t:t+d,hz:f,len:dur,vol:.15,rev:.5,lp0:2400,lp1:2800,lp2:500,q:1.5});
      sfVo(E,{t:t+d,type:'triangle',f1:f/2,dur,vol:.18,rev:.3});
    });
    sfVo(E,{t:t+1.02,type:'sine',f1:75,f2:28,dur:1.3,vol:.55});
    sfNz(E,{t:t+1.02,dur:.9,vol:.12,type:'lowpass',f1:900,f2:120,rev:.4});
    mDuckMusic(E,t,.2,2.2);
  },
  slotspin(E,t){
    sfVo(E,{t,type:'square',f1:1500+Math.random()*300,f2:800,dur:.025,vol:.07});
    sfNz(E,{t,dur:.015,vol:.07,type:'highpass',f1:4500});
  },
  bonus(E,t){sfFanfare(E,t,62,0)},
  cpu(E,t){
    const R=stg===2?57:62;
    [0,7,12,16].forEach((n,i)=>sfSv(E,{t:t+i*.05,hz:mtof(R+n),len:.1,vol:.12,rev:.25,lp1:6500,lp2:3500}));
    sfFm(E,{t:t+.2,f:mtof(R+24),ratio:3.5,idx:1.5,dur:.35,vol:.18,rev:.35});
  },
  powerup(E,t){
    t+=.1;const R=stg===2?57:62;
    sfVo(E,{t,type:'sawtooth',f1:160,f2:1400,dur:.45,vol:.14,lp:600,lp2:7000,q:2,rev:.3});
    [0,4,7,12,16,19,24].forEach((n,i)=>sfSv(E,{t:t+i*.045,hz:mtof(R+12+n),len:.12,vol:.11,rev:.3,del:.2,lp1:7000,lp2:4000}));
    sfFm(E,{t:t+.33,f:mtof(R+48),ratio:3.5,idx:1.2,dur:.5,vol:.14,rev:.4});
    sfVo(E,{t,type:'sine',f1:70,f2:110,dur:.5,vol:.3,at:.05});
    mDuckMusic(E,t,.6,.5);
  },
  star(E,t){
    const R=stg===2?57:62;
    sfVo(E,{t,type:'sawtooth',f1:120,f2:3600,dur:.6,vol:.2,lp:300,lp2:9000,q:2,rev:.3});
    sfVo(E,{t,type:'sine',f1:90,f2:34,dur:.7,vol:.6});
    [0,4,7,12,16,19,24,28].forEach((n,i)=>{
      sfFm(E,{t:t+.1+i*.045,f:mtof(R+12+n),ratio:3.5,idx:1.5,dur:.4,vol:.16,rev:.35,del:.2});
      sfSv(E,{t:t+.1+i*.045,hz:mtof(R+12+n),len:.1,vol:.08,rev:.2});
    });
    sfNz(E,{t:t+.4,dur:1,vol:.13,type:'highpass',f1:5500,q:.5,rev:.3});
    mDuckMusic(E,t,.45,.9);
  },
  hurt(E,t){
    sfVo(E,{t,type:'sawtooth',f1:380,f2:55,dur:.38,vol:.3,lp:1800,lp2:200});
    sfVo(E,{t,type:'square',f1:220,f2:50,dur:.3,vol:.12});
    sfNz(E,{t,dur:.28,vol:.35,type:'lowpass',f1:3000,f2:300});
    sfVo(E,{t,type:'sine',f1:150,f2:38,dur:.3,vol:.7});
    mDuckMusic(E,t,.45,.5);
  },
  stomp(E,t){
    sfVo(E,{t,type:'sine',f1:420,f2:70,dur:.11,vol:.5});
    sfNz(E,{t,dur:.05,vol:.2,type:'bandpass',f1:1500});
    sfVo(E,{t:t+.02,type:'triangle',f1:700,f2:1200,dur:.06,vol:.1});
    sfVo(E,{t,type:'sine',f1:100,f2:45,dur:.18,vol:.4});
  },
  shothit(E,t){
    sfNz(E,{t,dur:.18,vol:.22,type:'bandpass',f1:4000,f2:900,rev:.25});
    sfVo(E,{t:t+.02,type:'sine',f1:1100,f2:1800,dur:.05,vol:.12,rev:.2});
    sfVo(E,{t:t+.07,type:'sine',f1:1500,f2:2300,dur:.05,vol:.1,rev:.2});
    sfVo(E,{t,type:'sine',f1:180,f2:60,dur:.12,vol:.35});
  },
  bump(E,t){
    sfVo(E,{t,type:'sine',f1:190,f2:85,dur:.09,vol:.45});
    sfNz(E,{t,dur:.05,vol:.2,type:'lowpass',f1:900,f2:300});
  },
  hp(E,t){
    [1174.7,1480,1760].forEach((f,i)=>sfFm(E,{t:t+i*.075,f,ratio:3.5,idx:1.4,dur:.5,vol:.2,rev:.35}));
    sfVo(E,{t,type:'sine',f1:mtof(62),dur:.6,vol:.08,rev:.3});
    sfVo(E,{t,type:'sine',f1:mtof(69),dur:.6,vol:.08,rev:.3});
    sfVo(E,{t,type:'sine',f1:110,f2:60,dur:.2,vol:.3});
  },
  reelstop(E,t){
    sfNz(E,{t,dur:.02,vol:.12,type:'highpass',f1:3000});
    sfVo(E,{t,type:'sine',f1:800,f2:260,dur:.06,vol:.22});
    sfVo(E,{t,type:'sine',f1:160,f2:70,dur:.08,vol:.3});
  },
  reeldone(E,t){
    sfVo(E,{t,type:'sine',f1:240,f2:80,dur:.12,vol:.4});
    sfNz(E,{t,dur:.04,vol:.12,type:'bandpass',f1:1000});
  }
};
function sfx(name){if(DM.on)return;if(name==='hp'){uiPlay('hpup');return}if(name==='coin'){uiPlay('coinup');return}try{const a=audio(),E=audioEngine(a),f=SFXLIB[name];if(f)f(E,a.currentTime+.005)}catch(e){}}
function snd(){sfx('bump')}

/* ---------- Input: arrows / Space=attack / B=dash ---------- */
const km={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',ArrowDown:'down',' ':'atk',b:'run',a:'left',d:'right',w:'jump',s:'down',m:'atk'};
const kn=e=>km[e.key.length==1?e.key.toLowerCase():e.key];
function start(){if(setOpen)return;if(st=='title'){}else if(st=='clear'){if(CUR_LV)finishCustom();else initSlot()}else if(st=='slot')slotPress();else if(st=='over')ot=999}
/* 8bit/16bitは、256x224の1ドットを「端末の物理ピクセル単位の整数倍」で表示する（ドットの大きさを全部そろえる） */
let LOW_M=0;
function fitLow(){
  if(!(DEPTH==='8'||DEPTH==='16'||DEPTH==='gbc')){if(C.style.width){C.style.width='';C.style.height='';document.getElementById('wrap').style.width=''}document.body.dataset.txl='off';LOW_M=0;LOW_KEY='';return}
  const dpr=window.devicePixelRatio||1;
  /* 8:7（256x224）または16:9（398x224）のまま、横幅いっぱい（高さは画面の6割まで）に拡大 */
  const CW=(RATIO_USER==='16:9'&&DEPTH!=='gbc')?398:256;
  const cssW=Math.min(window.innerWidth,900,window.innerHeight*.6*CW/224);
  const is8=DEPTH==='8';
  const k=is8?0.42:Math.max(1,Math.ceil(cssW*dpr/CW));
  const key=k+'|'+cssW.toFixed(2)+'|'+CW+'|'+DEPTH;
  if(key===LOW_KEY)return;
  LOW_KEY=key;LOW_M=k;S=k;VW=CW;NT=Math.ceil(VW/T)+1;
  C.width=Math.max(96,Math.round(CW*k));
  C.height=Math.max(84,Math.round(224*k));
  const w=cssW+'px',hh=(cssW*224/CW)+'px';
  C.style.width=w;C.style.height=hh;document.getElementById('wrap').style.width=w;
  TXL.width=C.width;TXL.height=C.height;TXL.style.width=w;TXL.style.height=hh;document.body.dataset.txl=DEPTH==='gbc'?'off':'on';
}
let LOW_KEY='';
let RATIO_USER='8:7';
function setRatio(r,save){RATIO_USER=(r==='8:7'||r==='1:1')?'8:7':'16:9';const lock=DEPTH==='gbc';ratio=lock?'8:7':RATIO_USER;document.body.dataset.ratio=ratio;setMapArt();if(!lock)VW=ratio==='8:7'?256:398;else VW=256;NT=Math.ceil(VW/T)+1;
  C.width=VW*S;C.height=VH*S;document.getElementById('wrap').style.setProperty('--ar',VW/VH);
  document.querySelectorAll('[data-g=ratio] button').forEach(b=>{b.classList.toggle('sel',b.dataset.r===ratio);b.disabled=lock});
  if(save){try{localStorage.setItem('shizuku_ratio',RATIO_USER)}catch(e){}}}
function devSyncOpen(){const b=document.getElementById('dev-open');if(b)b.hidden=!DEV_OK}
var _setLoadTimer=null,_setBinTimer=null;
function openSet(o){
  if(_setLoadTimer){clearTimeout(_setLoadTimer);_setLoadTimer=null}
  if(_setBinTimer){clearInterval(_setBinTimer);_setBinTimer=null}
  const pn=document.getElementById('panel');
  if(o){
    const adv=document.getElementById('advanced-settings'),tb=document.getElementById('settings-advanced-toggle');
    if(adv)adv.hidden=true;
    if(tb){tb.setAttribute('aria-expanded','false');tb.textContent='詳細設定　▼';}
  }
  setOpen=o?1:0;
  {const dp=document.getElementById('dev-pop'),dk=document.getElementById('dev-keys');if(o){if(dk)dk.hidden=DEV_OK;devSyncOpen()}else if(dp)dp.hidden=true}
  document.body.dataset.settings=o?'open':'closed';
  if(AC){if(o){setTimeout(()=>{if(setOpen&&AC)try{AC.suspend()}catch(e){}},350)}else{try{AC.resume()}catch(e){}}}
  document.getElementById('set').classList.toggle('on',!!o);
  keys={};stickEnd();
  if(!o){
    if(pn){
      pn.classList.remove('set-loading','gm-cascade');
      const oldLd=document.getElementById('set-gm-loader');if(oldLd)oldLd.remove();
    }
    document.activeElement&&document.activeElement.blur();
    setCur(null);
  }else if(pn){
    pn.scrollTop=0;
    pn.classList.add('gm-pop','set-loading');
    pn.classList.remove('gm-cascade');
    let ld=document.getElementById('set-gm-loader');
    if(ld)ld.remove();
    ld=document.createElement('div');
    ld.id='set-gm-loader';
    const bins=['CONFIG.binをロード中','GRAPHICS.binをロード中','AUDIO.binをロード中','CONTROLS.binをロード中'];
    const cmds=[
      '> load --file CONFIG.bin --verify',
      '> read storage.get("shizuku_set")',
      '> bind display.pipeline 3d-diorama',
      '> calibrate canvas.ratio '+((document.body.dataset.ratio)||'16:9')+' --depth '+((document.body.dataset.depth)||'32')+'bit',
      '> mount audio.mixer web-audio-ctx',
      '> unlock sfx.bank ui+bgm --ready',
      '> sync input.profile key+touch',
      '> apply ui.focus panel.items[0]'
    ];
    ld.innerHTML='<div class="gm-load-head"><svg class="gm-load-star" viewBox="0 0 24 24" width="22" height="22" fill="url(#gmSetG)"><defs><linearGradient id="gmSetG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4285f4"/><stop offset="50%" stop-color="#9b72cb"/><stop offset="100%" stop-color="#d96570"/></linearGradient></defs><path d="M12 2C12 7.5 16.5 12 22 12C16.5 12 12 16.5 12 22C12 16.5 7.5 12 2 12C7.5 12 12 7.5 12 2Z"/></svg><span class="gm-load-label" id="set-bin-lbl">'+bins[0]+'</span></div><div class="set-bin-sub" id="set-bin-sub">INIT SYSTEM PARAMETERS...</div><div class="gm-load-bars"><div class="gm-bar b1"></div><div class="gm-bar b2"></div><div class="gm-bar b3"></div></div><div class="gm-cmd-log" id="set-cmd-log"><div class="gm-cmd-line">'+cmds[0]+'</div></div>';
    pn.insertBefore(ld,pn.firstChild);
    gmTraceAttach(ld);gmTrace('設定項目を展開しています');
    const traceLabels=['表示設定を読み込んでいます','音量設定を適用しています','操作設定を確認しています'];
    const subs=['INIT SYSTEM PARAMETERS...','CALIBRATING DISPLAY ENGINE...','MOUNTING SOUND CHANNELS...','SYNCING INPUT PROFILE...'];
    let ci=0;
    _setBinTimer=setInterval(()=>{
      ci++;
      const bi=Math.min(bins.length-1,Math.floor(ci/2));
      const lEl=document.getElementById('set-bin-lbl'),sEl=document.getElementById('set-bin-sub'),cEl=document.getElementById('set-cmd-log');
      if(lEl)lEl.textContent=bins[bi];
      if(sEl)sEl.textContent=subs[bi];
      if(ci%3===0)gmTrace(traceLabels[Math.min(traceLabels.length-1,Math.floor(ci/3)%traceLabels.length)]);
      if(cEl&&ci<cmds.length){
        const prev=cEl.lastElementChild;
        if(prev)prev.classList.add('dim');
        while(cEl.children.length>=2)cEl.removeChild(cEl.firstChild);
        const ln=document.createElement('div');
        ln.className='gm-cmd-line';
        ln.textContent=cmds[ci];
        cEl.appendChild(ln);
      }
    },185);
    setCur(null);
    _setLoadTimer=setTimeout(()=>{
      if(_setBinTimer){clearInterval(_setBinTimer);_setBinTimer=null}
      _setLoadTimer=null;
      if(!setOpen||!pn)return;
      const curLd=document.getElementById('set-gm-loader');if(curLd)curLd.remove();
      pn.classList.remove('set-loading');
      const kids=Array.from(pn.children);
      kids.forEach((el,idx)=>{el.style.setProperty('--gm-d',(idx*42)+'ms')});
      void pn.offsetWidth;
      pn.classList.add('gm-cascade');
      setCur(setItems()[0]);
      pn.scrollTop=0;
    },1500);
  }
  {const jb=document.querySelector('#pad [data-k=jump]');if(jb)jb.textContent=o?'ENTER':'JUMP'}
}
document.getElementById('gear').addEventListener('click',()=>{uiPlay('menuopen');openSet(1)});
document.getElementById('setclose').addEventListener('click',()=>{uiPlay('menuclose');openSet(0)});
document.getElementById('settings-title').addEventListener('click',()=>{
  openSet(0);
  mpStop();
  mapMusicStop();
  goalMusicStop();
  tmStop();
  MP.want=0;
  progSave();
  st='title';
});
document.getElementById('settings-interrupt').addEventListener('click',()=>{
  const adv=document.getElementById('advanced-settings');
  const toggle=document.getElementById('settings-advanced-toggle');
  if(adv)adv.hidden=true;
  if(toggle){toggle.setAttribute('aria-expanded','false');toggle.textContent='詳細設定　▼';}
  if(st==='title'){
    gameStart();
  }else{
    mapMax=Math.max(mapMax,clearedMax+1);
    st='map';
    mapSel=(typeof STAGE_NODE!=='undefined'&&STAGE_NODE[stg]!=null)?STAGE_NODE[stg]:0;
    mapAnim=null;
    ME={u:0,d:0,l:0,r:0};
    if(typeof mpStop==='function')mpStop();
  }
  openSet(0);
});
document.getElementById('settings-advanced-toggle').addEventListener('click',()=>{
  const adv=document.getElementById('advanced-settings');
  const toggle=document.getElementById('settings-advanced-toggle');
  adv.hidden=!adv.hidden;
  toggle.setAttribute('aria-expanded',String(!adv.hidden));
  toggle.textContent=adv.hidden?'詳細設定　▼':'詳細設定　▲';
  if(!adv.hidden){
    const first=setItems().find(el=>adv.contains(el));
    setCur(first||toggle);
  }else{
    setCur(toggle);
  }
});

document.querySelectorAll('#panel .opts button').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.r)setRatio(b.dataset.r,1);else if(b.dataset.c)setCtl(b.dataset.c,1);else if(b.dataset.p)setPadPos(b.dataset.p,1);else if(b.dataset.d)setDepth(b.dataset.d,1);else if(b.dataset.f)setFont(b.dataset.f,1);else if(b.dataset.x)setFilter(b.dataset.x,1)}));
const devPin=document.getElementById('dev-pin'),devError=document.getElementById('dev-error'),devList=document.getElementById('dev-stage-list'),devButtons=document.getElementById('dev-stage-buttons');
const devPop=document.getElementById('dev-pop'),devKeys=document.getElementById('dev-keys');
function unlockDev(){devKeys.hidden=true;if(devPin.value==='2213'){DEV_OK=true;devSyncOpen();devError.textContent='';devList.hidden=false;devPop.hidden=false;devButtons.innerHTML='';Object.keys(CFG).map(Number).sort((a,b)=>a-b).forEach(n=>{const b=document.createElement('button');b.type='button';b.textContent='STAGE '+n;b.addEventListener('click',()=>jumpToStage(n));devButtons.appendChild(b);const k=document.createElement('button');k.type='button';k.textContent='ステージ'+n+'スキップ';k.addEventListener('click',()=>devSkipClear(n));devButtons.appendChild(k)});devPin.blur()}else{devKeys.hidden=DEV_OK;devList.hidden=true;devError.textContent='PINが違います';devPin.value=''}}
document.getElementById('dev-unlock').addEventListener('click',unlockDev);
document.getElementById('dev-pin').addEventListener('click',()=>{if(devPop.hidden&&!DEV_OK){devKeys.hidden=false;devError.textContent=''}});
devSyncOpen();
document.getElementById('dev-open').addEventListener('click',()=>{devKeys.hidden=true;devList.hidden=false;devPop.hidden=false});
document.getElementById('dev-back').addEventListener('click',()=>{devPop.hidden=true;devList.hidden=true;devKeys.hidden=DEV_OK});
document.querySelectorAll('#dev-keys button').forEach(b=>b.addEventListener('click',()=>{const n=b.dataset.n;if(n==='C')devPin.value='';else if(n==='B')devPin.value=devPin.value.slice(0,-1);else if(devPin.value.length<4)devPin.value+=n;devError.textContent=''}));
document.getElementById('dev-fly').addEventListener('click',e=>{DEV_FLY=!DEV_FLY;document.body.dataset.fly=DEV_FLY?'on':'off';e.target.textContent='飛ぶ🪶：'+(DEV_FLY?'ON':'OFF');e.target.classList.toggle('sel',DEV_FLY);if(!DEV_FLY)keys.up=0});
document.getElementById('dev-inf').addEventListener('click',e=>{DEV_INF=!DEV_INF;e.target.textContent='無限：'+(DEV_INF?'ON':'OFF');e.target.classList.toggle('sel',DEV_INF)});
document.getElementById('dev-hp').addEventListener('click',()=>{const h=hp;hp=Math.min(hp+1,CAP[cpu]);if(hp>h){if(st==='play')pop(p.x,p.y-6,'HP+1');sfx('hp')}});
document.getElementById('dev-sfc').addEventListener('click',e=>{const msg=document.getElementById('dev-sfc-msg');if(!SFC_MODE&&DEPTH!=='16'){msg.textContent='設定で16bitに切り替えてから押して下さい';return}msg.textContent='';SFC_MODE=!SFC_MODE;sfcSetAudio(SFC_MODE||DEPTH==='16');document.body.dataset.sfc=SFC_MODE?'on':'off';document.getElementById('dev-mode').textContent=SFC_MODE?'SFCモードが、有効です':'FCモードが、有効です';e.target.classList.toggle('sel',SFC_MODE)});
devPin.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();unlockDev()}});
let GOAL_TEST=false;
function jumpToGoalTest(){document.getElementById('dev-pop').hidden=true;CUR_LV=null;stg=1;score=0;coins=0;lives=3;rsp=0;respawn();E=[];p.x=(GOAL-8)*T;p.y=SPAWN_ROW*T-PH;p.g=1;cam=Math.max(0,Math.min(W*T-VW,p.x-Math.round(VW*.39)));GOAL_TEST=true;st='play';openSet(0);bgmStart()}
function endGoalTest(){GOAL_TEST=false;stg=1;score=0;coins=0;lives=3;respawn();st='title';openSet(1)}
document.getElementById('dev-goal').addEventListener('click',jumpToGoalTest);
function devSkipClear(n){jumpToStage(n);p.x=GOAL*T}
function jumpToStage(n){if(!CFG[n])return;document.getElementById('dev-pop').hidden=true;GOAL_TEST=false;stg=n;score=0;coins=0;lives=3;rsp=0;respawn();st='play';openSet(0);bgmStart()}
function setCtl(v,save){const c=v==='btn'?'btn':'stick';document.body.dataset.ctl=c;stickEnd();
  document.querySelectorAll('[data-g=ctl] button').forEach(b=>b.classList.toggle('sel',b.dataset.c===c));
  if(save){try{localStorage.setItem('shizuku_ctl',c)}catch(e){}}}
function setDepth(v,save){const d=v==='8'?'8':v==='16'?'16':v==='gbc'?'gbc':'32';DEPTH=d;
  {const mg=document.getElementById('dev-sfc-msg');if(mg&&d==='16')mg.textContent=''}if(d!=='16'&&SFC_MODE){SFC_MODE=false;sfcSetAudio(false);document.body.dataset.sfc='off';const m=document.getElementById('dev-mode');if(m)m.textContent='FCモードが、有効です';const b=document.getElementById('dev-sfc');if(b)b.classList.remove('sel')}S=d==='32'?8:4;LOW_M=0;LOW_KEY='';document.body.dataset.depth=d;
  setRatio(RATIO_USER,false);
  document.querySelectorAll('[data-g=depth] button').forEach(b=>b.classList.toggle('sel',b.dataset.d===d));
  sfcSetAudio(d==='16'||SFC_MODE);if(d==='16'&&MP.buf)brrBuf(MP.buf);applyFilter();applyFont();
  if(save){try{localStorage.setItem('shizuku_depth',d)}catch(e){}}}
/* 保存ボタンで書き出したHTMLには、ここに設定が埋め込まれる（再起動しても残る） */
const SAVED=/*SAVED*/null;
function sv(k){try{return localStorage.getItem('shizuku_'+k)}catch(e){return null}}
try{['depth','font','filter'].forEach(k=>localStorage.removeItem('shizuku_'+k))}catch(e){}
if(SAVED)for(const k in SAVED){if(SAVED[k]==null)continue;const v=SAVED[k];try{localStorage.setItem('shizuku_'+k,typeof v==='string'?v:JSON.stringify(v))}catch(e){}}
function snapshotSettings(){return {ratio,ctl:document.body.dataset.ctl,depth:DEPTH,padpos:document.body.dataset.padpos,vol:VOL,mv:MV}}
function setPadPos(v,save){const p0=v==='overlay'?'overlay':'default';document.body.dataset.padpos=p0;
  document.querySelectorAll('[data-g=padpos] button').forEach(b=>b.classList.toggle('sel',b.dataset.p===p0));
  if(save){try{localStorage.setItem('shizuku_padpos',p0)}catch(e){}}}
(function initPanelScrollGuard(){
  const setEl=document.getElementById('set');
  const pn=document.getElementById('panel');
  let downY=null,downX=null,moved=false,lastScroll=0;
  window._advOpenAt=0;
  if(pn){
    pn.addEventListener('scroll',()=>{lastScroll=Date.now()},{passive:true});
    pn.addEventListener('pointerdown',e=>{
      downY=e.clientY;downX=e.clientX;moved=false;
    },{passive:true,capture:true});
    pn.addEventListener('pointermove',e=>{
      if(downY===null)return;
      if(Math.abs(e.clientY-downY)>8||Math.abs(e.clientX-downX)>8)moved=true;
    },{passive:true,capture:true});
    pn.addEventListener('pointercancel',()=>{downY=null;downX=null;moved=true},{passive:true,capture:true});
    pn.addEventListener('pointerup',()=>{setTimeout(()=>{downY=null;downX=null},120)},{passive:true,capture:true});
    pn.addEventListener('click',e=>{
      const btn=e.target&&e.target.closest&&e.target.closest('button');
      if(!btn)return;
      const now=Date.now();
      if(moved||now-lastScroll<280){
        e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
        moved=false;return;
      }
      if((btn.id==='reset-progress'||btn.id==='delete-account')&&now-window._advOpenAt<450){
        e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
        return;
      }
      if(btn.id==='settings-advanced-toggle'){
        window._advOpenAt=now;
      }
    },true);
  }
  if(setEl){
    setEl.addEventListener('pointerdown',e=>{
      e.stopPropagation();
      if(e.target.closest&&e.target.closest('#panel button,#panel input'))uiPlay('pip');
    });
  }
})();
addEventListener('keydown',e=>{if(e.key=='Escape'&&setOpen)openSet(0)});
/* ---- 設定画面：キー操作のみ（タッチ不可）。↑↓で項目を移動、←→で横移動／音量、Enterで決定 ---- */
const SETNAV={cur:null};
function setItems(){return [...document.querySelectorAll('#panel button,#panel input[type=range]')].filter(el=>el.offsetParent!==null&&!el.closest('[hidden]'))}
function setCur(el){const o=document.querySelector('#panel .cur');if(o)o.classList.remove('cur');SETNAV.cur=el||null;if(el){el.classList.add('cur');try{el.scrollIntoView({block:'nearest'})}catch(x){}}}
const settingsOn=()=>document.getElementById('set').classList.contains('on');
function setNav(key,rep){
  const it=setItems();if(!it.length)return;
  if(key.startsWith('Arrow'))uiPlay('pip');
  let cur=SETNAV.cur;if(!cur||!it.includes(cur)){setCur(it[0]);return}
  const rows=[];for(const el of it){const t=el.getBoundingClientRect().top,r=rows[rows.length-1];if(r&&Math.abs(r.t-t)<10)r.a.push(el);else rows.push({t,a:[el]})}
  const ri=rows.findIndex(r=>r.a.includes(cur)),row=rows[ri].a,ci=row.indexOf(cur);
  if(key==='ArrowUp'||key==='ArrowDown'){const nr=rows[(ri+(key==='ArrowUp'?-1:1)+rows.length)%rows.length].a,cx=cur.getBoundingClientRect().left+cur.offsetWidth/2;let best=nr[0],bd=1e9;for(const el of nr){const d=Math.abs(el.getBoundingClientRect().left+el.offsetWidth/2-cx);if(d<bd){bd=d;best=el}}setCur(best)}
  else if(key==='ArrowLeft'||key==='ArrowRight'){const d=key==='ArrowLeft'?-1:1;
    if(cur.type==='range'){const s=+cur.step||1,v=Math.max(+cur.min,Math.min(+cur.max,+cur.value+d*s));if(v!=+cur.value){cur.value=v;cur.dispatchEvent(new Event('input',{bubbles:true}));cur.dispatchEvent(new Event('change',{bubbles:true}))}}
    else setCur(row[Math.max(0,Math.min(row.length-1,ci+d))])}
  else if(key==='Enter'){if(!rep&&cur.tagName==='BUTTON')cur.click()}
}
addEventListener('keydown',e=>{
  if(!settingsOn()||e.key==='Escape')return;
  if(e.target&&e.target.id==='dev-pin')return;
  e.preventDefault();e.stopImmediatePropagation();
  setNav(e.key,e.repeat);
},true);
/* 画面のジョイスティック／十字キー／ENTERボタンでも設定を操作（押しっぱなしで連続移動） */
const SETHOLD={up:0,down:0,left:0,right:0},SETARW={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'};
setInterval(()=>{if(!settingsOn()){for(const k in SETHOLD)SETHOLD[k]=0;return}
  for(const k in SETHOLD){if(keys[k]){const n=++SETHOLD[k];if(n===1||(n>7&&n%3===0))setNav(SETARW[k],false)}else SETHOLD[k]=0}},50);
function padSet(k){if(k==='jump')setNav('Enter',false);else if(SETARW[k])keys[k]=1}
function pressKey(k){if(!k)return;if(k==='jump'&&st==='title'){titleOk();return}if(k==='jump'&&st==='map'){mapOk();return}if(k==='jump'&&!keys.jump&&st==='play'&&p?.g)sfx('jump');keys[k]=1}
addEventListener('keydown',e=>{if(NEWS_OPEN||MANUAL_OPEN||(st==='title'&&!STARTUP_DONE))return;if(st==='title'&&!setOpen){titleKey(e);return}if(st==='map'&&!setOpen){mapKey(e);return}const k=kn(e);if(k){pressKey(k);e.preventDefault()}if(e.key=='Enter'||e.key==' ')start()});
addEventListener('keyup',e=>{const k=kn(e);if(k)keys[k]=0});
let sid=null,scx=0,scy=0;const stk=document.getElementById('stick'),kb=document.getElementById('knob'),SR=50;
function stickSet(dx,dy){const n=Math.hypot(dx,dy),k=n>SR?SR/n:1,x=dx*k,y=dy*k;kb.style.transform=`translate(${x}px,${y}px)`;keys.left=x<-16?1:0;keys.right=x>16?1:0;keys.down=y>22?1:0;keys.up=y<-22?1:0}
function stickEnd(){sid=null;kb.style.transform='';keys.left=0;keys.right=0;keys.down=0;keys.up=0}
stk.addEventListener('pointerdown',e=>{e.preventDefault();sid=e.pointerId;stk.setPointerCapture(sid);const r=stk.getBoundingClientRect();scx=r.left+r.width/2;scy=r.top+r.height/2;stickSet(e.clientX-scx,e.clientY-scy);start()});
stk.addEventListener('pointermove',e=>{if(e.pointerId===sid)stickSet(e.clientX-scx,e.clientY-scy)});
['pointerup','pointercancel','lostpointercapture'].forEach(v=>stk.addEventListener(v,e=>{if(e.pointerId===sid)stickEnd()}));
document.querySelectorAll('#pad button').forEach(b=>{const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{e.preventDefault();if(settingsOn()){padSet(k);return}pressKey(k);start()});
  ['pointerup','pointerleave','pointercancel'].forEach(v=>b.addEventListener(v,()=>keys[k]=0))});

C.addEventListener('pointerdown',start);

/* ---------- Logic ---------- */
const solid=(tx,ty)=>(tx<0||tx>=W)?true:(ty<0||ty>=H)?false:M[ty][tx]>0&&M[ty][tx]!=8;
/* CPUを中に入れられるブロック：タイル値 → CPU段階（0=i5 第6世代 / 1=i5 第8世代 / 2=Core i7 / 3=Ryzen） */
const NEWTILE={b:16,c:17,d:18,e:13,f:14,g:15};
const HAT_CPU={4:2,13:0,14:1,15:3};
const BRICK_CPU={9:3,16:0,17:1,18:2};
const BUMPABLE=[3,4,9,10,13,14,15,16,17,18];
const CPU_CHIP=[['i5','#7ec8ff'],['i5','#4a9bff'],['i7','#ff9f43'],['R','#ffd84a']];
function gridVal(ch){return ch==='a'?11:ch==='i'?12:(NEWTILE[ch]!==undefined?NEWTILE[ch]:+ch)}
function cpuChip(x,y,lv,size){const [label,col]=CPU_CHIP[lv]||CPU_CHIP[0];X.save();const w=Math.round(size*.62),h=Math.round(size*.42),cx=x+(size-w)/2,cy=y+size-h-1;if(typeof d3ThinVec==='function'&&d3On()){const [dx,dy]=d3ThinVec(cx+w/2,cy+h/2);X.fillStyle='rgba(10,16,32,.85)';for(let i=2;i>=1;i--){X.fillRect(cx+dx*i*1.15,cy+dy*i*1.15,w,h)}}X.fillStyle='rgba(0,0,0,.86)';X.fillRect(cx,cy,w,h);X.strokeStyle=col;X.lineWidth=1;X.strokeRect(cx+.5,cy+.5,w-1,h-1);X.fillStyle=col;X.font='bold '+Math.max(5,Math.round(size*.32))+'px monospace';X.textAlign='center';X.textBaseline='middle';X.fillText(label,x+size/2,cy+h/2+.5);X.restore()}
function pop(x,y,s){pops.push({x,y,s,t:40})}
function addScore(n,x,y){score+=n;if(x!==undefined)pop(x,y,n);while(score>=5000){score-=5000;hp=Math.min(hp+1,CAP[cpu]);sfx('hp')}}
function addBat(){coins++;sfx('coin');if(coins===10||coins===20){pop(p.x,p.y-24,'BATTERY x'+coins);sfx('powerup')}if(coins>=30){coins-=30;lives++;pop(p.x,p.y-34,'1UP!!');sfx('powerup')}}
function bump(x,y){const t=M[y][x],px=x*T,py=y*T;bu[y*W+x]=8;
  if(t==3){M[y][x]=6;addBat();addScore(200,px,py-6)}
  else if(HAT_CPU[t]!==undefined||BRICK_CPU[t]!==undefined){const lv=HAT_CPU[t]!==undefined?HAT_CPU[t]:BRICK_CPU[t];M[y][x]=6;IT.push({k:'cpu',lv:lv,x:px+1,y:py,vx:lv==3?1.1:.7,vy:0,em:16});sfx('cpu')}
  else if(t==10){M[y][x]=6;hp=Math.min(hp+1,CAP[cpu]);pop(px,py-6,'HP+1');sfx('hp')}
  else sfx('bump')}
function hurt(){if(DEV_INF||p.inv>0||star>0)return;if(cpu==0){death();return}hp--;cpu=Math.max(0,cpu-1);p.inv=100;p.vy=-3.5;sfx('hurt');if(hp<=0)death()}

/* ===== タイトル画面の自動プレビュー ===== */
const DM={on:0,show:1,dir:1,n:0,x:0,still:0,fade:0,frame:0,clip:300};
function demoReset(next=true){
  DM.fade=24;DM.still=0;DM.frame=0;
  if(next){stg=1+(DM.n++%3)}
  lives=3;score=0;coins=0;respawn();
  /* デモでは少し強い状態から開始。プレイ中の被ダメージも画面に見せる */
  cpu=2;hp=CAP[cpu];star=0;st='title';DM.x=p.x;
}
function demoKeys(){
  const k={left:0,right:1,run:1,down:0,jump:0,atk:0};
  const cx=p.x+PW/2,col=Math.floor(cx/T),row=Math.floor((p.y+p.h-2)/T),tx=Math.floor((p.x+PW+5)/T);
  const wall=solid(tx,row)||solid(tx+1,row)||solid(tx+1,row-1),pit=!solid(tx,row+1)&&!solid(tx,row+2)&&!solid(tx+1,row+1);
  let near=null,fr=null;
  for(const e of E){
    if(e.dead)continue;
    const dx=e.x-p.x;
    if(Math.abs(e.y-p.y)<30){
      if(dx>-6&&dx<36)near=e;
      if(dx>8&&dx<110)fr=e;
    }
  }
  /* 前方のハテナブロックとバッテリーを探して寄り道する */
  let tg=null,best=150;
  if(!wall&&!pit){
    for(let ty=Math.max(0,row-5);ty<=row;ty++)for(let x=col;x<=Math.min(W-1,col+8);x++){
      const t=M[ty]&&M[ty][x];
      if(BUMPABLE.includes(t)){
        const d=x*T+T/2-cx;
        if(d>=-8&&d<best){best=d;tg=x*T+T/2}
      }
    }
    for(const c of CN){
      if(c.g)continue;
      const d=c.x-cx;
      if(d>=-8&&d<best&&Math.abs(c.y-(p.y+p.h))<76){best=d;tg=c.x}
    }
  }
  if(tg!==null){
    const d=tg-cx;
    if(Math.abs(d)>5){k.right=d>0?1:0;k.left=d<0?1:0;k.run=0}
    else{k.right=0;k.left=0;if(p.g)k.jump=1}
  }
  /* 段差・穴はジャンプ。敵は時々あえて避けず、実際にダメージを受ける */
  const riskWindow=(DM.frame%210)>=90&&(DM.frame%210)<155;
  if(p.g&&(wall||pit||(near&&!riskWindow)))k.jump=1;
  if(!p.g&&p.vy<0)k.jump=1;
  if(cpu>=2&&(fr||near))k.atk=(tick%12<3)?1:0;
  return k;
}
function demoTick(){
  if(DM.fade>0)DM.fade--;
  DM.frame++;
  const sk=keys,di=DEV_INF;
  DM.on=1;keys=demoKeys();DM.dir=(keys.right?1:0)-(keys.left?1:0);st='play';
  try{upd()}catch(e){st='respawn'}
  keys=sk;DEV_INF=di;DM.on=0;
  /* 被ダメージやゲームオーバー時も、同じ5秒クリップ内でプレイを再開 */
  if(st==='respawn'||st==='over'||st!=='play'||p.y>VH+30){
    lives=3;respawn();cpu=2;hp=CAP[cpu];star=0;st='title';DM.x=p.x;
  }else{
    st='title';
  }
  if(Math.abs(p.x-DM.x)<.3)DM.still++;else DM.still=0;
  DM.x=p.x;
  /* 300フレーム＝約5秒ごとに次のステージへ切り替え */
  if(DM.frame>=DM.clip)demoReset(true);
}
/* ===== タイトルBGM ===== */
const TITLE_B64='./assets/audio/title-bgm.mp3';
var TM={buf:null,src:null,gain:null,loading:0,fail:0,el:null,playAfter:0,fallbackTimer:0};
function tmDecode(){TM.loading=1;try{const a=audio();fetch(TITLE_B64).then(r=>r.arrayBuffer()).then(ab=>a.decodeAudioData(ab)).then(x=>{TM.buf=x;TM.loading=0}).catch(()=>{TM.loading=0;TM.fail++;if(TM.fail>=2)tmFallback()})}catch(e){TM.loading=0;TM.fail++;if(TM.fail>=2)tmFallback()}}
function tmFallback(){if(TM.el)return;const wait=Math.max(0,TM.playAfter-Date.now());if(wait){if(!TM.fallbackTimer)TM.fallbackTimer=setTimeout(()=>{TM.fallbackTimer=0;tmFallback()},wait);return}try{TM.el=new Audio(TITLE_B64);TM.el.loop=true;TM.el.volume=Math.min(1,bgmLevel());TM.el.play().catch(()=>{})}catch(e){}}
function tmPlay(){
  if(!AUDIO_UNLOCKED||!TITLE_B64||!DISC_READY)return;
  if(document.getElementById('spec-bench-ov')||document.getElementById('ai-spec-err'))return;
  if(TM.src)return;
  const now=Date.now();
  if(now<TM.playAfter)return;
  if(TM.el){
    if(!TM.el.paused||TM.pending||(TM.lastTry&&now-TM.lastTry<1500))return;
    TM.pending=true;TM.lastTry=now;
    const pr=TM.el.play();
    if(pr&&typeof pr.then==='function'){pr.then(()=>{TM.pending=false}).catch(()=>{TM.pending=false})}
    else{TM.pending=false}
    return;
  }
  if(!TM.buf){if(!TM.loading&&TM.fail<2)tmDecode();return}
  if(TM.lastTry&&now-TM.lastTry<800)return;
  TM.lastTry=now;
  try{
    const a=audio();
    TM.gain=a.createGain();TM.gain.gain.value=bgmLevel();TM.gain.connect(a.destination);
    const r=a.createBufferSource();r.buffer=TM.buf;r.loop=true;r.connect(TM.gain);
    r.onended=()=>{if(TM.src===r)TM.src=null};
    TM.src=r;
    r.start();
  }catch(e){TM.src=null}
}
function tmStop(){TM.pending=false;if(TM.src){try{TM.src.stop()}catch(e){}TM.src=null}if(TM.el&&!TM.el.paused)TM.el.pause()}
function titleAudioUnlock(){
  /* The disc/title flow unlocks audio before DISC_READY. Keep this flag set so
     gameplay and UI sounds can also start after the player's first gesture. */
  AUDIO_UNLOCKED=true;
  try{audio()}catch(e){}
  if(st==='title'&&DISC_READY)tmPlay();
}
addEventListener('pointerdown',titleAudioUnlock,{capture:true});
addEventListener('keydown',titleAudioUnlock,{capture:true});

/* ===== タイトル画面：GAME STARTの両脇のキャラGIF（12コマ・180ms/コマ・背景透過） ===== */
const TCH_IMG=new Image();TCH_IMG.src='./assets/images/img-03.png';
const TCH_W=128,TCH_H=160,TCH_N=8;
function drawTitleChars(y,tw,cx){
  if(!TCH_IMG.complete||!TCH_IMG.naturalWidth)return;
  const h=12,w=h*TCH_W/TCH_H,fr=Math.floor(performance.now()/180)%TCH_N;
  X.save();X.imageSmoothingEnabled=true;
  X.drawImage(TCH_IMG,fr*TCH_W,0,TCH_W,TCH_H,cx-tw/2-15-w,y-9,w,h);
  X.drawImage(TCH_IMG,fr*TCH_W,0,TCH_W,TCH_H,cx+tw/2+15,y-9,w,h);
  X.restore()}
/* 指定色で文字を描く（縁取りあり・フォントは従来どおり） */
function sfcTc(s,x,y,sz,col){X.font=sz+'px '+SFCF;X.textAlign='left';const ch=[...s],w=ch.map(c=>X.measureText(c).width),tot=w.reduce((a,b)=>a+b,0);let c0=x-tot/2;const xs=[];ch.forEach((_,i)=>{xs.push(c0);c0+=w[i]});X.lineJoin='round';X.lineWidth=sz*.4;X.strokeStyle='#000';ch.forEach((c,i)=>X.strokeText(c,xs[i],y));X.fillStyle=col;ch.forEach((c,i)=>X.fillText(c,xs[i],y))}
const TN={sel:0,idx:0,scroll:0,pu:0,pd:0},TITEMS=['GAME START','AIステージ作成','MAKE A GAME','THE GAME I MADE','今週のランキング','実績','SETTING'];
const UI={hpup:{url:'./assets/audio/ui-hpup.wav'},coinup:{url:'./assets/audio/ui-coinup.wav'},bow:{url:'./assets/audio/ui-bow.wav'},msg:{url:'./assets/audio/ui-msg.wav'},menuopen:{url:'./assets/audio/ui-menuopen.wav'},menuclose:{url:'./assets/audio/ui-menuclose.wav'},pip:{url:'./assets/audio/ui-pip.wav'},chopip:{url:'./assets/audio/ui-chopip.wav'}};
let UIAC=null;
function uiPlay(n){if(!AUDIO_UNLOCKED)return;try{const a=UIAC||(UIAC=new (window.AudioContext||/** @type {any} */ (window).webkitAudioContext)());if(a.state==='suspended')a.resume();const o=UI[n];for(const k in UI){const q=UI[k];if(!q.buf&&!q.ld){q.ld=1;fetch(q.url).then(r=>r.arrayBuffer()).then(ab=>a.decodeAudioData(ab)).then(x=>{q.buf=x;if(q.w){q.w=0;uiPlay(k)}}).catch(()=>{})}}if(!o.buf){o.w=1;return}const s=a.createBufferSource(),g=a.createGain();g.gain.value=(VOL.se/100)*PALCADE_GAIN;s.buffer=o.buf;s.connect(g);g.connect(a.destination);s.start()}catch(e){}}
function gameStartCore(){tmStop();mpStop();if(PROG_OK&&stg<6){const h=hp,c=cpu,sc=score,co=coins;respawn();cpu=c;hp=h;score=sc;coins=co;mapMax=Math.max(mapMax,clearedMax+1);st='map';mapSel=(typeof STAGE_NODE!=='undefined'&&STAGE_NODE[stg]!=null)?STAGE_NODE[stg]:0;mapAnim=null;ME={u:0,d:0,l:0,r:0};return}newGame();mpStop();mapMax=1;clearedMax=0;st='map';mapSel=0;mapAnim=null;ME={u:0,d:0,l:0,r:0};progSave()}
var MANUAL_OPEN=false;
async function gameStart(){if(!STARTUP_DONE||MANUAL_OPEN||NEWS_OPEN||!navigator.onLine||PALCADE_STARTING)return;PALCADE_STARTING=true;try{await palcadeStart();gameStartCore();window.__palcade?.world?.analytics?.logOnboardingFunnelStep?.(2,"Started a game")}catch(e){gameStartCore()}finally{PALCADE_STARTING=false}}
/* === Gemini完全そっくり読み込み（くるくる✦＋シマー棒 1秒）→ 滑らか1文字ずつストリーミング表示 === */
(function(){
  if(document.getElementById('ai-stream-css'))return;
  const st=document.createElement('style');
  st.id='ai-stream-css';
  st.textContent='@keyframes aiCharIn{0%{opacity:0;filter:blur(2px);transform:translateY(2px)}100%{opacity:1;filter:blur(0);transform:none}}'
    +'@keyframes aiCaretBlink{0%,49%{opacity:1}50%,100%{opacity:0}}'
    +'@keyframes gmBarShimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}'
    +'@keyframes gmStarSpin{0%{transform:rotate(0deg) scale(.92)}50%{transform:rotate(180deg) scale(1.12)}100%{transform:rotate(360deg) scale(.92)}}'
    +'.ai-sc{display:inline;animation:aiCharIn .18s cubic-bezier(.22,1,.36,1) both}'
    +'.ai-caret{display:inline-block;width:2px;height:1em;margin-left:2px;vertical-align:-.14em;border-radius:1px;background:#8ab4f8;animation:aiCaretBlink .72s step-end infinite}'
    +'.gm-load-wrap{display:flex;align-items:flex-start;gap:12px;width:100%;padding:6px 2px;box-sizing:border-box;text-align:left}'
    +'.gm-load-star{flex:none;width:20px;height:20px;margin-top:2px;animation:gmStarSpin 1.6s linear infinite;filter:drop-shadow(0 0 6px rgba(155,114,203,.65))}'
    +'.gm-load-col{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}'
    +'.gm-load-txt{font-size:13px;font-weight:500;color:#cbd5f5;letter-spacing:.02em}'
    +'.gm-load-bar{height:10px;border-radius:999px;background:linear-gradient(90deg,rgba(44,54,78,.92) 0%,rgba(92,80,128,.95) 35%,rgba(128,96,150,.92) 50%,rgba(66,102,158,.92) 68%,rgba(44,54,78,.92) 100%);background-size:220% 100%;animation:gmBarShimmer 1.5s linear infinite}'
    +'.gm-load-bar.b1{width:88%}'
    +'.gm-load-bar.b2{width:64%;animation-delay:.16s}'
    +'.gm-load-bar.b3{width:42%;animation-delay:.32s}'
    +'.gm-load-star.settled{animation:none!important;transform:scale(1);filter:drop-shadow(0 0 4px rgba(66,133,244,.38))}'
    +'.ai-caret{background:linear-gradient(180deg,#4285f4,#9b72cb,#d96570)!important;box-shadow:0 0 8px rgba(155,114,203,.7)!important}';
  document.head.appendChild(st);
})();
function gmStarSvgHtml(idSuffix){
  const gid='gm-sg-'+(idSuffix||Math.random().toString(36).slice(2,7));
  return '<svg class="gm-load-star" viewBox="0 0 28 28" fill="none" aria-hidden="true">'
    +'<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">'
    +'<stop offset="0%" stop-color="#4285f4"/><stop offset="52%" stop-color="#9b72cb"/><stop offset="100%" stop-color="#d96570"/>'
    +'</linearGradient></defs>'
    +'<path d="M14 2C14.8 9.2 18.8 13.2 26 14C18.8 14.8 14.8 18.8 14 26C13.2 18.8 9.2 14.8 2 14C9.2 13.2 13.2 9.2 14 2Z" fill="url(#'+gid+')"/>'
    +'</svg>';
}
var GM_RECENT_LOGS=[],GM_RECENT_LOG_TIMER=null;
function gmTraceRender(){
  const now=Date.now();
  GM_RECENT_LOGS=GM_RECENT_LOGS.filter(x=>now-x.at<=3000).slice(-5);
  const panels=document.querySelectorAll('.gm-live-log');
  panels.forEach(panel=>{
    panel.replaceChildren();
    GM_RECENT_LOGS.forEach(entry=>{
      const row=document.createElement('div');row.className='gm-live-log-line';
      row.style.opacity=String(Math.max(.48,1-(now-entry.at)/5000));
      const mark=document.createElement('span');mark.className='gm-live-log-star';mark.textContent='✦';mark.setAttribute('aria-hidden','true');
      const text=document.createElement('span');text.className='gm-live-log-text';text.textContent=entry.text+'  ›';
      row.append(mark,text);panel.appendChild(row);
    });
  });
  if(!panels.length&&GM_RECENT_LOG_TIMER){clearInterval(GM_RECENT_LOG_TIMER);GM_RECENT_LOG_TIMER=null}
}
function gmTrace(message){
  GM_RECENT_LOGS.push({at:Date.now(),text:String(message).slice(0,100)});
  GM_RECENT_LOGS=GM_RECENT_LOGS.slice(-12);
  gmTraceRender();
}
function gmTraceAttach(parent){
  if(!parent)return null;
  const panel=document.createElement('div');panel.className='gm-live-log';panel.setAttribute('aria-live','polite');
  parent.appendChild(panel);
  if(!GM_RECENT_LOG_TIMER)GM_RECENT_LOG_TIMER=setInterval(gmTraceRender,180);
  gmTraceRender();
  return panel;
}
function streamTextQueue(entries,opts){
  const cfg=opts||{};
  const baseMs=cfg.ms||15;
  const waitMs=(typeof cfg.delayMs==='number')?cfg.delayMs:1000; // 文が表示されるまで1秒間Gemini完全そっくり読み込み
  let cancelled=false,skipped=false,timer=null;
  const caret=document.createElement('span');caret.className='ai-caret';
  const loadEl=document.createElement('div');
  loadEl.className='gm-load-wrap';
  const loadLabel=cfg.loadText||'考えています';
  loadEl.innerHTML=gmStarSvgHtml()+'<div class="gm-load-col"><div class="gm-load-txt"></div><div class="gm-load-bar b1"></div><div class="gm-load-bar b2"></div><div class="gm-load-bar b3"></div></div>';
  loadEl.querySelector('.gm-load-txt').textContent=loadLabel;
  gmTraceAttach(loadEl.querySelector('.gm-load-col'));
  gmTrace('Geminiの回答を表示しています');

  function clear(){if(timer){clearTimeout(timer);timer=null}}
  function removeLoader(){try{loadEl.remove()}catch(e){}}
  function revealAll(){
    if(cancelled)return;
    cancelled=true;skipped=true;clear();removeLoader();
    try{caret.remove()}catch(e){}
    entries.forEach(en=>{en.el.style.display='';en.el.textContent=en.text});
  }
  function stop(){cancelled=true;clear();removeLoader();try{caret.remove()}catch(e){}}

  entries.forEach(en=>{en.el.textContent='';en.el.style.display='none'});
  const host=entries[0]&&entries[0].el;
  if(host&&host.parentNode&&waitMs>0){
    host.parentNode.insertBefore(loadEl,host);
  }

  let ei=0,ci=0;
  function step(){
    if(cancelled)return;
    while(ei<entries.length&&ci>=entries[ei].chars.length){ei++;ci=0}
    if(ei>=entries.length){
      try{caret.remove()}catch(e){}
      return;
    }
    const en=entries[ei];
    en.el.style.display='';
    const ch=en.chars[ci++];
    const sp=document.createElement('span');
    sp.className='ai-sc';
    sp.textContent=ch;
    en.el.appendChild(sp);
    en.el.appendChild(caret);
    if(cfg.onStep)try{cfg.onStep()}catch(e){}
    let d=baseMs;
    if(ch==='。'||ch==='！'||ch==='？'||ch==='.'||ch==='!')d=baseMs*4.5;
    else if(ch==='、'||ch===',')d=baseMs*2.4;
    else if(ch==='\n')d=baseMs*3.0;
    timer=setTimeout(step,d);
  }

  if(waitMs>0){
    timer=setTimeout(()=>{
      if(cancelled)return;
      phase='stream';
      removeLoader();
      entries.forEach(en=>{en.el.style.display=''});
      step();
    },waitMs);
  }else{
    phase='stream';
    entries.forEach(en=>{en.el.style.display=''});
    step();
  }
  return {stop,skip:revealAll,isSkipped:()=>skipped};
}
function showManual(done,immediate){
  MANUAL_OPEN=true;
  const pages=["Shizukuの冒険マニュアル\n\nたくさんの中から本ゲームをプレイしていただき、ありがとうございますm(_ _)m\n\n【新機能紹介】\n-新しいステージを作る時の協力をお願いします。方法はタイトルの「MAKE A GAME」を開きゲームを作り、テストプレイしたあと、「書き出し」を押しCodeを全コピーしてタイトルに戻りの左下の評価で「新しく投稿する」のところにコードをペーストして下さい。（コピーに失敗しコードが壊れていた場合や、不適切な場合はスルーさせて頂きます）\n-WASD対応化（Wジャンプ、A左移動、Sしゃがむ、D右移動、M攻撃）（追加）\n-Xmasまでのカウントダウン（追加）\n-Xmas Ver!!（変更＆追加）\n-タイトル下に5段階評価の平均表示（追加）", "【タイトル説明】\nまずタイトル画面の説明から致します。\n-「GAME START」は、ゲームをスタート（マップに移動）します。\n-「MAKE A GAME」は自分でゲームを作る機能です。「MAKE A GAME」を押すと、簡易エディタが出てきます。現段階では、まだ制作中ですので、深い設定等はできません。\n-「THE GAME I MADE」は自分が作ったゲームをプレイしたり、誰かがアップロードしたゲームをプレイすることができます。\n-「SETTING」は、フィルター設定、bit設定（制作中）、フォント、操作方式、コントローラーの位置のカスタマイズ、その他が設定できます。", "【MAKE A GAME で投稿（アップロード）するには】\nゴールを置き、「保存」→テストプレイ（必ず行ってください）→「アップロード」→「制作者名」を入力します。\n\nまた、書き出しを行い、コードをコピーし（完全にすべてコピー）、タイトルの左下から「評価」を開き、「新しく投稿する」の場所の詳細に、コードを貼り付けてください。\n（ステージ１クリア後の評価で貼り付けるのはNGです）", "【GAMEのルール】\n-アイテムの説明\nこのゲームではCPUで速度、ジャンプ力、攻撃が変わります。\n1.デフォルトの「intel i5 8th」は、足は普通、攻撃不可です。\n2.デフォルトの下の「intel i5 6th」足が遅くなります。このとき、ダメージを再び受けると、死亡します。\n3.デフォルトの一つ上の「intel i7 8th」は足が早くなり、攻撃ができるようになります。\n4.「intel i7 8th」の上（スターの役割）は「Ryzen」で15秒間無敵になり、足の速度、ジャンプ力が上がります。\n\n-ステージクリア後、スロットが回り、揃うと、HPが増加します。\n-ステージクリア後のアンケートに答えて頂くと、HPが２つ増えます。", "【敵キャラ】\n-ロボット掃除機。Shizukuが嫌っているものの一つである。\n-スライム\n-敵１（弓を持った敵）\n-敵２（炎で攻撃する敵）\n-ウイルスフラワー"];
  let i=0;

  if(!document.getElementById('manual-gem-style')){
    const st=document.createElement('style');st.id='manual-gem-style';
    st.textContent=`
    body[data-font] #manual-ov,body[data-font] #manual-ov *,#manual-ov,#manual-ov *{font-family:system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif!important}
    #manual-ov .mn-scroll{scrollbar-width:thin;scrollbar-color:#3a3c3f transparent}
    #manual-ov .mn-scroll::-webkit-scrollbar{width:6px}
    #manual-ov .mn-scroll::-webkit-scrollbar-thumb{background:#3a3c3f;border-radius:999px}
    #manual-ov .mn-btn{transition:transform .12s ease,filter .15s ease}
    #manual-ov .mn-btn:hover{filter:brightness(1.08)}
    #manual-ov .mn-btn:active{transform:scale(.96)}
    #manual-ov .mn-dot{width:7px;height:7px;border-radius:999px;background:#353840;transition:all .2s ease}
    #manual-ov .mn-dot.on{width:18px;background:#a8c7fa}`;
    document.head.appendChild(st);
  }

  const ov=document.createElement('div');ov.id='manual-ov';
  ov.style.cssText='position:fixed;inset:0;z-index:9800;background:rgba(6,7,10,.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;opacity:0;transition:opacity .25s ease';
  const box=document.createElement('div');
  box.className='gm-pop';
  box.style.cssText='width:min(94vw,520px);max-height:86vh;display:flex;flex-direction:column;background:radial-gradient(480px 180px at 50% -60px,rgba(66,133,244,.16),transparent 70%),radial-gradient(360px 160px at 90% -20px,rgba(155,114,203,.13),transparent 70%),#17181b;border:1px solid #2e3036;border-radius:26px;padding:18px 18px 14px;box-sizing:border-box;color:#e3e3e3;box-shadow:0 20px 60px rgba(0,0,0,.62);overflow:hidden;transform:translateY(10px) scale(.98);transition:transform .28s cubic-bezier(.2,.7,.2,1)';

  const head=document.createElement('div');head.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:14px;border-bottom:1px solid #26282e;flex:none';
  const hWrap=document.createElement('div');hWrap.style.cssText='display:flex;align-items:center;gap:10px;min-width:0';
  const icon=document.createElement('div');
  icon.style.cssText='width:34px;height:34px;border-radius:12px;background:rgba(168,199,250,.12);border:1px solid rgba(168,199,250,.22);display:flex;align-items:center;justify-content:center;flex:none';
  icon.innerHTML='<svg width="18" height="18" viewBox="0 0 28 28" fill="none"><defs><linearGradient id="mn-g" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#4285f4"/><stop offset="52%" stop-color="#9b72cb"/><stop offset="100%" stop-color="#d96570"/></linearGradient></defs><path d="M14 2C14 9.5 18.5 14 26 14C18.5 14 14 18.5 14 26C14 18.5 9.5 14 2 14C9.5 14 14 9.5 14 2Z" fill="url(#mn-g)"/></svg>';
  const hTxt=document.createElement('div');hTxt.style.cssText='display:flex;flex-direction:column;gap:2px';
  const h=document.createElement('div');h.textContent='あそびかた・説明';h.style.cssText='font-size:18px;font-weight:600;color:#e3e3e3;line-height:1.2;letter-spacing:.01em';
  const pg=document.createElement('div');pg.style.cssText='font-size:11px;color:#9aa0a6';
  hTxt.append(h,pg);
  hWrap.append(icon,hTxt);
  const x=document.createElement('button');x.type='button';x.className='mn-btn';x.textContent='✕';x.setAttribute('aria-label','閉じる');
  x.style.cssText='width:34px;height:34px;border-radius:50%;background:#26282c;color:#c4c7c5;border:1px solid #35373d;font-size:15px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;flex:none';
  head.append(hWrap,x);

  const body=document.createElement('div');body.className='mn-scroll';
  body.style.cssText='flex:1;min-height:0;overflow-y:auto;padding:14px 2px;-webkit-overflow-scrolling:touch';
  const card=document.createElement('div');
  card.style.cssText='background:#1f2125;border:1px solid #2e3037;border-radius:18px;padding:15px 16px;font-size:13.5px;line-height:1.75;color:#d6d8dd;word-break:break-word';
  body.appendChild(card);

  const foot=document.createElement('div');
  foot.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:12px;border-top:1px solid #26282e;flex:none';
  const skip=document.createElement('button');skip.type='button';skip.className='mn-btn';skip.textContent='スキップ';
  skip.style.cssText='background:#26282c;color:#c4c7c5;border:1px solid #35373d;border-radius:999px;padding:8px 16px;font-size:13px;font-weight:500;cursor:pointer';
  const dots=document.createElement('div');dots.style.cssText='display:flex;align-items:center;gap:5px';
  const next=document.createElement('button');next.type='button';next.className='mn-btn';
  next.style.cssText='background:#a8c7fa;color:#062e6f;border:0;border-radius:999px;padding:9px 20px;font-size:13px;font-weight:600;cursor:pointer';
  foot.append(skip,dots,next);

  box.append(head,body,foot);ov.appendChild(box);document.body.appendChild(ov);
  requestAnimationFrame(()=>{ov.style.opacity='1';box.style.transform='none'});

  let closing=false,mnStream=null;
  function close(){
    if(closing)return;closing=true;
    if(mnStream){mnStream.stop();mnStream=null}
    if(immediate){
      ov.remove();MANUAL_OPEN=false;done();
      return;
    }
    ov.style.opacity='0';box.style.transform='translateY(8px) scale(.98)';
    setTimeout(()=>{ov.remove();MANUAL_OPEN=false;done()},220);
  }
  card.addEventListener('click',()=>{if(mnStream)mnStream.skip()});
  function render(){
    if(mnStream){mnStream.stop();mnStream=null}
    card.textContent='';
    const q=[];
    pages[i].split('\n').forEach((line,idx)=>{
      const t=line.trim();
      const isTitle=/^【.+】$/.test(t);
      const isEmpty=!t;
      if(isEmpty){const sp=document.createElement('div');sp.style.height='8px';card.appendChild(sp);return;}
      const el=document.createElement('div');
      if(isTitle){
        el.style.cssText='display:inline-block;margin:'+(idx>0?'10px':'0')+' 0 6px;padding:3px 10px;border-radius:999px;background:rgba(168,199,250,.13);border:1px solid rgba(168,199,250,.28);color:#a8c7fa;font-size:12.5px;font-weight:600';
      }else{
        el.style.cssText='color:#d6d8dd;margin:2px 0';
      }
      card.appendChild(el);
      q.push({el,text:line,chars:Array.from(line)});
    });
    mnStream=streamTextQueue(q,{ms:15});
    pg.textContent='ページ '+(i+1)+' / '+pages.length;
    dots.textContent='';
    for(let k=0;k<pages.length;k++){
      const d=document.createElement('span');
      d.className='mn-dot'+(k===i?' on':'');
      dots.appendChild(d);
    }
    next.textContent=(i===pages.length-1)?'はじめる':'次へ';
    body.scrollTop=0;
  }
  next.addEventListener('click',()=>{
    if(i<pages.length-1){i++;render();return}
    close();
  });
  skip.addEventListener('click',close);
  x.addEventListener('click',close);
  render();
}
function titleOk(){if(st!=='title'||setOpen)return;const i=TN.sel;uiPlay('chopip');if(i==0){gameStart();mvApply()}else if(i==1)aiShow();else if(i==2)openEditor(null);else if(i==3)openLevels();else if(i==4)rankShow();else if(i==5)achShow();else openSet(1)}
function titleMove(d){uiPlay('pip');TN.idx+=d;TN.sel=((TN.idx%TITEMS.length)+TITEMS.length)%TITEMS.length}
function titleKey(e){if(AI_OPEN)return;if(e.key=='ArrowUp'){titleMove(-1);e.preventDefault()}else if(e.key=='ArrowDown'){titleMove(1);e.preventDefault()}else if(e.key=='Enter'){if(!e.repeat)titleOk();e.preventDefault()}}
let SFCF='"Press Start 2P","DotGothic16",monospace';document.fonts&&document.fonts.load('24px "TitleDonguri"');
function sfcW(s,sz){X.font=sz+'px '+SFCF;return [...s].reduce((a,c)=>a+X.measureText(c).width,0)}
function sfcT(s,x,y,sz,al){X.font=sz+'px '+SFCF;X.textAlign='left';const ch=[...s],w=ch.map(c=>X.measureText(c).width),tot=w.reduce((a,b)=>a+b,0);let c0=al=='c'?x-tot/2:x;const xs=[];ch.forEach((_,i)=>{xs.push(c0);c0+=w[i]});
  X.lineJoin='round';X.lineWidth=sz*.4;X.strokeStyle='#000';ch.forEach((c,i)=>X.strokeText(c,xs[i],y));X.fillStyle='#fff';ch.forEach((c,i)=>X.fillText(c,xs[i],y))}
function upd(){if(st!=='title'&&!DM.on)RT.inTitle=false;if(st==='map'){mapMusicTick();mapUpd();return}if(st=='title'&&!DM.on){if(STARTUP_DONE&&!RT.inTitle){RT.inTitle=true;if(!RT.busy)rtFetch()}const u=!!keys.up,d=!!keys.down;if(u&&!TN.pu)titleMove(-1);if(d&&!TN.pd)titleMove(1);TN.pu=u;TN.pd=d;TN.scroll+=(TN.idx-TN.scroll)*.22;if(Math.abs(TN.idx-TN.scroll)<.002)TN.scroll=TN.idx;bgmTick();demoTick();return}tick++;bgmTick();
  for(const k in bu)if(--bu[k]<=0)delete bu[k];
  for(const q of pops){q.t--;q.y-=.5}pops=pops.filter(q=>q.t>0);
  if(st=='card'){if(++ct>90){st='play';bgmStart()}return}
  if(st=='clear'){if(++ct>180){if(CUR_LV)finishCustom();else initSlot()}return}
  if(st=='survey')return;
  if(st=='slot'){slotUpd();return}
  if(st=='over'){if(++ot>150){if(CUR_LV)finishCustom();else{const h=hp,c=cpu;lives=3;respawn();cpu=c;hp=h;st='play';progSave()}}return}
  if(st=='respawn'){if(++rsp>=90){respawn();st='play';bgmStart()}return}
  if(st=='goal'){/* ゴール演出：曲の長さに20コマを同期→決めポーズを曲終わりまで保持→低性能速度で退場 */
     goalElapsedFrames++;cfStep();
     for(const b of PL){const ox=b.x,oy=b.y;b.t++;if(b.axis==='x')b.x=b.x0+Math.sin(b.t*b.speed)*b.amp;else if(b.axis==='y')b.y=b.y0+Math.sin(b.t*b.speed)*b.amp;else if(b.axis==='c'){b.x=b.x0+Math.cos(b.t*b.speed)*b.amp;b.y=b.y0+Math.sin(b.t*b.speed)*b.amp;}const dx=b.x-ox,dy=b.y-oy;if(p&&p.bar===b){p.x+=dx;p.y+=dy;}}
     if(!p.g){
       p.bar=null;const prevF=p.y+p.h;
       p.vx=0;p.vy=Math.min(p.vy+.27,6);p.y+=p.vy;
       if(p.vy>=0)for(const b of PL){if(p.x+PW>b.x+2&&p.x<b.x+b.w-2&&prevF<=b.y+1&&p.y+p.h>=b.y){p.y=b.y-p.h;p.vy=0;p.g=1;p.bar=b;break}}
       if(!p.g&&p.vy>=0){const l=Math.floor(p.x/T),r=Math.floor((p.x+PW-.01)/T),by=Math.floor((p.y+p.h-.01)/T);for(let tx=l;tx<=r;tx++)if(solid(tx,by)){p.y=by*T-p.h;p.vy=0;p.g=1;p.bar=null;break}}
     }else{
       if(!goalWalkStarted){
         /* MP3のデコード完了・再生開始を待ってからアニメを進め、音と決めポーズを同期 */
         if(GOAL_MUSIC.src||GOAL_MUSIC.done||DM.on)goalAnimTick++;
         if(goalAnimTick>=GOAL_ANIM_DURATION_TICKS+8)goalWalkStarted=true;
       }else{
         p.f=1;p.vx=goalWalkSpeed;p.x+=goalWalkSpeed;
         p.rt+=goalWalkSpeed*.105;
       }
       cam=goalCam;
     }
     /* 画面右端まで歩いてからクリアへ */
     if(p.y>VH+40||(p.g&&goalWalkStarted&&p.x>=goalCam+VW+PW)){st='clear';ct=0;goalMusicStop()}
     return}
  if(st!='play')return;
  for(const b of PL){const ox=b.x,oy=b.y;b.t++;if(b.axis==='x')b.x=b.x0+Math.sin(b.t*b.speed)*b.amp;else if(b.axis==='y')b.y=b.y0+Math.sin(b.t*b.speed)*b.amp;else if(b.axis==='c'){b.x=b.x0+Math.cos(b.t*b.speed)*b.amp;b.y=b.y0+Math.sin(b.t*b.speed)*b.amp;}const dx=b.x-ox,dy=b.y-oy;if(p&&p.bar===b){p.x+=dx;p.y+=dy;}for(const e of E||[])if(e.bar===b){e.x+=dx;e.y+=dy;}}
  if(tick%24==0&&--time<=0){death();return}
  if(star>0)star--;
  const want=keys.down&&p.g;if(p.cr)p.ct++;if(p.sd>0)p.sd--;
  if(want&&!p.cr){p.cr=1;p.ct=0;p.y+=PH-CH;p.h=CH}
  else if(!want&&p.cr){const ny=p.y-(PH-CH),l0=Math.floor(p.x/T),r0=Math.floor((p.x+PW-.01)/T),t0=Math.floor(ny/T);
    if(!solid(l0,t0)&&!solid(r0,t0)){p.cr=0;p.sd=5;p.y=ny;p.h=PH}}
  const w=PW,h=p.h,d=(p.cr&&p.g)?0:(keys.right?1:0)-(keys.left?1:0),mx=(keys.run?2.2:1.4)*SPD[cpu];
  if(d){p.vx+=d*.1*(p.g?1:.8);p.f=d}else p.vx*=p.g?.85:.98;
  if(Math.abs(p.vx)<.03)p.vx=0;p.vx=Math.max(-mx,Math.min(mx,p.vx));if(p.g&&Math.abs(p.vx)>.2)p.rt+=Math.abs(p.vx)*.105;
  if(keys.jump&&!p.jh&&p.g){p.vy=-(5+Math.abs(p.vx)*.35)*JMP[cpu];p.g=0}
  p.jh=keys.jump;
  if(keys.atk&&!p.ah&&cpu>=2&&PS.length<2){PS.push({x:p.x+(p.f>0?PW:-6),y:p.y+(p.cr?5:9),vx:3.2*p.f,vy:0,t:0});sfx('water')}
  p.ah=keys.atk;
  if(DEV_FLY&&!p.g&&(keys.up||keys.jump))p.vy=Math.max(p.vy-.45,-2.4);else p.vy=Math.min(p.vy+((keys.jump&&p.vy<0)?.18:.27),6);if(p.inv>0)p.inv--;
  p.x+=p.vx;
  let l=Math.floor(p.x/T),r=Math.floor((p.x+w-.01)/T),t=Math.floor(p.y/T),b=Math.floor((p.y+h-.01)/T);
  for(let ty=t;ty<=b;ty++){if(p.vx>0&&solid(r,ty)){p.x=r*T-w;p.vx=0;break}if(p.vx<0&&solid(l,ty)){p.x=(l+1)*T;p.vx=0;break}}
  if(!SFC_MODE&&p.x<cam){p.x=cam;p.vx=0}
  const oldFoot=p.y+h;
  p.bar=null;
  p.y+=p.vy;l=Math.floor(p.x/T);r=Math.floor((p.x+w-.01)/T);t=Math.floor(p.y/T);b=Math.floor((p.y+h-.01)/T);p.g=0;
  if(p.vy>0){
    let landed=false,landBar=null;
    // 緑の棒は上面だけを足場として扱う。落下中に上面を横切ったら確実に着地。
    for(const bar of PL){
      const crossed=oldFoot<=bar.y+5 && p.y+h>=bar.y-1;
      const overlaps=p.x+w>bar.x+1 && p.x<bar.x+bar.w-1;
      if(crossed&&overlaps&&(!landBar||bar.y<landBar.y))landBar=bar;
    }
    if(landBar){p.y=landBar.y-h;p.vy=0;p.g=1;p.bar=landBar;landed=true}
    if(!landed)for(let tx=l;tx<=r;tx++)if(solid(tx,b)){p.y=b*T-h;p.vy=0;p.g=1;break}
  }
  else if(p.vy<0){for(const v of[l,r])if(t>=0&&M[t][v]==8&&p.y-p.vy>=(t+1)*T-1)M[t][v]=10;
    const hit=[];for(let v=l;v<=r;v++)if(solid(v,t))hit.push(v);
    if(hit.length){p.y=(t+1)*T;p.vy=0;if(t>=0)hit.forEach(v=>bump(v,t))}}
  if(p.g)p.ch=0;
  if(p.y>H*T+24){death();return}
  if(SFC_MODE)cam=Math.max(0,Math.min(W*T-VW,p.x-Math.round(VW*.39)));
  else cam=Math.max(cam,Math.min(W*T-VW,p.x-Math.round(VW*.39)));
  for(const c of CN)if(!c.g&&p.x<c.x+8&&p.x+w>c.x&&p.y<c.y+10&&p.y+h>c.y){c.g=1;addBat();addScore(200,c.x,c.y)}
  for(const it of IT){
    if(it.em>0){it.em-=.5;it.y-=.5;continue}
    it.vy=Math.min(it.vy+.27,5);it.x+=it.vx;const ix=it.vx>0?it.x+14:it.x;
    for(let k=0;k<2;k++)if(solid(Math.floor(ix/T),Math.floor((it.y+4+k*8)/T))){it.vx=-it.vx;it.x+=it.vx*2;break}
    it.y+=it.vy;const g1=Math.floor((it.x+2)/T),g2=Math.floor((it.x+12)/T),by=Math.floor((it.y+16)/T);
    if(it.vy>0&&(solid(g1,by)||solid(g2,by))){it.y=by*T-16;it.vy=(it.k=='cpu'&&it.lv==3)?-4.2:0}
    if(it.y>260||it.x<cam-80)it.dead=1;
    if(!it.dead&&p.x<it.x+14&&p.x+w>it.x+1&&p.y<it.y+16&&p.y+h>it.y){it.dead=1;
      sfx('cpu');lives++;pop(it.x-6,it.y-34,'1UP');if(it.lv!=3){if(cpu<it.lv)cpu=it.lv;sfx('powerup')}
      else{cpu=3;star=900;sfx('star')}
      addScore(1000,it.x,it.y-10)}}
  IT=IT.filter(i=>!i.dead);
  for(const s of PS){s.t++;s.vy+=.2;s.x+=s.vx;s.y+=s.vy;
    if(solid(Math.floor((s.vx>0?s.x+6:s.x)/T),Math.floor((s.y+3)/T)))s.dead=1;
    else{const by=Math.floor((s.y+6)/T),bx=Math.floor((s.x+3)/T);if(s.vy>0&&solid(bx,by)){s.y=by*T-6;s.vy=-2.4}}
    if(s.x<cam-10||s.x>cam+VW+10||s.t>200||s.y>VH)s.dead=1;
    for(const e of E)if(!s.dead&&!e.dead&&Math.abs(s.x+3-(e.x+8))<10&&s.y+6>e.y&&s.y<e.y+e.h){e.dead=1;e.t=30;killHit(e);s.dead=1;addScore(100,e.x,e.y-8);sfx('shothit')}
    for(const f of FL)if(!s.dead&&!f.dead&&f.o>6&&Math.abs(s.x+3-(f.c*T+16))<10&&s.y+6>f.pt-f.o&&s.y<f.pt){f.dead=1;s.dead=1;addScore(200,f.c*T,f.pt-30);sfx('shothit')}}
  PS=PS.filter(s=>!s.dead);
  for(const f of FL){if(f.dead)continue;f.t=(f.t+1)%230;const t2=f.t;
    f.o=t2<90?0:t2<120?(t2-90)*26/30:t2<200?26:26-(t2-200)*26/30;
    const cx=f.c*T+16;
    if(t2==140&&cx>cam-40&&cx<cam+VW+40){const hy=f.pt-16,dx=p.x+6-cx,dy=p.y+h/2-hy,n=Math.hypot(dx,dy)||1;ES.push({k:'v',x:cx,y:hy,vx:1.5*dx/n,vy:1.5*dy/n})}
    if(f.o>6&&p.x<cx+7&&p.x+w>cx-7&&p.y<f.pt&&p.y+h>f.pt-f.o+2){
      /* 出てきているときに上から踏めば倒せる */
      if(p.vy>0&&p.y+h-p.vy<=f.pt-f.o+10){f.dead=1;p.vy=keys.jump?-5.5:-3.5;addScore(SCV[Math.min(p.ch++,9)],cx-8,f.pt-f.o-8);sfx('stomp')}
      else hurt()}}
  for(const s of ES){s.x+=s.vx;s.y+=s.vy;if(s.x<cam-20||s.x>cam+VW+20||s.y<-20||s.y>VH+20||solid(Math.floor(s.x/T),Math.floor(s.y/T)))s.dead=1;
    if(!s.dead&&p.x<s.x+5&&p.x+w>s.x-5&&p.y<s.y+5&&p.y+h>s.y-5){s.dead=1;hurt()}}
  for(const e of E)if(e.dead&&!e._k)killHit(e);
ES=ES.filter(s=>!s.dead);
  for(const e of E){
    if(e.dead){e.t--;continue}
    if(e.x>cam+VW+32||e.x<cam-64||e.y>260)continue;
    if(e.k=='sl'){if(e.on&&--e.hc<=0){e.vy=-3.4;e.vx=(p.x>e.x?1:-1)*.7;e.hc=60+((e.x|0)%40);e.on=0}else if(e.on)e.vx=0}
    e.x+=e.vx;const fx=e.vx>0?e.x+15:e.x,wr=Math.floor((e.y+e.h-3)/T);if(e.vx&&solid(Math.floor(fx/T),wr)){e.vx=-e.vx;e.x+=e.vx*2}
    const oldEnemyFoot=e.y+e.h;e.vy+=.3;e.y+=e.vy;const gx=Math.floor((e.x+8)/T),fr=Math.floor((e.y+e.h)/T);e.on=0;e.bar=null;
    if(e.vy>0){let support=null;for(const bar of PL){if(oldEnemyFoot<=bar.y+5&&e.y+e.h>=bar.y-1&&e.x+15>bar.x+1&&e.x<bar.x+bar.w-1&&(!support||bar.y<support.y))support=bar;}if(support){e.y=support.y-e.h;e.vy=0;e.on=1;e.bar=support;}}
    if(!e.on&&e.vy>0&&solid(gx,fr)&&e.y+e.h-e.vy<=fr*T+1){e.y=fr*T-e.h;e.vy=0;e.on=1}
    if(e.edge&&e.on&&e.vx&&e.k!='sl'&&(e.bar?!PL.some(b=>e.x+16> b.x+1&&e.x+16<b.x+b.w-1&&Math.abs((e.y+e.h)-b.y)<2):!solid(Math.floor((e.vx>0?e.x+16:e.x-1)/T),Math.floor((e.y+e.h+2)/T))))e.vx=-e.vx;
    if(e.k=='ar'){if(e.vx)e.wd=Math.sign(e.vx);if(e.atk>0){e.f=p.x>e.x?1:-1;e.vx=0}else{e.vx=(e.wd||-1)*.57;e.f=e.vx>0?1:-1}}
    if(e.k=='av'||e.k=='ar'){if(e.k=='av'){if(e.vx)e.wd=Math.sign(e.vx);if(e.atk>0){e.f=p.x>e.x?1:-1;e.vx=0}else{e.vx=(e.wd||-1)*.74;e.f=e.vx>0?1:-1}}if(e.k=='ar'&&e.atk>0)e.atk--;if(e.k=='av'&&e.atk>0)e.atk--;if(e.k=='av'&&e.atk==8)ES.push({k:'s',x:e.x+(e.f>0?20:-4),y:e.y+12,vx:1.7*e.f,vy:0});if(--e.cd<=0&&Math.abs(p.x-e.x)<230){if(e.k=='ar'||e.k=='av')e.f=p.x>e.x?1:-1;e.cd=e.k=='av'?120:150;if(e.k=='ar'||e.k=='av')e.atk=18;(e.k=='av'?0:(ES.push({k:'a',x:e.x+(e.f>0?14:-2),y:e.y+9,vx:2.2*e.f,vy:0}),!DM.on&&uiPlay('bow')))}}
    if(p.x<e.x+15&&p.x+w>e.x+1&&p.y<e.y+e.h&&p.y+h>e.y){
      if(p.vy>0&&p.y+h-p.vy<=e.y+(e.k=='av'||e.k=='ar'?10:6)){e.dead=1;e.t=30;killHit(e);p.vy=keys.jump?-5.5:-3.5;addScore(SCV[Math.min(p.ch++,9)],e.x,e.y-8);sfx('stomp')}
      else hurt()}}
  if(p.x>GOAL*T-4&&st=='play'){if(!CUR_LV&&!GOAL_TEST){addClear()}else if(CUR_LV&&LV_FROM_SHARED&&!GOAL_TEST)statInc('oth');st='goal';p.f=1;p.g=0;p.vy=0;p.vx=0;goalMusicStart();const bh=(1+Math.sin(tick*.05))/2;addScore(Math.round(bh*10)*100+time*10,GOAL*T,100);}
}

/* ---------- CPU slot (after stage clear) ---------- */
var RESULT_SHOWN=false;
function initSlot(){if(RESULT_OPEN)return;if(!CUR_LV&&!GOAL_TEST&&!RESULT_SHOWN){RESULT_SHOWN=true;try{clearResult(()=>{RESULT_SHOWN=false;initSlotCore()});return}catch(e){RESULT_SHOWN=false}}initSlotCore()}
function initSlotCore(){st='slot';const sh=()=>[3,2,1,0].sort(()=>Math.random()-.5);
  SL={r:[0,1,2].map(i=>({pos:Math.random()*4,spd:.26+i*.05,tgt:null,done:0,t:0,ord:sh()})),w:0,fin:0,res:null}}
function stopReel(r){r.tgt=Math.ceil(r.pos+.7)}
function slotPress(){if(RESULT_OPEN)return;if(!SL.fin){const r=SL.r.find(r=>r.tgt===null);if(r){stopReel(r);sfx('reelstop')}}else if(SL.w-SL.fin>40){try{sfx('bonus')}catch(e){}if(GOAL_TEST)endGoalTest();else if(stg===1&&!CUR_LV&&!svDone())openSurvey();else if(stg<6)nextStage();else st='title'}}
const SURVEY_ENDPOINT='';
function svDone(){try{return localStorage.getItem('shizuku_svd')==='1'}catch(e){return false}}
function openSurvey(){st='survey';SV_R=0;const o=document.getElementById('survey');o.style.display='flex';document.getElementById('sv-body').style.display='block';document.getElementById('sv-done').style.display='none';document.querySelectorAll('#sv-stars button').forEach(b=>b.classList.remove('on'));document.getElementById('sv-text').value='';document.getElementById('sv-err').textContent=''}
const NTFY_TOPIC='MyGame-9PbXGEFC63';
const GH_OWNER='taigazuomu7027-byte';
const GH_REPO='-';
const GH_ISSUE=1;
const RELAY_URL='https://script.google.com/macros/s/AKfycbxKACXJ3BT7s6J9KoKgYBnFwgr4QLibyEvAdoip5RuOEn9IBAjTioQDt1yzhO3x327c/exec';
function ghFetch(url,init){
  init=init||{};
  const method=(init.method||'GET').toUpperCase();
  let body=null;
  if(init.body){try{body=typeof init.body==='string'?JSON.parse(init.body):init.body}catch(e){body=null}}
  if(!RELAY_URL)return Promise.reject(new Error('中継が未設定です'));
  return fetch(RELAY_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({url:url,method:method,body:body})})
    .then(r=>r.json()).then(d=>({ok:d.status>=200&&d.status<300,status:d.status,json:()=>Promise.resolve(d.body),text:()=>Promise.resolve(JSON.stringify(d.body))}));
}

var RT={avg:null,at:'',busy:false,done:false,state:null,count:0};
function rtPad(n){return (n<10?'0':'')+n}
function rtDots(){return ['.','..','...'][Math.floor(Date.now()/400)%3]}

function wkKey(){const d=new Date(),day=(d.getDay()+6)%7,m=new Date(d.getFullYear(),d.getMonth(),d.getDate()-day);return m.getFullYear()+'-'+(m.getMonth()+1)+'-'+m.getDate()}
function ldj(k,def){try{return JSON.parse(localStorage.getItem(k))||def}catch(e){return def}}
function svj(k,v){try{localStorage.setItem(k,JSON.stringify(v));if(typeof accountTouch==='function')accountTouch()}catch(e){}}
function isDemo(){return (typeof DM!=='undefined'&&DM.on)||st==='title'}
function addP(n){if(isDemo())return;const w=wkKey();let o=ldj('shizuku_wk',{w:w,p:0});if(o.w!==w)o={w:w,p:0};o.p+=n;svj('shizuku_wk',o);svj('shizuku_total',ldj('shizuku_total',0)+n)}
function wkP(){const w=wkKey();const o=ldj('shizuku_wk',{w:w,p:0});return o.w===w?o.p:0}
function statGet(){return ldj('shizuku_stat',{kills:0,clears:0,c10:false,c4:false})}
function palSync(){
  const n=localStorage.getItem('shizuku_nick');if(!n)return;
  const a=accFind(n);
  if(a&&a.prog&&a.prog.stat&&a.prog.stat.pal){const o=statGet();if(!o.pal){o.pal=true;svj('shizuku_stat',o)}}
}

function askConfirm(text,onYes){
  try{uiPlay('msg')}catch(e){}
  const ov=document.createElement('div');
  ov.style.cssText='position:fixed;inset:0;z-index:9950;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box';
  const box=document.createElement('div');
  box.style.cssText='width:min(92vw,360px);background:#fff;border-radius:12px;padding:18px;box-sizing:border-box;color:#222';
  const t=document.createElement('div');t.textContent=text;t.style.cssText='white-space:pre-wrap;font-size:16px;line-height:1.6;margin-bottom:16px;text-align:center';
  const row=document.createElement('div');row.style.cssText='display:flex;gap:10px';
  const yes=document.createElement('button');yes.type='button';yes.textContent='はい';
  yes.style.cssText='flex:1;font:bold 16px sans-serif;padding:10px;border:none;border-radius:8px;background:#c62828;color:#fff;cursor:pointer';
  const no=document.createElement('button');no.type='button';no.textContent='いいえ';
  no.style.cssText='flex:1;font:bold 16px sans-serif;padding:10px;border:1px solid #888;border-radius:8px;background:#fff;color:#333;cursor:pointer';
  row.append(yes,no);box.append(t,row);ov.appendChild(box);document.body.appendChild(ov);
  no.addEventListener('click',()=>ov.remove());
  yes.addEventListener('click',()=>{ov.remove();onYes()});
}
function askTwice(warn,final,onYes){
  askConfirm(warn,()=>askConfirm(final,onYes));
}
function progressReset(){
  askTwice('⚠️警告⚠️\n続けますか？','本当に進行状況をリセットしますか？\nステージ・HP・CPU・スコア・コインが最初に戻ります。',()=>{
    stg=1;mapMax=1;clearedMax=0;hp=CAP[1];cpu=1;score=0;coins=0;lives=3;
    progSave();accountTouch();
    alert('進行状況をリセットしました');
  });
}
function accountDelete(){
  askTwice('⚠️警告⚠️\n続けますか？','本当にアカウントを削除しますか？\nGitHub上のデータも消え、元に戻せません。',()=>{
    const id=localStorage.getItem('shizuku_accid');
    const clearLocal=()=>{
      ['shizuku_nick','shizuku_accid','shizuku_acc_h','shizuku_acc_last','shizuku_prog','shizuku_wk','shizuku_stat','shizuku_daily','shizuku_total','shizuku_mycids','shizuku_sync','shizuku_news_seen'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
      location.reload();
    };
    if(!id||!RELAY_URL){clearLocal();return}
    ghFetch(GH_API+'/comments/'+id,{method:'DELETE'})
      .then(r=>{if(r.ok||r.status===404){clearLocal()}else{alert('GitHubの削除に失敗しました（'+r.status+'）')}})
      .catch(e=>alert('削除できませんでした（'+(e&&e.message?e.message:e)+'）'));
  });
}

var RESULT_OPEN=false;
function clearResult(onClose){
  RESULT_OPEN=true;
  const bat=Math.max(0,coins-STG_COIN0),kills=STG_KILLS,tl=Math.max(0,Math.floor(time||0));
  const pBat=bat*100,pKill=kills*500,pTime=tl*400,sum=pBat+pKill+pTime;
  const heal=Math.floor(sum/100000);
  addP(sum);
  if(heal>0){hp+=heal;progSave()}
  const ov=document.createElement('div');
  ov.style.cssText='position:fixed;inset:0;z-index:9900;background:linear-gradient(160deg,#ffe66d 0%,#ff9a6b 45%,#58d6ff 100%);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;font-family:sans-serif';
  const box=document.createElement('div');
  box.style.cssText='width:min(92vw,380px);background:#fff;border:4px solid #fff;border-radius:18px;box-shadow:0 8px 24px rgba(0,0,0,.25);padding:18px;box-sizing:border-box;color:#222';
  const title=document.createElement('div');title.textContent='STAGE CLEAR!';
  title.style.cssText='text-align:center;font:900 26px sans-serif;color:#ff5a5a;letter-spacing:1px;margin-bottom:10px';
  const rows=document.createElement('div');rows.style.cssText='font-size:18px;line-height:2';
  const endBox=document.createElement('div');endBox.style.cssText='margin-top:12px;text-align:center';
  const next=document.createElement('button');next.type='button';next.textContent='つづける';
  next.style.cssText='display:none;margin-top:12px;font:bold 18px sans-serif;padding:10px 26px;border:none;border-radius:10px;background:#ff8a3d;color:#fff;cursor:pointer';
  box.append(title,rows,endBox);endBox.appendChild(next);
  ov.appendChild(box);document.body.appendChild(ov);
  const steps=[
    {label:'バッテリー',val:pBat,txt:bat+'個'},
    {label:'敵を倒した回数',val:pKill,txt:kills+'体'},
    {label:'タイム',val:pTime,txt:'残り'+tl+'秒'},
  ];
  const addRow=(label,val,txt,final)=>new Promise(res=>{
    const r=document.createElement('div');r.style.cssText='display:flex;justify-content:space-between;align-items:baseline;gap:8px;border-bottom:2px dashed #ffd1a1;padding:2px 0';
    const l=document.createElement('span');l.textContent=label;l.style.cssText=final?'font-weight:900;color:#ff5a5a':'font-weight:bold';
    const d=document.createElement('span');d.style.cssText='flex:1;text-align:right;color:#999;overflow:hidden;white-space:nowrap';
    const v=document.createElement('span');v.style.cssText='font-weight:900;color:#2b7bd6;opacity:0;transition:opacity .3s';
    r.append(l,d,v);rows.appendChild(r);
    let k=0;const iv=setInterval(()=>{k=(k+1)%4;d.textContent='.'.repeat(k)},220);
    setTimeout(()=>{
      clearInterval(iv);d.textContent='';
      v.textContent=(txt?txt+' ':'')+val.toLocaleString()+'P';v.style.opacity='1';
      try{sfx('bonus')}catch(e){}
      setTimeout(res,450);
    },1000);
  });
  (async()=>{
    for(const st of steps){await addRow(st.label,st.val,st.txt,false)}
    await addRow('合計',sum,'',true);
    if(heal>0){
      const hb=document.createElement('div');hb.textContent='HP+'+heal+' 復活！';
      hb.style.cssText='text-align:center;font:900 22px sans-serif;color:#2e7d32;margin-top:8px';
      endBox.insertBefore(hb,next);
    }
    next.style.display='inline-block';
  })();
  next.addEventListener('click',()=>{try{sfx('reelstop')}catch(e){}ov.remove();RESULT_OPEN=false;if(onClose)onClose()});
}
function killHit(e){if(e._k)return;e._k=1;STG_KILLS++;addKill();if(stg===3&&!CUR_LV&&Math.random()<.45){CN.push({x:e.x+4,y:e.y+5,g:0});pop(e.x,e.y-10,'BATTERY!')}}
function statInc(k,n){const o=statGet();o[k]=(o[k]||0)+(n||1);svj('shizuku_stat',o)}
var LV_FROM_SHARED=false;
function addKill(){if(isDemo())return;const o=statGet();o.kills++;svj('shizuku_stat',o);addP(500)}
function addClear(){if(isDemo())return;const o=statGet();o.clears++;svj('shizuku_stat',o);addP(5000)}
var DAILY_MSG='';
function dailyCheck(){
  const d=new Date(),today=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
  const y=new Date(d.getFullYear(),d.getMonth(),d.getDate()-1),yest=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();
  const o=ldj('shizuku_daily',{d:'',streak:0});
  if(o.d===today){return}
  const streak=(o.d===yest)?o.streak+1:1;
  const bonus=500*streak;
  svj('shizuku_daily',{d:today,streak:streak});
  addP(bonus);
  DAILY_MSG=streak+'日目　+'+bonus+'P';
}

var POP_OPEN=false;
function popBox(title,w){
  POP_OPEN=true;
  const ov=document.createElement('div');
  ov.style.cssText='position:fixed;inset:0;z-index:9750;background:rgba(6,8,16,.76);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box';
  const box=document.createElement('div');
  box.className='gm-pop';
  box.style.cssText='width:min(94vw,460px);max-height:86vh;display:flex;flex-direction:column;border-radius:28px;padding:18px 18px 16px;box-sizing:border-box;color:#e6e0e9;font-family:system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
  const head=document.createElement('div');head.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px';
  const h=document.createElement('div');h.innerHTML='<i class="gm-sparkle">✦</i>';const ht=document.createElement('span');ht.textContent=title;h.appendChild(ht);h.style.cssText='display:flex;align-items:center;font-size:18px;font-weight:700;color:#f3eff7;letter-spacing:.01em';
  const x=document.createElement('button');x.type='button';x.textContent='✕';x.setAttribute('aria-label','閉じる');x.style.cssText='width:34px;height:34px;border-radius:50%;border:1px solid #3f3b47;background:#2b2930;color:#e6e0e9;font-size:15px;font-weight:600;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none';
  head.append(h,x);
  const body=document.createElement('div');body.style.cssText='flex:1;overflow:auto';
  box.append(head,body);ov.appendChild(box);document.body.appendChild(ov);
  const close=()=>{ov.remove();POP_OPEN=false;if(w&&w.onClose)w.onClose()};
  x.addEventListener('click',close);
  return {ov:ov,box:box,body:body,close:close};
}
function cleanNick(t){return String(t||'').replace(/☆/g,'').trim()}
function updateAccountGreeting(){
  const el=document.getElementById('account-greeting');if(!el)return;
  const n=cleanNick(localStorage.getItem('shizuku_nick'));
  if(!n){el.textContent='';el.dataset.active='false';return}
  const h=new Date().getHours();
  const hello=h>=5&&h<11?'おはようございます':h>=11&&h<18?'こんにちは':h>=18&&h<22?'こんばんは':'おやすみなさい';
  el.textContent=hello+'、'+n+'さん！';el.dataset.active='true';
}
function showNick(done){
  NEWS_OPEN=true;
  const p=popBox('Gemini',{onClose:()=>{}});
  p.box.querySelector('button').style.display='none';
  p.body.innerHTML='<div id="gm-auth-loader"><svg class="gm-auth-star" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="gmAuthG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4285f4"/><stop offset="50%" stop-color="#9b72cb"/><stop offset="100%" stop-color="#d96570"/></linearGradient></defs><path d="M12 2C12 7.5 16.5 12 22 12C12 12 12 16.5 12 22C12 16.5 7.5 12 2 12C7.5 12 12 7.5 12 2Z" fill="url(#gmAuthG)"/></svg><div class="gm-auth-loading-title">Gemini</div><div class="gm-auth-loading-copy">サインイン画面を準備しています</div><div class="gm-auth-loading-track"><i></i></div></div>';
  const authTrace=gmTraceAttach(p.body.querySelector('#gm-auth-loader'));
  const authTraceSteps=['サインイン画面を展開しています','アカウント選択を準備しています','ニックネーム欄を準備しています'];
  let authTraceIndex=0;gmTrace(authTraceSteps[authTraceIndex]);
  const authTraceTimer=setInterval(()=>{authTraceIndex=(authTraceIndex+1)%authTraceSteps.length;gmTrace(authTraceSteps[authTraceIndex])},850);
  setTimeout(()=>{
    clearInterval(authTraceTimer);
    if(!p.ov.isConnected){if(authTrace)authTrace.remove();return}
    const title=p.box.querySelector('.gm-sparkle')?.parentElement?.querySelector('span');
    if(title)title.textContent='サインイン';
    function makeReply(message){
      const reply=document.createElement('div');reply.className='gm-auth-reply';
      const icon=document.createElement('span');icon.className='gm-auth-reply-star';icon.textContent='✦';
      const text=document.createElement('span');text.textContent=message;reply.append(icon,text);return reply;
    }
    function showChoices(){
      p.body.innerHTML='';
      p.body.appendChild(makeReply('新規登録かログインを選んでください。ログインするとGitHubに保存した進行状況を読み込みます。'));
      const choices=document.createElement('div');choices.className='gm-auth-choice-row';
      const create=document.createElement('button');create.type='button';create.className='gm-auth-choice';create.textContent='新規';
      const login=document.createElement('button');login.type='button';login.className='gm-auth-choice';login.textContent='ログイン';
      choices.append(create,login);p.body.appendChild(choices);
      create.addEventListener('click',()=>showNickname('new'));
      login.addEventListener('click',()=>showNickname('login'));
    }
    function showNickname(mode){
      p.body.innerHTML='';
      p.body.appendChild(makeReply(mode==='new'?'新しく使うニックネームを入力してください。':'登録済みのニックネームを入力してください。'));
      const inp=document.createElement('input');inp.type='text';inp.maxLength=10;inp.placeholder='ニックネーム';inp.autocomplete='nickname';inp.className='gm-auth-input';
      const err=document.createElement('div');err.className='gm-auth-error';err.setAttribute('aria-live','assertive');
      const row=document.createElement('div');row.className='gm-auth-row';
      const submit=document.createElement('button');submit.type='button';submit.textContent=mode==='new'?'登録してはじめる':'ログイン';submit.className='gm-auth-manual';
      const back=document.createElement('button');back.type='button';back.textContent='戻る';back.className='gm-auth-manual';row.append(submit,back);
      p.body.append(inp,row,err);back.addEventListener('click',showChoices);
      function finish(){updateAccountGreeting();p.ov.remove();POP_OPEN=false;NEWS_OPEN=false;done()}
      async function continueWithNickname(){
        const n=cleanNick(inp.value);
        err.textContent='';err.removeAttribute('data-error');
        if(!n){err.textContent='ニックネームを入力してください';inp.focus();return}
        submit.disabled=true;err.textContent='GitHubのアカウントを確認しています…';
        const enable=()=>{submit.disabled=false};
        let sdk=null;
        try{sdk=window.__palcade||(window.__palcadeInit?await window.__palcadeInit:null)}catch(e){}
        if(!sdk?.gameservice?.save){err.textContent='Palcadeの保存領域に接続できませんでした。もう一度お試しください';enable();return}
        window.__palcade=sdk;
        try{if(RT.busy&&RT.promise)await RT.promise;else await rtFetch()}catch(e){}
        if(RT.state==='err'){
          err.textContent='GitHubのアカウントを取得できませんでした。通信を確認して、もう一度お試しください';enable();return;
        }
        const account=accFind(n);
        if(mode==='new'){
          if(account){err.dataset.error='true';err.textContent='このニックネームは常に使用されています';enable();return}
          const h=await hashPass(n,'');
          ghFetch(GH_API+'/'+GH_ISSUE+'/comments',{method:'POST',headers:ghHeaders(true),body:JSON.stringify({body:accBody(n,h,curProg())})})
            .then(r=>{if(!r.ok)throw new Error(r.status);return r.json()})
            .then(c=>{try{localStorage.setItem('shizuku_nick',n);localStorage.setItem('shizuku_accid',String(c.id));localStorage.setItem('shizuku_acc_h',h);localStorage.setItem('shizuku_acc_last',JSON.stringify(curProg()))}catch(e){}RT.accounts.push({id:c.id,n:n,h:h,prog:curProg()});finish()})
            .catch(e=>{err.textContent='登録できませんでした（'+(e&&e.message?e.message:e)+'）';enable()});
          return;
        }
        if(!account){err.dataset.error='true';err.textContent='このニックネームのアカウントは見つかりませんでした';enable();return}
        accRestore(account);finish();
      }
      submit.addEventListener('click',continueWithNickname);
      inp.addEventListener('keydown',e=>{if(e.key==='Enter')continueWithNickname()});
      inp.focus();
    }
    showChoices();
  },3000);
}
function syncScore(){
  const n=localStorage.getItem('shizuku_nick');if(!n||!RELAY_URL)return;
  const w=wkKey(),p=wkP(),key=w+':'+p;
  if(localStorage.getItem('shizuku_sync')===key)return;
  ghFetch(GH_API+'/'+GH_ISSUE+'/comments',{method:'POST',headers:ghHeaders(true),body:JSON.stringify({body:'[SCORE]'+JSON.stringify({n:n,w:w,p:p})})})
    .then(r=>{if(r.ok)localStorage.setItem('shizuku_sync',key)}).catch(()=>{});
}
function rankRows(){
  const w=wkKey(),best={};
  (RT.scores||[]).forEach(e=>{if(e.w===w)best[e.n]=e.p});
  const rows=Object.keys(best).map(n=>({n:n,p:best[n]}));
  rows.sort((a,b)=>b.p-a.p);
  return rows;
}
function rankRender(body,statusLabel,isLoading){
  body.innerHTML='';
  const rows=rankRows(),me=localStorage.getItem('shizuku_nick');
  const chips=document.createElement('div');chips.className='m3-rank-chips';
  const c1=document.createElement('span');c1.className='m3-chip';c1.style.animationDelay='0ms';c1.textContent='週 '+wkKey();
  const c2=document.createElement('span');c2.className='m3-chip accent';c2.style.animationDelay='45ms';c2.textContent='自分 '+wkP().toLocaleString()+' P';
  const c3=document.createElement('span');c3.className='m3-chip live';c3.style.animationDelay='90ms';c3.textContent=statusLabel+(RT.at?' · '+RT.at:'');
  chips.append(c1,c2,c3);
  body.appendChild(chips);
  if(isLoading){
    const ld=document.createElement('div');ld.className='gm-load-wrap';
    ld.innerHTML=(typeof gmStarSvgHtml==='function'?gmStarSvgHtml('rk'):'<i class="gm-sparkle">✦</i>')
      +'<div class="gm-load-col"><div class="gm-load-txt">ランキングを読み込んでいます...</div><div class="gm-load-bar b1"></div><div class="gm-load-bar b2"></div><div class="gm-load-bar b3"></div></div>';
    body.appendChild(ld);
    return;
  }
  if(!rows.length){
    const e=document.createElement('div');e.textContent='まだデータがありません';
    e.style.cssText='color:#a1a1aa;font-size:13px;padding:18px 8px;text-align:center;animation:gmItemCascade .3s ease both';
    body.appendChild(e);return;
  }
  const list=document.createElement('div');list.className='m3-rank-list';
  rows.slice(0,50).forEach((r,i)=>{
    const isMe=(r.n===me);
    const row=document.createElement('div');
    row.className='m3-rank-row'+(isMe?' me':'');
    row.style.animationDelay=(Math.min(i,18)*42)+'ms';
    const badge=document.createElement('div');
    badge.className='m3-badge'+(i===0?' r1':i===1?' r2':i===2?' r3':'');
    badge.textContent=String(i+1);
    const nm=document.createElement('div');nm.className='m3-name';
    const ntxt=document.createElement('span');ntxt.textContent=r.n;ntxt.style.cssText='overflow:hidden;text-overflow:ellipsis';
    nm.appendChild(ntxt);
    if(isMe){const mt=document.createElement('span');mt.className='m3-me-tag';mt.textContent='あなた';nm.appendChild(mt)}
    const pts=document.createElement('div');pts.className='m3-pts';
    pts.textContent=(Number(r.p)||0).toLocaleString()+' P';
    row.append(badge,nm,pts);
    list.appendChild(row);
  });
  body.appendChild(list);
}
function rankShow(){
  const p=popBox('今週のランキング');
  rankRender(p.body,'更新中',true);
  const t0=Date.now();
  const wait=()=>{
    if(RT.busy||Date.now()-t0<950){setTimeout(wait,180);return}
    rankRender(p.body,'最新',false);
  };
  rtFetch();setTimeout(wait,220);
}
function achCard(body,t,prog,label,ready,claimed,onClaim){
  const card=document.createElement('div');card.style.cssText='border:1px solid #333;border-radius:10px;padding:10px;margin-bottom:10px';
  const a=document.createElement('div');a.textContent=t;a.style.cssText='font-weight:bold;color:#ffd84a';
  const bar=document.createElement('div');bar.style.cssText='height:10px;background:#222;border-radius:5px;overflow:hidden;margin:6px 0';
  const fill=document.createElement('div');fill.style.cssText='height:100%;width:'+Math.round(prog*100)+'%;background:#2f8cff';bar.appendChild(fill);
  const pc=document.createElement('div');pc.style.cssText='font-size:12px;color:#aaa';pc.textContent=label+'（'+Math.round(prog*100)+'%）';
  const btn=document.createElement('button');btn.type='button';
  btn.textContent=claimed?'受け取り済み':'達成';
  btn.disabled=claimed||!ready;
  btn.style.cssText='margin-top:8px;font:bold 15px sans-serif;padding:8px 18px;border-radius:8px;border:2px solid #ffd84a;cursor:pointer;'+(claimed?'background:#222;color:#888;border-color:#555':(ready?'background:#ffd84a;color:#111;animation:achGlow 1s infinite alternate':'background:#000;color:#666;border-color:#444'));
  btn.addEventListener('click',onClaim);
  card.append(a,bar,pc,btn);body.appendChild(card);
}
var ACHS=[
  {id:'kill10',name:'敵を10回倒す',rew:'HP+5',cur:o=>o.kills,max:10,ready:o=>o.kills>=10,give:()=>{hp+=5}},
  {id:'clear4',name:'ステージを4回クリアする',rew:'3000P',cur:o=>o.clears,max:4,ready:o=>o.clears>=4,give:()=>{addP(3000)}},
  {id:'pub',name:'ゲームを作り公開する',rew:'HP+4',cur:o=>o.up||0,max:1,ready:o=>(o.up||0)>=1,give:()=>{hp+=4}},
  {id:'kill50',name:'敵を50体倒す',rew:'HP+3・4000P',cur:o=>o.kills,max:50,ready:o=>o.kills>=50,give:()=>{hp+=3;addP(4000)}},
  {id:'othclr',name:'誰かが作ったゲームをクリアする',rew:'（達成のみ）',cur:o=>o.oth||0,max:1,ready:o=>(o.oth||0)>=1,give:()=>{}},
  {id:'kill100',name:'敵を100体倒す',rew:'HP+10・10000P',cur:o=>o.kills,max:100,ready:o=>o.kills>=100,give:()=>{hp+=10;addP(10000)}},
  {id:'code',name:'作ったゲームを評価から送る',rew:'HP+20・99999P',cur:o=>o.code||0,max:1,ready:o=>(o.code||0)>=1,give:()=>{hp+=20;addP(99999)}},
  {id:'pal',name:'Palcadeのコメントで評価を書く（確認後に達成）',rew:'HP+10・7000P',cur:o=>o.pal?1:0,max:1,ready:o=>!!o.pal,give:()=>{hp+=10;addP(7000)}}
];
function achClaimed(o,id){
  const cl=o.cl||{};
  if(cl[id])return true;
  if(id==='kill10'&&o.c10)return true;
  if(id==='clear4'&&o.c4)return true;
  return false;
}
function achShow(){
  if(!document.getElementById('achGlowStyle')){
    const st=document.createElement('style');
    st.id='achGlowStyle';
    st.textContent=`
      @keyframes achGlow{from{box-shadow:0 0 6px rgba(255,216,74,.45)}to{box-shadow:0 0 18px rgba(255,243,160,.95)}}
      @keyframes achFadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
      .ach-summary{background:linear-gradient(135deg,rgba(66,133,244,.16),rgba(155,114,203,.14) 55%,rgba(217,101,112,.14));border:1px solid rgba(168,199,250,.28);border-radius:14px;padding:12px 14px;margin-bottom:10px}
      .ach-sum-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
      .ach-sum-title{font-size:13px;font-weight:700;color:#e8eaed}
      .ach-sum-num{font-size:14px;font-weight:800;color:#a8c7fa}
      .ach-sum-bar{height:8px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}
      .ach-sum-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#4285f4,#9b72cb,#d96570);transition:width .45s cubic-bezier(.16,1,.3,1)}
      .ach-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
      .ach-tab{appearance:none;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#c4c7c5;border-radius:999px;padding:6px 12px;font:600 12px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;cursor:pointer;transition:all .16s ease}
      .ach-tab.on{background:#a8c7fa;color:#062e6f;border-color:#a8c7fa}
      .ach-card{display:flex;flex-direction:column;gap:8px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);border-radius:14px;padding:12px 14px;margin-bottom:10px;animation:achFadeIn .28s cubic-bezier(.16,1,.3,1) both}
      .ach-card.ready{border-color:rgba(255,216,74,.6);background:linear-gradient(135deg,rgba(255,216,74,.1),rgba(255,255,255,.04))}
      .ach-card.done{opacity:.72;background:rgba(255,255,255,.025)}
      .ach-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
      .ach-icon{width:28px;height:28px;border-radius:999px;display:flex;align-items:center;justify-content:center;font-size:14px;flex:none;background:rgba(255,255,255,.08)}
      .ach-card.ready .ach-icon{background:rgba(255,216,74,.2)}
      .ach-card.done .ach-icon{background:rgba(74,222,128,.18)}
      .ach-info{flex:1;min-width:0}
      .ach-name{font-size:14px;font-weight:700;color:#f1f5f9;line-height:1.35}
      .ach-card.ready .ach-name{color:#ffe27a}
      .ach-rew{display:inline-block;margin-top:4px;font-size:11.5px;font-weight:600;color:#a8c7fa;background:rgba(168,199,250,.12);border:1px solid rgba(168,199,250,.22);border-radius:999px;padding:2px 8px}
      .ach-prog-wrap{display:flex;align-items:center;gap:8px}
      .ach-bar{flex:1;height:8px;background:rgba(255,255,255,.1);border-radius:999px;overflow:hidden}
      .ach-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#4285f4,#7aa8ff);transition:width .35s ease}
      .ach-card.ready .ach-fill{background:linear-gradient(90deg,#fbbf24,#fde047)}
      .ach-card.done .ach-fill{background:#4ade80}
      .ach-pct{font-size:11.5px;font-weight:600;color:#cbd5e1;white-space:nowrap;min-width:74px;text-align:right}
      .ach-btn{align-self:flex-end;font:700 13px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;padding:7px 16px;border-radius:999px;border:0;cursor:pointer;transition:transform .12s ease,filter .15s ease}
      .ach-btn.ready{background:linear-gradient(90deg,#fbbf24,#fde047);color:#1e1b08;animation:achGlow 1.1s infinite alternate}
      .ach-btn.done{background:rgba(74,222,128,.16);color:#86efac;cursor:default}
      .ach-btn.lock{background:rgba(255,255,255,.08);color:#94a3b8;cursor:default}
      .ach-empty{text-align:center;color:#9aa0a6;font-size:13px;padding:24px 8px}
    `;
    document.head.appendChild(st);
  }
  const p=popBox('実績');
  let filter='all';
  function draw(){
    p.body.innerHTML='';
    const o=statGet();
    const list=ACHS.map((A,idx)=>{
      const done=achClaimed(o,A.id);
      const ready=!done&&A.ready(o);
      const cur=Math.min(A.cur(o),A.max);
      const pct=Math.round(cur/A.max*100);
      return {A,idx,done,ready,cur,pct,state:done?'done':(ready?'ready':'prog')};
    });
    const doneCnt=list.filter(x=>x.done).length;
    const readyCnt=list.filter(x=>x.ready).length;
    const totalPct=list.length?Math.round((doneCnt/list.length)*100):0;

    // サマリーカード
    const sum=document.createElement('div');sum.className='ach-summary';
    const sumTop=document.createElement('div');sumTop.className='ach-sum-top';
    const sumTitle=document.createElement('div');sumTitle.className='ach-sum-title';
    sumTitle.textContent='達成状況'+(readyCnt>0?'（受取可能 '+readyCnt+'件）':'');
    const sumNum=document.createElement('div');sumNum.className='ach-sum-num';
    sumNum.textContent=doneCnt+' / '+list.length+'（'+totalPct+'%）';
    sumTop.append(sumTitle,sumNum);
    const sumBar=document.createElement('div');sumBar.className='ach-sum-bar';
    const sumFill=document.createElement('div');sumFill.className='ach-sum-fill';sumFill.style.width=totalPct+'%';
    sumBar.appendChild(sumFill);sum.append(sumTop,sumBar);
    p.body.appendChild(sum);

    // フィルタータブ
    const tabs=document.createElement('div');tabs.className='ach-tabs';
    [['all','すべて ('+list.length+')'],['ready','受取可能 ('+readyCnt+')'],['prog','進行中 ('+list.filter(x=>x.state==='prog').length+')'],['done','完了 ('+doneCnt+')']].forEach(([k,lbl])=>{
      const tb=document.createElement('button');tb.type='button';tb.className='ach-tab'+(filter===k?' on':'');tb.textContent=lbl;
      tb.addEventListener('click',()=>{filter=k;draw()});
      tabs.appendChild(tb);
    });
    p.body.appendChild(tabs);

    // 並び替え：受取可能 → 進行中（達成率順） → 完了済み
    const order={ready:0,prog:1,done:2};
    const filtered=list.filter(x=>filter==='all'||x.state===filter)
      .sort((a,b)=>(order[a.state]-order[b.state])||(b.pct-a.pct)||(a.idx-b.idx));

    if(!filtered.length){
      const em=document.createElement('div');em.className='ach-empty';em.textContent='該当する実績はありません';
      p.body.appendChild(em);return;
    }

    filtered.forEach((x,i)=>{
      const {A,done,ready,cur,pct}=x;
      const card=document.createElement('div');
      card.className='ach-card '+(done?'done':(ready?'ready':'prog'));
      card.style.animationDelay=Math.min(i*35,280)+'ms';

      const head=document.createElement('div');head.className='ach-head';
      const icon=document.createElement('div');icon.className='ach-icon';
      icon.textContent=done?'✓':(ready?'★':'◎');
      const info=document.createElement('div');info.className='ach-info';
      const name=document.createElement('div');name.className='ach-name';name.textContent=A.name;
      const rew=document.createElement('div');rew.className='ach-rew';rew.textContent='ごほうび：'+A.rew;
      info.append(name,rew);
      head.append(icon,info);

      const pw=document.createElement('div');pw.className='ach-prog-wrap';
      const bar=document.createElement('div');bar.className='ach-bar';
      const fill=document.createElement('div');fill.className='ach-fill';fill.style.width=pct+'%';
      bar.appendChild(fill);
      const pc=document.createElement('div');pc.className='ach-pct';pc.textContent=cur+' / '+A.max+' ('+pct+'%)';
      pw.append(bar,pc);

      const btn=document.createElement('button');btn.type='button';
      btn.className='ach-btn '+(done?'done':(ready?'ready':'lock'));
      btn.textContent=done?'受け取り済み':(ready?'受け取る':'未達成');
      btn.disabled=!ready;
      btn.addEventListener('click',()=>{
        const q=statGet();if(achClaimed(q,A.id)||!A.ready(q))return;
        q.cl=q.cl||{};q.cl[A.id]=true;svj('shizuku_stat',q);
        A.give();progSave();draw();
      });

      card.append(head,pw,btn);
      p.body.appendChild(card);
    });
  }
  draw();
}
var PROG_OK=false;
function progSnap(){return {stg:stg,mapMax:mapMax,clr:clearedMax,hp:hp,cpu:cpu,score:score,coins:coins,lives:lives}}
function progSave(){try{localStorage.setItem('shizuku_prog',JSON.stringify(progSnap()));PROG_OK=true;accountTouch()}catch(e){}}
function progLoad(){
  const o=ldj('shizuku_prog',null);if(!o)return;
  PROG_OK=true;stg=o.stg||1;mapMax=o.mapMax||1;clearedMax=(o.clr!=null)?o.clr:Math.max(0,mapMax-1);hp=o.hp||CAP[1];cpu=o.cpu||1;score=o.score||0;coins=o.coins||0;lives=o.lives||3;
}
function curProg(){return {wk:ldj('shizuku_wk',{w:wkKey(),p:0}),stat:statGet(),daily:ldj('shizuku_daily',{d:'',streak:0}),total:ldj('shizuku_total',0),game:ldj('shizuku_prog',null)||progSnap()}}
function hashPass(n,pass){
  const t=n+'|'+pass+'|shizuku';
  if(window.crypto&&crypto.subtle){return crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)).then(b=>Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join(''))}
  let h=2166136261;for(const c of t){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
  return Promise.resolve((h>>>0).toString(16));
}
function accRestore(a){
  svj('shizuku_wk',a.prog.wk);svj('shizuku_stat',a.prog.stat);svj('shizuku_daily',a.prog.daily);svj('shizuku_total',a.prog.total||0);
  svj('shizuku_prog',a.prog.game);
  try{localStorage.setItem('shizuku_nick',a.n);localStorage.setItem('shizuku_accid',String(a.id));localStorage.setItem('shizuku_acc_h',a.h)}catch(e){}
  progLoad();
}
var AT_T=null;
function accBody(n,h,prog){
  const g=prog.game||{},k=prog.stat||{kills:0,clears:0,c10:false,c4:false},dl=prog.daily||{streak:0},tot=prog.total||0;
  const pk=Math.min(k.kills||0,10)/10*100,pc=Math.min(k.clears||0,4)/4*100;
  const lines=[
    '[ACCOUNT]',
    'ニックネーム：'+n,
    'HP：'+(g.hp||0),
    'Point：'+tot,
    '進行状況：ステージ'+(g.stg||1)+'（最高到達 '+(g.mapMax||1)+'）',
    '連続起動（デイリーボーナス）：'+(dl.streak||0)+'日',
    '実績①：敵を10回倒す　'+(k.kills||0)+'/10（'+Math.round(pk)+'%）'+(k.c10?'　受け取り済み':''),
    '実績②：ステージを4回クリア　'+(k.clears||0)+'/4（'+Math.round(pc)+'%）'+(k.c4?'　受け取り済み':''),
    '最終保存：'+fmtDate(new Date())
  ];
  return lines.join('\n')+'\n@'+JSON.stringify({n:n,h:h,prog:prog});
}
function savingShow(t){
  let el=document.getElementById('save-toast');
  if(!el){el=document.createElement('div');el.id='save-toast';el.style.cssText='position:fixed;top:8px;right:8px;z-index:9900;background:#000;color:#ffd84a;border:1px solid #ffd84a;border-radius:6px;padding:4px 10px;font:12px sans-serif;display:none';document.body.appendChild(el)}
  el.textContent=t;el.style.display='block';
  return el;
}
function savingHide(el,t){el.textContent=t;setTimeout(()=>{el.style.display='none'},900)}
function accountSaveNow(){
  const n=localStorage.getItem('shizuku_nick'),id=localStorage.getItem('shizuku_accid'),h=localStorage.getItem('shizuku_acc_h');
  if(!n||!id||!h||!RELAY_URL)return;
  const prog=curProg();
  const key=JSON.stringify(prog);
  if(localStorage.getItem('shizuku_acc_last')===key)return;
  const el=savingShow('保存中...');
  const body=accBody(n,h,prog);
  ghFetch(GH_API+'/comments/'+id,{method:'PATCH',headers:ghHeaders(true),body:JSON.stringify({body:body})})
    .then(r=>{
      if(r.ok){localStorage.setItem('shizuku_acc_last',key);savingHide(el,'保存しました');return}
      if(r.status===404){
        // コメントが消えていた場合は、新しく作り直す
        return ghFetch(GH_API+'/'+GH_ISSUE+'/comments',{method:'POST',headers:ghHeaders(true),body:JSON.stringify({body:body})})
          .then(r2=>{if(!r2.ok)throw new Error('HTTP '+r2.status);return r2.json()})
          .then(c=>{localStorage.setItem('shizuku_accid',String(c.id));localStorage.setItem('shizuku_acc_last',key);savingHide(el,'保存しました（作り直し）')});
      }
      throw new Error('HTTP '+r.status);
    })
    .catch(e=>savingHide(el,'保存できませんでした（'+(e&&e.message?e.message:e)+'）'));
}
var AT_LAST=0;
function accountTouch(){const wait=Math.max(700,8000-(Date.now()-AT_LAST));clearTimeout(AT_T);AT_T=setTimeout(()=>{AT_LAST=Date.now();accountSaveNow()},wait)}
function accountSave(){accountTouch()}
function accFind(n){const key=cleanNick(n).toLowerCase();let f=null;(RT.accounts||[]).forEach(a=>{if(cleanNick(a.n).toLowerCase()===key)f=a});return f}

var OFF_EL=null;
function offlineUpdate(){
  if(!navigator.onLine){
    if(!OFF_EL){OFF_EL=document.createElement('div');OFF_EL.style.cssText='position:fixed;inset:0;z-index:9990;background:#000;color:#ffd84a;display:flex;align-items:center;justify-content:center;font:bold 22px sans-serif;text-align:center;padding:20px;box-sizing:border-box';OFF_EL.textContent='オフラインです。';document.body.appendChild(OFF_EL)}
  }else if(OFF_EL){OFF_EL.remove();OFF_EL=null}
}
window.addEventListener('offline',offlineUpdate);
window.addEventListener('online',offlineUpdate);
var NEWS_OPEN=false;
function fmtDate(d){const x=new Date(d),p=n=>(n<10?'0':'')+n;return x.getFullYear()+'年'+(x.getMonth()+1)+'月'+x.getDate()+'日 '+p(x.getHours())+':'+p(x.getMinutes())+':'+p(x.getSeconds())}
var MANUAL_LAUNCH_SHOWN=false;
var STARTUP_DONE=false,STARTUP_BOOTED=false;
/* 初回タップ画面を押したら true。タイトルBGMはこの後に鳴らす */
var TAP_DONE=false,DISC_READY=false;
/* 読み込み中のGeminiアニメーション（説明・お知らせが閉じるまでタイトルを隠す） */
function showBootGeminiLoader(){
  if(document.getElementById('gm-boot-ov'))return;
  const ov=document.createElement('div');
  ov.id='gm-boot-ov';
  ov.style.cssText='position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 42%,#1a1f36 0%,#0b0d14 68%,#06070c 100%);transition:opacity .35s ease;pointer-events:auto';
  ov.innerHTML='<div class="gm-pop" style="width:min(320px,84vw);padding:20px 22px;border-radius:20px;background:#131314;border:1px solid rgba(168,199,250,.18);color:#e3e3e3;font-family:system-ui,-apple-system,\'Hiragino Sans\',\'Noto Sans JP\',sans-serif"><div class="gm-load-head"><svg class="gm-load-star" viewBox="0 0 24 24" width="20" height="20" fill="url(#gmBootG)"><defs><linearGradient id="gmBootG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4285f4"/><stop offset="50%" stop-color="#9b72cb"/><stop offset="100%" stop-color="#d96570"/></linearGradient></defs><path d="M12 2C12 7.5 16.5 12 22 12C16.5 12 12 16.5 12 22C12 16.5 7.5 12 2 12C7.5 12 12 7.5 12 2Z"/></svg><span class="gm-load-label">考えています</span></div><div class="gm-load-bars"><div class="gm-bar b1"></div><div class="gm-bar b2"></div><div class="gm-bar b3"></div></div></div>';
  document.body.appendChild(ov);
  gmTraceAttach(ov.querySelector('.gm-pop'));
  gmTrace('ディスク起動後の画面を展開しています');
}
function hideBootGeminiLoader(){
  const ov=document.getElementById('gm-boot-ov');
  if(!ov)return;
  ov.style.opacity='0';
  ov.style.pointerEvents='none';
  setTimeout(()=>{try{ov.remove()}catch(e){}},360);
}
/* 起動時の順番：Gemini読込 → サインイン → 説明（マニュアル） → 即お知らせ → 閉じたら評価受信＆タイトル表示 */
function startupBoot(){
  if(STARTUP_BOOTED)return;STARTUP_BOOTED=true;
  showBootGeminiLoader();
  // キャッシュ済みのお知らせがあれば即座に反映（評価の受信はお知らせを閉じたあと）
  try{
    const cn=JSON.parse(localStorage.getItem('shizuku_news_cache')||'[]');
    if(Array.isArray(cn)&&(!RT.news||!RT.news.length))RT.news=cn;
  }catch(e){}
  gmTrace('保存済みのお知らせを確認しています');
  setTimeout(()=>{
    try{newsShow()}catch(e){hideBootGeminiLoader();STARTUP_DONE=true;if(!RT.busy)rtFetch()}
  },360);
}
var ACC_CHECKED=false;
function newsShow(){
  // 起動ごとに、アカウントがGitHubに残っているかを確認する（消えていたらサインイン画面へ）
  if(!ACC_CHECKED&&(RT.state==='ok'||RT.state==='none')&&localStorage.getItem('shizuku_nick')){
    ACC_CHECKED=true;
    const id=String(localStorage.getItem('shizuku_accid')||''),n=localStorage.getItem('shizuku_nick');
    const alive=(RT.accounts||[]).some(x=>String(x.id)===id||x.n===n);
    if(!alive){
      try{localStorage.removeItem('shizuku_nick');localStorage.removeItem('shizuku_accid');localStorage.removeItem('shizuku_acc_h');localStorage.removeItem('shizuku_acc_last')}catch(e){}
    }
  }
  if(!localStorage.getItem('shizuku_nick')){updateAccountGreeting();showNick(()=>newsShow());return}
  updateAccountGreeting();
  if(!MANUAL_LAUNCH_SHOWN){MANUAL_LAUNCH_SHOWN=true;showManual(()=>newsShow(),true);return}
  newsShowCore();
}
var NEWS_FETCHED=false;
function fetchNewsOnly(){
  if(!GH_OWNER||!RELAY_URL)return Promise.resolve();
  const base='https://api.github.com/repos/'+GH_OWNER+'/'+GH_REPO+'/issues/'+GH_ISSUE+'/comments?per_page=100&page=';
  const rh={Accept:'application/vnd.github+json'};
  const news=[],replies={};
  const pageLoop=p=>ghFetch(base+p,{headers:rh}).then(r=>{if(!r.ok)throw r.status;return r.json()}).then(arr=>{
    if(!Array.isArray(arr))throw 0;
    arr.forEach(c=>{
      const b=String(c.body||'');
      const nw=b.match(/^\[NEWS\]([\s\S]*)$/);
      if(nw){try{news.push(Object.assign(JSON.parse(nw[1]),{d:c.created_at}))}catch(e){}}
      const rp=b.match(/^\[REPLY:(\d+)\]\s*([\s\S]*)$/);
      if(rp){(replies[rp[1]]=replies[rp[1]]||[]).push({t:rp[2].trim(),d:c.created_at})}
    });
    if(arr.length===100)return pageLoop(p+1);
  });
  return pageLoop(1).then(()=>{
    RT.news=news;
    RT.replies=Object.assign({},RT.replies||{},replies);
    try{localStorage.setItem('shizuku_news_cache',JSON.stringify(news))}catch(e){}
  }).catch(()=>{});
}
function newsShowCore(){
  if(!NEWS_FETCHED&&GH_OWNER&&RELAY_URL){
    NEWS_FETCHED=true;
    NEWS_OPEN=true;
    let ldOv=document.getElementById('news-ld-ov');
    if(!ldOv){
      ldOv=document.createElement('div');
      ldOv.id='news-ld-ov';
      ldOv.style.cssText='position:fixed;inset:0;z-index:9100;display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;background:rgba(7,9,18,.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)';
      ldOv.innerHTML='<div class="gm-pop" style="width:min(360px,90vw);padding:20px 22px;border-radius:20px;background:#131314;border:1px solid rgba(168,199,250,.22);color:#e3e3e3;font-family:system-ui,-apple-system,\'Hiragino Sans\',\'Noto Sans JP\',sans-serif"><div class="gm-load-head"><svg class="gm-load-star" viewBox="0 0 24 24" width="20" height="20" fill="url(#nwLdG)"><defs><linearGradient id="nwLdG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4285f4"/><stop offset="50%" stop-color="#9b72cb"/><stop offset="100%" stop-color="#d96570"/></linearGradient></defs><path d="M12 2C12 7.5 16.5 12 22 12C16.5 12 12 16.5 12 22C12 16.5 7.5 12 2 12C7.5 12 12 7.5 12 2Z"/></svg><span class="gm-load-label">お知らせを読み込んでいます</span></div><div class="gm-load-bars"><div class="gm-bar b1"></div><div class="gm-bar b2"></div><div class="gm-bar b3"></div></div><div class="gm-cmd-log"><div class="gm-cmd-line dim">&gt; relay.connect github/issues/'+GH_ISSUE+'/comments</div><div class="gm-cmd-line">&gt; filter --tag [NEWS] [REPLY]</div></div></div>';
      document.body.appendChild(ldOv);
    }
    let done=false;
    const go=()=>{
      if(done)return;done=true;
      try{if(ldOv&&ldOv.parentNode)ldOv.remove()}catch(e){}
      newsShowCore();
    };
    const tm=setTimeout(go,6000);
    fetchNewsOnly().finally(()=>{clearTimeout(tm);go()});
    return;
  }
  const seenT=+(localStorage.getItem('shizuku_news_seen')||0);
  let my=[];try{my=JSON.parse(localStorage.getItem('shizuku_mycids')||'[]')}catch(e){}
  const items=[];
  (RT.news||[]).forEach(n=>items.push({k:'news',tag:'お知らせ',t:n.t||'お知らせ',b:n.b||'',d:n.d}));
  my.forEach(id=>{(RT.replies[id]||[]).forEach(rp=>{if(new Date(rp.d).getTime()>seenT)items.push({k:'reply',tag:'返信',t:'評価に返信がつきました',b:rp.t,d:rp.d})})});
  if(DAILY_MSG){items.push({k:'daily',tag:'ボーナス',t:'デイリーボーナス',b:DAILY_MSG,d:new Date().toISOString()});DAILY_MSG=''}
  items.sort((a,b)=>new Date(b.d)-new Date(a.d));
  NEWS_OPEN=true;

  if(!document.getElementById('news-gem-style')){
    const st=document.createElement('style');st.id='news-gem-style';
    st.textContent=`
    body[data-font] #news-ov,body[data-font] #news-ov *,#news-ov,#news-ov *{font-family:system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif!important}
    #news-ov .news-scroll{scrollbar-width:thin;scrollbar-color:#3a3c3f transparent}
    #news-ov .news-scroll::-webkit-scrollbar{width:6px}
    #news-ov .news-scroll::-webkit-scrollbar-thumb{background:#3a3c3f;border-radius:999px}
    #news-ov .news-card{transition:border-color .18s ease,background .18s ease}
    #news-ov .news-card:hover{border-color:#44474e!important;background:#26282b!important}
    #news-ov .news-btn:hover{filter:brightness(1.08)}
    #news-ov .news-btn:active{transform:scale(.96)}`;
    document.head.appendChild(st);
  }

  const ov=document.createElement('div');ov.id='news-ov';
  ov.style.cssText='position:fixed;inset:0;z-index:9700;background:rgba(6,7,10,.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box';
  const box=document.createElement('div');
  box.className='gm-pop';
  box.style.cssText='width:min(94vw,520px);max-height:86vh;display:flex;flex-direction:column;background:radial-gradient(480px 180px at 50% -60px,rgba(66,133,244,.16),transparent 70%),radial-gradient(360px 160px at 90% -20px,rgba(155,114,203,.13),transparent 70%),#17181b;border:1px solid #2e3036;border-radius:26px;padding:18px 18px 14px;box-sizing:border-box;color:#e3e3e3;box-shadow:0 20px 60px rgba(0,0,0,.62);overflow:hidden';

  const head=document.createElement('div');head.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:14px;border-bottom:1px solid #26282e;flex:none';
  const hWrap=document.createElement('div');hWrap.style.cssText='display:flex;align-items:center;gap:10px;min-width:0';
  const icon=document.createElement('div');
  icon.style.cssText='width:34px;height:34px;border-radius:12px;background:rgba(168,199,250,.12);border:1px solid rgba(168,199,250,.22);display:flex;align-items:center;justify-content:center;flex:none';
  icon.innerHTML='<svg width="18" height="18" viewBox="0 0 28 28" fill="none"><defs><linearGradient id="nw-g" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#4285f4"/><stop offset="52%" stop-color="#9b72cb"/><stop offset="100%" stop-color="#d96570"/></linearGradient></defs><path d="M14 2C14 9.5 18.5 14 26 14C18.5 14 14 18.5 14 26C14 18.5 9.5 14 2 14C9.5 14 14 9.5 14 2Z" fill="url(#nw-g)"/></svg>';
  const hTxt=document.createElement('div');hTxt.style.cssText='display:flex;flex-direction:column;gap:2px';
  const h=document.createElement('div');h.innerHTML='<i class="gm-sparkle">✦</i>お知らせ';h.style.cssText='font-size:18px;font-weight:600;color:#e3e3e3;line-height:1.2;letter-spacing:.01em';
  const sub=document.createElement('div');sub.textContent=items.length?items.length+'件の最新情報':'最新のアップデート情報';sub.style.cssText='font-size:11px;color:#9aa0a6';
  hTxt.append(h,sub);
  hWrap.append(icon,hTxt);
  const x=document.createElement('button');x.type='button';x.className='news-btn';x.textContent='✕';x.setAttribute('aria-label','閉じる');
  x.style.cssText='width:34px;height:34px;border-radius:50%;background:#26282c;color:#c4c7c5;border:1px solid #35373d;font-size:15px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;flex:none;transition:transform .12s ease,filter .15s ease';
  head.append(hWrap,x);

  const body=document.createElement('div');body.className='news-scroll';
  body.style.cssText='flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:14px 2px';
  if(!items.length){
    const empty=document.createElement('div');
    empty.style.cssText='padding:36px 16px;text-align:center;color:#9aa0a6;font-size:14px;background:#1e1f23;border:1px dashed #32343b;border-radius:18px';
    empty.textContent='現在お知らせはありません';
    body.appendChild(empty);
  }
  const tagColors={
    daily:{bg:'rgba(255,216,74,.14)',fg:'#ffd84a',bd:'rgba(255,216,74,.28)'},
    reply:{bg:'rgba(155,114,203,.16)',fg:'#d7b8ff',bd:'rgba(155,114,203,.32)'},
    news:{bg:'rgba(168,199,250,.13)',fg:'#a8c7fa',bd:'rgba(168,199,250,.26)'}
  };
  const newsQ=[];
  items.forEach(it=>{
    const tc=tagColors[it.k]||tagColors.news;
    const row=document.createElement('div');row.className='news-card';
    row.style.cssText='background:#1f2125;border:1px solid #2e3037;border-radius:18px;padding:13px 15px;display:flex;flex-direction:column;gap:6px';
    const top=document.createElement('div');top.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap';
    const badge=document.createElement('span');badge.textContent=it.tag||'お知らせ';
    badge.style.cssText='font-size:11px;font-weight:600;padding:2px 9px;border-radius:999px;background:'+tc.bg+';color:'+tc.fg+';border:1px solid '+tc.bd+';letter-spacing:.02em';
    const dt=document.createElement('div');dt.textContent=fmtDate(it.d);dt.style.cssText='font-size:11px;color:#8e918f';
    top.append(badge,dt);
    const tt=document.createElement('div');tt.style.cssText='font-size:15px;font-weight:600;color:#ececf1;line-height:1.4';
    const bd=document.createElement('div');bd.style.cssText='font-size:13.5px;color:#c4c7c5;line-height:1.65;white-space:pre-wrap;word-break:break-word';
    row.style.animationDelay=(items.indexOf(it)*75)+'ms';row.append(top,tt,bd);body.appendChild(row);
    if(it.t)newsQ.push({el:tt,text:String(it.t),chars:Array.from(String(it.t))});
    if(it.b)newsQ.push({el:bd,text:String(it.b),chars:Array.from(String(it.b))});
  });
  let newsStream=newsQ.length?streamTextQueue(newsQ,{ms:14}):null;
  body.addEventListener('click',()=>{if(newsStream)newsStream.skip()});

  const foot=document.createElement('div');
  foot.style.cssText='flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:12px;border-top:1px solid #26282e';
  const hint=document.createElement('span');hint.textContent='← 左にスワイプで閉じる';
  hint.style.cssText='font-size:11px;color:#7e828a';
  const ok=document.createElement('button');ok.type='button';ok.className='news-btn';ok.textContent='とじる';
  ok.style.cssText='background:#a8c7fa;color:#062e6f;border:0;border-radius:999px;padding:9px 20px;font-size:13px;font-weight:600;cursor:pointer;transition:transform .12s ease,filter .15s ease';
  foot.append(hint,ok);

  box.append(head,body,foot);ov.appendChild(box);document.body.appendChild(ov);
  // スワイプ（右から出現）：表示時は右からスライドイン
  const SLIDE_MS=320;
  box.style.touchAction='pan-y';
  box.style.transition='none';box.style.transform='translateX(100%)';
  requestAnimationFrame(()=>requestAnimationFrame(()=>{box.style.transition='transform '+SLIDE_MS+'ms cubic-bezier(.2,.7,.2,1)';box.style.transform='translateX(0)'}));
  let closing=false;
  function closeNews(){
    if(closing)return;closing=true;
    try{localStorage.setItem('shizuku_news_seen',String(Date.now()))}catch(e){}
    box.style.transition='transform '+SLIDE_MS+'ms ease-in';box.style.transform='translateX(-100%)';
    ov.style.transition='opacity '+SLIDE_MS+'ms ease';ov.style.opacity='0';
    setTimeout(()=>{STARTUP_DONE=true;ov.remove();NEWS_OPEN=false;hideBootGeminiLoader();if(!RT.busy)rtFetch()},SLIDE_MS+20);
  }
  x.addEventListener('click',closeNews);
  ok.addEventListener('click',closeNews);
  // 左にスワイプすると閉じる（途中で離すと元に戻る）
  let sx=null,dx=0;
  box.addEventListener('pointerdown',e=>{sx=e.clientX;dx=0;box.style.transition='none'});
  box.addEventListener('pointermove',e=>{if(sx===null)return;dx=Math.min(0,e.clientX-sx);box.style.transform='translateX('+dx+'px)'});
  const endSwipe=()=>{if(sx===null)return;sx=null;if(dx<-80){closeNews()}else{box.style.transition='transform .2s ease-out';box.style.transform='translateX(0)'}};
  box.addEventListener('pointerup',endSwipe);box.addEventListener('pointercancel',endSwipe);
}
function rtFetch(){
  if(!GH_OWNER){RT.done=true;RT.state='err';return}
  RT.busy=true;RT.done=true;RT.state='conn';RT.avg=null;RT.items=[];RT.replies={};RT.news=[];RT.members=[];RT.scores=[];RT.accounts=[];
  const base='https://api.github.com/repos/'+GH_OWNER+'/'+GH_REPO+'/issues/'+GH_ISSUE+'/comments?per_page=100&page=';
  const all=[];
  const rh={Accept:'application/vnd.github+json'};
  const pageLoop=(p)=>ghFetch(base+p,{headers:rh}).then(r=>{if(!r.ok)throw r.status;return r.json()}).then(arr=>{
    if(!Array.isArray(arr))throw 0;
    if(p===1)RT.state='calc';
    arr.forEach(c=>{const ac=(c.body||'').match(/^\[ACCOUNT\][\s\S]*?\n@(\{[\s\S]*\})\s*$/);const acOld=(!ac&&(c.body||'').startsWith('[ACCOUNT]{'))?(c.body||'').slice(9):null;const acj=ac?ac[1]:acOld;if(acj){try{const o=JSON.parse(acj);RT.accounts.push({id:c.id,n:o.n,h:o.h,prog:o.prog})}catch(e){}}const mb=(c.body||'').match(/^\[MEMBER\]([\s\S]*)$/);if(mb){try{RT.members.push(JSON.parse(mb[1]).n)}catch(e){}}const sc=(c.body||'').match(/^\[SCORE\]([\s\S]*)$/);if(sc){try{const o=JSON.parse(sc[1]);RT.scores.push({n:o.n,w:o.w,p:o.p,d:c.created_at})}catch(e){}}const nw=(c.body||'').match(/^\[NEWS\]([\s\S]*)$/);if(nw){try{RT.news.push(Object.assign(JSON.parse(nw[1]),{d:c.created_at}))}catch(e){}}const rp=(c.body||'').match(/^\[REPLY:(\d+)\]\s*([\s\S]*)$/);if(rp){(RT.replies[rp[1]]=RT.replies[rp[1]]||[]).push({t:rp[2].trim(),d:c.created_at})}const m=(c.body||'').match(/☆\s*([1-5])/);if(m){all.push(+m[1]);RT.items.push({id:c.id,s:+m[1],t:(c.body||'').replace(/^☆\s*[1-5]\s?/,'').replace(/\s*※ゲームから転送\s*$/,'').trim(),d:c.created_at})}});
    if(arr.length===100)return pageLoop(p+1);
  });
  RT.promise=pageLoop(1).then(()=>{
    if(all.length){
      RT.avg=(all.reduce((a,b)=>a+b,0)/all.length).toFixed(1);
      RT.count=all.length;
      const t=new Date();
      RT.at=t.getFullYear()+'/'+rtPad(t.getMonth()+1)+'/'+rtPad(t.getDate())+'/'+rtPad(t.getHours())+':'+rtPad(t.getMinutes())+'/'+rtPad(t.getSeconds());
      RT.state='ok';
    }else{RT.state='none'}
    try{localStorage.setItem('shizuku_news_cache',JSON.stringify(RT.news||[]))}catch(e){}
  }).catch(e=>{RT.state='err';RT.err=(e&&e.message)?e.message:String(e)}).finally(()=>{RT.busy=false;palSync();syncScore();accountSave()});
  return RT.promise;
}
function ghPost(stars,cmt){
  if(!RELAY_URL||!GH_OWNER)return Promise.resolve(null);
  return ghFetch('https://api.github.com/repos/'+GH_OWNER+'/'+GH_REPO+'/issues/'+GH_ISSUE+'/comments',{method:'POST',headers:{Accept:'application/vnd.github+json','Content-Type':'application/json'},body:JSON.stringify({body:'☆'+stars+' '+cmt+'\n※ゲームから転送'})}).then(r=>r.json()).then(c=>{try{const a=JSON.parse(localStorage.getItem('shizuku_mycids')||'[]');a.push(c.id);localStorage.setItem('shizuku_mycids',JSON.stringify(a))}catch(e){}return c.id}).catch(()=>null);
}
let SV_R=0;
function svStar(n){SV_R=n;document.querySelectorAll('#sv-stars button').forEach(b=>b.classList.toggle('on',+b.dataset.n<=n))}
function svSubmit(){if(!SV_R){document.getElementById('sv-err').textContent='星を選んでください';return}addP(4000);
  try{localStorage.setItem('shizuku_svd','1')}catch(e){}
  const __cid=ghPost(SV_R,document.getElementById('sv-text').value.trim());
  const entry={stage:1,rating:SV_R,comment:document.getElementById('sv-text').value.trim(),date:new Date().toISOString()};

  Promise.resolve(__cid).then(cid=>{if(NTFY_TOPIC){fetch('https://ntfy.sh/'+NTFY_TOPIC,{method:'POST',headers:{'Title':'Shizuku survey','Tags':'star','Click':(cid?'https://github.com/taigazuomu7027-byte/-/issues/1#cid-'+cid:'https://github.com/taigazuomu7027-byte/-/issues/1')},body:'★'+SV_R+' '+entry.comment}).catch(()=>{})}});
  document.getElementById('sv-body').style.display='none';document.getElementById('sv-done').style.display='block';
  hp=Math.min(hp+2,CAP[cpu]);
  setTimeout(()=>{document.getElementById('survey').style.display='none';nextStage()},2000)}
function slotUpd(){SL.w++;if(SL.r.some(r=>!r.done)&&SL.w-slotSoundTick>=8){sfx('slotspin');slotSoundTick=SL.w;}
  for(const r of SL.r){if(r.done)continue;r.t++;
    if(r.tgt===null){r.pos+=r.spd;if(r.t>300)stopReel(r)}
    else{const dl=r.tgt-r.pos;if(dl<=.02){r.pos=r.tgt;r.done=1;sfx('reeldone')}else r.pos+=Math.min(r.spd,dl*.25+.02)}}
  if(!SL.fin&&SL.r.every(r=>r.done)){SL.fin=SL.w;const y=SL.r.map(r=>r.ord[((r.tgt%4)+4)%4]),m=y.every(v=>v==y[0]);
    const b=m?(y[0]==3?5:2):0;SL.res={m,lv:y[0],b};if(m)addP(2000);hp=Math.min(hp+b,CAP[cpu]);if(b)sfx('bonus')}}

/* ---------- Drawing (native 32-bit: canvas 1024x896, vector art + photo tiles) ---------- */
const ATL=new Image();ATL.src='./assets/images/img-04.webp';const AT={"gt":[0,0,64,64],"gb":[64,0,64,64],"br":[128,0,64,64],"q":[192,0,64,64],"pcL":[256,0,64,64],"pcR":[320,0,64,64],"pbL":[384,0,64,64],"pbR":[448,0,64,64],"cpu0":[512,0,64,64],"h0":[576,0,48,48],"big0":[0,64,128,128],"cpu1":[128,64,64,64],"h1":[192,64,48,48],"big1":[240,64,128,128],"cpu2":[368,64,64,64],"h2":[432,64,48,48],"big2":[480,64,128,128],"cpu3":[0,192,64,64],"h3":[64,192,48,48],"big3":[112,192,128,128],"face":[240,192,80,96],"c1":[320,192,127,70],"c2":[447,192,80,57],"c3":[0,320,121,69],"b3":[121,320,171,63],"bR":[292,320,110,55],"bL":[402,320,85,72]};
const SP=new Image();SP.src='./assets/images/img-05.webp';
function at(n,x,y){const r=AT[n];X.drawImage(ATL,r[0],r[1],r[2],r[3],Math.round(x*S)/S,Math.round(y*S)/S,r[2]/AS,r[3]/AS)}
function rr(x,y,w,h,r){X.beginPath();X.moveTo(x+r,y);X.arcTo(x+w,y,x+w,y+h,r);X.arcTo(x+w,y+h,x,y+h,r);X.arcTo(x,y+h,x,y,r);X.arcTo(x,y,x+w,y,r);X.closePath()}
function ci(cx,cy,r,c){X.fillStyle=c;X.beginPath();X.arc(cx,cy,r,0,7);X.fill()}
function lg(x0,y0,x1,y1,a,b){const g=X.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function drawFr(fr,cx,by,f){if(typeof d3DrawCharDepth==='function'&&d3On())d3DrawCharDepth(fr,cx,by,f);X.save();X.translate(cx,by);X.scale(f,1);X.drawImage(SP,fr*SW,0,SW,SH,-SW/AS/2,-SH/AS,SW/AS,SH/AS);X.restore()}
const IH=[18,18,18,18,18,6,6,18];
function idleFr(){let t=tick%120;for(let i=0;i<8;i++){if(t<IH[i])return 13+i;t-=IH[i]}return 13}
/* 無敵の点滅：ctx.filterに頼らず（Safariでも効くように）、スプライトを一時キャンバスに描いて色を重ねる。4フレームごとに6色を切り替え */
const TINT_COLS=['#ff3b3b','#ffe23b','#3bff6a','#3bd7ff','#3b5bff','#ff3bf0'];let TINT_CV=null,TINT_X=null;
function drawTint(fr,cx,by,f){if(!TINT_CV){TINT_CV=document.createElement('canvas');TINT_CV.width=SW;TINT_CV.height=SH;TINT_X=TINT_CV.getContext('2d')}
  const t=TINT_X;t.globalCompositeOperation='source-over';t.clearRect(0,0,SW,SH);t.drawImage(SP,fr*SW,0,SW,SH,0,0,SW,SH);
  t.globalCompositeOperation='source-atop';t.globalAlpha=.6;t.fillStyle=TINT_COLS[Math.floor(tick/4)%6];t.fillRect(0,0,SW,SH);t.globalAlpha=1;t.globalCompositeOperation='source-over';
  X.save();X.translate(cx,by);X.scale(f,1);X.drawImage(TINT_CV,-SW/AS/2,-SH/AS,SW/AS,SH/AS);X.restore()}
function drawPlayer(){if(p.inv>0&&(tick>>2)&1)return;
  if(st==='goal'&&!goalWalkStarted){drawGoalPose();return}
  const mv=Math.abs(p.vx),d=st==='goal'?1:((st==='title'&&DM.show)?(DM.dir||(p.vx>0?1:p.vx<0?-1:0)):(keys.right?1:0)-(keys.left?1:0));let fr;
  if(st=='clear')fr=8;else if(p.inv>80)fr=7;
  else if(p.cr)fr=p.ct<6?11:10;else if(p.sd>0)fr=11;
  else if(!p.g)fr=6;
  else if(mv>.15&&(d==0||(d>0)!=(p.vx>0)))fr=12;
  else if(mv>.2)fr=1+(Math.floor(p.rt)%5);
  else fr=idleFr();
  {const cx=Math.round((p.x-cam+PW/2)*S)/S,by=Math.round((p.y+p.h)*S)/S;drawFr(fr,cx,by,p.f);
  if(star>0&&!(star<120&&(tick>>2)&1))drawTint(fr,cx,by,p.f)}}
function drawRobot(e){
  const x=e.x-cam,y=e.y,phase=tick*.32;
  if(e.dead){X.fillStyle='#dce8f4';rr(x+1,y+8,14,4,2);X.fill();X.fillStyle='#263449';X.fillRect(x+4,y+9,8,1);return}
  // Small white robot-vacuum body, with a dark glass display
  X.save();X.translate(x+8,y+6);
  // spinning side brushes
  for(let side of [-1,1]){
    X.save();X.translate(side*5.2,4.2);X.rotate(phase*side);
    X.strokeStyle='#9baac2';X.lineWidth=.85;X.lineCap='round';
    for(let a=0;a<3;a++){const ang=a*Math.PI*2/3;X.beginPath();X.moveTo(0,0);X.lineTo(Math.cos(ang)*3.1,Math.sin(ang)*2.1);X.stroke()}
    ci(0,0,.85,'#536783');X.restore();
  }
  // soft body shadow and white shell
  X.fillStyle='rgba(27,43,72,.22)';rr(-8.2,-1.4,16.4,8.2,3.5);X.fill();
  X.fillStyle=lg(0,-5,0,5,'#ffffff','#cbd7e8');rr(-8,-5.3,16,10.2,3.7);X.fill();
  X.strokeStyle='#18243a';X.lineWidth=.85;X.stroke();
  // top sensor
  X.fillStyle='#9eacc4';rr(-2.2,-6.1,4.4,1.7,.8);X.fill();
  X.fillStyle='#f7fbff';rr(-1.6,-5.9,3.2,.65,.3);X.fill();
  // black screen
  X.fillStyle='#101827';rr(-5.8,-2.8,11.6,4.5,1.6);X.fill();
  // animated gaze + blink
  const gaze=Math.sin(tick*.075)*.55,blink=(tick%173>168);
  if(!blink){
    ci(-2.5+gaze,-.55,1.05,'#49eaff');ci(2.1+gaze,-.55,1.05,'#49eaff');
    ci(-2.75+gaze,-.9,.35,'#d9ffff');ci(1.85+gaze,-.9,.35,'#d9ffff');
  }else{
    X.strokeStyle='#49eaff';X.lineWidth=.65;
    for(const ex of [-2.5,2.1]){X.beginPath();X.moveTo(ex-1,-.5);X.lineTo(ex+1,-.5);X.stroke()}
  }
  // tiny status light
  ci(0,3.2,.65,tick%30<15?'#50eaff':'#8ca4c5');
  X.restore();
}
const SLIME_SPR=new Image();SLIME_SPR.src='./assets/images/img-06.webp';
function drawSlime(e){
  if(!SLIME_SPR.complete||!SLIME_SPR.naturalWidth)return;
  const x=e.x-cam,y=e.y,cw=176,ch=160,s=.105,dw=cw*s,dh=ch*s;
  if(e.vx<0)e.sf=-1;else if(e.vx>0)e.sf=1;/* 左に進むときは画像を反転 */
  X.save();X.imageSmoothingEnabled=true;X.translate(x+8,y+12);X.scale(e.sf===-1?-1:1,1);
  if(e.dead){X.scale(1,.35);X.drawImage(SLIME_SPR,3*cw,0,cw,ch,-dw/2,-dh,dw,dh)}/* 踏まれたときは「＞＜」の顔でつぶれる */
  else{const fr=Math.floor(tick/6)%12;X.drawImage(SLIME_SPR,fr*cw,0,cw,ch,-dw/2,-dh,dw,dh)}/* 12コマのアニメーション */
  X.restore();
}
const ARCHER_SPR=new Image();ARCHER_SPR.src='./assets/images/img-07.webp';
function drawArcher(e){const x=e.x-cam,y=e.y,f=e.f||-1;
  if(e.dead){X.fillStyle='#263449';rr(x+2,y+18,12,4,2);X.fill();return}
  if(ARCHER_SPR.complete&&ARCHER_SPR.naturalWidth){
    const attacking=e.atk>0;
    const fr=attacking?6+Math.min(5,Math.floor((18-e.atk)/3)):Math.floor(tick/7)%6;
    X.save();X.translate(x+8,y-14);X.scale(f<0?-1:1,1);
    X.imageSmoothingEnabled=false;
    X.drawImage(ARCHER_SPR,(fr%6)*128,fr>=6?192:0,128,192,-12,0,24,36);
    X.restore();
  }
}
const FIRE_SPR=new Image();FIRE_SPR.src='./assets/images/img-08.webp';
function drawFire(q){if(!FIRE_SPR.complete||!FIRE_SPR.naturalWidth)return;const fr=(tick>>1)%12,d=q.vx<0?-1:1;X.save();X.translate(q.x-cam,q.y);X.scale(d,1);X.imageSmoothingEnabled=false;X.drawImage(FIRE_SPR,(fr%6)*64,Math.floor(fr/6)*64,64,64,-19,-12,24,24);X.restore()}
const VTUBER_SPR=new Image();VTUBER_SPR.src='./assets/images/img-09.webp';
function drawAV(e){const x=e.x-cam,y=e.y,f=e.f||-1;
  if(e.dead){X.fillStyle='#ff7ac8';rr(x+1,y+18,14,6,2);X.fill();return}
  if(VTUBER_SPR.complete&&VTUBER_SPR.naturalWidth){
    const attacking=e.atk>0;
    const fr=attacking?8+Math.min(3,Math.floor((18-e.atk)/5)):Math.floor(tick/5)%8;
    X.save();X.translate(x+8,y+24);X.scale(f<0?-1:1,1);
    X.imageSmoothingEnabled=false;
    X.drawImage(VTUBER_SPR,(fr%4)*128,Math.floor(fr/4)*160,128,160,-14.4,-36,28.8,36);
    X.restore();
  }else{
    X.fillStyle='#ff7ac8';ci(x+8,y+6,5.8,'#ff7ac8');
  }
}
const FLOWER_SPR=new Image();FLOWER_SPR.src='./assets/images/img-10.webp';
function drawFl(f){if(f.dead)return;if(!FLOWER_SPR.complete||!FLOWER_SPR.naturalWidth)return;
  const cx=f.c*T+16-cam,ft=f.pt-f.o+2,d=p.x+6>f.c*T+16?1:-1,cw=152,ch=192,s=.118,dw=cw*s,dh=ch*s;
  /* 12コマ：普通は口を閉じて待機。ウイルスを撃つ前後（t=112〜170）で口を開閉する */
  const fr=(f.t>=112&&f.t<170)?3+Math.min(6,Math.floor((f.t-112)/58*7)):((tick>>3)%3);
  X.save();X.imageSmoothingEnabled=true;X.translate(cx,ft+23);X.scale(d,1);/* 画像は右向き。プレイヤーが左にいるときは反転 */
  X.drawImage(FLOWER_SPR,fr*cw,0,cw,ch,-dw/2,-dh,dw,dh);X.restore()}
function drawArrow(s){const x=s.x-cam,y=s.y,d=s.vx>0?1:-1;X.strokeStyle='#c9a27a';X.lineWidth=.8;X.beginPath();X.moveTo(x-5,y);X.lineTo(x+5,y);X.stroke();
  X.fillStyle='#ddd';X.beginPath();X.moveTo(x+6.5*d,y);X.lineTo(x+4*d,y-1.6);X.lineTo(x+4*d,y+1.6);X.closePath();X.fill();X.fillStyle='#e66';X.fillRect(d>0?x-5:x+3,y-1.4,2,2.8)}
function drawBlack(e){const x=e.x-cam,y=e.y,f=e.vx>0?1:-1;if(e.dead){X.fillStyle='#333';rr(x+1,y+8,14,4,2);X.fill();return}X.fillStyle='#1b1b1f';rr(x+1,y+2,14,e.h-2,5);X.fill();X.fillStyle='#fff';X.fillRect(x+(f>0?9:4),y+5,3,3);X.fillStyle='#ff3b3b';X.fillRect(x+(f>0?10:5),y+6,2,2)}
function drawE(e){const fn=e.k=='bk'?drawBlack:e.k=='av'?drawAV:e.k=='sl'?drawSlime:e.k=='ar'?drawArcher:drawRobot;if(typeof d3DrawEnemyDepth==='function'&&d3On())d3DrawEnemyDepth(fn,e);else fn(e)}
const SPR_Q=new Image(),SPR_PIPE_CAP=new Image(),SPR_PIPE_BODY=new Image();
SPR_Q.src='./assets/images/img-11.webp';
SPR_PIPE_CAP.src='./assets/images/img-12.webp';
SPR_PIPE_BODY.src='./assets/images/img-13.webp';
/* ピクセル表示：256x224の1ドットごとに、暗い網目を入れる（8bit=NES、16bit=SFCの解像度） */
function dotGrid(){X.save();X.setTransform(1,0,0,1,0,0);X.fillStyle='rgba(0,0,0,.3)';const sx=C.width/VW,sy=C.height/224;
  for(let i=1;i<VW;i++)X.fillRect(Math.round(i*sx),0,1,C.height);for(let j=1;j<224;j++)X.fillRect(0,Math.round(j*sy),C.width,1);X.restore()}
/* 8bit（NES風）の雲：ドット絵で描く（☁️の絵文字は使わない） */
const NES_CLOUD=['....XXXX....','..XXXXXXXX..','.XXXXXXXXXX.','XXXXXXXXXXXX','XXXXXXXXXXXX','.XXXXXXXXXX.'];
function nesCloud(x,y){const c=2;NES_CLOUD.forEach((r,j)=>{for(let i=0;i<r.length;i++){if(r[i]!=='X')continue;X.fillStyle=j===NES_CLOUD.length-1?'#bcbcbc':'#fcfcfc';X.fillRect(Math.round(x+i*c),Math.round(y+j*c),c,c)}})}
/* 8bit（NES風）の地面ブロック：ファミコンのレンガ床と同じ、濃い茶の枠＋十字の目地＋角のハイライト。上面は草 */
function nesGround(x,y,inner){const H2=T/2,dk='#5c2a00',lt='#f8a060';
  X.fillStyle='#c84c0c';X.fillRect(x,y,T,T);
  X.fillStyle=dk;X.fillRect(x,y,T,1);X.fillRect(x,y+T-1,T,1);X.fillRect(x,y,1,T);X.fillRect(x+T-1,y,1,T);
  X.fillRect(x,y+H2,T,1);X.fillRect(x+H2,y,1,T);
  X.fillStyle=lt;for(const [qx,qy] of [[1,1],[H2+1,1],[1,H2+1],[H2+1,H2+1]]){X.fillRect(x+qx,y+qy,H2-2,1);X.fillRect(x+qx,y+qy,1,H2-2)}
  if(!inner){X.fillStyle='#00a800';X.fillRect(x,y,T,4);X.fillStyle='#005800';X.fillRect(x,y+4,T,1)}
}
const IRON_IMG=new Image();IRON_IMG.src='./assets/images/img-14.png';
function tile(t,x,y,tx,ty){const up=ty>0&&M[ty-1][tx];
  if(t==1){at(ty>0&&M[ty-1][tx]==1?'gb':'gt',x,y);if(!(ty>0&&M[ty-1][tx]==1)){X.fillStyle='#f6fbff';X.fillRect(x,y,T,4);X.fillStyle='#dbe8f3';X.fillRect(x,y+4,T,1)}}
  else if(t==12){if(IRON_IMG.complete&&IRON_IMG.naturalWidth)X.drawImage(IRON_IMG,x,y,T,T);else{X.fillStyle='#7f93ad';X.fillRect(x,y,T,T)}}
  else if(t==2||t==9||t==16||t==17||t==18){at('br',x,y);if(BRICK_CPU[t]!==undefined)cpuChip(x,y,BRICK_CPU[t],T)}
  else if(t==3||t==4||t==10||t==13||t==14||t==15){if(SPR_Q.complete&&SPR_Q.naturalWidth)X.drawImage(SPR_Q,x,y,T,T);if(HAT_CPU[t]!==undefined)cpuChip(x,y,HAT_CPU[t],T)}
  else if(t==5){
    if(M[ty][tx-1]===5)return;
    const w=T*2,pad=up?2.2:0,px=x+pad,pw=w-pad*2;
    const cx=px+pw/2,rx=pw/2;
    X.save();
    // 奥行きと統一した滑らかな円柱グラデーション
    const g=X.createLinearGradient(px,0,px+pw,0);
    g.addColorStop(0,'#1f8f34');
    g.addColorStop(.26,'#74ee68');
    g.addColorStop(.38,'#b5ff9e');
    g.addColorStop(.54,'#3ec94a');
    g.addColorStop(.82,'#196e2a');
    g.addColorStop(1,'#0f471c');
    X.fillStyle=g;
    if(!up){
      // 上面フチと左右・上端がぴったり噛み合う形状（上端はフラット、下角は軽く丸める）
      X.beginPath();
      X.moveTo(px,y);
      X.lineTo(px+pw,y);
      X.lineTo(px+pw,y+T-2.2);
      X.quadraticCurveTo(px+pw,y+T,px+pw-2.2,y+T);
      X.lineTo(px+2.2,y+T);
      X.quadraticCurveTo(px,y+T,px,y+T-2.2);
      X.closePath();
      X.fill();
      // 縦のツヤハイライト帯
      X.fillStyle='rgba(235,255,220,.30)';
      X.fillRect(px+pw*.23,y,Math.max(1.5,pw*.11),T-2.2);
      // 下端の影ライン
      X.fillStyle='rgba(8,40,16,.45)';
      X.fillRect(px+1.5,y+T-2.2,pw-3,1.6);
      // 正面外枠（左右と下のみ）
      X.strokeStyle='rgba(10,48,18,.68)';X.lineWidth=.8;
      X.beginPath();
      X.moveTo(px,y);X.lineTo(px,y+T-2.2);
      X.quadraticCurveTo(px,y+T,px+2.2,y+T);
      X.lineTo(px+pw-2.2,y+T);
      X.quadraticCurveTo(px+pw,y+T,px+pw,y+T-2.2);
      X.lineTo(px+pw,y);
      X.stroke();
      // 上面（楕円の口）を正面の左右端(px〜px+pw)にピクセル単位で完全一致させて描画
      const ry=4.2;
      const rimG=X.createLinearGradient(px,y,px+pw,y);
      rimG.addColorStop(0,'#2eb040');
      rimG.addColorStop(.28,'#9eff86');
      rimG.addColorStop(.54,'#47cf52');
      rimG.addColorStop(.82,'#1d752e');
      rimG.addColorStop(1,'#114b1e');
      X.fillStyle=rimG;
      X.beginPath();
      X.ellipse(cx,y,rx,ry,0,0,Math.PI*2);
      X.fill();
      X.strokeStyle='rgba(10,48,18,.68)';X.lineWidth=.75;X.stroke();
      // 内側の暗い穴（奥壁のグラデ付き）
      const holeG=X.createLinearGradient(cx,y-ry*.62,cx,y+ry*.62);
      holeG.addColorStop(0,'#134f24');
      holeG.addColorStop(1,'#051a0c');
      X.fillStyle=holeG;
      X.beginPath();
      X.ellipse(cx,y,rx*.68,ry*.58,0,0,Math.PI*2);
      X.fill();
      // 手前フチのハイライトカーブ
      X.strokeStyle='rgba(235,255,220,.58)';X.lineWidth=.7;
      X.beginPath();
      X.ellipse(cx,y,rx*.9,ry*.8,0,Math.PI*.1,Math.PI*.9);
      X.stroke();
    }else{
      X.beginPath();
      rr(px,y,pw,T,1.4);
      X.fill();
      X.fillStyle='rgba(235,255,220,.30)';
      X.fillRect(px+pw*.23,y,Math.max(1.5,pw*.11),T);
      if(!(ty>0&&M[ty-1][tx])||M[ty-1][tx]!==5){
        X.fillStyle='rgba(8,40,16,.42)';
        X.fillRect(px,y,pw,2.6);
      }else if(ty>0&&M[ty-1][tx]===5&&!(ty>1&&M[ty-2][tx]===5)){
        X.fillStyle='rgba(8,40,16,.34)';
        X.fillRect(px,y,pw,2.2);
      }
      X.strokeStyle='rgba(10,48,18,.68)';X.lineWidth=.8;
      X.beginPath();rr(px,y,pw,T,1.4);X.stroke();
    }
    X.restore();
  }
  else if(t==6){X.fillStyle=lg(0,y,0,y+16,'#a8825c','#7a5836');X.fillRect(x,y,T,T);X.strokeStyle='#4a3018';X.lineWidth=.7;X.strokeRect(x+.4,y+.4,T-.8,T-.8)}
  else if(t==11){X.fillStyle=lg(0,y,0,y+16,'#7ee07e','#2f9e44');X.fillRect(x,y,T,T);X.fillStyle='#a6f0a6';X.fillRect(x,y,T,2.2);X.fillStyle='#1b6b2c';X.fillRect(x,y+13,T,3);
    if(M[ty+1]&&!M[ty+1][tx]&&tx%4==1){X.fillStyle=lg(x+5,0,x+11,0,'#c58a4a','#8b5a2b');X.fillRect(x+5,y+T,6,VH-y-T)}}}
let HUDW=false;/* 8bitのステータス表示：文字は白、縁は細く */
function txt(s,x,y,c='#fff',al){if(DEPTH==='gbc'){gbcQueue(s,x,y,c,al);return}const low=DEPTH==='16',g=low?TXX:X;if(al)X.textAlign=al;if(low){g.setTransform(X.getTransform());g.font=X.font;g.textAlign=X.textAlign}if(HUDW)c='#fff';g.lineJoin='round';g.lineWidth=HUDW?1:2.2;g.strokeStyle='#10163a';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)}
function ctr(s,y,c){X.textAlign='center';txt(s,128,y,c);X.textAlign='left'}
const CR=[[3,'4.','Ryzen 9 9950X',['15秒間ダメージ無効 / 速度UP',{a:'u'},' / ジャンプ力UP',{a:'u'}]],[2,'3.','Core i7 第8世代',['通常より少しだけ速度UP',{a:'u'}]],[1,'2.','Core i5 第8世代',['低スペック / 攻撃不可']],[0,'1.','Core i5 第6世代',['エントリーモデル / 速度',{a:'d'},' / 攻撃不可']]];
function arrow(x,y,up,c){const P=up?[[3.5,0],[7,4],[5,4],[5,8],[2,8],[2,4],[0,4]]:[[2,0],[5,0],[5,4],[7,4],[3.5,8],[0,4],[2,4]];
  X.beginPath();P.forEach(([a,b],i)=>i?X.lineTo(x+a,y-8+b):X.moveTo(x+a,y-8+b));X.closePath();X.lineWidth=1.2;X.lineJoin='round';X.strokeStyle='#10163a';X.stroke();X.fillStyle=c;X.fill()}
function segs(x,y,L){for(const it of L){if(typeof it=='string'){txt(it,x,y);x+=X.measureText(it).width}
  else{const f=(tick>>3)&1,up=it.a=='u';arrow(x+1,y,up,up?(f?'#ffe23b':'#ff3b3b'):(f?'#4de3ff':'#2f6bff'));x+=9}}}
function drawSlot(){X.fillStyle='#0a0a2c';X.fillRect(0,0,VW,VH);
  X.font='bold 16px monospace';ctr('CPU SLOT',34,'#ffd23c');X.font='bold 9px sans-serif';ctr('Ryzen ×3 … HP+5',47,'#8fd0ff');ctr('他のCPU ×3 … HP+2',60,'#8fd0ff');
  const by=70;
  SL.r.forEach((r,i)=>{const bx=44+i*62;X.fillStyle='#ffd23c';X.fillRect(bx-3,by-3,50,66);
    X.save();X.beginPath();X.rect(bx,by,44,60);X.clip();X.fillStyle='#e8f0ff';X.fillRect(bx,by,44,60);
    const fl=Math.floor(r.pos),fr=r.pos-fl;
    for(let k=-1;k<=2;k++){const lv=r.ord[(((fl+k)%4)+4)%4];X.drawImage(ATL,AT['big'+lv][0],AT['big'+lv][1],128,128,bx+6,by+14+(fr-k)*40,32,32)}
    X.restore()});
  X.fillStyle='rgba(255,60,60,.6)';X.fillRect(36,by+29,184,2);
  if(!SL.fin){if((tick>>4)&1){X.font='bold 8px '+JF;ctr('SPACE / TAP でストップ',156,'#fff')}}
  else{const R=SL.res,f=(tick>>3)&1;
    X.font='bold 14px '+JF;ctr(R.m?(R.lv==3?'JACKPOT!!':'揃った！'):'ハズレ…',160,R.m?(f?'#ffd23c':'#ff6b6b'):'#aab');
    X.font='bold 11px monospace';ctr('HP +'+R.b,176,R.b?'#fff':'#889');ctr('HP ×'+hp,194,'#8fd0ff');
    if(SL.w-SL.fin>40&&(tick>>5)&1){X.font='bold 8px monospace';ctr('PRESS ENTER / TAP',212)}}}
var BG_KIND='default';
const BG_CIRCUIT_SRC='./assets/images/img-15.webp';
const BG_PAT_IMG=new Image();BG_PAT_IMG.src=BG_CIRCUIT_SRC;
var BG_CACHE=null;
function bgCacheFor(){if(BG_CACHE)return BG_CACHE;if(!(BG_PAT_IMG.complete&&BG_PAT_IMG.naturalWidth))return null;const c=document.createElement('canvas');c.width=VW;c.height=VH;const cx=c.getContext('2d');cx.fillStyle=cx.createPattern(BG_PAT_IMG,'repeat');cx.fillRect(0,0,VW,VH);cx.fillStyle='rgba(0,0,0,.25)';cx.fillRect(0,0,VW,VH);BG_CACHE=c;return c}
function drawLava(){if(!LAVA_ZONES.length)return;const y=198;for(const [a,b] of LAVA_ZONES){const x=a*T-cam,w=(b-a+1)*T;if(x+w<0||x>VW)continue;const g=X.createLinearGradient(0,y,0,VH);g.addColorStop(0,'#ffdf4a');g.addColorStop(.12,'#ff6a16');g.addColorStop(.55,'#d51d08');g.addColorStop(1,'#64100a');X.fillStyle=g;X.fillRect(x,y,w,VH-y);X.fillStyle='#ffb52e';for(let k=0;k<Math.ceil(w/18);k++){const bx=x+((k*23+tick*1.2)%(w+8))-4;X.fillRect(bx,y+Math.sin(tick*.08+k)*2,7,2);X.fillStyle='#ffed80';X.fillRect(bx+2,y+3,3,1);X.fillStyle='#ffb52e'}X.fillStyle='rgba(255,70,0,.35)';for(let k=0;k<Math.ceil(w/25);k++){const bx=x+((k*31-tick*.45)%(w+10));X.fillRect(bx,y+12+(k%3)*8,2,2)}}}
function drawBG(){
  const g=X.createLinearGradient(0,0,0,VH);g.addColorStop(0,'#2f7bf2');g.addColorStop(.65,'#8fc8ff');g.addColorStop(1,'#d3ecff');X.fillStyle=g;X.fillRect(0,0,VW,VH);
  if(BG_KIND==='circuit'){const bc=bgCacheFor();if(bc)X.drawImage(bc,0,0,VW,VH);}

  for(let i=0;i<9;i++)at(['c1','c2','c3'][i%3],((i*170+30-cam*.35)%1530+1530)%1530-50,12+(i*29%4)*15);
  {X.fillStyle='#ffffff';for(let i=0;i<70;i++){const sx=((i*53+tick*(0.25+(i%3)*0.12))%VW+VW)%VW,sy=((i*37+tick*(0.5+(i%4)*0.18))%VH+VH)%VH;X.globalAlpha=0.55+(i%3)*0.15;const q=i%5===0?2:1;X.fillRect(Math.round(sx),Math.round(sy),q,q)}X.globalAlpha=1}
  const grassW=AT.b3[2]/AS,grassY=192-AT.b3[3]/AS,grassOffset=((-cam*.6)%grassW+grassW)%grassW;
  if(stg!==3){const c0=Math.floor(cam/T)-1,c1=Math.floor((cam+VW)/T)+1;X.save();X.beginPath();for(let tx=c0;tx<=c1;tx++)if(solid(tx,12))X.rect(tx*T-cam,0,T,VH);X.clip();for(let x=grassOffset-grassW;x<VW+grassW;x+=grassW)at('b3',x,grassY);X.restore()}}
/* ハテナボックスから出るCPU：角を丸く切り抜き、小数座標で滑らかに描画 */
function drawItem(it){if(it.lv<2){cpuChip(it.x-cam,it.y,it.lv,16);return}const r=AT['cpu'+(it.lv==2?2:3)],x=it.x-cam,y=it.y,R=4.5,sz=16;
  if(typeof d3ThinVec==='function'&&d3On()){
    const [dx,dy]=d3ThinVec(x+sz/2,y+sz/2);
    const sideCol=it.lv==3?'#7a2a10':'#163b6e';
    const rimCol=it.lv==3?'#ffd88a':'#8fd0ff';
    X.save();
    for(let i=3;i>=1;i--){
      X.fillStyle=i===3?'rgba(10,16,32,.72)':sideCol;
      X.beginPath();rr(x+dx*i*1.1,y+dy*i*1.1,sz,sz,R);X.fill();
    }
    X.strokeStyle=rimCol;X.lineWidth=.55;X.globalAlpha=.45;
    X.beginPath();rr(x+dx*1.1,y+dy*1.1,sz,sz,R);X.stroke();
    X.restore();
  }
  X.save();rr(x,y,sz,sz,R);X.clip();X.imageSmoothingEnabled=true;
  X.drawImage(ATL,r[0],r[1],r[2],r[3],x,y,sz,sz);X.restore()}
/* 左上のHP表示：4段階の青いバッテリー（点灯数＝HP） */
function drawBat4(n,yy){const x=27,y=yy===undefined?8:yy,w=32,h=12,sw=(w-6)/4;
  if(DEPTH==='gbc'){X.save();X.fillStyle='#fff';X.fillRect(x,y,w,h);X.fillRect(x+w,y+h/2-2,2,4);
    X.fillStyle='#000';X.fillRect(x+1,y+1,w-2,h-2);
    X.fillStyle='#fff';for(let i=0;i<4;i++)if(i<n)X.fillRect(Math.round(x+3+i*sw),y+3,Math.round(sw-2),h-6);
    X.restore();return}
  X.save();X.fillStyle='#10163a';rr(x-1,y-1,w+3,h+2,3.5);X.fill();
  X.fillStyle='#d9e6f7';rr(x+w,y+h/2-2.5,2,5,1);X.fill();
  X.fillStyle='#1b2550';rr(x,y,w,h,2.5);X.fill();
  for(let i=0;i<4;i++){X.fillStyle=i<n?lg(0,y+2,0,y+h-2,'#9be2ff','#1f6fe0'):'#3a4670';rr(x+3+i*sw,y+2.5,sw-1.2,h-5,1);X.fill()}
  X.restore()}
/* 絵文字の代わりに描く図形：バッテリー（横向き）とウイルス */
function drawBattery(x,y,w,h){X.save();
  X.fillStyle='#10163a';rr(x-.8,y-.8,w+1.6+2,h+1.6,2.6);X.fill();
  X.fillStyle=lg(0,y,0,y+h,'#b8f09a','#2f9e44');rr(x,y,w,h,2);X.fill();
  X.fillStyle='#e8f4ff';rr(x+w+.2,y+h*.28,1.8,h*.44,.5);X.fill();
  X.fillStyle='rgba(255,255,255,.55)';rr(x+1.5,y+1.2,w*.45,h*.22,1);X.fill();
  X.restore()}
function drawVirus(cx,cy,r){X.save();X.translate(cx,cy);
  X.strokeStyle='#5b1f9e';X.lineWidth=1.1;X.lineCap='round';
  for(let i=0;i<8;i++){const a=i*Math.PI/4;X.beginPath();X.moveTo(Math.cos(a)*r*.7,Math.sin(a)*r*.7);X.lineTo(Math.cos(a)*r*1.25,Math.sin(a)*r*1.25);X.stroke();
    ci(Math.cos(a)*r*1.3,Math.sin(a)*r*1.3,.75,'#c77dff')}
  ci(0,0,r*.72,'#9b4dff');X.strokeStyle='#3b0a7a';X.lineWidth=.6;X.beginPath();X.arc(0,0,r*.72,0,7);X.stroke();
  ci(-r*.25,-r*.28,r*.18,'rgba(255,255,255,.8)');
  ci(-r*.22,r*.12,r*.14,'#2a0a50');ci(r*.22,r*.12,r*.14,'#2a0a50');
  X.restore()}
var GOAL_Y=12,SPAWN_ROW=12;
function drawGate(){const gx=GOAL*T-cam,base=GOAL_Y*T;
  const bh=(1+Math.sin(tick*.05))/2,by=base-10-bh*58;
  if(typeof d3On==='function'&&d3On()){
    const [vx,vy]=d3ThinVec(gx+15,base-38);
    // 1) 背景への斜め落ち影
    X.save();
    X.fillStyle=stg===3?'rgba(3,7,20,.42)':'rgba(18,34,72,.26)';
    for(const dx of[0,24]){
      rr(gx+dx+D3_SX,base-76+D3_SY,6,76-D3_SY+2,2.5);X.fill();
      rr(gx+dx-1+D3_SX,base-80+D3_SY,8,7,3);X.fill();
    }
    rr(gx+6+D3_SX,by+D3_SY,18,3.2,1.6);X.fill();
    // 接地楕円影
    X.fillStyle=stg===3?'rgba(2,6,18,.48)':'rgba(14,26,56,.34)';
    for(const dx of[0,24]){
      X.beginPath();X.ellipse(gx+dx+3.5,base-1,6.5,2.2,0,0,Math.PI*2);X.fill();
    }
    X.restore();
    // 2) ポストとバーの3D奥行き側面
    X.save();
    for(let i=3;i>=1;i--){
      const ox=vx*i*1.15,oy=vy*i*1.15;
      X.fillStyle=i===3?'#4d2e14':'#6e431e';
      for(const dx of[0,24]){
        rr(gx+dx+ox,base-76+oy,6,76,2.5);X.fill();
        X.fillStyle=i===3?'#8a682a':'#b58b42';
        rr(gx+dx-1+ox,base-80+oy,8,7,3);X.fill();
        X.fillStyle=i===3?'#4d2e14':'#6e431e';
      }
      X.fillStyle=i===3?'#7a869a':'#adb8cc';
      rr(gx+6+ox,by+oy,18,3.2,1.6);X.fill();
      X.fillStyle='#a83232';
      X.fillRect(gx+9+ox,by+oy,3,3.2);X.fillRect(gx+15+ox,by+oy,3,3.2);
    }
    X.restore();
  }
  for(const dx of[0,24]){
    X.fillStyle=lg(gx+dx,0,gx+dx+6,0,'#e8b474','#8b5a2b');rr(gx+dx,base-76,6,76,2.5);X.fill();
    X.fillStyle='rgba(255,250,220,.35)';X.fillRect(gx+dx+1,base-75,1.2,74);
    X.fillStyle='#f6d998';rr(gx+dx-1,base-80,8,7,3);X.fill();
    X.strokeStyle='rgba(70,40,14,.55)';X.lineWidth=.65;rr(gx+dx-1,base-80,8,7,3);X.stroke();
  }
  X.fillStyle='#fff';rr(gx+6,by,18,3.2,1.6);X.fill();
  X.fillStyle='#ff6b6b';X.fillRect(gx+9,by,3,3.2);X.fillRect(gx+15,by,3,3.2);
  X.strokeStyle='rgba(20,30,55,.4)';X.lineWidth=.5;rr(gx+6,by,18,3.2,1.6);X.stroke();}
var DEV_BAT={level:1,charging:false,ok:false};
(function initDevBattery(){
  try{
    if(navigator.getBattery){
      navigator.getBattery().then(b=>{
        const upd=()=>{DEV_BAT.level=Math.max(0,Math.min(1,Number(b.level)||0));DEV_BAT.charging=!!b.charging;DEV_BAT.ok=true};
        upd();
        b.addEventListener('levelchange',upd);
        b.addEventListener('chargingchange',upd);
      }).catch(()=>{});
    }
  }catch(e){}
})();
const GEAR=document.getElementById('gear');
const PLAYER_FACE=new Image();PLAYER_FACE.src='./assets/images/img-16.webp';
const RESP_IMG=new Image();RESP_IMG.src='./assets/images/img-17.webp';
/* ===== ワールドマップ（画像のマップ上、線に沿って移動。十字キー/スティックで移動、ジャンプで決定） ===== */
var MAP_IMG=new Image();
var MAP16_SRC='./assets/images/img-18.webp';
var MAP87_SRC='./assets/images/img-19.webp';;

/* ===== マップキャラクター：背景透過済み5コマ移動スプライト ===== */
const MAP_FRONT_B64='./assets/images/map-front.png';
const MAP_SIDE_B64='./assets/images/map-side.png';
const MAP_BACK_B64='./assets/images/map-back.png';
const MAP_CHAR={};
for(const k of ['front','side','back']){MAP_CHAR[k]=new Image();MAP_CHAR[k].src=(k==='front'?MAP_FRONT_B64:k==='side'?MAP_SIDE_B64:MAP_BACK_B64);}

const MAP2_SRC='./assets/images/img-20.webp';
var MAP_VIEW=1,MAP_SEEN=-1,mapWarp=null;
var MAP_W=1600,MAP_H=900;
/* 画面比率に合わせてステージ選択マップと番号位置を切り替える */
var MAP=[];
function setMapArt(){
  if(MAP_VIEW===2){
    // マップ2：ステージ4だけを置く（5・6・7はマップの絵に描かれている）
    MAP_W=1672;MAP_H=941;
    // 0:ステージ4 1:道 2:ステージ5の道 3:道 4:ステージ6の道 5:ステージ7の道 6:上の道
    MAP=[{x:255,y:533,n:4},{x:575,y:535,n:0},{x:573,y:270,n:5},{x:977,y:535,n:0},{x:1113,y:533,n:6},{x:1113,y:270,n:0},{x:1113,y:50,n:0}];
    MAP_LINES=[[0,1],[1,2],[1,3],[3,4],[4,5],[5,6]];
    if(MAP_IMG&&MAP_IMG.src!==MAP2_SRC)MAP_IMG.src=MAP2_SRC;
    return;
  }
  // マップ1：ステージ1〜3
  MAP_W=1672;MAP_H=941;
  MAP=[{x:616,y:791,n:1},{x:616,y:161,n:0},{x:1070,y:161,n:2},{x:1075,y:791,n:0},{x:1436,y:798,n:3}];
  MAP_LINES=[[0,1],[1,2],[2,3],[3,4]];
  if(MAP_IMG&&MAP_IMG.src!==MAP87_SRC)MAP_IMG.src=MAP87_SRC;
}
setMapArt();
var MAP_LINES=[[0,1],[1,2],[2,3],[3,4]];
const STAGE_NODE={1:0,2:2,3:4,4:0,5:2,6:4};
let mapMax=1,clearedMax=0,mapSel=0,mapAnim=null,ME={u:0,d:0,l:0,r:0};
function mapNeighbors(i){const out=[];MAP_LINES.forEach(([a,b])=>{if(a===i)out.push(b);else if(b===i)out.push(a)});return out}
function mapLink(dx){if(MAP_VIEW===1&&mapSel===4&&dx>0&&mapMax>=4)return {view:2,to:0};if(MAP_VIEW===2&&mapSel===0&&dx<0)return {view:1,to:4};return null}
function mapMove(dx,dy){if(mapAnim||mapWarp)return;const c=MAP[mapSel];
  for(const j of mapNeighbors(mapSel)){const n=MAP[j],ex=n.x-c.x,ey=n.y-c.y;
    if(dx!==0&&Math.sign(ex)===dx&&Math.abs(ey)<20||dy!==0&&Math.sign(ey)===dy&&Math.abs(ex)<20){
      mapAnim={from:mapSel,to:j,f:0,dir:dx!==0?'side':(dy<0?'back':'front'),dx};mapSel=j;uiPlay('pip');return}}
  const lk=mapLink(dx);if(lk){mapWarp={f:0,to:lk.to,view:lk.view};uiPlay('pip');return}
  sfx('bump')}
function mapOk(){if(mapAnim||mapWarp)return;const nd=MAP[mapSel];if(!nd.n){sfx('bump');return}
  if(nd.n>Math.min(mapMax,clearedMax+1)){sfx('bump');return}
  uiPlay('chopip');mapMusicStop();stg=nd.n;respawn();st='card';ct=0}
function mapKey(e){if(e.key=='ArrowUp'){mapMove(0,-1);e.preventDefault()}else if(e.key=='ArrowDown'){mapMove(0,1);e.preventDefault()}
  else if(e.key=='ArrowLeft'){mapMove(-1,0);e.preventDefault()}else if(e.key=='ArrowRight'){mapMove(1,0);e.preventDefault()}
  else if(e.key=='Enter'){if(!e.repeat)mapOk();e.preventDefault()}}
function mapUpd(){if(MAP_SEEN!==stg){MAP_SEEN=stg;MAP_VIEW=stg>=4?2:1;setMapArt()}
  if(mapWarp){if(++mapWarp.f===10){MAP_VIEW=mapWarp.view;setMapArt();mapSel=mapWarp.to}if(mapWarp.f>=20)mapWarp=null;return}
  tick++;if(mapAnim){if(++mapAnim.f>=10)mapAnim=null;return}
  const u=!!keys.up,d=!!keys.down,l=!!keys.left,r=!!keys.right;
  if(u&&!ME.u)mapMove(0,-1);if(d&&!ME.d)mapMove(0,1);if(l&&!ME.l)mapMove(-1,0);if(r&&!ME.r)mapMove(1,0);
  ME={u,d,l,r}}
function mapCursorPos(){const c=MAP[mapSel];if(!mapAnim)return c;
  const a=MAP[mapAnim.from],t=mapAnim.f/10;return {x:a.x+(c.x-a.x)*t,y:a.y+(c.y-a.y)*t}}
var WIN={src:null,cv:null,lights:[]};
function winSnowman(c,x,y,k){
  c.save();
  c.fillStyle='rgba(120,140,170,.35)';c.beginPath();c.ellipse(x,y+1,9*k,2.5*k,0,0,Math.PI*2);c.fill();
  c.fillStyle='#ffffff';c.strokeStyle='#7d93b3';c.lineWidth=1*k;
  c.beginPath();c.arc(x,y-6*k,6*k,0,Math.PI*2);c.fill();c.stroke();
  c.beginPath();c.arc(x,y-14*k,4.4*k,0,Math.PI*2);c.fill();c.stroke();
  c.beginPath();c.arc(x,y-20*k,3.4*k,0,Math.PI*2);c.fill();c.stroke();
  c.fillStyle='#222';c.beginPath();c.arc(x-1.4*k,y-21*k,0.7*k,0,Math.PI*2);c.arc(x+1.4*k,y-21*k,0.7*k,0,Math.PI*2);c.fill();
  c.fillStyle='#ff8a1f';c.beginPath();c.moveTo(x,y-19*k);c.lineTo(x+4*k,y-18*k);c.lineTo(x,y-17.5*k);c.fill();
  c.fillStyle='#c42030';c.fillRect(x-4*k,y-26*k,8*k,2.2*k);c.fillRect(x-2.6*k,y-31*k,5.2*k,5.4*k);
  c.restore();
}
/* お正月の飾り：鏡餅 */
function winKagami(c,x,y,k){
  c.save();
  c.fillStyle='rgba(120,140,170,.35)';c.beginPath();c.ellipse(x,y+1,10*k,2.6*k,0,0,Math.PI*2);c.fill();
  c.fillStyle='#fdfdf8';c.strokeStyle='#b9b2a2';c.lineWidth=1*k;
  c.beginPath();c.ellipse(x,y-4*k,10*k,4.5*k,0,0,Math.PI*2);c.fill();c.stroke();
  c.beginPath();c.ellipse(x,y-10*k,7.5*k,4*k,0,0,Math.PI*2);c.fill();c.stroke();
  c.fillStyle='#ffe9a8';c.beginPath();c.ellipse(x,y-16*k,4.6*k,3.2*k,0,0,Math.PI*2);c.fill();c.stroke();
  c.fillStyle='#ff9a2e';c.beginPath();c.arc(x,y-22*k,4.2*k,0,Math.PI*2);c.fill();
  c.strokeStyle='#c24a12';c.beginPath();c.moveTo(x,y-26*k);c.lineTo(x,y-22*k);c.stroke();
  c.fillStyle='#3f8f3a';c.beginPath();c.ellipse(x+2.5*k,y-25.5*k,2.6*k,1.3*k,-0.5,0,Math.PI*2);c.fill();
  c.restore();
}
/* お正月の飾り：ひな人形（男雛・女雛と台） */
function winHina(c,x,y,k){
  c.save();
  c.fillStyle='rgba(120,140,170,.35)';c.beginPath();c.ellipse(x,y+1,12*k,2.6*k,0,0,Math.PI*2);c.fill();
  c.fillStyle='#c42030';c.fillRect(x-12*k,y-3*k,24*k,3*k);
  c.fillStyle='#f2c230';c.fillRect(x-10*k,y-4*k,20*k,1.2*k);
  const doll=(dx,kimono,hat)=>{
    c.fillStyle=kimono;c.beginPath();c.moveTo(x+dx-4.5*k,y-4*k);c.lineTo(x+dx+4.5*k,y-4*k);c.lineTo(x+dx+3*k,y-14*k);c.lineTo(x+dx-3*k,y-14*k);c.closePath();c.fill();
    c.fillStyle='#fde3c4';c.beginPath();c.arc(x+dx,y-17*k,2.8*k,0,Math.PI*2);c.fill();
    c.fillStyle=hat;if(hat==='#111'){c.fillRect(x+dx-3.4*k,y-20.5*k,6.8*k,2*k)}else{c.beginPath();c.arc(x+dx,y-19.5*k,3*k,Math.PI,0);c.fill()}
  };
  doll(-4*k,'#3a4fa8','#111');
  doll(4.5*k,'#e8507a','#c42030');
  c.restore();
}
function winterMap(){
  if(WIN.cv&&WIN.src===MAP_IMG.src)return WIN.cv;
  const w=MAP_IMG.naturalWidth,h=MAP_IMG.naturalHeight;
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const c=cv.getContext('2d');c.drawImage(MAP_IMG,0,0);
  const id=c.getImageData(0,0,w,h),d=id.data;
  const greens=[],sands=[];
  for(let i=0;i<d.length;i+=4){
    const r=d[i],g=d[i+1],b=d[i+2];
    let t=0,tr=255,tg=255,tb=255;
    if(g>r+15&&g>b+15){t=0.94;tr=246;tg=250;tb=255;greens.push(i>>2)}
    else if(b>r+25&&b>g*0.9){t=0.45;tr=200;tg=230;tb=255}
    else if(r>170&&g>150&&b<170){t=0.96;tr=250;tg=252;tb=255;sands.push(i>>2)}
    else if(r>g&&r>b&&r<200){t=0.45;tr=232;tg=238;tb=248}
    if(t){d[i]=r+(tr-r)*t;d[i+1]=g+(tg-g)*t;d[i+2]=b+(tb-b)*t}
  }
  c.putImageData(id,0,0);
  // 雪だるま（砂地・雪の上に3体）
  const k=w/1024;
  const snowAt=[];
  for(let n=0;n<3&&sands.length;n++){const p=sands[(n*7919+sands.length/3)|0];snowAt.push(p);winSnowman(c,p%w,Math.floor(p/w),k)}
  // お正月の飾り（ひな人形・鏡餅）を所々に。互いに一定以上離して配置
  {const minD=200*k,picks=[],dk=k*1.5;
   const far=(px,py,list)=>list.every(q=>Math.hypot(px-q[0],py-q[1])>=minD);
   const taken=snowAt.map(p=>[p%w,Math.floor(p/w)]);
   for(let n=0;n<sands.length&&picks.length<9;n++){
     const p=sands[(n*7919+101)%sands.length],px=p%w,py=Math.floor(p/w);
     if(px<12*k||px>w-12*k||py<30*k||py>h-6*k)continue;
     if(!far(px,py,taken.concat(picks)))continue;
     picks.push([px,py]);
   }
   picks.forEach((q,i)=>{if(i%2===0)winHina(c,q[0],q[1],dk);else winKagami(c,q[0],q[1],dk)});
  }
  // 電飾（木の緑の部分にランダムに）
  const lights=[],cols=['#ff4d4d','#ffe14d','#4dff88','#4dd2ff','#ff7ad9'];
  for(let n=0;n<Math.min(260,greens.length);n++){const p=greens[(n*104729+17)%greens.length];lights.push({x:p%w,y:Math.floor(p/w),c:cols[n%cols.length],ph:n%3})}
  WIN.lights=lights;WIN.src=MAP_IMG.src;WIN.cv=cv;
  return cv;
}
function winterDecor(ox,oy,k){

  X.save();
  for(const L of WIN.lights){
    if(((tick>>5)+L.ph)%3===0)continue;
    const x=ox+L.x*k,y=oy+L.y*k;
    X.fillStyle=L.c;X.globalAlpha=0.9;X.fillRect(x-1,y-1,2,2);
    X.globalAlpha=0.25;X.fillRect(x-2.5,y-2.5,5,5);
  }
  // ふわふわ降る雪
  X.globalAlpha=0.82;X.fillStyle='#ffffff';
  for(let i=0;i<95;i++){
    const sx=((i*71+tick*(0.25+(i%3)*0.15))%VW+VW)%VW;
    const sy=((i*43+tick*(0.45+(i%4)*0.15))%VH+VH)%VH;
    const q=i%5===0?2.5:1.4;X.beginPath();X.arc(sx,sy,q,0,Math.PI*2);X.fill();
  }
  // 雪の結晶（六方向の枝を持つ結晶）
  function crystal(cx,cy,r,rot,alpha){
    X.save();X.translate(cx,cy);X.rotate(rot);X.globalAlpha=alpha;
    X.strokeStyle='#f7fdff';X.lineWidth=Math.max(1,r*.13);X.lineCap='round';
    for(let a=0;a<6;a++){
      X.save();X.rotate(a*Math.PI/3);X.beginPath();X.moveTo(0,0);X.lineTo(0,-r);
      X.moveTo(0,-r*.48);X.lineTo(-r*.23,-r*.7);X.moveTo(0,-r*.48);X.lineTo(r*.23,-r*.7);
      X.moveTo(0,-r*.78);X.lineTo(-r*.14,-r*.91);X.moveTo(0,-r*.78);X.lineTo(r*.14,-r*.91);X.stroke();X.restore();
    }
    X.fillStyle='#ffffff';X.beginPath();X.arc(0,0,Math.max(1,r*.12),0,Math.PI*2);X.fill();X.restore();
  }
  for(let i=0;i<18;i++){
    const sx=((i*113+tick*(0.12+(i%4)*0.045))%VW+VW)%VW;
    const sy=((i*67+tick*(0.28+(i%5)*0.07))%VH+VH)%VH;
    const r=3.5+(i%4)*1.25;
    crystal(sx,sy,r,tick*.008+i*.71,.72+(i%3)*.09);
  }
  X.restore();
}
let MAP_RANK_LAST=0,MAP_RANK_BUSY=false,MAP_RANK_READY=false;
function mapRankRows(){
  const w=wkKey(),best={};
  (RT.scores||[]).forEach(e=>{if(e.w===w)best[e.n]=e.p});
  const me=localStorage.getItem('shizuku_nick');
  if(me)best[me]=Math.max(+best[me]||0,+wkP()||0);
  return Object.keys(best).map(n=>({n:n,p:best[n]})).sort((a,b)=>b.p-a.p);
}
function mapRankPosition(){
  const me=localStorage.getItem('shizuku_nick');if(!me)return '--';
  const rows=mapRankRows(),i=rows.findIndex(r=>r.n===me);
  return i<0?'--':String(i+1);
}
function mapRankRefresh(){
  if(MAP_RANK_BUSY||Date.now()-MAP_RANK_LAST<30000)return;
  if(!GH_OWNER||!GH_REPO||!GH_ISSUE)return;
  MAP_RANK_BUSY=true;MAP_RANK_LAST=Date.now();
  const url='https://api.github.com/repos/'+GH_OWNER+'/'+GH_REPO+'/issues/'+GH_ISSUE+'/comments?per_page=100&page=1';
  ghFetch(url,{headers:{Accept:'application/vnd.github+json'}}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(arr=>{
    if(!Array.isArray(arr))return;
    const scores=[];
    arr.forEach(c=>{const m=(c.body||'').match(/^\[SCORE\]([\s\S]*)$/);if(!m)return;try{const o=JSON.parse(m[1]);if(o&&o.n&&o.w!=null)scores.push({n:o.n,w:o.w,p:+o.p||0,d:c.created_at})}catch(e){}});
    RT.scores=scores;MAP_RANK_READY=true;
  }).catch(()=>{}).finally(()=>{MAP_RANK_BUSY=false});
}

/* マップのキャラ：32bit時も16bit（各色5bit）に減色し、ドット絵のまま描く */
let MCH_CV=null,MCH_CX=null;
function drawMapChar16(spr,frame,flip,cx,cy){
  if(!MCH_CV){MCH_CV=document.createElement('canvas');MCH_CV.width=28;MCH_CV.height=35;MCH_CX=MCH_CV.getContext('2d',{willReadFrequently:true})}
  const g=MCH_CX;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,28,35);g.imageSmoothingEnabled=false;
  g.save();if(flip){g.translate(28,0);g.scale(-1,1)}
  g.drawImage(spr,frame*128,0,128,160,0,0,28,35);g.restore();
  const im=g.getImageData(0,0,28,35),d=new Uint32Array(im.data.buffer);
  for(let i=0;i<d.length;i++)d[i]=(d[i]&0xF8F8F8)|(d[i]&0xFF000000);
  g.putImageData(im,0,0);
  X.save();X.imageSmoothingEnabled=false;X.drawImage(MCH_CV,cx-14,cy-17.5,28,35);X.restore();
}
function drawMap(){X.fillStyle='#000';X.fillRect(0,0,VW,VH);
  const sc=Math.min(VW/MAP_W,VH/MAP_H),ox=(VW-MAP_W*sc)/2,oy=(VH-MAP_H*sc)/2;
  if(MAP_IMG.complete&&MAP_IMG.naturalWidth){const wc=winterMap();X.drawImage(wc,ox,oy,MAP_W*sc,MAP_H*sc);winterDecor(ox,oy,MAP_W*sc/wc.width)}
  const P=(x,y)=>[ox+x*sc,oy+y*sc];
  MAP.forEach((n)=>{if(n.n&&n.n>mapMax){const [x,y]=P(n.x,n.y),h=62*sc;
    X.fillStyle='rgba(20,20,40,.6)';X.fillRect(x-h,y-h,h*2,h*2);
    X.fillStyle='#fff';X.font='bold 10px monospace';X.textAlign='center';X.fillText('x',x,y+4)}});
  if(mapWarp){const a=mapWarp.f<10?mapWarp.f/10:(20-mapWarp.f)/10;X.fillStyle='rgba(0,0,0,'+a+')';X.fillRect(0,0,VW,VH)}
  const cp=mapCursorPos(),[cx,cy]=P(cp.x,cp.y);
  const dir=mapAnim?mapAnim.dir:'front',spr=MAP_CHAR[dir]||MAP_CHAR.front,frame=Math.floor(tick/5)%5;
  if(spr&&spr.complete&&spr.naturalWidth){const flip=dir==='side'&&mapAnim&&mapAnim.dx>0;
    if(DEPTH==='32'){drawMapChar16(spr,frame,flip,cx,cy)}  /* 32bitでもマップのキャラは16bit色・ドット表示で固定 */
    else{X.save();X.imageSmoothingEnabled=false;
    if(flip){X.translate(cx*2,0);X.scale(-1,1)}
    // 待機中は上下に揺らさず、少し大きめに表示
    X.globalAlpha=1;X.drawImage(spr,frame*128,0,128,160,cx-14,cy-17.5,28,35);X.restore()}}
  /* マップ下部ステータス：マップ1・2共通。ランキング順位も最新データで更新 */
  mapRankRefresh();
  X.fillStyle='rgba(0,0,0,.88)';X.fillRect(0,VH-40,VW,40);
  X.textAlign='center';X.font='bold 8px '+JF;
  const rankText=mapRankPosition();
  const statY=VH-25;
  txt('HP:'+hp,VW*.125,statY,'#fff');
  txt('POINT:'+score,VW*.375,statY,'#fff');
  txt('BATTERY:'+coins,VW*.625,statY,'#fff');
  txt('Ranking:'+rankText+'位',VW*.875,statY,'#ffd84a');
  X.font='bold 7px '+JF;
  txt(MAP[mapSel].n&&MAP[mapSel].n<=mapMax?'ジャンプ：けってい　↑↓←→：いどう':'線に沿って移動します',VW/2,VH-8,'#fff');
  X.textAlign='left';
  /* マップ画像の外側は左右とも必ず黒で塗り直す（片側だけ色が残るのを防止） */
  if(ox>0){
    X.fillStyle='#000';
    X.fillRect(0,0,Math.ceil(ox),VH);
    X.fillRect(Math.floor(ox+MAP_W*sc),0,VW-Math.floor(ox+MAP_W*sc),VH);
  }
}
/* === 3Dジオラマ風レンダリング（斜めカメラ透視押し出し＋落ち影） === */
const D3_ENABLED=true;function d3On(){return D3_ENABLED}
const D3_VP_X=0.5,D3_VP_Y=0.12;   // 消失点（少し上・中央の斜め見下ろし視点）
const D3_EXTRUDE=0.058;           // 奥行き押し出し量（大きいほど上面・側面が見える）
const D3_SX=8,D3_SY=12;           // 背景へ落ちる斜め影のオフセット

function d3BackPt(px,py){
  const vpx=VW*D3_VP_X,vpy=VH*D3_VP_Y;
  return [px+(vpx-px)*D3_EXTRUDE,py+(vpy-py)*D3_EXTRUDE];
}
function d3Palette(t,kind){
  const isTop=kind==='top';
  if(t==1){return isTop?'#f5faff':'#6e4e35'}
  if(t==12)return isTop?'#bfd2e8':'#344259';
  if(t==2||t==9||t==16||t==17||t==18)return isTop?'#f5bfa0':'#6b341c';
  if(t==3||t==4||t==10||t==13||t==14||t==15)return isTop?'#ffe28a':'#9c6012';
  if(t==6)return isTop?'#ddb892':'#573a20';
  if(t==11)return isTop?'#a9f7a9':'#1b612a';
  if(t==5)return isTop?'#78ee78':'#145c26';
  return isTop?'#dce6f2':'#445066';
}
function d3IsVis(t){return t===1||t===2||t===3||t===4||t===5||t===6||t===9||t===10||t===11||t===12||t===13||t===14||t===15||t===16||t===17||t===18}
function d3CastShadow(tx,ty,x,y){
  const t=M[ty][tx];if(!d3IsVis(t))return;
  if(t==5&&M[ty][tx-1]===5)return;
  const w=(t==5)?T*2:T;
  const rx=x+D3_SX,ry=y+D3_SY;
  X.fillStyle=stg===3?'rgba(3,7,20,.44)':'rgba(18,34,72,.30)';
  if(t==5){
    // 土管は角の丸い円柱シルエットで影を落とす
    const upOpen=!(ty>0&&M[ty-1][tx]);
    const px=upOpen?rx:rx+2,pw=upOpen?w:w-4;
    X.beginPath();
    rr(px,ry,pw,T,upOpen?3.5:2.5);
    X.fill();
    return;
  }
  X.beginPath();
  X.moveTo(x+w,y);
  X.lineTo(rx+w,ry);
  X.lineTo(rx+w,ry+T);
  X.lineTo(rx,ry+T);
  X.lineTo(x,y+T);
  X.closePath();
  X.fill();
}
function d3PipeExtrude(x,y,tx,ty){
  const upOpen=!(ty>0&&M[ty-1][tx]);
  const w=T*2;
  const pad=upOpen?0:2.2;
  const fx=x+pad,fw=w-pad*2;
  const [b0x,b0y]=d3BackPt(fx,y);
  const [b1x]=d3BackPt(fx+fw,y);
  const cx=fx+fw/2,bx=(b0x+b1x)/2;
  const d=Math.max(1.8,Math.min(5.2,y-b0y));
  const dx=(bx-cx)*0.45;
  // 奥行き側面は手前と同じ幅(fw)のまま滑らかに繋ぐ（上端は正面の口と噛み合うよう直線で接続）
  X.save();
  const bodyG=X.createLinearGradient(fx,0,fx+fw,0);
  bodyG.addColorStop(0,'#176b27');
  bodyG.addColorStop(.26,'#4ec955');
  bodyG.addColorStop(.52,'#2ca63a');
  bodyG.addColorStop(.82,'#135220');
  bodyG.addColorStop(1,'#0b3314');
  X.fillStyle=bodyG;
  const steps=Math.max(5,Math.round(d*2.5));
  for(let i=steps;i>=1;i--){
    const k=i/steps;
    const ox=dx*k,oy=-d*k;
    X.beginPath();
    rr(fx+ox,y+oy,fw,T,upOpen?2.0:1.6);
    X.fill();
  }
  X.restore();
}
function d3Extrude(t,x,y,tx,ty){
  if(!d3IsVis(t))return;
  if(t==5){if(M[ty][tx-1]!==5)d3PipeExtrude(x,y,tx,ty);return}
  const w=T;
  const upOpen=!(ty>0&&d3IsVis(M[ty-1][tx]));
  const lfOpen=!(tx>0&&d3IsVis(M[ty][tx-1]));
  const rtOpen=!(tx+1<W&&d3IsVis(M[ty][tx+1]));
  const [bx0,by0]=d3BackPt(x,y);
  const [bx1,by1]=d3BackPt(x+w,y);
  const [bx0b,by0b]=d3BackPt(x,y+T);
  const [bx1b,by1b]=d3BackPt(x+w,y+T);
  const vpx=VW*D3_VP_X;
  if(lfOpen&&x>vpx-w*0.2){
    X.fillStyle=d3Palette(t,'side');
    X.beginPath();
    X.moveTo(x,y);X.lineTo(bx0,by0);X.lineTo(bx0b,by0b);X.lineTo(x,y+T);
    X.closePath();X.fill();
    X.strokeStyle='rgba(0,0,0,.38)';X.lineWidth=.6;X.stroke();
  }
  if(rtOpen&&x+w<vpx+w*0.2){
    X.fillStyle=d3Palette(t,'side');
    X.beginPath();
    X.moveTo(x+w,y);X.lineTo(bx1,by1);X.lineTo(bx1b,by1b);X.lineTo(x+w,y+T);
    X.closePath();X.fill();
    X.strokeStyle='rgba(0,0,0,.38)';X.lineWidth=.6;X.stroke();
  }
  if(upOpen){
    X.fillStyle=d3Palette(t,'top');
    X.beginPath();
    X.moveTo(x,y);X.lineTo(bx0,by0);X.lineTo(bx1,by1);X.lineTo(x+w,y);
    X.closePath();X.fill();
    X.strokeStyle='rgba(0,0,0,.30)';X.lineWidth=.65;X.stroke();
    if(t==2||t==9||t==16||t==17||t==18){
      const [bmx,bmy]=d3BackPt(x+w/2,y);
      X.strokeStyle='rgba(90,40,18,.35)';X.lineWidth=.6;
      X.beginPath();X.moveTo(x+w/2,y);X.lineTo(bmx,bmy);X.stroke();
    }
    X.fillStyle='rgba(255,255,255,.42)';
    X.fillRect(x+.4,y-.7,w-.8,1);
  }
}
/* === キャラ・敵用の薄い3D厚み（ブロックより薄め：最大約2.1px） === */
let D3_SPR_CV=null,D3_SPR_X=null;
function d3ThinVec(screenX,screenY){
  const vx=VW*D3_VP_X-screenX,vy=VH*D3_VP_Y-screenY;
  const len=Math.hypot(vx,vy)||1;
  // ブロックの押し出しよりかなり薄く（全体で~1.9px）
  return [(vx/len)*0.64,(vy/len)*0.64];
}
function d3DrawCharDepth(fr,cx,by,f){
  if(!d3On())return;
  if(!D3_SPR_CV){D3_SPR_CV=document.createElement('canvas');D3_SPR_CV.width=SW;D3_SPR_CV.height=SH;D3_SPR_X=D3_SPR_CV.getContext('2d')}
  const t=D3_SPR_X;
  t.globalCompositeOperation='source-over';t.clearRect(0,0,SW,SH);
  t.drawImage(SP,fr*SW,0,SW,SH,0,0,SW,SH);
  t.globalCompositeOperation='source-atop';
  t.fillStyle=stg===3?'rgba(10,18,38,.78)':'rgba(26,42,74,.68)';
  t.fillRect(0,0,SW,SH);
  t.globalCompositeOperation='source-over';
  const [dx,dy]=d3ThinVec(cx,by-10);
  // 奥から手前へ3枚の薄い層を重ねて立体的な側面に
  for(let i=3;i>=1;i--){
    X.save();X.translate(cx+dx*i,by+dy*i);X.scale(f,1);
    X.globalAlpha=0.72-i*0.14;
    X.drawImage(D3_SPR_CV,-SW/AS/2,-SH/AS,SW/AS,SH/AS);
    X.restore();
  }
}
function d3DrawEnemyDepth(drawFn,e){
  if(!d3On()){drawFn(e);return}
  const ex=e.x-cam+8,ey=e.y+(e.h||14)/2;
  const [dx,dy]=d3ThinVec(ex,ey);
  // 敵はさらに控えめな2層の薄い厚み（filter明るさ調整で元の色味を活かす）
  X.save();
  try{X.filter='brightness(0.52) saturate(0.85)'}catch(err){}
  for(let i=2;i>=1;i--){
    X.save();
    X.translate(dx*i*1.15,dy*i*1.15);
    X.globalAlpha=0.68-i*0.16;
    drawFn(e);
    X.restore();
  }
  try{X.filter='none'}catch(err){}
  X.restore();
  drawFn(e);
}
function d3GroundY(cx,by){
  const tx=Math.floor(cx/T);
  if(tx<0||tx>=W)return null;
  for(let ty=Math.max(0,Math.floor(by/T));ty<H;ty++){
    if(d3IsVis(M[ty][tx]))return ty*T;
  }
  for(const bar of PL){
    if(cx>=bar.x&&cx<=bar.x+bar.w&&bar.y>=by-4)return bar.y;
  }
  return null;
}
function d3ContactShadow(cx,by,baseR){
  const gy=d3GroundY(cx,by);
  if(gy===null)return;
  const dist=Math.max(0,gy-by);
  if(dist>92)return;
  const k=Math.max(.34,1-dist/100);
  X.save();
  X.fillStyle=stg===3?`rgba(2,6,18,${(.48*k).toFixed(2)})`:`rgba(14,26,56,${(.36*k).toFixed(2)})`;
  X.beginPath();
  X.ellipse(cx-cam+1.6,gy-1.4,baseR*k,Math.max(1.5,baseR*.30*k),0,0,Math.PI*2);
  X.fill();
  X.restore();
}
function draw(){
  TXX.setTransform(1,0,0,1,0,0);TXX.clearRect(0,0,TXL.width,TXL.height);
  if(!ATL.complete||!SP.complete)return;
  X.setTransform(S,0,0,S,0,0);X.imageSmoothingEnabled=(DEPTH!=='8');
  if(st=='editor'){drawEditor();return}
  if(st=='map'){drawMap();return}
  if(st=='survey')return;
  if(st=='levels'){X.fillStyle='#82c8ff';X.fillRect(0,0,VW,VH);return}
  if(st=='slot'){X.fillStyle='#0a0a2c';X.fillRect(0,0,VW,VH);X.save();X.translate((VW-256)/2,0);drawSlot();X.restore();return}
  if(st=='card'){X.fillStyle='#000';X.fillRect(0,0,VW,VH);X.save();X.translate((VW-256)/2,0);X.font='bold 12px monospace';ctr('WORLD 1-'+stg,100,'#fff');/* CPU名・性能表示はカード画面では非表示 */X.restore();return}
  drawBG();
  drawLava();
  IT.forEach(it=>{if(it.em>0)drawItem(it)});
  FL.forEach(drawFl);
  for(const bar of PL){const x=bar.x-cam,y=bar.y; if(x+bar.w<-8||x>VW+8)continue;
    if(d3On()){
      const [b0x,b0y]=d3BackPt(x,y-1),[b1x,b1y]=d3BackPt(x+bar.w,y-1);
      X.save();
      X.fillStyle=stg===3?'rgba(3,7,20,.42)':'rgba(18,34,72,.28)';
      X.fillRect(x+D3_SX,y+D3_SY,bar.w,6);
      X.fillStyle='#a9f7a9';
      X.beginPath();X.moveTo(x,y-1);X.lineTo(b0x,b0y);X.lineTo(b1x,b1y);X.lineTo(x+bar.w,y-1);X.closePath();X.fill();
      X.strokeStyle='rgba(0,0,0,.3)';X.lineWidth=.6;X.stroke();
      X.restore();
    }
    X.save();X.lineCap='round';X.strokeStyle='#176b2d';X.lineWidth=7;X.beginPath();X.moveTo(x,y+2.5);X.lineTo(x+bar.w,y+2.5);X.stroke();
    X.strokeStyle='#55e477';X.lineWidth=4;X.beginPath();X.moveTo(x+1,y+1);X.lineTo(x+bar.w-1,y+1);X.stroke();
    X.strokeStyle='rgba(220,255,220,.8)';X.lineWidth=1;X.beginPath();X.moveTo(x+3,y-.4);X.lineTo(x+bar.w-3,y-.4);X.stroke();X.restore();
  }
  const c0=Math.floor(cam/T);
  if(d3On()){
    for(let ty=0;ty<H;ty++)for(let tx=c0-1;tx<=c0+NT+1&&tx<W;tx++){
      if(tx<0)continue;const t=M[ty][tx];if(!t)continue;
      const b=bu[ty*W+tx]||0;
      d3CastShadow(tx,ty,tx*T-cam,ty*T-(b?4-Math.abs(b-4):0));
    }
    const midTx=c0+Math.floor(NT/2);
    for(let ty=0;ty<H;ty++){
      for(let tx=Math.max(0,c0-1);tx<midTx&&tx<W;tx++){
        const t=M[ty][tx];if(!t)continue;
        const b=bu[ty*W+tx]||0;
        d3Extrude(t,tx*T-cam,ty*T-(b?4-Math.abs(b-4):0),tx,ty);
      }
      for(let tx=Math.min(W-1,c0+NT);tx>=midTx&&tx>=0;tx--){
        const t=M[ty][tx];if(!t)continue;
        const b=bu[ty*W+tx]||0;
        d3Extrude(t,tx*T-cam,ty*T-(b?4-Math.abs(b-4):0),tx,ty);
      }
    }
  }
  for(let ty=0;ty<H;ty++)for(let tx=c0;tx<=c0+NT&&tx<W;tx++){const t=M[ty][tx];if(!t)continue;
    const b=bu[ty*W+tx]||0;tile(t,tx*T-cam,ty*T-(b?4-Math.abs(b-4):0),tx,ty)}
  if(d3On()){
    if(st!='over'&&st!='respawn')d3ContactShadow(p.x+PW/2,p.y+p.h,9);
    E.forEach(e=>{if(!e.dead||e.t>0)d3ContactShadow(e.x+8,e.y+(e.h||14),7.5)});
    CN.forEach(c=>{if(!c.g)d3ContactShadow(c.x+2,c.y+12,4.2)});
    IT.forEach(it=>d3ContactShadow(it.x+8,it.y+16,6.5));
  }
  drawGate();
  IT.forEach(it=>{if(!(it.em>0))drawItem(it)});
  CN.forEach(c=>{if(c.g)return;drawBattery(c.x-cam-2.5,c.y+4,9,6)});
  E.forEach(e=>{if(!e.dead||e.t>0)drawE(e)});
  X.font='9px sans-serif';ES.forEach(s=>{if(s.k=='a')drawArrow(s);else if(s.k=='v')drawVirus(s.x-cam,s.y,4.6);else drawFire(s)});
  X.font='8px sans-serif';PS.forEach(s=>X.fillText('💧',s.x-cam-1,s.y+6));
  if(st!='over'&&st!='respawn')drawPlayer();if(st==='goal')cfDraw();
  X.font='bold 8px monospace';
  pops.forEach(q=>txt(q.s,q.x-cam,q.y,'#fff'));
  if(st!='title'){HUDW=false;const hy=DEPTH==='gbc'?24:0;const sx=VW<300?79:110,wx=VW<300?122:VW-116;
  X.save();rr(2,2,22,22,5);X.clip();X.drawImage(PLAYER_FACE,2,2,22,22);X.restore();drawBat4(cpu+1,DEPTH==='gbc'?36:8);
  if(DEPTH!=='gbc'){X.font='bold 8px '+JF;{const f=(tick>>3)&1,AL=[['パフォーマンス:異常に悪い😵‍💫',f?'#4de3ff':'#2f6bff'],['パフォーマンス:悪い😑','#4de3ff'],['パフォーマンス:好調🙂',f?'#ffd23c':'#ff9a2b'],['パフォーマンス:絶好調😀',f?'#ffe23b':'#ff3b3b']][cpu];txt(AL[0],27,31+hy,AL[1])}}
  if(DEPTH!=='gbc'){at('h'+cpu,3,33+hy);X.font='bold 7px monospace';txt(CPU[cpu],18,43+hy)}if(star>0)txt(Math.ceil(star/60)+'s',18+CPU[cpu].length*4.3+3,43+hy,'#ffd23c');
  if(DEPTH==='gbc'){X.font='12px monospace';X.textAlign='center';txt('SCORE',72,19);txt('WORLD',148,19);txt('TIME',216,19);
    txt(String(score).padStart(6,'0'),72,34);txt('1-'+stg,148,34);txt(String(Math.max(time,0)).padStart(3,'0'),216,34);
    X.textAlign='right';drawBattery(VW-68,44,14,9);txt('×'+String(coins).padStart(2,'0'),VW-2,51);X.textAlign='center';HUDW=false;}else{  X.font='bold 9px monospace';X.textAlign='center';
  txt('SCORE',sx,11);txt(String(score).padStart(6,'0'),sx,21);
  txt('WORLD',wx,11);txt('1-'+stg,wx,21);
  txt('TIME',VW-63,11);txt(String(Math.max(time,0)).padStart(3,'0'),VW-63,21);
  X.textAlign='left';drawBattery(VW-44,27,14,9);X.font='bold 12px monospace';txt('×'+String(coins).padStart(2,'0'),VW-26,35);HUDW=false;}}
  if(st!='play'&&st!='goal'){if(st!='title'){X.fillStyle='rgba(10,10,50,.6)';X.fillRect(0,0,VW,VH)}X.save();X.translate((VW-256)/2,0);
    if(st=='title'&&DM.fade>0){X.fillStyle='rgba(0,0,0,'+(DM.fade/24)+')';X.fillRect(-400,0,VW+800,VH)}
    if(st=='title'){
      /* === PSP XMB風ホーム画面 === */
      {
        const tNow=performance.now()*0.001;
        // 1) PSP特有のディープサファイアブルー半透明オーバーレイ（背後のデモがうっすら透ける）
        const bgG=X.createLinearGradient(-400,0,VW+400,VH);
        bgG.addColorStop(0,'rgba(7,32,86,.78)');
        bgG.addColorStop(0.5,'rgba(12,68,148,.66)');
        bgG.addColorStop(1,'rgba(5,20,58,.82)');
        X.fillStyle=bgG;
        X.fillRect(-400,-20,VW+800,VH+40);

        // 2) なめらかに揺れるPSP XMB風のシルクリボン（波）
        X.save();
        for(let w=0;w<3;w++){
          X.beginPath();
          const baseY=118+w*18;
          const amp=14+w*6;
          const spd=0.65+w*0.22;
          const freq=0.012-w*0.002;
          X.moveTo(-400,VH+40);
          for(let x=-400;x<=VW+400;x+=12){
            const y=baseY+Math.sin(x*freq+tNow*spd+w*1.7)*amp+Math.cos(x*freq*0.6-tNow*0.4+w)*8;
            X.lineTo(x,y);
          }
          X.lineTo(VW+400,VH+40);
          X.closePath();
          const wg=X.createLinearGradient(0,baseY-amp,0,VH);
          wg.addColorStop(0,w===0?'rgba(140,210,255,.16)':w===1?'rgba(255,255,255,.11)':'rgba(90,175,255,.09)');
          wg.addColorStop(1,'rgba(255,255,255,0)');
          X.fillStyle=wg;
          X.fill();
          // 波の上端の細い光ライン
          X.beginPath();
          for(let x=-400;x<=VW+400;x+=12){
            const y=baseY+Math.sin(x*freq+tNow*spd+w*1.7)*amp+Math.cos(x*freq*0.6-tNow*0.4+w)*8;
            if(x===-400)X.moveTo(x,y);else X.lineTo(x,y);
          }
          X.strokeStyle=w===0?'rgba(220,242,255,.28)':'rgba(255,255,255,.14)';
          X.lineWidth=1;
          X.stroke();
        }
        X.restore();

        // 3) PSP上部ステータスバー（日付・時計・バッテリーアイコン）
        const now=new Date();
        const hhmm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
        const mmdd=(now.getMonth()+1)+'/'+now.getDate();
        X.save();
        FONT_RAW=true;
        // 薄い区切りライン
        X.fillStyle='rgba(255,255,255,.16)';
        X.fillRect(10,24,236,1);
        // 左上：DEMOのWORLD詳細のみ表示（PSP風）
        X.textAlign='left';X.fillStyle='rgba(218,236,255,.92)';
        X.font='600 8px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
        X.fillText('WORLD 1-'+stg,12,17);
        // 右上：日付＋時計＋端末バッテリー情報
        const _batLv=DEV_BAT.ok?DEV_BAT.level:1;
        const _batPct=DEV_BAT.ok?Math.round(_batLv*100)+'%':'';
        X.textAlign='right';X.fillStyle='#ffffff';
        X.font='500 8px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
        X.fillText(mmdd+'  '+hhmm+(_batPct?'  '+_batPct:''),224,17);
        // ミニバッテリーアイコン（端末の電池残量・充電状態を反映）
        const _bCol=DEV_BAT.charging?'#4ade80':(_batLv<=0.2?'#f87171':'rgba(255,255,255,.92)');
        X.strokeStyle='rgba(255,255,255,.9)';X.lineWidth=1;
        X.strokeRect(228,10.5,14,7);
        X.fillStyle='rgba(255,255,255,.9)';X.fillRect(242.5,12.5,1.5,3);
        const _bW=Math.max(1,Math.round(10*_batLv));
        X.fillStyle=_bCol;X.fillRect(230,12,_bW,4);
        if(DEV_BAT.charging){
          const _chA=0.55+0.45*Math.sin(tNow*6);
          X.globalAlpha=_chA;X.fillStyle='#fef08a';
          X.fillRect(234,11.5,2,2.2);X.fillRect(233,13.5,3,1.2);X.fillRect(235,14.5,1.5,2);
          X.globalAlpha=1;
        }
        FONT_RAW=false;
        X.restore();

        // 4) 右側：タイトル・お正月Verピルバッジ・カウントダウン
        X.save();
        FONT_RAW=true;
        // お正月 Ver ピル
        X.fillStyle='rgba(232,32,42,.86)';
        rr(166,42,66,14,7);X.fill();
        X.strokeStyle='rgba(255,255,255,.5)';X.lineWidth=0.8;rr(166,42,66,14,7);X.stroke();
        X.font='700 8px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
        X.textAlign='center';X.fillStyle='#fff';
        X.fillText(window.__palcadeText?window.__palcadeText.t('seasonVer'):'お正月 Ver',199,52);

        // メインタイトル：Shizukuの冒険 ＋ 飛び出す3Dロゴ
        X.shadowColor='rgba(120,200,255,.55)';X.shadowBlur=8;
        X.textAlign='center';
        X.font='800 16px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
        X.fillStyle='#ffffff';
        X.fillText(window.__palcadeText?window.__palcadeText.t('titleLine1'):'Shizukuの',196,76);
        X.font='800 20px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
        X.fillText(window.__palcadeText?window.__palcadeText.t('titleLine2'):'冒険',196,96);
        X.shadowBlur=0;
        // 飛び出す3Dテキスト（多層押し出し＋浮遊ズーム＋光沢グラデーション）
        X.save();
        const _bob3d=Math.sin(tNow*2.6)*1.4;
        const _scl3d=1+0.055*Math.sin(tNow*3.1);
        const _tilt3d=Math.sin(tNow*1.9)*0.035;
        X.translate(196,114+_bob3d);
        X.rotate(_tilt3d);
        X.scale(_scl3d,_scl3d);
        X.font='900 21px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
        X.textAlign='center';
        X.textBaseline='middle';
        // 奥行きドロップシャドウ
        X.fillStyle='rgba(3,10,30,.58)';
        X.fillText('3D',5.5,6.0);
        // 押し出し層（奥→手前）
        const _dCols=['#1e1b4b','#312e81','#3730a3','#1d4ed8','#2563eb','#0284c7','#38bdf8'];
        for(let _li=0;_li<_dCols.length;_li++){
          const _off=(_dCols.length-_li)*0.68;
          X.fillStyle=_dCols[_li];
          X.fillText('3D',_off,_off*0.95);
        }
        // 前面メタリックグラデーション＋ハイライト縁
        const _g3d=X.createLinearGradient(-16,-11,16,11);
        _g3d.addColorStop(0,'#ffffff');
        _g3d.addColorStop(0.45,'#bae6fd');
        _g3d.addColorStop(0.75,'#fde047');
        _g3d.addColorStop(1,'#f472b6');
        X.shadowColor='rgba(125,211,252,.85)';X.shadowBlur=9;
        X.fillStyle=_g3d;
        X.fillText('3D',0,0);
        X.shadowBlur=0;
        X.lineWidth=0.9;
        X.strokeStyle='rgba(255,255,255,.92)';
        X.strokeText('3D',0,0);
        X.textBaseline='alphabetic';
        X.restore();

        // 細い区切りライン
        const lgLine=X.createLinearGradient(152,126,240,126);
        lgLine.addColorStop(0,'rgba(255,255,255,0)');
        lgLine.addColorStop(0.5,'rgba(255,255,255,.6)');
        lgLine.addColorStop(1,'rgba(255,255,255,0)');
        X.fillStyle=lgLine;X.fillRect(152,125,88,1);

        // お正月カウントダウン
        const tg=new Date(now.getFullYear()+1,0,1),ms=Math.max(0,tg-now);
        const dd=Math.floor(ms/86400000),hh=Math.floor(ms%86400000/3600000),mm=Math.floor(ms%3600000/60000),ss=Math.floor(ms%60000/1000);
        X.font='500 7px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
        X.fillStyle='rgba(205,230,255,.88)';
        X.fillText(window.__palcadeText?window.__palcadeText.t('countdownHead'):'お正月まであと',196,141);
        X.font='600 8px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
        X.fillStyle='#ffffff';
        X.fillText(window.__palcadeText?window.__palcadeText.t('countdownVal',{d:dd,h:hh,m:mm,s:ss}):(dd+'日 '+hh+'時間 '+mm+'分 '+ss+'秒'),196,154);

        FONT_RAW=false;
        X.restore();

        // 5) 左側：PSP XMB 縦クロスバーメニュー
        X.save();
        FONT_RAW=true;
        const L=TITEMS.length,cur=TN.scroll,base=118,sp=22,k0=Math.floor(cur/L)*L;
        // フォーカス行の横ガラスバー
        const pulse=0.16+0.05*Math.sin(tNow*3.2);
        const barG=X.createLinearGradient(8,base-11,148,base-11);
        barG.addColorStop(0,'rgba(255,255,255,'+(pulse+0.12).toFixed(3)+')');
        barG.addColorStop(0.85,'rgba(180,224,255,'+pulse.toFixed(3)+')');
        barG.addColorStop(1,'rgba(255,255,255,0)');
        X.fillStyle=barG;
        rr(6,base-11,142,20,6);X.fill();
        X.strokeStyle='rgba(255,255,255,.32)';X.lineWidth=0.8;
        rr(6,base-11,142,20,6);X.stroke();

        // XMB用のシンプルな白ラインアイコン（項目別）
        const drawXmbIcon=(idx,cx,cy,al,sel)=>{
          X.save();X.translate(cx,cy);X.globalAlpha=al;
          X.strokeStyle=sel?'#ffffff':'#cfe4ff';X.fillStyle=sel?'#ffffff':'#cfe4ff';
          X.lineWidth=sel?1.35:1;
          if(idx===0){ // GAME START (コントローラー風▷)
            X.beginPath();X.moveTo(-3,-4);X.lineTo(4,0);X.lineTo(-3,4);X.closePath();X.fill();
          }else if(idx===1){ // AIステージ作成 (スパークル)
            X.beginPath();X.moveTo(0,-5);X.lineTo(1.5,-1.5);X.lineTo(5,0);X.lineTo(1.5,1.5);X.lineTo(0,5);X.lineTo(-1.5,1.5);X.lineTo(-5,0);X.lineTo(-1.5,-1.5);X.closePath();X.fill();
          }else if(idx===2){ // MAKE A GAME (ペン/四角)
            X.strokeRect(-4,-4,8,8);X.fillRect(-1.5,-1.5,3,3);
          }else if(idx===3){ // THE GAME I MADE (フォルダ)
            X.beginPath();X.moveTo(-4,-3);X.lineTo(-1,-3);X.lineTo(0,-1.5);X.lineTo(4,-1.5);X.lineTo(4,3.5);X.lineTo(-4,3.5);X.closePath();X.stroke();
          }else if(idx===4){ // ランキング (棒グラフ)
            X.fillRect(-4,0,2,4);X.fillRect(-1,-3.5,2,7.5);X.fillRect(2,-1.5,2,5.5);
          }else if(idx===5){ // 実績 (星)
            X.beginPath();X.arc(0,-1,3,0,Math.PI*2);X.stroke();X.fillRect(-2,2.5,4,1.5);
          }else{ // SETTING (ギア風)
            X.beginPath();X.arc(0,0,3.2,0,Math.PI*2);X.stroke();X.beginPath();X.arc(0,0,1.1,0,Math.PI*2);X.fill();
          }
          X.restore();
        };

        for(let i=0;i<L;i++)for(const off of [k0-L,k0,k0+L,k0+2*L]){
          const u=i+off,d=Math.abs(u-cur);if(d>2.8)continue;
          const y=base+(u-cur)*sp;
          const al=d<=1?1-0.55*d:Math.max(0.14,0.45-0.25*(d-1));
          const isSel=i===TN.sel&&d<0.5;
          drawXmbIcon(i,21,y-1,al,isSel);
          X.globalAlpha=al;
          X.textAlign='left';
          if(isSel){
            X.shadowColor='rgba(255,255,255,.65)';X.shadowBlur=7;
            X.font='700 9.5px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
            X.fillStyle='#ffffff';
          }else{
            X.shadowBlur=0;
            X.font='500 8px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
            X.fillStyle='#dbeafe';
          }
          X.fillText(TITEMS[i],33,y+2.5);
          X.shadowBlur=0;
        }
        X.globalAlpha=1;
        FONT_RAW=false;
        X.restore();

        // 5.5) 評価・更新日時（PSP XMB風ガラスピル：タップで評価投稿・一覧）
        {
          X.save();
          FONT_RAW=true;
          const _rx=150,_ry=156,_rw=96,_rh=24;
          const _rg=X.createLinearGradient(_rx,_ry,_rx+_rw,_ry+_rh);
          _rg.addColorStop(0,'rgba(255,255,255,.16)');
          _rg.addColorStop(1,'rgba(120,180,255,.07)');
          X.fillStyle=_rg;rr(_rx,_ry,_rw,_rh,6);X.fill();
          X.strokeStyle='rgba(255,255,255,.28)';X.lineWidth=0.75;rr(_rx,_ry,_rw,_rh,6);X.stroke();
          X.textAlign='center';
          const _rcx=_rx+_rw/2;
          if(!RT.state||RT.state==='conn'||RT.state==='calc'){
            X.globalAlpha=0.72+0.28*Math.sin(tNow*5);
            X.font='600 6.8px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
            X.fillStyle='#dbeafe';
            X.fillText((RT.state==='calc'?'平均を計算中':'★ 評価を受信中')+rtDots(),_rcx,_ry+14.5);
            X.globalAlpha=1;
          }else if(RT.state==='ok'){
            X.shadowColor='rgba(255,216,74,.4)';X.shadowBlur=4;
            X.font='700 8px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
            X.fillStyle='#ffe27a';
            X.fillText('★ '+RT.avg+' ('+RT.count+')',_rcx,_ry+11);
            X.shadowBlur=0;
            X.font='500 5.5px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
            X.fillStyle='rgba(218,236,255,.88)';
            X.fillText('更新 '+RT.at,_rcx,_ry+19.5);
          }else if(RT.state==='none'){
            X.font='600 6.6px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
            X.fillStyle='rgba(218,236,255,.88)';
            X.fillText('★ 評価を書く',_rcx,_ry+14.5);
          }else{
            X.font='500 6.4px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
            X.fillStyle='rgba(252,165,165,.92)';
            X.fillText('★ 評価（再タップ）',_rcx,_ry+14.5);
          }

          // 5.6) ゲーム内コメント（評価の下のガラスピル）
          const _cy=183,_ch=18;
          const _cg=X.createLinearGradient(_rx,_cy,_rx+_rw,_cy+_ch);
          _cg.addColorStop(0,'rgba(168,199,250,.16)');
          _cg.addColorStop(1,'rgba(155,114,203,.12)');
          X.fillStyle=_cg;rr(_rx,_cy,_rw,_ch,6);X.fill();
          X.strokeStyle='rgba(168,199,250,.38)';X.lineWidth=0.75;rr(_rx,_cy,_rw,_ch,6);X.stroke();
          X.font='600 7px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
          X.fillStyle='#e8f1ff';
          X.fillText('ゲーム内コメント',_rcx,_cy+11.5);

          FONT_RAW=false;
          X.restore();
        }

        // 6) 下部操作ガイド＋バージョン表記
        X.save();
        FONT_RAW=true;
        X.fillStyle='rgba(255,255,255,.14)';X.fillRect(10,204,236,1);
        X.font='500 7px system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif';
        X.textAlign='left';X.fillStyle='rgba(220,238,255,.8)';
        X.fillText(window.__palcadeText?window.__palcadeText.t('xmbGuide'):'↑↓ えらぶ   Enter / ◯ けってい',12,216);
        X.textAlign='right';X.fillStyle='rgba(220,238,255,.72)';
        X.fillText(VER,244,216);
        FONT_RAW=false;
        X.restore();
      }
      X.restore();X.save();X.translate(Math.max(0,(VW-256)/2),0);
      X.textAlign='left'}
    else if(st=='respawn'){/* しずく（全身）＋残機、下に1.5秒のゲージ */
      const RW=RESP_IMG.width,RH=RESP_IMG.height,dh=96,dw=dh*RW/RH,t=DEV_INF?'×∞':'×'+lives,prog=Math.min(1,rsp/90);
      X.font='bold 22px monospace';X.textAlign='left';const tw=X.measureText(t).width,gap=6,x0=VW/2-(dw+gap+tw)/2,cy=VH/2-22;
      X.drawImage(RESP_IMG,0,0,RW,RH,x0,cy-dh/2,dw,dh);txt(t,x0+dw+gap,cy+8,'#fff');
      const bw=120,bx=VW/2-bw/2,by=VH/2+46,bh=9;
      X.fillStyle='#10163a';rr(bx-2,by-2,bw+4,bh+4,4);X.fill();
      X.fillStyle='#1b2550';rr(bx,by,bw,bh,3);X.fill();
      if(prog>0){X.fillStyle=lg(0,by,0,by+bh,'#9be2ff','#1f6fe0');rr(bx+1,by+1,Math.max(3,(bw-2)*prog),bh-2,2.5);X.fill()}
    }

    else if(st=='over'){X.font='bold 16px monospace';ctr('GAME OVER',110,'#ff6b6b')}
    else{X.font='bold 16px monospace';ctr('STAGE CLEAR!',100,'#ffd23c');X.font='bold 8px monospace';ctr('SCORE '+String(score).padStart(6,'0'),120);if((tick>>5)&1)ctr('PRESS ENTER / TAP → CPU SLOT',160)}X.restore()}
}
let last=0,acc=0;
let DEPTH='16',FONT_SEL='normal';
let FONT_RAW=false; /* true のとき文字フォントの設定を上書きしない（タイトル用） */
/* 文字フォント：ブラウン管風=x12y20 ScanLine / 8bit=x10y12 DonguriDuel / 通常=x8y12 TheStrongGamer（日本語は DotGothic16 で補う） */
{const fd=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'font');
Object.defineProperty(CanvasRenderingContext2D.prototype,'font',{configurable:true,get(){return fd.get.call(this)},
  set(v){if(FONT_RAW){fd.set.call(this,v);return}const fam=DEPTH==='gbc'?'FontGBC':FONT_SEL==='crt'?'FontCRT':FONT_SEL==='8bit'?'DonguriDuel':'FontNormal';v=String(v).replace(/(\d+(?:\.\d+)?px)\s+.*$/,(_,s)=>s+' "'+fam+'","DotGothic16",monospace');fd.set.call(this,v)}})}
/* ブラウン管の歪み：WebGLで元の画面を樽型に歪めて描き直す（使えない環境ではCSSの見え方のまま） */
const TXL=document.getElementById('txl'),TXX=TXL.getContext('2d');
/* 8/16bitでは、文字（タイトル・HUD・すべての文字）は画面フィルターの対象外。文字レイヤーに描く */
{const _ft=CanvasRenderingContext2D.prototype.fillText,_st=CanvasRenderingContext2D.prototype.strokeText;
 const syncTX=()=>{TXX.setTransform(X.getTransform());TXX.font=X.font;TXX.textAlign=X.textAlign;TXX.textBaseline=X.textBaseline;TXX.fillStyle=X.fillStyle;TXX.strokeStyle=X.strokeStyle;TXX.lineWidth=X.lineWidth;TXX.lineJoin=X.lineJoin;TXX.globalAlpha=X.globalAlpha};
 CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...r){if(this===X&&DEPTH==='16'){syncTX();return _ft.call(TXX,t,x,y,...r)}return _ft.call(this,t,x,y,...r)};
 CanvasRenderingContext2D.prototype.strokeText=function(t,x,y,...r){if(this===X&&DEPTH==='16'){syncTX();return _st.call(TXX,t,x,y,...r)}return _st.call(this,t,x,y,...r)};
}
let CRT_T=null,CRT_GL=null,CRT_TEX=null,CRT_PROG=null,CRT_ON=false,CRT_MODE=null;
function crtInit(){if(CRT_GL!==null)return;CRT_GL=false;
  const G=document.createElement('canvas');G.id='crt-gl';G.width=C.width;G.height=C.height;
  const gl=G.getContext('webgl',{premultipliedAlpha:false,antialias:false});if(!gl)return;
  const vs='attribute vec2 p;varying vec2 uv;void main(){uv=p*0.5+0.5;uv.y=1.0-uv.y;gl_Position=vec4(p,0.0,1.0);}';
  const fs=`precision mediump float;varying vec2 uv;uniform sampler2D tex;uniform vec2 res;uniform float mode;uniform float t;
  vec2 bar(vec2 p){vec2 c=p-0.5;float r2=dot(c,c);c*=1.0+0.16*r2;return c+0.5;}
  void main(){
    if(mode>0.5){vec3 pc=texture2D(tex,uv).rgb;float gx=mod(gl_FragCoord.x,4.0),gy=mod(gl_FragCoord.y,4.0);
      float ed=(gx<1.0||gy<1.0)?0.42:1.0;gl_FragColor=vec4(pc*ed,1.0);return;}
    vec2 q=bar(uv);
    float bd=uv.y-fract(t*0.07);bd-=floor(bd+0.5);
    float bw=1.0-smoothstep(0.12,0.28,abs(bd));
    q.x+=0.0005*sin(uv.y*260.0+t*40.0)+0.0004*sin(uv.y*37.0-t*9.0)+bw*0.0008*sin(uv.y*260.0+t*40.0);
    if(q.x<0.0||q.x>1.0||q.y<0.0||q.y>1.0){gl_FragColor=vec4(0.0,0.0,0.0,1.0);return;}
    float e=0.0009+0.0035*bw;vec3 col=vec3(texture2D(tex,vec2(q.x+e,q.y)).r,texture2D(tex,q).g,texture2D(tex,vec2(q.x-e,q.y)).b);
    float sc=0.5+0.5*sin(q.y*res.y*3.14159265*2.0/3.0);col*=mix(0.5,1.0,sc);col*=1.0-0.58*bw+0.10*exp(-pow((bd-0.27)/0.05,2.0));
    float v=length((uv-0.5)*vec2(1.0,1.0));col*=smoothstep(0.85,0.35,v*1.05);
    gl_FragColor=vec4(col,1.0);}`;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return gl.getShaderParameter(o,gl.COMPILE_STATUS)?o:null};
  const a=sh(gl.VERTEX_SHADER,vs),b=sh(gl.FRAGMENT_SHADER,fs);if(!a||!b)return;
  const pr=gl.createProgram();gl.attachShader(pr,a);gl.attachShader(pr,b);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
  gl.useProgram(pr);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.uniform1i(gl.getUniformLocation(pr,'tex'),0);gl.uniform2f(gl.getUniformLocation(pr,'res'),G.width,G.height);
  C.parentNode.appendChild(G);
  CRT_MODE=gl.getUniformLocation(pr,'mode');CRT_T=gl.getUniformLocation(pr,'t');CRT_GL=gl;CRT_TEX=tex;CRT_PROG=pr;}
let CRT_MIX=null;
/* ブラウン管フィルター中は、文字レイヤー(#txl)も画面と同じ歪みに乗せる（別レイヤーのままだと文字だけ平らに浮いて見えるため） */
function crtDraw(){const gl=CRT_GL;gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
  let src=C;
  if(document.body.dataset.txl==='on'&&document.body.dataset.filter==='crt'){
    if(!CRT_MIX)CRT_MIX=document.createElement('canvas');
    if(CRT_MIX.width!==C.width||CRT_MIX.height!==C.height){CRT_MIX.width=C.width;CRT_MIX.height=C.height}
    const m=CRT_MIX.getContext('2d');m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,C.width,C.height);
    m.drawImage(C,0,0);m.drawImage(TXL,0,0,C.width,C.height);src=CRT_MIX}
  gl.bindTexture(gl.TEXTURE_2D,CRT_TEX);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
  gl.uniform1f(CRT_T,performance.now()/1000);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
let FILTER_USER='normal';
/* 画面フィルター：8bitはNES解像度＋ドット表示、16bitはSFC解像度（ドットなし）、32bitは利用者の選択 */
function setFilter(v,save){FILTER_USER=v==='crt'?'crt':v==='pixel'?'pixel':'normal';applyFilter(save)}
function applyFilter(save){const dotLow=DEPTH==='8'||DEPTH==='16'||DEPTH==='gbc';const f=FILTER_USER;document.body.dataset.filter=f;
  if(f!=='normal'&&!(dotLow&&f==='pixel')){crtInit();CRT_ON=!!CRT_GL;if(CRT_ON){CRT_GL.useProgram(CRT_PROG);CRT_GL.uniform1f(CRT_MODE,f==='pixel'?1:0)}}else CRT_ON=false;document.body.dataset.crtgl=CRT_ON?'on':'off';
  document.querySelectorAll('[data-g=filter] button').forEach(b=>{b.classList.toggle('sel',b.dataset.x===FILTER_USER);b.disabled=false});
  if(save){try{localStorage.setItem('shizuku_filter',FILTER_USER)}catch(e){}}}
let FONT_USER='normal';
function setFont(v,save){if(DEPTH==='gbc'){applyFont(false);return}FONT_USER=v==='crt'?'crt':v==='8bit'?'8bit':'normal';applyFont(save)}
/* 8bitのときはフォントを「通常」に固定（フォント選択は無効）。32/16bitでは利用者の選択 */
function applyFont(save){FONT_SEL=DEPTH==='gbc'?'normal':FONT_USER;document.body.dataset.font=FONT_SEL;
  document.querySelectorAll('[data-g=font] button').forEach(b=>{b.classList.toggle('sel',b.dataset.f===FONT_USER);b.disabled=DEPTH==='gbc'});
  if(save){try{localStorage.setItem('shizuku_font',FONT_USER)}catch(e){}}}
/* 8bit（ファミコン風）：解像度256x224、NESの色（54色）に置き換え。文字は白＋暗い縁の2色になるよう割り当て */
const NES_PAL=[0x545454,0x001e74,0x081090,0x300088,0x440064,0x5c0030,0x540400,0x3c1800,0x202a00,0x083a00,0x004000,0x003c00,0x00323c,0x000000,0x000000,0x000000,
0x989698,0x084cc4,0x3032ec,0x5c1ee4,0x8814b0,0xa01464,0x982220,0x784400,0x545a00,0x287200,0x087c00,0x007628,0x006678,0x000000,0x000000,0x000000,
0xeceeec,0x4c9aec,0x787cec,0xb062ec,0xe454ec,0xec58b4,0xec6a64,0xd48820,0xa0aa00,0x74c400,0x4cd020,0x38cc6c,0x38b4cc,0x3c3c3c,0x000000,0x000000,
0xeceeec,0xa8ccec,0xbcbcec,0xd4b2ec,0xeca6ec,0xeca6d4,0xecb4b0,0xe4c490,0xccd278,0xb4de78,0xa8e290,0x98e2b4,0xa0d6e4,0xa0a2a0,0x000000,0x000000];
const NES_RGB=NES_PAL.map(c=>[(c>>16)&255,(c>>8)&255,c&255]);
const NES_OUT=new Uint32Array(64);NES_PAL.forEach((c,i)=>{NES_OUT[i]=0xFF000000|((c&255)<<16)|(((c>>8)&255)<<8)|((c>>16)&255)});
const NES_CACHE=new Int16Array(32768).fill(-1);
function nesIndex(key){let c=NES_CACHE[key];if(c>=0)return c;
  const r=((key>>10)&31)*8+4,g=((key>>5)&31)*8+4,b=(key&31)*8+4;let best=0,bd=1e9;
  for(let i=0;i<64;i++){const p=NES_RGB[i],dr=p[0]-r,dg=p[1]-g,db=p[2]-b,dd=dr*dr*3+dg*dg*4+db*db*2;if(dd<bd){bd=dd;best=i}}
  NES_CACHE[key]=best;return best}
let NES_CV=null,NES_CX=null;
function nesRender(){if(!NES_CV){NES_CV=document.createElement('canvas');NES_CV.width=256;NES_CV.height=224;NES_CX=NES_CV.getContext('2d',{willReadFrequently:true})}
  X.save();X.setTransform(1,0,0,1,0,0);
  if(NES_CV.width!==VW)NES_CV.width=VW;NES_CX.imageSmoothingEnabled=true;NES_CX.drawImage(C,0,0,VW,224);
  const im=NES_CX.getImageData(0,0,VW,224),d=new Uint32Array(im.data.buffer);
  for(let i=0;i<d.length;i++){const v=d[i];const key=((v&0xF8)<<7)|((v>>8&0xF8)<<2)|((v>>16)&0xF8)>>3;d[i]=(v&0xFF000000)?NES_OUT[nesIndex(key)]:0}
  NES_CX.putImageData(im,0,0);
  X.imageSmoothingEnabled=false;X.drawImage(NES_CV,0,0,C.width,C.height);X.restore()}
/* SFC：解像度256x224・15bit色に落としてから拡大（SFC本体の見え方） */
let SFC_CV=null,SFC_CX=null;
function sfcRender(){if(!SFC_CV){SFC_CV=document.createElement('canvas');SFC_CV.width=256;SFC_CV.height=224;SFC_CX=SFC_CV.getContext('2d',{willReadFrequently:true})}
  X.save();X.setTransform(1,0,0,1,0,0);
  if(SFC_CV.width!==VW)SFC_CV.width=VW;SFC_CX.imageSmoothingEnabled=true;SFC_CX.drawImage(C,0,0,VW,224);
  const im=SFC_CX.getImageData(0,0,VW,224),d=new Uint32Array(im.data.buffer);
  for(let i=0;i<d.length;i++){d[i]=(d[i]&0xF8F8F8)|(d[i]&0xFF000000)}
  SFC_CX.putImageData(im,0,0);
  X.imageSmoothingEnabled=false;X.drawImage(SFC_CV,0,0,C.width,C.height);X.restore()}
/* GBC風（ゲームボーイカラー）：解像度160x144に縮小し、各色をGBCの5bit色に減色してGBC液晶の色味に寄せる。絵柄や配置は変えない */
/* GBC用ドットフォント：ゲームボーイと同じ7x8ドットの字形（1ドット＝GBCの1ドット）。ASCII 32〜126と「×」。1文字12行×8bit（上位7bitを使用） */
const GBC_FONT_HEX='00000000000000000000000000001818181818000018000000006c6c4800000000000000000000006cfe6c6cfe6c0000000000107ed07c16fc10000000000000e6acf83e6ace0000000000386c6c70dacc760000000030302000000000000000000000183030303030180000000000301818181818300000000000185a3c3c5a180000000000000018187e18180000000000000000000030306000000000000000003c000000000000000000000000006060000000000000060c183060c0000000007cc6cedef6e6c67c00000000183818181818183c000000007cc6c60c183060fe000000007cc6061c06c6c67c000000000c1c3c6cccccfe0c00000000fec0c0fc06c6c67c000000007cc6c0fcc6c6c67c00000000fec6060c18303030000000007cc6c67cc6c6c67c000000007cc6c67e06c6c67c00000000001818000018180000000000001818000018183000000000000c18306030180c000000000000003c003c000000000000006030180c183060000000007cc6c60c1830003000000000007cc6baaabec07c000000007cc6c6fec6c6c6c600000000fcc6c6fcc6c6c6fc000000007cc6c6c0c0c6c67c00000000fcc6c6c6c6c6c6fc00000000fec0c0fcc0c0c0fe00000000fec0c0f8c0c0c0c0000000007ec0c0cec6c6c67e00000000c6c6c6fec6c6c6c6000000003c1818181818183c0000000006060606c6c6c67c00000000c6ccd8f0f0d8ccc600000000c0c0c0c0c0c0c0fe00000000c6eefed6c6c6c6c600000000c6e6f6decec6c6c6000000007cc6c6c6c6c6c67c00000000fcc6c6fcc0c0c0c0000000007cc6c6c6f6decc7e00000000fcc6c6fcd8ccc6c6000000007cc6c07c06c6c67c00000000ff1818181818181800000000c6c6c6c6c6c6c67c00000000c6c6c6c6c66c381000000000c6c6c6d6feeec68200000000c6c66c38386cc6c600000000c6c6c66c383060c000000000fe060c183060c0fe000000000038303030303038000000000000c06030180c060000000000381818181818380000000010386c000000000000000000000000000000007e00000000603000000000000000000000000000fc067ec67e00000000c0c0c0fcc6c6c6fc000000000000007cc6c0c67c000000000606067ec6c6c67e000000000000007cc6fec07e000000001c3030fe30303030000000000000007ec67e067c00000000c0c0c0fcc6c6c6c60000000018180018181818180000000018180018181818f000000000c0c0c0c6ccf8ccc600000000381818181818181c00000000000000c6eefed6c600000000000000fcc6c6c6c6000000000000007cc6c6c67c00000000000000fcc6c6fcc0000000000000007ec6c67e0600000000000000fcc6c6c0c0000000000000007ec07c06fc00000000303030fe3030301e00000000000000c6c6c6c67e00000000000000c6c66c381000000000000000c6d6feeec600000000000000c66c386cc600000000000000c6c67e067c00000000000000fe183060fe00000000001830306030301800000000181818181818181800000000003018180c18183000000000367cd80000000000000000000000663c183c66000000';
const GBC_TXT=[];
function gbcGlyphIdx(ch){const c=ch.charCodeAt(0);const i=c===0xD7?95:(c>=32&&c<=126?c-32:-1);return i}
function gbcQueue(s,x,y,c,al){const t=X.getTransform();
  GBC_TXT.push({s:String(s),px:(t.a*x+t.e)*160/C.width,py:(t.d*y+t.f)*144/C.height,c,al:al||X.textAlign})}
/* 文字はゲーム画面と同じ160x144の上に直接描き、そのあと同じ色フィルターをかける。ドット絵の字形は1ドット単位で描く */
function gbcDrawText(){const g=GBC_CX;g.save();g.textBaseline='alphabetic';g.font='8px DotGothic16,monospace';
  for(const q of GBC_TXT){const chars=[...q.s];let w=0;const ws=chars.map(ch=>{const i=gbcGlyphIdx(ch);if(i>=0)return 8;return Math.round(g.measureText(ch).width)});ws.forEach(v=>w+=v);
    let x=Math.round(q.al==='center'?q.px-w/2:q.al==='right'?q.px-w:q.px);const y=Math.round(q.py);
    for(const pass of [0,1]){ /* 0=縁の暗い色、1=文字色 */
      if(pass===0){g.fillStyle='#10163a'}else{g.fillStyle=q.c}
      const ox=pass===0?[[-1,0],[1,0],[0,-1],[0,1]]:[[0,0]];
      for(const [dx,dy] of ox){let cx=x;chars.forEach((ch,k)=>{const i=gbcGlyphIdx(ch);
        if(i>=0){const off=i*24;g.beginPath();
          for(let r=0;r<12;r++){const b=parseInt(GBC_FONT_HEX.slice(off+r*2,off+r*2+2),16);if(!b)continue;
            for(let xx=0;xx<7;xx++)if((b>>(7-xx))&1)g.rect(cx+xx+dx,y-10+r+dy,1,1)}
          g.fill()}
        else{g.font='8px DotGothic16,monospace';g.fillText(ch,cx+dx,y+dy);}
        cx+=ws[k]})}
    }}
  GBC_TXT.length=0;g.restore()}
let GBC_CV=null,GBC_CX=null;
function gbcRender(){if(!GBC_CV){GBC_CV=document.createElement('canvas');GBC_CV.width=160;GBC_CV.height=144;GBC_CX=GBC_CV.getContext('2d',{willReadFrequently:true})}
  X.save();X.setTransform(1,0,0,1,0,0);
  GBC_CX.imageSmoothingEnabled=true;GBC_CX.drawImage(C,0,0,C.width,C.height,0,0,160,144);
  gbcDrawText();
  const im=GBC_CX.getImageData(0,0,160,144),d=new Uint32Array(im.data.buffer);
  for(let i=0;i<d.length;i++){const v=d[i];const r=(v&255)>>3,g=(v>>8&255)>>3,b=(v>>16&255)>>3;
    const R=(r*26+g*4+b*2)>>2,G=(g*24+b*8)>>2,B=(r*6+g*4+b*22)>>2;
    d[i]=0xFF000000|(B<<16)|(G<<8)|R}
  GBC_CX.putImageData(im,0,0);
  X.imageSmoothingEnabled=false;X.drawImage(GBC_CV,0,0,C.width,C.height);X.restore()}
/* 16bit：各色を5bit（32,768色）に減色。絵柄や配置は変えない */
function quantize16(){const w=C.width,h=C.height,im=X.getImageData(0,0,w,h),d=new Uint32Array(im.data.buffer);
  for(let i=0;i<d.length;i++){const v=d[i];d[i]=(v&0xF8F8F8)|(v&0xFF000000)}X.putImageData(im,0,0)}
function loop(t){fitLow();acc+=Math.min(50,t-last);last=t;while(acc>=16.67){if(!setOpen&&st!=='editor'&&st!=='levels')upd();acc-=16.67}draw();if(!document.body.dataset.mvedit)mvApply();
  document.body.dataset.testplay=(CUR_LV&&RET==='editor')?'1':'0';{const ab=document.getElementById('ai-bar');if(ab)ab.style.display=(CUR_LV&&RET==='ai')?'flex':'none'}
  {const scr=st==='start'?'start':st==='title'?'title':st==='editor'?'editor':st==='levels'?'levels':'play';if(document.body.dataset.screen!==scr)document.body.dataset.screen=scr}if(DEPTH==='gbc'){try{gbcRender()}catch(e){GBC_TXT.length=0;console.error(e)}}else if(SFC_MODE)sfcRender();else if(DEPTH==='16')sfcRender();if((DEPTH==='8'||DEPTH==='16'||DEPTH==='gbc')&&document.body.dataset.filter==='pixel')dotGrid();if(CRT_ON&&(document.body.dataset.filter==='crt'||document.body.dataset.filter==='pixel'))crtDraw();requestAnimationFrame(loop)}
try{setRatio(sv('ratio')||'8:7')}catch(e){setRatio('8:7')}
try{setCtl(sv('ctl')||'stick')}catch(e){setCtl('stick')}

/* ---- 音量（BGM / 効果音を別々に） ---- */
let VOL={bgm:100,se:100},SE_OUT=null;
function seOut(a){if(!SE_OUT){SE_OUT=a.createGain();SE_OUT.connect(a.destination)}SE_OUT.gain.value=VOL.se/100;return SE_OUT}
function bgmLevel(){return VOL.bgm/100*.8}
function applyVol(save){if(typeof TM!=='undefined'){if(TM.gain&&AC)TM.gain.gain.setTargetAtTime(bgmLevel(),AC.currentTime,.05);if(TM.el)TM.el.volume=Math.min(1,bgmLevel())}
  if(SE_OUT)SE_OUT.gain.value=VOL.se/100;
  if(MP.gain&&AC)MP.gain.gain.setTargetAtTime(st=='respawn'?0:bgmLevel(),AC.currentTime,.05);
  document.getElementById('vol-bgm').value=VOL.bgm;document.getElementById('vol-bgm-v').textContent=VOL.bgm+'%';
  document.getElementById('vol-se').value=VOL.se;document.getElementById('vol-se-v').textContent=VOL.se+'%';
  if(save){try{localStorage.setItem('shizuku_vol',JSON.stringify(VOL))}catch(e){}}}
document.getElementById('vol-bgm').addEventListener('input',e=>{VOL.bgm=+e.target.value;applyVol(1)});
document.getElementById('vol-se').addEventListener('input',e=>{VOL.se=+e.target.value;applyVol(1);sfx('bump')});

/* ---- コントローラーの位置カスタマイズ（保存ボタンで保存） ---- */
const MV_DEF={stick:{x:0,y:0,s:1},atk:{x:0,y:0,s:1},jump:{x:0,y:0,s:1}};
let mvSel='stick';
let MV=JSON.parse(JSON.stringify(MV_DEF)),mvDrag=null;
function mvApply(){for(const k in MV){const el=document.querySelector('[data-mv='+k+']');if(el){el.style.transform='translate('+MV[k].x+'px,'+MV[k].y+'px) scale('+MV[k].s+')';el.classList.toggle('sel',k===mvSel)}}
  const sl=document.getElementById('mv-size');if(sl){sl.value=Math.round(MV[mvSel].s*100);document.getElementById('mv-size-v').textContent=sl.value+'%'}
  const sel=document.getElementById('mv-sel');if(sel)sel.value=mvSel}
function mvSave(){try{localStorage.setItem('shizuku_mv',JSON.stringify(MV))}catch(e){}}
function mvEnter(){openSet(0);document.body.dataset.mvedit='on';setOpen=1;if(AC){try{AC.suspend()}catch(e){}}keys={};stickEnd()}
function mvExit(){delete document.body.dataset.mvedit;setOpen=0;if(AC){try{AC.resume()}catch(e){}}keys={};stickEnd()}
document.getElementById('mv-open').addEventListener('click',mvEnter);
document.getElementById('mv-reset').addEventListener('click',()=>{MV=JSON.parse(JSON.stringify(MV_DEF));mvSel='stick';mvApply();mvSave()});
document.getElementById('mv-sel').addEventListener('change',e=>{mvSel=e.target.value;mvApply()});
document.getElementById('mv-size').addEventListener('input',e=>{MV[mvSel].s=+e.target.value/100;mvApply();mvSave()});
function saveFile(){
  mvSave();mvExit();
  const snap=JSON.stringify(snapshotSettings());
  let html='<!DOCTYPE html>\n'+document.documentElement.outerHTML;
  html=html.replace('const SAVED=/*SAVED*/null;',()=>'const SAVED='+snap+';');
  let name='shizuku_game.html';try{const n=decodeURIComponent(location.pathname.split('/').pop());if(/\.html?$/i.test(n))name=n}catch(e){}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download=name;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  document.getElementById('mv-hint').textContent='保存しました';setTimeout(()=>{const h=document.getElementById('mv-hint');if(h)h.textContent='ドラッグで移動'},2500);
}
document.getElementById('mv-save').addEventListener('click',saveFile);
/* 操作のたびに自動保存（閉じても残る）。保存ボタンでも確定 */
addEventListener('pagehide',mvSave);addEventListener('beforeunload',mvSave);
document.getElementById('pad').addEventListener('pointerdown',e=>{
  if(!document.body.dataset.mvedit)return;
  const el=e.target.closest('[data-mv]');if(!el)return;
  e.preventDefault();e.stopPropagation();
  const k=el.dataset.mv,r=el.getBoundingClientRect(),c=MV[k];
  mvSel=k;mvApply();
  const cx=r.left+r.width/2-c.x,cy=r.top+r.height/2-c.y,w=r.width/c.s,h=r.height/c.s;
  mvDrag={k,sx:e.clientX,sy:e.clientY,ox:c.x,oy:c.y,cx,cy,w,h,s:c.s};
},true);
addEventListener('pointermove',e=>{if(!mvDrag)return;const d=mvDrag;
  const hw=d.w*d.s/2,hh=d.h*d.s/2;
  const nx=Math.max(-(d.cx-hw),Math.min(innerWidth-(d.cx+hw),d.ox+e.clientX-d.sx));
  const ny=Math.max(-(d.cy-hh),Math.min(innerHeight-(d.cy+hh),d.oy+e.clientY-d.sy));
  MV[d.k]={x:Math.round(nx),y:Math.round(ny),s:d.s};mvApply()});
['pointerup','pointercancel'].forEach(v=>addEventListener(v,()=>{if(mvDrag)mvSave();mvDrag=null}));


/* ---------- ステージを作る（エディタ）・作ったゲームをプレイ ---------- */
const ED_W=120,ED_TOOL_CODE={brick_i5_6:['t','b'],brick_i5_8:['t','c'],brick_i7:['t','d'],hat_i5_6:['t','e'],hat_i5_8:['t','f'],hat_ryzen:['t','g'],iron:['t','i'],av:['e','av'],bk:['e','bk'],ground:['t','1'],brick:['t','2'],qbat:['t','3'],qcpu:['t','4'],qryz:['t','9'],pipe:['t','5'],plat:['t','a'],coin:['c'],rb:['e','rb'],sl:['e','sl'],ar:['e','ar'],goal:['g'],erase:['x']};
let ED={lv:null,tool:'ground',cam:0,down:0,last:''},CUR_LV=null,RET='levels';
function newLevel(){const g=[];for(let y=0;y<H;y++)g.push('0'.repeat(ED_W));return{id:'',name:'新しいステージ',W:ED_W,goal:-1,grid:g,en:[],bat:[],bg:'default'}}
function levelCfg(lv){return{bg:lv.bg||'default',W:lv.W,goal:lv.goal,goalY:(lv.goalY!=null?lv.goalY:12),spawnY:edSpawn(lv),ground:[],raise:[],plat:[],blocks:[],pipes:[],fl:[],bars:[],en:lv.en.map(e=>e.slice()),bat:lv.bat.map(b=>b.slice()),grid:lv.grid.map(r=>r.split('').map(gridVal))}}
function loadList(k){try{const a=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function storeList(k,a){try{localStorage.setItem(k,JSON.stringify(a))}catch(e){}}
function validLevel(o){return o&&Number.isInteger(o.W)&&o.W>=20&&o.W<=400&&Number.isInteger(o.goal)&&Array.isArray(o.grid)&&o.grid.length===H&&o.grid.every(r=>typeof r==='string'&&r.length===o.W&&/^[0-9a]*$/.test(r))&&Array.isArray(o.en)&&Array.isArray(o.bat)}
function setTile(x,y,ch){const row=ED.lv.grid[y].split('');row[x]=ch;ED.lv.grid[y]=row.join('')}
/* パーツの写真アイコン：ゲーム本体の描画をそのまま小さなキャンバスに描く */
function mkIcon(fn){const c=document.createElement('canvas');c.width=32;c.height=32;const sx=X,sm=M,sc=cam;X=c.getContext('2d');X.setTransform(2,0,0,2,0,0);X.imageSmoothingEnabled=true;
  try{fn()}catch(e){}X=sx;M=sm;cam=sc;return c}
const EDLABEL={ground:'地面',brick_i5_6:'i5（第6世代）入りレンガ',brick_i5_8:'i5（第8世代）入りレンガ',brick_i7:'Core i7入りレンガ',hat_i5_6:'i5（第6世代）入りハテナ',hat_i5_8:'i5（第8世代）入りハテナ',hat_ryzen:'Ryzen入りハテナ',brick:'レンガ',qbat:'バッテリー入りハテナ',qcpu:'Core i7入りハテナ',qryz:'Ryzen入りレンガ（無敵）',pipe:'土管',plat:'緑棒',iron:'鉄ブロック',coin:'バッテリー',rb:'ロボット掃除機',sl:'スライム',ar:'敵1',bk:'敵2（黒い敵）',av:'敵2',goal:'ゴール',erase:'消す'};
function edSurf(tx,ty){for(let y=Math.max(0,ty);y<H;y++){if(ED.lv.grid[y][tx]&&ED.lv.grid[y][tx]!=='0')return y}return 12}
function edSpawn(lv){let y=-1;for(let r=H-1;r>=0;r--){const c=lv.grid[r][2];if(c&&c!=='0'){y=r;break}}if(y<0)return 12;while(y>0&&lv.grid[y-1][2]&&lv.grid[y-1][2]!=='0')y--;return y}
const ED_PARTS=[['ground','ground','1'],['brick','tile','2'],['qbat','tile','3'],['qcpu','tile','4'],['qryz','tile','9'],['brick_i5_6','tile','b'],['brick_i5_8','tile','c'],['brick_i7','tile','d'],['hat_i5_6','tile','e'],['hat_i5_8','tile','f'],['hat_ryzen','tile','g'],['pipe','tile','5'],['plat','tile','a'],['iron','tile','i'],['coin','coin'],['rb','en','rb'],['sl','en','sl'],['ar','en','ar'],['bk','en','bk'],['av','en','av'],['goal','goal'],['erase','erase']];
function edIcon(p){
  if(p[1]==='tile'||p[1]==='ground'){const t=gridVal(p[2]);return mkIcon(()=>{M=[[0,0,0],[0,t,0],[0,0,0]];tile(t,0,0,1,1)})}
  if(p[1]==='coin')return mkIcon(()=>drawBattery(2,5,11,7));
  if(p[1]==='en')return mkIcon(()=>{cam=0;const e=mkE(p[2],0,0);e.x=0;e.y=0;drawE(e)});
  if(p[1]==='goal')return mkIcon(()=>{X.fillStyle='#eeeeee';X.fillRect(7,1,2,14);X.fillStyle='#e53935';X.beginPath();X.moveTo(9,1);X.lineTo(15,4);X.lineTo(9,7);X.fill()});
  return mkIcon(()=>{X.strokeStyle='#ff6b6b';X.lineWidth=2;X.beginPath();X.moveTo(4,4);X.lineTo(12,12);X.moveTo(12,4);X.lineTo(4,12);X.stroke()});
}
const ED_GROUPS=[['地面',['ground']],['レンガ',['brick','qryz','brick_i5_6','brick_i5_8','brick_i7']],['ハテナ',['qbat','qcpu','hat_i5_6','hat_i5_8','hat_ryzen']],['バッテリー',['coin']],['土管',['pipe']],['緑棒',['plat']],['鉄',['iron']],['敵',['rb','sl','ar','bk','av']],['ゴール・消す',['goal','erase']]];
function buildPalette(){
  const box=document.getElementById('ed-pal');if(box.childElementCount)return;
  box.style.cssText='display:flex;flex-direction:column;gap:8px;width:100%';
  const gRow=document.createElement('div');gRow.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
  const iRow=document.createElement('div');iRow.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
  box.append(gRow,iRow);
  const partOf=k=>ED_PARTS.find(p=>p[0]===k);
  const mkItem=p=>{const b=document.createElement('button');b.type='button';b.dataset.tool=p[0];b.title=p[0];
    b.style.cssText='display:flex;flex-direction:column;align-items:center;gap:4px;min-width:76px;padding:6px 6px';
    const c=edIcon(p);c.style.width='28px';c.style.height='28px';c.style.display='block';b.appendChild(c);
    const lb=document.createElement('span');lb.textContent=EDLABEL[p[0]]||p[0];lb.style.cssText='display:block;font:bold 10px sans-serif;max-width:76px;white-space:normal;line-height:1.2;text-align:center';b.appendChild(lb);
    b.addEventListener('click',()=>{ED.tool=p[0];edSync()});return b};
  function showGroup(gi){
    [...gRow.querySelectorAll('button')].forEach((b,i)=>b.classList.toggle('sel',i===gi));
    iRow.textContent='';
    const keys=ED_GROUPS[gi][1];
    keys.forEach(k=>{const p=partOf(k);if(p)iRow.appendChild(mkItem(p))});
    if(!keys.includes(ED.tool)){ED.tool=keys[0];edSync()}
  }
  ED_GROUPS.forEach((g,gi)=>{const b=document.createElement('button');b.type='button';b.textContent=g[0];
    b.style.cssText='font:bold 12px sans-serif;padding:6px 10px;white-space:nowrap';
    b.addEventListener('click',()=>showGroup(gi));gRow.appendChild(b)});
  const cur=ED_GROUPS.findIndex(g=>g[1].includes(ED.tool));
  showGroup(cur<0?0:cur);
}
function edExport(){
  const L=ED.lv;
  if(!L){alert('ステージを開いてから書き出してください');return}
  const data={v:1,name:L.name||'無題',W:L.W,goal:L.goal,goalY:(L.goalY!=null?L.goalY:12),bg:L.bg||'default',grid:L.grid,en:L.en,bat:L.bat};
  const head='以下はしずくの冒険のステージデータです。このデータを元に、新しいステージを作ってください。\n'
    +'grid の記号: 0=空, 1=地面, i=鉄ブロック, 2=ブロック, 3=バッテリー入りハテナ, 4=Core i7入りハテナ, 5=土管, a=緑棒, 9=Ryzen入りレンガ, b=i5第6世代入りレンガ, c=i5第8世代入りレンガ, d=Core i7入りレンガ, e=i5第6世代入りハテナ, f=i5第8世代入りハテナ, g=Ryzen入りハテナ\n'
    +'en（敵）: [種類, x, 立つ行]  種類は rb=ロボット掃除機, sl=スライム, ar=敵1, bk=黒い敵\n'
    +'bat（バッテリー）: [x, y]\n'
    +'goal はゴールのx、goalY はゴールの行。bg は背景（default / circuit）。\n\n';
  const text=head+JSON.stringify(data);
  let box=document.getElementById('ed-export-box');
  if(!box){
    box=document.createElement('div');box.id='ed-export-box';
    box.style.cssText='position:fixed;inset:0;z-index:9500;background:rgba(0,0,0,.9);display:flex;flex-direction:column;padding:10px;box-sizing:border-box';
    box.innerHTML='<div style="color:#ffd84a;font:bold 14px sans-serif;margin-bottom:6px">書き出し(開発用)</div><div style="display:flex;gap:8px;margin-bottom:8px"><button id="ed-export-copy" type="button" style="font:bold 14px sans-serif;padding:8px 14px">コピー</button><button id="ed-export-close" type="button" style="font:bold 14px sans-serif;padding:8px 14px">閉じる（エディタに戻る）</button></div><textarea id="ed-export-text" style="flex:1;width:100%;box-sizing:border-box;font:12px monospace;background:#111;color:#eee;border:1px solid #666;padding:8px"></textarea>';
    document.body.appendChild(box);
    document.getElementById('ed-export-close').addEventListener('click',()=>{box.style.display='none'});
    document.getElementById('ed-export-copy').addEventListener('click',()=>{
      const ta=document.getElementById('ed-export-text');ta.focus();ta.select();
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(ta.value).then(()=>alert('コピーしました'),()=>alert('長押しで全選択してコピーしてください'))}else alert('長押しで全選択してコピーしてください');
    });
  }
  document.getElementById('ed-export-text').value=text;
  box.style.display='flex';
}
function openEditor(lv){LV_FROM_SHARED=false;tmStop();st='editor';buildPalette();ED.lv=lv?JSON.parse(JSON.stringify(lv)):newLevel();ED.cam=0;ED.down=0;
  document.getElementById('ed-name').value=ED.lv.name||'';edSync()}
function edSync(){const __bg=document.getElementById('ed-bg');if(__bg&&ED.lv)__bg.value=ED.lv.bg||'default';const sl=document.getElementById('ed-cam');sl.max=Math.max(0,ED.lv.W*T-VW);sl.value=ED.cam;
  document.querySelectorAll('#ed-pal button').forEach(b=>b.classList.toggle('sel',b.dataset.tool===ED.tool))}
document.getElementById('ed-name').addEventListener('input',e=>{ED.lv.name=e.target.value});
document.getElementById('ed-cam').addEventListener('input',e=>{ED.cam=+e.target.value});
document.getElementById('ed-save').addEventListener('click',()=>{const L=ED.lv;if(!L.id)L.id='o'+Date.now();L.name=L.name||'無題';
  const own=loadList('shizuku_levels'),i=own.findIndex(x=>x.id===L.id);if(i>=0)own[i]=L;else own.push(L);storeList('shizuku_levels',own);
  const b=document.getElementById('ed-save');b.textContent='保存しました';setTimeout(()=>b.textContent='保存',1500)});
document.getElementById('ed-test').addEventListener('click',()=>playLevel(ED.lv,'editor'));
document.getElementById('ed-back').addEventListener('click',()=>{st='title'});
function edAt(e){const r=C.getBoundingClientRect(),lx=(e.clientX-r.left)/r.width*VW,ly=(e.clientY-r.top)/r.height*VH;
  const tx=Math.floor((lx+ED.cam)/T),ty=Math.floor(ly/T),k=tx+','+ty;if(k===ED.last)return;ED.last=k;applyTool(tx,ty)}
function applyTool(tx,ty){const L=ED.lv;if(tx<0||tx>=L.W||ty<0||ty>=H)return;const t=ED_TOOL_CODE[ED.tool];
  if(t[0]==='t')setTile(tx,ty,t[1]);
  else if(t[0]==='x'){setTile(tx,ty,'0');L.en=L.en.filter(e=>e[1]!==tx);L.bat=L.bat.filter(b=>!(b[0]===tx&&b[1]===ty))}
  else if(t[0]==='c'){const i=L.bat.findIndex(b=>b[0]===tx&&b[1]===ty);if(i>=0)L.bat.splice(i,1);else L.bat.push([tx,ty])}
  else if(t[0]==='e'){const r=edSurf(tx,ty);L.en=L.en.filter(e=>e[1]!==tx);L.en.push([t[1],tx,r])}
  else if(t[0]==='g'){L.goal=tx;L.goalY=edSurf(tx,ty)}}
C.addEventListener('pointerdown',e=>{if(st!=='editor')return;ED.down=1;ED.last='';edAt(e)});
C.addEventListener('pointermove',e=>{if(st==='editor'&&ED.down)edAt(e)});
['pointerup','pointercancel'].forEach(v=>addEventListener(v,()=>{ED.down=0;ED.last=''}));
function drawEditor(){const L=ED.lv;X.setTransform(S,0,0,S,0,0);X.imageSmoothingEnabled=(DEPTH!=='8');
  X.fillStyle='#82c8ff';X.fillRect(0,0,VW,VH);
  const c0=Math.max(0,Math.floor(ED.cam/T)),c1=Math.min(L.W-1,c0+Math.ceil(VW/T)+1);
  const savedM=M;M=L.grid.map(r=>r.split('').map(ch=>ch==='a'?11:ch==='i'?12:+ch));
  for(let x=c0;x<=c1;x++)for(let y=0;y<H;y++){const t=M[y][x];if(t)tile(t,x*T-ED.cam,y*T,x,y)}
  M=savedM;
  X.fillStyle='rgba(255,255,255,.5)';X.font='bold 9px sans-serif';const sx=2*T-ED.cam;if(sx>-T&&sx<VW)X.fillText('START',sx,8*T);
  for(const b of L.bat){const px=b[0]*T-ED.cam;if(px>-T&&px<VW)drawBattery(px+3,b[1]*T+4,9,6)}
  {const sc=cam;cam=ED.cam;for(const e of L.en){const en=mkE(e[0],e[1],e[2]??12);if(en.x-cam<-T||en.x-cam>VW)continue;drawE(en)}cam=sc}
  const gx=L.goal*T-ED.cam;if(L.goal>=0&&gx>-T&&gx<VW){X.fillStyle='#eeeeee';X.fillRect(gx+7,3*T,2,10*T);X.fillStyle='#e53935';X.beginPath();X.moveTo(gx+9,3*T);X.lineTo(gx+17,3*T+4);X.lineTo(gx+9,3*T+8);X.fill()}
}
/* 作ったゲーム一覧 */
function openLevels(){tmStop();st='levels';renderLevels()}
/* ---- サーバー（Supabase）：みんなのステージ ---- */
const SERVER={url:'https://jaxrwvlfsqwmddrmgqp.supabase.co',key:'sb_publishable_v8ybBtKQsdIlaqHeQIa8hQ_5aZBscSI'};/* Supabase の Project URL と publishable key（公開用） */
function srvReady(){return !!GH_OWNER}
async function srv(path,opt={}){const auth=SERVER.key.startsWith('sb_')?{}:{Authorization:'Bearer '+SERVER.key};/* 新しいキー(sb_...)は apikey だけで送る */
  const r=await fetch(SERVER.url+'/rest/v1/'+path,{...opt,headers:{apikey:SERVER.key,...auth,'Content-Type':'application/json',...(opt.headers||{})}});
  if(!r.ok)throw new Error('HTTP '+r.status);return r.status===204?null:r.json()}
// みんなのステージ：GitHub Issue のコメントに保存（先頭に [STAGE] を付ける）
const LV_TAG='[STAGE]';
const GH_API='https://api.github.com/repos/'+GH_OWNER+'/'+GH_REPO+'/issues';
function ghHeaders(write){const h={Accept:'application/vnd.github+json'};if(write)h['Content-Type']='application/json';return h}
async function ghAllComments(){
  const out=[];
  for(let p=1;;p++){
    const r=await ghFetch(GH_API+'/'+GH_ISSUE+'/comments?per_page=100&page='+p,{headers:ghHeaders(false)});
    if(!r.ok)throw new Error('HTTP '+r.status);
    const arr=await r.json();out.push(...arr);
    if(arr.length<100)break;
  }
  return out;
}
function srvList(){
  return ghAllComments().then(arr=>arr.filter(c=>(c.body||'').startsWith(LV_TAG)).map(c=>{
    let d={};try{d=JSON.parse(c.body.slice(LV_TAG.length))}catch(e){}
    return {id:c.id,name:d.name||'無題',author:d.author||'',plays:d.plays||0,created_at:c.created_at};
  }).reverse());
}
function srvGet(id){
  return ghFetch(GH_API+'/comments/'+id,{headers:ghHeaders(false)}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()})
    .then(c=>{const d=JSON.parse(c.body.slice(LV_TAG.length));return [{data:d.data}]});
}
function srvPost(body){
  if(!RELAY_URL)return Promise.reject(new Error('トークンがありません'));
  const clean=t=>String(t||'').replace(/☆/g,'');
  const text=LV_TAG+JSON.stringify({name:clean(body.name).slice(0,20),author:clean(body.author).slice(0,20),data:body.data});
  if(text.length>60000)return Promise.reject(new Error('ステージが大きすぎます（上限は約60,000文字）'));
  return ghFetch(GH_API+'/'+GH_ISSUE+'/comments',{method:'POST',headers:ghHeaders(true),body:JSON.stringify({body:text})})
    .then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(c=>{statInc('up');return [{id:c.id}]});
}
function getAuthor(){let a=localStorage.getItem('shizuku_author');if(!a){a=prompt('作者名（20文字まで）','')||'名無し';try{localStorage.setItem('shizuku_author',a)}catch(e){}}return a.slice(0,20)}
async function uploadLevel(lv){
  if(!srvReady()){alert('サーバーが設定されていません');return false}
  if(!(lv.goal>=0)){alert('ゴールを置いてからアップロードしてください');return false}
  if(!validLevel(lv)){alert('ステージデータが正しくありません');return false}
  const author=getAuthor();
  const data={v:1,name:lv.name||'無題',W:lv.W,goal:lv.goal,grid:lv.grid,en:lv.en,bat:lv.bat};
  try{const r=await srvPost({name:(lv.name||'無題').slice(0,20),author,data});
    lv.serverId=r[0].id;const own=loadList('shizuku_levels'),k=own.findIndex(x=>x.id===lv.id);if(k>=0){own[k].serverId=lv.serverId;storeList('shizuku_levels',own)}
    alert('アップロードしました');return true}
  catch(e){alert('アップロードできませんでした（'+e.message+'）');return false}}
document.getElementById('ed-bg').addEventListener('change',e=>{if(ED.lv)ED.lv.bg=e.target.value});
document.getElementById('ed-export').addEventListener('click',()=>edExport());
document.getElementById('ed-upload').addEventListener('click',async()=>{const L=ED.lv;if(!L.id){alert('先に「保存」してください');return}
  if(L.serverId&&!confirm('すでにアップロード済みです。もう一度アップロードしますか？'))return;await uploadLevel(L)});
let LV_SORT='new',LV_CACHE=[];
function srvPlayCount(id){
  return ghFetch(GH_API+'/comments/'+id,{headers:ghHeaders(false)}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()})
    .then(c=>{const d=JSON.parse(c.body.slice(LV_TAG.length));d.plays=(d.plays||0)+1;
      return ghFetch(GH_API+'/comments/'+id,{method:'PATCH',headers:ghHeaders(true),body:JSON.stringify({body:LV_TAG+JSON.stringify(d)})})})
    .then(r=>{if(!r.ok)throw new Error('HTTP '+r.status)});
}
function showSharedList(sh,mkRow,playData,msg){
  sh.innerHTML='';
  const bar=document.createElement('div');bar.style.cssText='margin:4px 0 8px';
  [['new','新しい順'],['popular','人気順']].forEach(([k,l])=>{
    const b=document.createElement('button');b.type='button';b.textContent=l;
    b.style.cssText='margin-right:6px;'+(LV_SORT===k?'background:#ffd84a;color:#111;':'');
    b.addEventListener('click',()=>{LV_SORT=k;showSharedList(sh,mkRow,playData,msg)});
    bar.appendChild(b);
  });
  sh.appendChild(bar);
  if(!LV_CACHE.length){sh.appendChild(msg('（まだありません）'));return}
  const byDate=(a,b)=>new Date(b.created_at)-new Date(a.created_at);
  const list=LV_CACHE.slice().sort(LV_SORT==='popular'?((a,b)=>((b.plays||0)-(a.plays||0))||byDate(a,b)):byDate);
  list.forEach(x=>{
    const date=x.created_at?new Date(x.created_at).toLocaleDateString('ja-JP'):'';
    const label=(x.name||'無題')+(x.author?'（'+x.author+'）':'')+'　プレイ'+(x.plays||0)+'回　'+date;
    sh.appendChild(mkRow(label,[['プレイ',async()=>{
      try{const d=await srvGet(x.id);srvPlayCount(x.id).catch(()=>{});LV_FROM_SHARED=true;playData(d[0].data)}
      catch(e){alert('読み込めませんでした')}
    }]]));
  });
}
function renderLevels(){const sh=document.getElementById('lv-shared'),ow=document.getElementById('lv-own');sh.innerHTML='';ow.innerHTML='';
  const msg=t=>{const d=document.createElement('div');d.textContent=t;d.style.opacity='.8';d.style.margin='4px 0';return d};
  const mkRow=(name,btns)=>{const r=document.createElement('div');r.className='lvrow';const t=document.createElement('span');t.textContent=name;r.appendChild(t);
    btns.forEach(([label,fn])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);r.appendChild(b)});return r};
  const playData=d=>{if(!validLevel(d)){alert('このステージは読み込めません');return}playLevel(d,'levels')};
  // みんなのステージ（サーバー）
  if(!srvReady())sh.appendChild(msg('（サーバー未設定です。SERVER の url と key を入れてください）'));
  else{sh.appendChild(msg('読み込み中…'));
    srvList().then(list=>{LV_CACHE=list;showSharedList(sh,mkRow,playData,msg)}).catch(()=>{sh.innerHTML='';sh.appendChild(msg('サーバーに接続できません'))})}
  // 読み込んだファイル
  loadList('shizuku_shared').forEach(lv=>sh.appendChild(mkRow(lv.name+(lv.author?'（'+lv.author+'）':''),[['プレイ',()=>playData(lv)],['削除',()=>{if(!confirm('削除しますか？'))return;storeList('shizuku_shared',loadList('shizuku_shared').filter(x=>x.id!==lv.id));renderLevels()}]])));
  // 自分が作ったステージ
  const own=loadList('shizuku_levels');
  if(!own.length)ow.appendChild(msg('（まだありません。「ステージを作る」で作れます）'));
  own.forEach(lv=>{const btns=[['プレイ',()=>playLevel(lv,'levels')],['編集',()=>openEditor(lv)]];
    if(srvReady()&&!lv.serverId)btns.push(['アップロード',async()=>{if(await uploadLevel(lv))renderLevels()}]);
    btns.push(['削除',()=>{if(!confirm('削除しますか？'))return;storeList('shizuku_levels',loadList('shizuku_levels').filter(x=>x.id!==lv.id));renderLevels()}]);
    ow.appendChild(mkRow(lv.name+(lv.serverId?'（公開中）':''),btns))});
}
document.getElementById('lv-back').addEventListener('click',()=>{st='title'});
document.getElementById('lv-import').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;
  try{const o=JSON.parse(await f.text());if(!validLevel(o))throw 0;o.id=o.id||('s'+Date.now());const a=loadList('shizuku_shared'),i=a.findIndex(x=>x.id===o.id);if(i>=0)a[i]=o;else a.push(o);storeList('shizuku_shared',a);renderLevels()}
  catch(err){alert('ステージファイルではありません')}e.target.value=''});
/* 作ったステージを遊ぶ */
function playLevel(lv,ret){tmStop();if(!(lv.goal>=0)){alert('ゴールを置いてからプレイしてください');return}CUR_LV=JSON.parse(JSON.stringify(lv));RET=ret;stg=1;score=0;coins=0;lives=3;rsp=0;respawn();st='play';bgmStart()}
function finishCustom(){palcadeFinish();const back=RET;CUR_LV=null;if(back==='editor')st='editor';else if(back==='ai')aiBackToTitle();else openLevels()}
document.getElementById('tp-exit').addEventListener('click',()=>{if(CUR_LV){CUR_LV=null;st='editor'}});
document.getElementById('m-start').addEventListener('click',()=>{if(st==='title'){uiPlay('chopip');gameStart();mvApply()}});
document.getElementById('m-make').addEventListener('click',()=>{if(st==='title')openEditor(null)});
document.getElementById('m-play').addEventListener('click',()=>{if(st==='title')openLevels()});
try{VOL=Object.assign(VOL,JSON.parse(sv('vol')||'{}'))}catch(e){}
try{const v=JSON.parse(sv('mv')||'null');if(v)for(const k in MV_DEF)MV[k]=Object.assign({},MV_DEF[k],v[k]||{})}catch(e){}
mvApply();applyVol(0);
try{setFont(sv('font')||'normal')}catch(e){setFont('normal')}
try{setFilter(sv('filter')||'normal')}catch(e){setFilter('normal')}
try{setDepth(sv('depth')||'16')}catch(e){setDepth('16')}
try{setPadPos(sv('padpos')||'default')}catch(e){setPadPos('default')}
try{document.fonts.load('24px "FontGBC"');document.fonts.load('15px "DonguriDuel"');document.fonts.load('9px "Press Start 2P"');document.fonts.load('15px "DotGothic16"','Shizukuの冒険')}catch(e){}
newGame();st='title';DM.n=0;demoReset();DM.fade=0;DM.frame=0;requestAnimationFrame(loop);


try{progLoad()}catch(e){}
try{offlineUpdate()}catch(e){}
try{document.getElementById('reset-progress').addEventListener('click',progressReset);document.getElementById('delete-account').addEventListener('click',accountDelete)}catch(e){}
try{dailyCheck()}catch(e){}
/* 初回起動画面：ディスクをくるっと回してスロットへ入れ、読み込み＋ピコーん音 → 制作に使ったツール → タイトル */
(function(){
  const ov=document.getElementById('tap-start');
  const wrap=document.getElementById('dc-wrap');
  const disc=document.getElementById('dc-disc');
  const drive=document.getElementById('dc-drive-wrap');
  const lip=document.getElementById('dc-slot-lip');
  const status=document.getElementById('dc-status');
  const barSegs=document.querySelectorAll('#dc-bar i');
  const playBtn=document.getElementById('dc-play-btn');
  const flash=document.getElementById('dc-flash');
  if(!ov||!wrap||!disc||!playBtn){return;}

  let started=false;

  function playSpinSfx(){
    try{
      const AC=window.AudioContext||/** @type {any} */ (window).webkitAudioContext;
      if(!AC)return;
      const ctx=new AC();
      if(ctx.state==='suspended')ctx.resume();
      const now=ctx.currentTime;
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type='triangle';
      o.frequency.setValueAtTime(180,now);
      o.frequency.exponentialRampToValueAtTime(640,now+0.55);
      g.gain.setValueAtTime(0.08,now);
      g.gain.exponentialRampToValueAtTime(0.001,now+0.62);
      o.connect(g);g.connect(ctx.destination);
      o.start(now);o.stop(now+0.64);
    }catch(e){}
  }

  function playPikoonSfx(){
    try{
      const AC=window.AudioContext||/** @type {any} */ (window).webkitAudioContext;
      if(!AC)return;
      const ctx=new AC();
      if(ctx.state==='suspended')ctx.resume();
      const now=ctx.currentTime;
      // 1) Mechanical slot-in click
      const clk=ctx.createOscillator(),cg=ctx.createGain();
      clk.type='square';
      clk.frequency.setValueAtTime(140,now);
      clk.frequency.exponentialRampToValueAtTime(42,now+0.07);
      cg.gain.setValueAtTime(0.14,now);
      cg.gain.exponentialRampToValueAtTime(0.001,now+0.085);
      clk.connect(cg);cg.connect(ctx.destination);
      clk.start(now);clk.stop(now+0.09);

      // 2) Crisp retro "ピ" (C6)
      const piT=now+0.075;
      const pi=ctx.createOscillator(),pg=ctx.createGain();
      pi.type='square';
      pi.frequency.setValueAtTime(1046.5,piT);
      pg.gain.setValueAtTime(0.13,piT);
      pg.gain.exponentialRampToValueAtTime(0.001,piT+0.075);
      pi.connect(pg);pg.connect(ctx.destination);
      pi.start(piT);pi.stop(piT+0.08);

      // 3) Bright ringing "コーーーんっ♪" (G6 + C7 harmonic)
      const koT=piT+0.068;
      const ko1=ctx.createOscillator(),kg1=ctx.createGain();
      ko1.type='square';
      ko1.frequency.setValueAtTime(1567.98,koT);
      ko1.frequency.exponentialRampToValueAtTime(1582,koT+0.04);
      ko1.frequency.exponentialRampToValueAtTime(1567.98,koT+0.55);
      kg1.gain.setValueAtTime(0.12,koT);
      kg1.gain.exponentialRampToValueAtTime(0.0008,koT+0.68);
      ko1.connect(kg1);kg1.connect(ctx.destination);
      ko1.start(koT);ko1.stop(koT+0.7);

      const ko2=ctx.createOscillator(),kg2=ctx.createGain();
      ko2.type='triangle';
      ko2.frequency.setValueAtTime(2093.0,koT);
      kg2.gain.setValueAtTime(0.09,koT);
      kg2.gain.exponentialRampToValueAtTime(0.0008,koT+0.62);
      ko2.connect(kg2);kg2.connect(ctx.destination);
      ko2.start(koT);ko2.stop(koT+0.64);
    }catch(e){}
  }

  const STARTUP_FILES=[{"url":"./assets/thumbnail.png","bytes":943610},{"url":"./assets/audio/bgm.mp3","bytes":295757},{"url":"./assets/audio/gbc-bgm.mp3","bytes":276688},{"url":"./assets/audio/goal-song.mp3","bytes":12519},{"url":"./assets/audio/goal-song.ogg","bytes":12519},{"url":"./assets/audio/map-bgm.mp3","bytes":2097374},{"url":"./assets/audio/title-bgm.mp3","bytes":2492136},{"url":"./assets/audio/ui-bow.wav","bytes":59580},{"url":"./assets/audio/ui-chopip.wav","bytes":21686},{"url":"./assets/audio/ui-coinup.wav","bytes":71182},{"url":"./assets/audio/ui-hpup.wav","bytes":87962},{"url":"./assets/audio/ui-menuclose.wav","bytes":56492},{"url":"./assets/audio/ui-menuopen.wav","bytes":58698},{"url":"./assets/audio/ui-msg.wav","bytes":47844},{"url":"./assets/audio/ui-pip.wav","bytes":10220},{"url":"./assets/fonts/donguriduel.ttf","bytes":40928},{"url":"./assets/fonts/fontcrt.ttf","bytes":150776},{"url":"./assets/fonts/fontgbc.ttf","bytes":95760},{"url":"./assets/fonts/fontnormal.ttf","bytes":95760},{"url":"./assets/fonts/gbctitlek8.ttf","bytes":1213328},{"url":"./assets/fonts/gbctitlex14.ttf","bytes":42984},{"url":"./assets/fonts/titledonguri.ttf","bytes":40928},{"url":"./assets/fonts/titlenega.ttf","bytes":44788},{"url":"./assets/images/goal-sheet.webp","bytes":423384},{"url":"./assets/images/img-01.png","bytes":2972},{"url":"./assets/images/img-02.png","bytes":857},{"url":"./assets/images/img-03.png","bytes":273663},{"url":"./assets/images/img-04.webp","bytes":42640},{"url":"./assets/images/img-05.webp","bytes":170212},{"url":"./assets/images/img-06.webp","bytes":36784},{"url":"./assets/images/img-07.webp","bytes":130832},{"url":"./assets/images/img-08.webp","bytes":38036},{"url":"./assets/images/img-09.webp","bytes":101040},{"url":"./assets/images/img-10.webp","bytes":58948},{"url":"./assets/images/img-11.webp","bytes":10542},{"url":"./assets/images/img-12.webp","bytes":12094},{"url":"./assets/images/img-13.webp","bytes":8506},{"url":"./assets/images/img-14.png","bytes":7442},{"url":"./assets/images/img-15.webp","bytes":24880},{"url":"./assets/images/img-16.webp","bytes":10256},{"url":"./assets/images/img-17.webp","bytes":28860},{"url":"./assets/images/img-18.webp","bytes":225048},{"url":"./assets/images/img-19.webp","bytes":848102},{"url":"./assets/images/img-20.webp","bytes":234544},{"url":"./assets/images/map-back.png","bytes":156616},{"url":"./assets/images/map-front.png","bytes":156616},{"url":"./assets/images/map-side.png","bytes":156616},{"url":"./assets/images/new-year-thumbnail.webp","bytes":1191256},{"url":"./assets/images/palcade-wordmark.png","bytes":29044},{"url":"./assets/images/shizuku-cartridge-art.webp","bytes":1176714},{"url":"./game.js","bytes":335288},{"url":"./rate.js","bytes":47294},{"url":"./styles.css","bytes":48063}];
  async function preloadStartupFiles(onProgress){
    let loaded=0;const total=STARTUP_FILES.reduce((sum,file)=>sum+file.bytes,0);onProgress(loaded,total);
    let next=0;async function worker(){while(next<STARTUP_FILES.length){const file=STARTUP_FILES[next++];try{const response=await fetch(file.url,{cache:'force-cache'});if(!response.ok)throw new Error('HTTP '+response.status);await response.arrayBuffer()}catch(error){console.warn('Startup preload failed:',file.url,error)}finally{loaded+=file.bytes;onProgress(loaded,total)}}}
    await Promise.all(Array.from({length:Math.min(6,STARTUP_FILES.length)},worker));
  }

  function showCreditsAndBoot(){
    const cred=document.getElementById('fc-credits');
    let booted=false,filesReady=false;
    const bootTimers=[];
    const count=document.getElementById('fc-load-count');
    const track=document.querySelector('#fc-load-track i');
    function finishBoot(){
      if(booted||!filesReady)return;booted=true;
      bootTimers.forEach(t=>clearTimeout(t));
      if(cred){cred.classList.remove('show');cred.classList.add('hide');}
      try{ov.remove()}catch(e){}
      setTimeout(()=>{
        try{if(cred)cred.remove()}catch(e){}
        try{if(st==='title')tmPlay()}catch(err){}
        try{startupBoot()}catch(err){STARTUP_DONE=true}
      },480);
    }
    if(cred){
      cred.addEventListener('pointerdown',finishBoot);
      cred.addEventListener('click',finishBoot);
      ov.classList.add('fc-out');
      cred.classList.add('show');
      preloadStartupFiles((loaded,total)=>{
        if(count)count.textContent=(loaded/1048576).toFixed(2)+' MB / '+(total/1048576).toFixed(2)+' MB';
        if(track)track.style.width=(total?Math.min(100,loaded/total*100):100)+'%';
      }).then(()=>{
        filesReady=true;
        const copy=document.getElementById('fc-load-copy');if(copy)copy.textContent='ロード完了。ゲームを起動します。';
        setTimeout(finishBoot,550);
      });
    }else{
      ov.classList.add('fc-out');
      setTimeout(()=>{try{ov.remove()}catch(e){}try{if(st==='title')tmPlay()}catch(err){}try{startupBoot()}catch(err){STARTUP_DONE=true}},680);
    }
  }

  function runSequence(e){
    if(started)return;
    started=true;
    if(e){e.preventDefault();e.stopPropagation()}
    TAP_DONE=true;
    try{audio()}catch(err){}
    playBtn.disabled=true;
    playBtn.classList.add('hide');
    wrap.classList.add('moving');

    // ディスクが一度回転してからスロットへ入る
    if(status)status.textContent='SPINNING...';
    playSpinSfx();
    disc.classList.add('spinning');

    setTimeout(()=>{
      disc.classList.remove('spinning');
      disc.style.transform='';
      if(status)status.textContent='LOADING DISC';
      if(drive)drive.classList.add('reading');
      const drv=document.getElementById('dc-drive');
      const wr=wrap.getBoundingClientRect();
      const dr=drv?drv.getBoundingClientRect():(lip?lip.getBoundingClientRect():null);
      // 正面パネルの上端ラインで厳密にクリップして、奥へスッと入る見た目に
      const holeY=dr?dr.top+2:(wr.bottom+36);
      // ディスク全体が穴の中へ入る距離
      const dist=Math.max(wr.height+28, Math.round(holeY - wr.top + 8));
      const dur=780;
      const t0=performance.now();
      wrap.style.zIndex='5';
      function tickInsert(now){
        const p=Math.min(1,(now-t0)/dur);
        const e=p*p*(2.1-1.1*p);
        const dy=dist*e;
        // 上面の穴(holeY)より下に入った部分だけを厳密にクリップして「穴に刺さる」断面を作る
        const overPx=Math.max(0,(wr.bottom+dy)-holeY);
        const clipPx=Math.min(wr.height,overPx);
        wrap.style.transform='translate3d(0,'+dy.toFixed(1)+'px,0)';
        wrap.style.clipPath='inset(0px 0px '+clipPx.toFixed(1)+'px 0px)';
        wrap.style.webkitClipPath='inset(0px 0px '+clipPx.toFixed(1)+'px 0px)';
        if(p<1){
          requestAnimationFrame(tickInsert);
        }else{
          wrap.style.visibility='hidden';
          // カチッと入った手応え：ドライブのバウンス＋シアン火花パーティクル
          if(drv){drv.classList.remove('bump');void drv.offsetWidth;drv.classList.add('bump')}
          try{
            const lr=(lip||drv).getBoundingClientRect();
            const sx0=lr.left+lr.width/2,sy0=lr.top+lr.height/2;
            const cols=['#38bdf8','#a5f3fc','#fde047','#ffffff','#60a5fa'];
            for(let k=0;k<18;k++){
              const sp=document.createElement('div');
              sp.className='dc-spark';
              const ang=(Math.PI*2*k/18)+(Math.random()-.5)*.35;
              const rad=45+Math.random()*90;
              sp.style.left=sx0+'px';sp.style.top=sy0+'px';
              sp.style.background=cols[k%cols.length];
              sp.style.color=cols[k%cols.length];
              sp.style.setProperty('--sx',(Math.cos(ang)*rad).toFixed(1)+'px');
              sp.style.setProperty('--sy',(Math.sin(ang)*rad-22).toFixed(1)+'px');
              document.body.appendChild(sp);
              setTimeout(()=>{try{sp.remove()}catch(err){}},650);
            }
          }catch(err){}
          // テンポよく変わるレトロ読み込みログ
          const msgs=['INSERTING DISC','READING SHIZUKU.BIN','CHECKING CPU...','MOUNTING 3D WORLD','READY! LAUNCH!!'];
          if(status)status.textContent=msgs[0];
          barSegs.forEach((seg,i)=>{
            setTimeout(()=>{
              seg.classList.add('on');
              const mi=Math.min(msgs.length-2,Math.floor(i/Math.max(1,barSegs.length/3))+1);
              if(status&&drive&&drive.classList.contains('reading'))status.textContent=msgs[mi];
            },i*95);
          });
          setTimeout(()=>{
            if(drive){drive.classList.remove('reading');drive.classList.add('ready');}
            if(drv){drv.classList.remove('pop');void drv.offsetWidth;drv.classList.add('pop')}
            if(status)status.textContent=msgs[msgs.length-1];
            if(flash)flash.classList.add('go');
            playPikoonSfx();
            DISC_READY=true;
            TM.playAfter=Date.now()+1000;
            if(!TM.buf&&!TM.loading&&TM.fail<2)tmDecode();
            setTimeout(()=>{if(st==='title')tmPlay()},1000);
            try{if(st==='title')tmPlay()}catch(err){}
          },barSegs.length*95+80);
          // 入ったあと 1.55秒待ってからフェードアウトで切り替え
          setTimeout(showCreditsAndBoot, 1550);
        }
      }
      requestAnimationFrame(tickInsert);
    },860);
  }

  playBtn.addEventListener('click',runSequence);
  playBtn.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')runSequence(e)});
})();

/* ===== AIステージ作成（Geminiで生成。1人1日2回まで。サーバー側でも同じ上限を確認） ===== */
const AI_GAME_GUIDE="【AIへの指示】\n- あなたの名前は「AIアシスタント」です。\n- 「しずく」はゲームの主人公の名前で、あなたではありません。しずくを名乗ったり、しずくのように話したりしないでください。\n- ユーザーの質問に、親しみやすく簡潔な日本語で答えてください。\n- 下のゲーム説明にないことは推測せず、わからないと伝えてください。\n\n【ゲーム概要】しずくの冒険：横スクロールのアクションゲーム。ステージ1から順に進み、マップで次のステージへ進む。\n【操作（パソコン）】←→ または A・D：移動 ／ ↑ または W：ジャンプ（長押しで大ジャンプ）／ ↓ または S：しゃがむ ／ Space または M：攻撃 ／ B：ダッシュ ／ Enter：スタート・決定 ／ Esc：設定を閉じる。\n【操作（スマホ）】左のスティックで移動、JUMPボタンでジャンプ、💧ボタンで攻撃、ENTERボタンで決定。\n【タイトル画面】上下キーで項目を選び、Enterで決定。項目は、ゲームスタート／AIステージ作成／MAKE A GAME（ステージを作る）／THE GAME I MADE（作ったゲームをプレイ）／今週のランキング／実績／SETTING。\n【設定（MENU）】画面右上の MENU ボタンで開く。画面の比率（16:9・8:7）、画面の表示（8bit・GBC風・16bit・32bit）、フォント、フィルター、操作方式（ジャイロスティック／ボタン）、コントローラーの位置、音量（BGM・効果音）、マップに戻る、タイトルに戻る、詳細設定（進行状況のリセット、アカウント削除）。\n【ステージを作る（エディタ）】タイトルの MAKE A GAME で開く。パレットからブロックや敵、ゴールを選び、マス目をタップ（ドラッグ）して置く。プレイで試せる。保存すると「作ったゲームをプレイ」の一覧に入る。アップロードすると「みんなのステージ」に公開される（ニックネームでのサインインが必要）。\n【ブロックの種類】地面（1）、ブロック（2）、ハテナボックス（3：コインが出る、4：CPUが出る、9：無敵が出る）、土管（5）、緑棒（a）、鉄ブロック（i）、コイン。\n【敵】ロボット掃除機（rb）、スライム（sl）、敵1（ar）、黒い敵（bk）、弓の敵（av：矢を飛ばす）。\n【アイテム】バッテリー（緑のバッテリー）：取るとバッテリーが1増える。30個で1UP（残機+1）。HP：点数5000ごとにHPが1増える。隠しブロックにもHP+1がある。\n【ゴール】ゴールに触れるとステージクリア。\n【サインイン】ニックネーム（1〜10文字）だけで新規登録。使用済みのニックネームは登録できない。ランキング、みんなのステージ、進行状況の保存に使う。\n【進行状況】自動で保存される。設定の詳細設定からリセットできる。\n【AIステージ作成】タイトルの「AIステージ作成」から開く。下の「送信」でAIと文章で話せる（アイデア出し、ゲームの質問など）。「すぐに作成」でテーマからステージを作る。作ったステージは「プレイ」で遊べ、「ゲームを保存」で作ったゲームの一覧に入る。他の人が作ったステージは表示されない。\n";
const AI_RELAY_URL='https://script.google.com/macros/s/AKfycby3WXF-utZ5BVIHEtlB4SnjUxsVimF3VBfOJtDHAgISA-Iz7z5x3Qt3hHaexBxSz4BfMQ/exec';
const AI_DAILY_MAX=9999; /* 制作中のため回数制限オフ。本公開時は 2 に戻す */
let AI_OPEN=false,AI_LV=null;
function aiUserKey(){let k=localStorage.getItem('shizuku_nick');if(!k){k=localStorage.getItem('shizuku_aiuid');if(!k){k='g'+Math.random().toString(36).slice(2,10);try{localStorage.setItem('shizuku_aiuid',k)}catch(e){}}}return k}
function aiTodayKey(){const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function aiUsedToday(){try{const o=JSON.parse(localStorage.getItem('shizuku_ai_use')||'{}');return o.day===aiTodayKey()?(o.n||0):0}catch(e){return 0}}
function aiCountUp(){try{localStorage.setItem('shizuku_ai_use',JSON.stringify({day:aiTodayKey(),n:aiUsedToday()+1}))}catch(e){}}
function aiLeft(){return Math.max(0,AI_DAILY_MAX-aiUsedToday())}
function aiPrompt(theme){
  return 'あなたは横スクロールアクションゲーム「しずくの冒険」のステージを作るAIです。\n'
    +'次の仕様に従い、テーマに合ったステージを1つ、JSONオブジェクトだけで出力してください。説明文やコードブロックは付けないでください。\n'
    +'JSONの形: {"name":"ステージ名(20文字以内)","W":幅(80〜120の整数),"goal":ゴールのx,"goalY":12,"bg":"default"または"circuit","grid":[14個の文字列。各文字列の長さはWで、1つ目が一番上の行],"en":[["種類",x,立つ行],...],"bat":[[x,y],...]}\n'
    +'grid の記号: 0=空, 1=地面, i=鉄ブロック, 2=ブロック, 3=バッテリー入りハテナ, 4=Core i7入りハテナ, 5=土管, a=緑棒, 9=Ryzen入りレンガ, b=i5第6世代入りレンガ, c=i5第8世代入りレンガ, d=Core i7入りレンガ, e=i5第6世代入りハテナ, f=i5第8世代入りハテナ, g=Ryzen入りハテナ\n'
    +'en の種類は rb, sl, ar, bk のみ。立つ行は、その真下が地面や足場になる行にする。\n'
    +'ルール: 左端（x=0〜3）は地面にする。一番下の行は大部分を地面（1）にする。ゴールは地面の上に置く。ジャンプで届く高さの段差にする。敵とバッテリーは地面か足場の上に置く。\n'
    +'必ず入れる：バッテリー（bat）を3個以上、ハテナボックス（3, 4, 9 のいずれか）を2個以上、土管（5）を1本以上、敵（en）を2体以上。\n'
    +'間隔の参考：まずGoogle検索で「FCマリオブラザーズ ステージ 画像」を調べ、その結果（FCマリオブラザーズのステージ構成）を参考にしてください。床の穴の幅、段差の高さ、土管やブロックの間隔は、ジャンプで届く範囲に収め、ゆったり遊べる配置にしてください。\n'
    +'テーマ: '+theme+'\n';
}
function aiParse(text){
  const a=text.indexOf('{'),b=text.lastIndexOf('}');
  if(a<0||b<a)throw new Error('JSONが見つかりません');
  const o=JSON.parse(text.slice(a,b+1));
  // 形式のずれは直して使う（幅・行数・記号・範囲を、ゲームで読める形に合わせる）
  let W=Math.round(Number(o.W));
  const rows=Array.isArray(o.grid)?o.grid.map(r=>String(r==null?'':r)):[];
  if(!(W>=60&&W<=120)){W=Math.min(120,Math.max(60,rows.reduce((m,r)=>Math.max(m,r.length),0)||100))}
  const fixRow=r=>{let t=r.split('').map(ch=>/^[0-9a-gi]$/.test(ch)?ch:(ch==='I'?'i':'0')).join('');if(t.length>W)t=t.slice(0,W);while(t.length<W)t+='0';return t};
  let grid=rows.slice(-H).map(fixRow);
  while(grid.length<H)grid.unshift('0'.repeat(W));
  // 一番下の行が空っぽなら、地面を敷く（スタートできるように）
  if(!grid[H-1].replace(/0/g,''))grid[H-1]='1'.repeat(W);
  if(grid[H-1][2]==='0'&&!grid.some(r=>r[2]&&r[2]!=='0')){grid[H-1]=grid[H-1].slice(0,2)+'1'+grid[H-1].slice(3)}
  let goal=Math.round(Number(o.goal));
  if(!(goal>=5&&goal<=W-2))goal=W-10;
  let goalY=(o.goalY==null)?12:Math.round(Number(o.goalY));
  if(!(goalY>=0&&goalY<H))goalY=12;
  const en=(Array.isArray(o.en)?o.en:[]).filter(e=>Array.isArray(e)&&['rb','sl','ar','bk'].includes(e[0])&&Number.isInteger(e[1])&&e[1]>=0&&e[1]<W&&Number.isInteger(e[2])&&e[2]>=0&&e[2]<H).map(e=>[e[0],e[1],e[2]]);
  const bat=(Array.isArray(o.bat)?o.bat:[]).filter(b=>Array.isArray(b)&&Number.isInteger(b[0])&&Number.isInteger(b[1])&&b[0]>=0&&b[0]<W&&b[1]>=0&&b[1]<H).map(b=>[b[0],b[1]]);
  const name=String(o.name||'AIステージ').slice(0,20);
  const bg=o.bg==='circuit'?'circuit':'default';
  return {id:'',name:name,W:W,goal:goal,goalY:goalY,bg:bg,grid:grid,en:en,bat:bat};
}
function mkAiBtn(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText="font:bold 14px 'DotGothic16',sans-serif;padding:8px 14px;background:#000;color:#fff;border:2px solid #fff;border-radius:0;cursor:pointer";b.addEventListener('click',fn);return b}
const AI_HIST_KEY='shizuku_ai_hist';
const AI_TABS_KEY='shizuku_ai_tabs';
let AI_CUR_TAB=null;
let AI_SIDE_OPEN=false;
let AI_REC=null;

function aiTabsAll(){try{const a=JSON.parse(localStorage.getItem(AI_TABS_KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function aiTabsSave(all){try{localStorage.setItem(AI_TABS_KEY,JSON.stringify(all.slice(-60)))}catch(e){}}
function aiTabsMine(){
  const u=aiUserKey();
  let all=aiTabsAll();
  let mine=all.filter(t=>t.u===u);
  if(!mine.length){
    try{
      const leg=JSON.parse(localStorage.getItem(AI_HIST_KEY)||'[]').filter(x=>x.u===u);
      if(leg.length){
        const lastCard=[...leg].reverse().find(x=>x.lv);
        const firstTxt=leg.find(x=>x.t&&x.who==='user');
        const t={
          id:'tab'+Date.now(),
          u:u,
          title:firstTxt?String(firstTxt.t).slice(0,22):'これまでのチャット',
          msgs:leg.map(x=>{const c=Object.assign({},x);delete c.u;return c}),
          lastLv:lastCard?lastCard.lv:null,
          updatedAt:leg[leg.length-1].at||Date.now()
        };
        all.push(t);aiTabsSave(all);mine=[t];
      }
    }catch(e){}
  }
  return mine.sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
}
function aiTabCreate(){
  const u=aiUserKey();
  const t={id:'tab'+Date.now()+'_'+Math.random().toString(36).slice(2,5),u:u,title:'新しいチャット',msgs:[],lastLv:null,updatedAt:Date.now()};
  const all=aiTabsAll();all.push(t);aiTabsSave(all);
  AI_CUR_TAB=t.id;
  return t;
}
function aiTabGet(id){
  const mine=aiTabsMine();
  if(id){const f=mine.find(t=>t.id===id);if(f)return f;}
  if(AI_CUR_TAB){const f=mine.find(t=>t.id===AI_CUR_TAB);if(f)return f;}
  if(mine.length){AI_CUR_TAB=mine[0].id;return mine[0];}
  return aiTabCreate();
}
function aiTabPush(tabId,item){
  const all=aiTabsAll();
  const t=all.find(x=>x.id===tabId&&x.u===aiUserKey());
  if(!t)return item;
  item.at=item.at||Date.now();
  t.msgs=Array.isArray(t.msgs)?t.msgs:[];
  t.msgs.push(item);
  if(t.msgs.length>120)t.msgs=t.msgs.slice(-120);
  if(item.k==='msg'&&item.who==='user'&&(!t.title||t.title==='新しいチャット')){
    t.title=String(item.t||'').replace(/\s+/g,' ').trim().slice(0,22)||'新しいチャット';
  }
  if(item.k==='card'&&item.lv)t.lastLv=item.lv;
  t.updatedAt=Date.now();
  aiTabsSave(all);
  return item;
}
function aiTabMarkSaved(tabId,item){
  const all=aiTabsAll();
  const t=all.find(x=>x.id===tabId&&x.u===aiUserKey());
  if(!t||!Array.isArray(t.msgs))return;
  const h=t.msgs.find(x=>x.at===item.at&&x.k==='card');
  if(h)h.saved=true;
  aiTabsSave(all);
}
function aiTabDelete(tabId){
  const u=aiUserKey();
  const all=aiTabsAll().filter(x=>!(x.id===tabId&&x.u===u));
  aiTabsSave(all);
  if(AI_CUR_TAB===tabId){
    const mine=all.filter(x=>x.u===u).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
    AI_CUR_TAB=mine.length?mine[0].id:null;
  }
}
function aiAdjustPrompt(prevLv,req){
  const base=aiPrompt(req);
  const compact=JSON.stringify({
    name:prevLv.name,W:prevLv.W,goal:prevLv.goal,goalY:prevLv.goalY,bg:prevLv.bg,
    grid:prevLv.grid,en:prevLv.en,bat:prevLv.bat
  });
  return base+'\n\n【重要：これは同じタブ内のステージ調整・再生成です】\n直前のステージJSONをもとに、ユーザーの追加指示を反映して全体を修正・再生成してください。\n指示された部分を中心に変更し、指示されていない特徴はできるだけ活かしてください。\n\n直前のステージJSON:\n'+compact+'\n\n追加の調整指示:\n'+req;
}

function aiSparkSvg(size,id){
  const gid='ai-g-'+(id||'s');
  return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 28 28" fill="none" aria-hidden="true" style="display:block;flex:none">'
    +'<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">'
    +'<stop offset="0%" stop-color="#4285f4"/><stop offset="50%" stop-color="#9b72cb"/><stop offset="100%" stop-color="#d96570"/>'
    +'</linearGradient></defs>'
    +'<path d="M14 2C14 9.5 18.5 14 26 14C18.5 14 14 18.5 14 26C14 18.5 9.5 14 2 14C9.5 14 14 9.5 14 2Z" fill="url(#'+gid+')"/>'
    +'</svg>';
}
function aiMenuSvg(){
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">'
    +'<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>'
    +'</svg>';
}
function aiPlusSvg(){
  return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">'
    +'<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'
    +'</svg>';
}
function aiStyle(){
  if(document.getElementById('ai-style'))return;
  const st=document.createElement('style');st.id='ai-style';
  st.textContent=`
  @keyframes aiIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  @keyframes aiSpin{0%{transform:rotate(0deg) scale(1)}50%{transform:rotate(180deg) scale(.86)}100%{transform:rotate(360deg) scale(1)}}
  @keyframes aiShimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
  @keyframes aiPulse{0%{box-shadow:0 0 0 0 rgba(217,101,112,.55)}70%{box-shadow:0 0 0 10px rgba(217,101,112,0)}100%{box-shadow:0 0 0 0 rgba(217,101,112,0)}}
  body[data-font] #ai-ov,body[data-font] #ai-ov *,#ai-ov,#ai-ov *{font-family:system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif!important}
  #ai-ov{background:radial-gradient(900px 420px at 50% -120px,rgba(66,133,244,.14),transparent 65%),radial-gradient(640px 320px at 85% -40px,rgba(155,114,203,.11),transparent 65%),#131314;color:#e3e3e3}
  .ai-in{animation:aiIn .32s cubic-bezier(.2,.7,.2,1) both}
  .ai-spin{animation:aiSpin 2.4s cubic-bezier(.45,.05,.55,.95) infinite}
  .ai-grad-txt{background:linear-gradient(74deg,#4285f4 0%,#9b72cb 45%,#d96570 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
  .ai-bar-shim{height:10px;border-radius:999px;background:linear-gradient(90deg,#1f2023 0%,#303846 40%,#3d3246 55%,#1f2023 100%);background-size:200% 100%;animation:aiShimmer 1.6s linear infinite}
  .ai-composer{transition:border-color .2s ease,box-shadow .2s ease}
  .ai-composer:focus-within{border-color:#5a6ea8!important;box-shadow:0 0 0 3px rgba(66,133,244,.16),0 8px 28px rgba(0,0,0,.35)!important}
  #ai-ov button{transition:transform .12s ease,background .18s ease,border-color .18s ease,opacity .18s ease,filter .18s ease}
  #ai-ov button:hover:not(:disabled){filter:brightness(1.08)}
  #ai-ov button:active:not(:disabled){transform:scale(.96)}
  #ai-ov button:disabled{opacity:.42;cursor:default}
  #ai-ov .ai-close:hover:not(:disabled){background:#282a2c!important}
  #ai-ov .ai-ghost:hover:not(:disabled){background:rgba(255,255,255,.08)!important}
  #ai-ov textarea::placeholder{color:#8e918f;text-shadow:none}
  /* === AI画面フォントの3Dブロック風奥行き（ブロックと同程度の立体感） === */
  #ai-ov, #ai-ov *{
    text-shadow:
      1px 1px 0 #1a2034,
      2px 2px 0 #14192a,
      3px 3px 0 #0e1220,
      4px 5px 7px rgba(0,0,0,.48);
  }
  #ai-ov h1, #ai-ov h2, #ai-ov h3,
  #ai-ov #ai-make-btn,
  #ai-ov [style*="font-size:2"],
  #ai-ov [style*="font-size: 2"],
  #ai-ov [style*="font-size:3"],
  #ai-ov [style*="font-size: 3"]{
    text-shadow:
      1px 1px 0 #263152,
      2px 2px 0 #1f2844,
      3px 3px 0 #182038,
      4px 4px 0 #12182b,
      5px 5px 0 #0c101e,
      6px 6px 0 #070a14,
      8px 11px 14px rgba(0,0,0,.58);
  }
  #ai-ov textarea, #ai-ov input{
    text-shadow:
      1px 1px 0 #121624,
      2px 2px 0 #0a0d16;
  }
  #ai-msgs{scroll-behavior:smooth;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#3a3c3f transparent}
  #ai-msgs::-webkit-scrollbar{width:6px}
  #ai-msgs::-webkit-scrollbar-thumb{background:#3a3c3f;border-radius:999px}
  .ai-mic{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:transparent;color:#c4c7c5;border:1px solid transparent;cursor:pointer;padding:0;flex:none}
  .ai-mic:hover:not(:disabled){background:#282a2c;color:#e3e3e3}
  .ai-mic.ai-mic-on{background:#d96570;color:#fff;border-color:#d96570;animation:aiPulse 1.4s ease-out infinite}
  #ai-side{position:fixed;top:0;left:0;bottom:0;width:min(280px,82vw);background:#1b1c1d;border-right:1px solid #2c2d30;z-index:9670;display:flex;flex-direction:column;box-sizing:border-box;padding:calc(12px + env(safe-area-inset-top,0px)) 12px calc(12px + env(safe-area-inset-bottom,0px)) calc(12px + env(safe-area-inset-left,0px));transform:translateX(-100%);transition:transform .22s cubic-bezier(.2,.7,.2,1);box-shadow:8px 0 32px rgba(0,0,0,.45)}
  #ai-side.open{transform:translateX(0)}
  #ai-side-bg{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9660;opacity:0;pointer-events:none;transition:opacity .2s ease}
  #ai-side-bg.open{opacity:1;pointer-events:auto}
  .ai-tab-item{display:flex;align-items:center;gap:6px;padding:9px 10px;border-radius:12px;cursor:pointer;color:#c4c7c5;font-size:13px;line-height:1.35;background:transparent;border:0;width:100%;text-align:left;box-sizing:border-box}
  .ai-tab-item:hover{background:#282a2c;color:#e3e3e3}
  .ai-tab-item.active{background:#004a77;color:#c2e7ff;font-weight:500}
  .ai-tab-del{opacity:.55;border:0;background:transparent;color:inherit;cursor:pointer;font-size:14px;padding:2px 6px;border-radius:8px;flex:none}
  .ai-tab-del:hover{opacity:1;background:rgba(255,255,255,.12)}
  @media (prefers-reduced-motion:reduce){.ai-in,.ai-spin,.ai-bar-shim,.ai-mic.ai-mic-on,#ai-side,#ai-side-bg{animation:none;transition:none}}`;
  document.head.appendChild(st)}
function aiBtn(label,kind,fn){const b=document.createElement('button');b.type='button';
  const base='display:inline-flex;align-items:center;justify-content:center;gap:6px;font:500 14px/1 system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;padding:10px 16px;border-radius:999px;cursor:pointer;white-space:nowrap;letter-spacing:.01em;';
  if(kind==='primary'){
    b.style.cssText=base+'background:linear-gradient(100deg,#3b82f6 0%,#7c6ad6 58%,#c95e75 100%);color:#fff;border:0;font-weight:600;box-shadow:0 2px 10px rgba(66,133,244,.28)';
    b.textContent=label;
  }else if(kind==='blue'){
    b.style.cssText=base+'background:#a8c7fa;color:#062e6f;border:0;font-weight:600';
    b.textContent=label;
  }else if(kind==='icon'){
    b.className='ai-close';
    b.style.cssText='display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:transparent;color:#c4c7c5;border:0;cursor:pointer;font-size:18px;padding:0;flex:none';
    b.textContent=label;
  }else{
    b.className='ai-ghost';
    b.style.cssText=base+'background:#282a2c;color:#e3e3e3;border:1px solid #3c4043';
    b.textContent=label;
  }
  b.addEventListener('click',fn);return b}
function aiBubble(text,who){
  if(who==='user'){
    const d=document.createElement('div');d.className='ai-in';d.textContent=text;
    d.style.cssText='align-self:flex-end;max-width:min(82%,520px);background:#282a2c;color:#e3e3e3;padding:11px 16px;border-radius:20px 20px 6px 20px;white-space:pre-wrap;word-break:break-word;font-size:15px;line-height:1.6';
    return d;
  }
  const row=document.createElement('div');row.className='ai-in';
  row.style.cssText='align-self:flex-start;display:flex;align-items:flex-start;gap:12px;max-width:94%;padding:2px 0';
  const av=document.createElement('div');av.style.cssText='width:24px;height:24px;display:flex;align-items:center;justify-content:center;margin-top:2px;flex:none';
  av.innerHTML=aiSparkSvg(20,'m'+Math.random().toString(36).slice(2,7));
  const body=document.createElement('div');body.textContent=text;
  body.style.cssText='color:#e3e3e3;white-space:pre-wrap;word-break:break-word;font-size:15px;line-height:1.75;min-width:0';
  row.append(av,body);
  return row}
function aiWelcome(){
  const w=document.createElement('div');w.className='ai-in';
  w.style.cssText='margin:auto 0;padding:24px 6px 12px;display:flex;flex-direction:column;gap:8px';
  const ico=document.createElement('div');ico.style.cssText='margin-bottom:4px';ico.innerHTML=aiSparkSvg(36,'w');
  const h=document.createElement('div');h.className='ai-grad-txt';h.textContent='こんにちは。';
  h.style.cssText='font-size:clamp(28px,6vw,38px);font-weight:600;line-height:1.25;letter-spacing:-.02em;width:fit-content';
  const sub=document.createElement('div');sub.textContent='どのようなステージを作りますか？';
  sub.style.cssText='font-size:clamp(18px,4vw,24px);font-weight:500;color:#c4c7c5;line-height:1.35';
  const tip=document.createElement('div');tip.textContent='同じタブの中で、作ったステージの相談・調整・再生成を続けられます。別のステージを作るなら左上の「≡」から新しいチャットを開いてください。';
  tip.style.cssText='font-size:13px;color:#8e918f;line-height:1.6;margin-top:6px;max-width:480px';
  w.append(ico,h,sub,tip);
  return w}
function aiWaiting(steps){
  const row=document.createElement('div');row.className='ai-in';
  row.style.cssText='align-self:flex-start;display:flex;align-items:flex-start;gap:12px;width:min(100%,340px);padding:4px 0';
  const av=document.createElement('div');av.className='ai-spin';av.style.cssText='width:24px;height:24px;display:flex;align-items:center;justify-content:center;flex:none;margin-top:1px';
  av.innerHTML=aiSparkSvg(22,'p'+Math.random().toString(36).slice(2,7));
  const box=document.createElement('div');box.style.cssText='flex:1;display:flex;flex-direction:column;gap:8px;min-width:0';
  const label=document.createElement('div');label.style.cssText='color:#c4c7c5;font-size:14px;line-height:1.5';
  let i=0;label.textContent=steps[0];
  if(steps.length>1)row._t=setInterval(()=>{i=(i+1)%steps.length;label.textContent=steps[i]},2200);
  const b1=document.createElement('div');b1.className='ai-bar-shim';b1.style.width='92%';
  const b2=document.createElement('div');b2.className='ai-bar-shim';b2.style.width='68%';
  box.append(label,b1,b2);gmTraceAttach(box);
  row.append(av,box);
  return row}
function aiCard(item,tabId){
  const lv=item.lv;
  const row=document.createElement('div');row.className='ai-in';
  row.style.cssText='align-self:flex-start;display:flex;align-items:flex-start;gap:12px;width:min(100%,480px)';
  const av=document.createElement('div');av.style.cssText='width:24px;height:24px;display:flex;align-items:center;justify-content:center;margin-top:14px;flex:none';
  av.innerHTML=aiSparkSvg(20,'c'+Math.random().toString(36).slice(2,7));
  const c=document.createElement('div');
  c.style.cssText='flex:1;min-width:0;background:#1e1f20;border:1px solid #303134;border-radius:20px;padding:16px 18px;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.28)';
  const t=document.createElement('div');t.textContent=item.adjusted?'ステージを調整・再生成しました':'ステージができました';t.style.cssText='font-size:12px;font-weight:500;color:#a8c7fa;margin-bottom:6px;letter-spacing:.02em';
  const n=document.createElement('div');n.textContent=lv.name;n.style.cssText='font-size:19px;font-weight:600;color:#e3e3e3;margin-bottom:10px;line-height:1.35;word-break:break-word';
  const meta=document.createElement('div');meta.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px';
  [['横幅',lv.W],['敵',lv.en.length],['バッテリー',lv.bat.length]].forEach(p=>{
    const chip=document.createElement('span');chip.textContent=p[0]+' '+p[1];
    chip.style.cssText='font-size:12px;color:#c4c7c5;background:#282a2c;border:1px solid #35373a;padding:4px 10px;border-radius:999px';
    meta.appendChild(chip);
  });
  const btnRow=document.createElement('div');btnRow.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
  const saveBtn=aiBtn(item.saved?'保存済み':'保存','ghost',()=>{
    if(item.saved)return;
    const own=loadList('shizuku_levels');
    own.push(Object.assign({},lv,{id:'ai'+Date.now()}));
    storeList('shizuku_levels',own);
    item.saved=true;aiTabMarkSaved(tabId,item);saveBtn.textContent='保存済み';
  });
  const tweakBtn=aiBtn('調整・再生成','ghost',()=>{
    const ta=document.getElementById('ai-ta');
    if(ta){
      ta.placeholder='例：敵を少し減らして、バッテリーを増やして';
      ta.focus();
    }
  });
  btnRow.append(aiBtn('プレイ','blue',()=>{AI_LV=lv;aiHide();playLevel(lv,'ai');aiMakeBar()}),tweakBtn,saveBtn);
  c.append(t,n,meta,btnRow);
  row.append(av,c);
  return row}
function aiSyncMakeBtn(){
  const tab=aiTabGet();
  const makeBtn=document.getElementById('ai-make-btn');
  const ta=document.getElementById('ai-ta');
  if(makeBtn){makeBtn.textContent=tab&&tab.lastLv?'調整・再生成':'すぐに作成';}
  if(ta&&!AI_REC){
    ta.placeholder=tab&&tab.lastLv?'このステージの調整内容を入力（または相談）':'Geminiに相談、または作りたいステージを入力';
  }
}
function aiSetSide(open){
  AI_SIDE_OPEN=!!open;
  const side=document.getElementById('ai-side');
  const bg=document.getElementById('ai-side-bg');
  if(side)side.classList.toggle('open',AI_SIDE_OPEN);
  if(bg)bg.classList.toggle('open',AI_SIDE_OPEN);
}
function aiRenderTabs(msgs,left){
  const list=document.getElementById('ai-tab-list');
  if(!list)return;
  list.textContent='';
  const mine=aiTabsMine();
  mine.forEach(t=>{
    const wrap=document.createElement('div');
    wrap.className='ai-tab-item'+(t.id===AI_CUR_TAB?' active':'');
    const title=document.createElement('span');
    title.style.cssText='flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    title.textContent=(t.lastLv?'🎮 ':'')+String(t.title||'新しいチャット');
    wrap.appendChild(title);
    wrap.addEventListener('click',()=>{
      AI_CUR_TAB=t.id;
      aiSetSide(false);
      aiRenderHist(msgs,left);
      aiRenderTabs(msgs,left);
    });
    const del=document.createElement('button');
    del.type='button';del.className='ai-tab-del';del.textContent='×';del.title='このチャットを削除';
    del.addEventListener('click',e=>{
      e.stopPropagation();
      aiTabDelete(t.id);
      aiRenderHist(msgs,left);
      aiRenderTabs(msgs,left);
    });
    wrap.appendChild(del);
    list.appendChild(wrap);
  });
}
function aiMicSvg(){
  return '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    +'<rect x="9" y="2" width="6" height="11" rx="3"/>'
    +'<path d="M5 10a7 7 0 0 0 14 0"/>'
    +'<line x1="12" y1="17" x2="12" y2="21"/>'
    +'<line x1="8" y1="21" x2="16" y2="21"/>'
    +'</svg>';
}
function aiMicStop(){
  if(AI_REC){const r=AI_REC;AI_REC=null;try{r.stop()}catch(e){}}
  const mb=document.getElementById('ai-mic-btn');
  if(mb){mb.classList.remove('ai-mic-on');mb.setAttribute('aria-pressed','false');mb.title='音声入力';}
  aiSyncMakeBtn();
}
function aiMicToggle(ta,left){
  if(AI_REC){aiMicStop();return;}
  const SR=/** @type {any} */ (window).SpeechRecognition||/** @type {any} */ (window).webkitSpeechRecognition;
  if(!SR){
    left.textContent='このブラウザは音声入力に対応していません';
    return;
  }
  const rec=new SR();
  rec.lang='ja-JP';
  rec.interimResults=true;
  rec.continuous=false;
  const base=String(ta.value||'').trim();
  const mb=document.getElementById('ai-mic-btn');
  AI_REC=rec;
  if(mb){mb.classList.add('ai-mic-on');mb.setAttribute('aria-pressed','true');mb.title='録音中（クリックで停止）';}
  ta.placeholder='お話しください…（もう一度押すと停止）';
  left.textContent='音声を聞き取り中…';
  rec.onresult=e=>{
    let finalTxt='',interimTxt='';
    for(let i=0;i<e.results.length;i++){
      const s=e.results[i][0].transcript;
      if(e.results[i].isFinal)finalTxt+=s;
      else interimTxt+=s;
    }
    const merged=(base?(base+' '):'')+(finalTxt+interimTxt);
    ta.value=merged.slice(0,300);
    ta.scrollTop=ta.scrollHeight;
  };
  rec.onerror=e=>{
    const msg=e&&e.error==='not-allowed'?'マイクの使用が許可されていません'
      :e&&e.error==='no-speech'?'音声が聞き取れませんでした'
      :e&&e.error==='audio-capture'?'マイクが見つかりませんでした'
      :'音声入力エラー（'+(e&&e.error||'不明')+'）';
    aiMicStop();
    left.textContent=msg;
  };
  rec.onend=()=>{
    const wasActive=AI_REC===rec;
    if(wasActive)AI_REC=null;
    const m=document.getElementById('ai-mic-btn');
    if(m){m.classList.remove('ai-mic-on');m.setAttribute('aria-pressed','false');m.title='音声入力';}
    aiSyncMakeBtn();
    if(wasActive)left.textContent=aiLeftText();
  };
  try{rec.start();}catch(e){aiMicStop();left.textContent='音声入力を開始できませんでした';}
}
function aiHide(){aiMicStop();aiSetSide(false);const ov=document.getElementById('ai-ov');if(ov){ov.querySelectorAll('*').forEach(el=>{if(el._t)clearInterval(el._t)});ov.remove()}AI_OPEN=false}
function aiShow(){
  if(AI_OPEN)return;AI_OPEN=true;aiStyle();
  aiTabGet();
  const ov=document.createElement('div');ov.id='ai-ov';
  ov.style.cssText="position:fixed;inset:0;width:100%;height:100vh;height:100dvh;z-index:9650;display:flex;justify-content:center;font-family:system-ui,-apple-system,'Hiragino Sans','Noto Sans JP',sans-serif;color:#e3e3e3";

  const sideBg=document.createElement('div');sideBg.id='ai-side-bg';
  sideBg.addEventListener('click',()=>aiSetSide(false));
  const side=document.createElement('div');side.id='ai-side';
  const sideTop=document.createElement('div');sideTop.style.cssText='display:flex;align-items:center;justify-content:space-between;margin-bottom:12px';
  const sideBrand=document.createElement('div');sideBrand.style.cssText='display:flex;align-items:center;gap:8px;font-size:15px;font-weight:500;color:#e3e3e3';
  sideBrand.innerHTML=aiSparkSvg(18,'sb')+'<span>チャット履歴</span>';
  sideTop.append(sideBrand,aiBtn('✕','icon',()=>aiSetSide(false)));
  const newBtn=document.createElement('button');newBtn.type='button';
  newBtn.style.cssText='display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:10px 14px;border-radius:999px;background:#282a2c;border:1px solid #3c4043;color:#e3e3e3;font-size:14px;font-weight:500;cursor:pointer;margin-bottom:14px';
  newBtn.innerHTML=aiPlusSvg()+'<span>新しいチャット</span>';
  const tabList=document.createElement('div');tabList.id='ai-tab-list';
  tabList.style.cssText='flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:4px';
  side.append(sideTop,newBtn,tabList);

  const wrap=document.createElement('div');
  wrap.style.cssText='width:100%;height:100%;display:flex;flex-direction:column;box-sizing:border-box;padding:env(safe-area-inset-top,0px) max(14px,env(safe-area-inset-right,0px)) 0 max(14px,env(safe-area-inset-left,0px))';
  const head=document.createElement('div');head.style.cssText='width:100%;max-width:780px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 4px;flex:none';
  const leftHead=document.createElement('div');leftHead.style.cssText='display:flex;align-items:center;gap:6px;min-width:0';
  const menuBtn=document.createElement('button');menuBtn.type='button';menuBtn.className='ai-close';
  menuBtn.title='チャット一覧（タブ）';menuBtn.setAttribute('aria-label','チャット一覧');
  menuBtn.style.cssText='display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:transparent;color:#c4c7c5;border:0;cursor:pointer;padding:0;flex:none';
  menuBtn.innerHTML=aiMenuSvg();
  menuBtn.addEventListener('click',()=>{aiRenderTabs(msgs,left);aiSetSide(!AI_SIDE_OPEN)});
  const brand=document.createElement('div');brand.style.cssText='display:flex;align-items:center;gap:8px;min-width:0';
  const spark=document.createElement('div');spark.innerHTML=aiSparkSvg(22,'h');
  const titleWrap=document.createElement('div');titleWrap.style.cssText='display:flex;align-items:baseline;gap:8px;min-width:0';
  const name=document.createElement('span');name.textContent='Gemini';name.style.cssText='font-size:20px;font-weight:500;color:#e3e3e3;letter-spacing:-.01em';
  const pw=document.createElement('span');pw.textContent='ステージAI';pw.style.cssText='font-size:12px;font-weight:500;color:#a8c7fa;background:rgba(168,199,250,.12);padding:3px 9px;border-radius:999px;white-space:nowrap';
  titleWrap.append(name,pw);
  brand.append(spark,titleWrap);
  leftHead.append(menuBtn,brand);
  const rightHead=document.createElement('div');rightHead.style.cssText='display:flex;align-items:center;gap:4px';
  const quickNew=document.createElement('button');quickNew.type='button';quickNew.className='ai-close';
  quickNew.title='新しいチャット';quickNew.setAttribute('aria-label','新しいチャット');
  quickNew.style.cssText='display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:transparent;color:#c4c7c5;border:0;cursor:pointer;padding:0;flex:none';
  quickNew.innerHTML=aiPlusSvg();
  rightHead.append(quickNew,aiBtn('✕','icon',aiHide));
  head.append(leftHead,rightHead);

  const msgs=document.createElement('div');msgs.id='ai-msgs';
  msgs.style.cssText='flex:1;min-height:0;width:100%;max-width:760px;margin:0 auto;box-sizing:border-box;overflow-y:auto;display:flex;flex-direction:column;gap:20px;padding:14px 6px 20px;-webkit-overflow-scrolling:touch';
  const foot=document.createElement('div');foot.style.cssText='flex:none;width:100%;max-width:760px;margin:0 auto;box-sizing:border-box;padding:6px 0 calc(12px + env(safe-area-inset-bottom,0px))';
  const box=document.createElement('div');box.className='ai-composer';
  box.style.cssText='display:flex;flex-direction:column;gap:8px;background:#1e1f20;border:1px solid #303134;border-radius:26px;padding:12px 12px 10px 18px;box-shadow:0 4px 20px rgba(0,0,0,.3)';
  const ta=document.createElement('textarea');ta.id='ai-ta';ta.rows=2;ta.maxLength=300;ta.placeholder='Geminiに相談、または作りたいステージを入力';
  ta.style.cssText="width:100%;box-sizing:border-box;resize:none;background:transparent;border:0;outline:0;color:#e3e3e3;font:16px/1.5 system-ui,-apple-system,'Hiragino Sans','Noto Sans JP',sans-serif;padding:2px 0;max-height:120px";
  const bar=document.createElement('div');bar.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap';
  const left=document.createElement('div');left.id='ai-left';left.style.cssText='font-size:12px;color:#8e918f;padding-left:2px';
  const row=document.createElement('div');row.style.cssText='display:flex;justify-content:flex-end;gap:8px;margin-left:auto';
  const micBtn=document.createElement('button');micBtn.type='button';micBtn.id='ai-mic-btn';micBtn.className='ai-mic';micBtn.title='音声入力';micBtn.setAttribute('aria-label','音声入力');micBtn.setAttribute('aria-pressed','false');micBtn.innerHTML=aiMicSvg();
  micBtn.addEventListener('click',()=>aiMicToggle(ta,left));
  const chatBtn=aiBtn('送信','ghost',()=>{aiMicStop();aiChat(ta,[micBtn,chatBtn,makeBtn],msgs,left)});
  const makeBtn=aiBtn('すぐに作成','primary',()=>{aiMicStop();aiMake(ta,[micBtn,chatBtn,makeBtn],msgs,left)});
  makeBtn.id='ai-make-btn';
  row.append(micBtn,chatBtn,makeBtn);
  bar.append(left,row);
  box.append(ta,bar);foot.append(box);
  const note=document.createElement('div');note.textContent='Powered by Gemini・AIの回答や生成ステージは内容をご確認ください。';
  note.style.cssText='text-align:center;font-size:11px;color:#6e7278;margin-top:8px';
  foot.append(note);
  wrap.append(head,msgs,foot);ov.append(sideBg,side,wrap);document.body.appendChild(ov);

  const onNew=()=>{aiMicStop();aiTabCreate();aiSetSide(false);aiRenderHist(msgs,left);aiRenderTabs(msgs,left);ta.focus()};
  newBtn.addEventListener('click',onNew);
  quickNew.addEventListener('click',onNew);
  aiRenderHist(msgs,left);
  aiRenderTabs(msgs,left);
}
function aiLeftText(){return AI_DAILY_MAX>=9999?'制作中：回数制限なし':'今日の残り：'+aiLeft()+'回（1日'+AI_DAILY_MAX+'回まで）'}
function aiRenderHist(msgs,left){
  msgs.textContent='';
  const tab=aiTabGet();
  const hist=tab&&Array.isArray(tab.msgs)?tab.msgs:[];
  if(!hist.length)msgs.appendChild(aiWelcome());
  hist.forEach(item=>{
    if(item.k==='msg'){msgs.appendChild(aiBubble(item.t,item.who))}
    else if(item.k==='card'){msgs.appendChild(aiCard(item,tab.id))}
    else{msgs.appendChild(aiBubble(item.t,'user'));msgs.appendChild(aiCard(item,tab.id))}
  });
  left.textContent=aiLeftText();
  aiSyncMakeBtn();
  msgs.scrollTop=msgs.scrollHeight;
}
function aiNetError(e){
  const m=String(e&&e.message||e);
  return '通信できませんでした（'+m+'）。GASのデプロイで「アクセスできるユーザー」が「全員」になっているか、URLが最新か確認してください。'
}
async function aiReadJson(r){
  const t=await r.text();
  try{return JSON.parse(t)}catch(e){throw new Error('サーバーの応答が想定外です：'+t.replace(/\s+/g,' ').slice(0,120))}
}
function aiErrMsg(d,fallback){
  if(d&&d.status===503)return 'AIが今混み合っています（503）。少し時間をおいて、もう一度お試しください。';
  if(d&&d.status===429)return '今は利用が集中しています（429）。少し待ってから試してください。';
  return (d&&d.error)||fallback;
}
function aiSetBusy(btns,on){btns.forEach(b=>b.disabled=on)}
async function aiChat(ta,btns,msgs,left){
  const text=String(ta.value||'').trim();
  if(!text)return;
  const tab=aiTabGet();
  ta.value='';aiSetBusy(btns,true);
  if(!tab.msgs.length)msgs.textContent='';
  msgs.appendChild(aiBubble(text,'user'));aiTabPush(tab.id,{k:'msg',who:'user',t:text});aiRenderTabs(msgs,left);
  const pending=aiWaiting(['考えています…']);msgs.appendChild(pending);msgs.scrollTop=msgs.scrollHeight;
  const curTab=aiTabGet(tab.id);
  const recent=curTab.msgs.filter(x=>x.k==='msg').slice(-8).map(x=>({role:x.who==='user'?'ユーザー':'AI',text:x.t}));
  const guideWithLv=curTab.lastLv
    ?(AI_GAME_GUIDE+'\n\n【このタブの現在のステージ情報】名前:'+curTab.lastLv.name+' / 横幅:'+curTab.lastLv.W+' / 敵:'+curTab.lastLv.en.length+' / バッテリー:'+curTab.lastLv.bat.length)
    :AI_GAME_GUIDE;
  gmTrace('会話履歴をまとめています');
  const traceTimer=setInterval(()=>gmTrace('Geminiから回答を待っています'),1100);
  try{
    gmTrace('相談内容をGeminiへ送信しています');
    const r=await fetch(AI_RELAY_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'chat',user:aiUserKey(),messages:recent,guide:guideWithLv})});
    const d=await aiReadJson(r);
    clearInterval(pending._t);
    if(!d.ok){pending.replaceWith(aiBubble(aiErrMsg(d,'返事を受け取れませんでした'),'ai'));return}
    pending.replaceWith(aiBubble(String(d.text||'').trim()||'（返事が空でした）','ai'));
    aiTabPush(tab.id,{k:'msg',who:'ai',t:String(d.text||'').trim()});
  }catch(e){
    clearInterval(pending._t);
    pending.replaceWith(aiBubble(aiNetError(e),'ai'));
  }finally{
    clearInterval(traceTimer);
    aiSetBusy(btns,false);left.textContent=aiLeftText();aiRenderTabs(msgs,left);msgs.scrollTop=msgs.scrollHeight;
  }
}
async function aiMake(ta,btns,msgs,left){
  const theme=String(ta.value||'').trim();
  if(!theme)return;
  if(aiLeft()<=0){msgs.appendChild(aiBubble('今日は'+AI_DAILY_MAX+'回まで作れます。明日また試してください。','ai'));msgs.scrollTop=msgs.scrollHeight;return}
  const tab=aiTabGet();
  const isAdjust=!!tab.lastLv;
  ta.value='';aiSetBusy(btns,true);
  if(!tab.msgs.length)msgs.textContent='';
  msgs.appendChild(aiBubble(theme,'user'));aiTabPush(tab.id,{k:'msg',who:'user',t:theme});aiRenderTabs(msgs,left);
  const steps=isAdjust
    ?['調整内容を読み取っています…','現在のステージを修正しています…','敵とバッテリーを再配置しています…','形式を確認しています…']
    :['テーマを読み取っています…','地形を組み立てています…','敵とバッテリーを配置しています…','形式を確認しています…'];
  const pending=aiWaiting(steps);
  msgs.appendChild(pending);msgs.scrollTop=msgs.scrollHeight;
  gmTrace('ステージの条件を整理しています');
  const traceTimer=setInterval(()=>gmTrace(isAdjust?'ステージデータを調整しています':'ステージデータを組み立てています'),1100);
  try{
    const prompt=isAdjust?aiAdjustPrompt(tab.lastLv,theme):aiPrompt(theme);
    gmTrace('Geminiへステージ生成を依頼しています');
    const r=await fetch(AI_RELAY_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'generateStage',user:aiUserKey(),prompt:prompt})});
    const d=await aiReadJson(r);
    clearInterval(pending._t);
    if(!d.ok){pending.replaceWith(aiBubble(aiErrMsg(d,'生成に失敗しました'),'ai'));return}
    aiCountUp();
    const lv=aiParse(String(d.text||''));
    const item=aiTabPush(tab.id,{k:'card',lv:lv,saved:false,adjusted:isAdjust});
    pending.replaceWith(aiCard(item,tab.id));
    aiSyncMakeBtn();
    aiRenderTabs(msgs,left);
  }catch(e){
    clearInterval(pending._t);
    pending.replaceWith(aiBubble(aiNetError(e),'ai'));
  }finally{
    clearInterval(traceTimer);
    aiSetBusy(btns,false);left.textContent=aiLeftText();msgs.scrollTop=msgs.scrollHeight;
  }
}
function aiMakeBar(){
  if(document.getElementById('ai-bar'))return;
  const bar=document.createElement('div');bar.id='ai-bar';
  bar.style.cssText='position:fixed;top:0;left:0;right:0;z-index:40;display:none;justify-content:center;gap:10px;padding:6px;background:rgba(0,0,0,.6);box-sizing:border-box';
  const sv=mkAiBtn('ゲームを保存',()=>{
    if(!AI_LV)return;
    const own=loadList('shizuku_levels');
    own.push(Object.assign({},AI_LV,{id:'ai'+Date.now()}));
    storeList('shizuku_levels',own);
    sv.textContent='保存しました';sv.disabled=true;
  });
  const cl=mkAiBtn('ゲームを閉じる',()=>{CUR_LV=null;RET='title';aiBackToTitle()});
  bar.append(sv,cl);
  document.body.appendChild(bar);
}
function aiBackToTitle(){st='title';const ab=document.getElementById('ai-bar');if(ab)ab.style.display='none';}
