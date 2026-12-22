// Probability plots for three different questions, calculated from the sample spaces.
import {createRequire} from 'node:module'
const {chromium}=createRequire(process.cwd()+'/app/package.json')('playwright')
const plans=[
 ['5927ca6a','Zwei unabhängige Würfe mit einer fairen Münze. Verbinde die vier möglichen Folgen mit ihrer Kopfzahl, dann zeige die Verteilung in Tabelle und maßstäblichen Säulen. Ordne beide mittleren Folgen mit getrennten Pfeilen eindeutig der Eins zu.'],
 ['837b015a','Berechne die Wahrscheinlichkeiten aller Trefferzahlen bei vier unabhängigen fairen Münzwürfen. Hebe die Wahrscheinlichkeit für zweimal Kopf hervor. Vergleiche mit vier Ziehungen ohne Zurücklegen aus zwei Kopf- und zwei Zahlkarten. Zeige, wie sich nach einer Kopfkarte die Chance auf eine weitere Kopfkarte ändert und welchen Wert die Trefferzahl am Ende sicher annimmt.'],
 ['d8305a49','Zeichne den vollständigen zweistufigen Baum für die Ziehung aus drei roten und zwei blauen Kugeln ohne Zurücklegen. Ordne den vier Pfaden ihre Wahrscheinlichkeiten und Ereignisse zu. Verbinde beide gemischten Pfade mit demselben Ereignis. Vergleiche ihre Summe mit der Wahrscheinlichkeit für zweimal Rot.']]
const id=process.argv[2]
if(!plans.some(([candidate])=>candidate===id))throw Error('Unknown probability plot')
const browser=await chromium.launch({args:['--disable-gpu']})
try {
 const page=await browser.newPage()
 const data=await page.evaluate(id=>{
  const c=document.createElement('canvas'),p=c.getContext('2d')
  c.width=2160;c.height=1215;p.scale(1.5,1.5)
  const ink='#122e46',teal='#006c64',mint='#d9f4e9',blue='#1963a3',light='#ddedff',red='#a23234',rose='#ffdfd9',dark='#674211',gold='#ffd472',cream='#ffefc2',muted='#435d70',line='#ccd8df',bg='#fcf8ef'
  const box=(x,y,w,h,r,fill,stroke='',lw=2)=>{
   p.beginPath();p.roundRect(x,y,w,h,r);p.fillStyle=fill;p.fill()
   if(stroke){p.lineWidth=lw;p.strokeStyle=stroke;p.stroke()}
  }
  const txt=(s,x,y,sz=30,col=ink,bold=1,align='center',max=1440)=>{
   p.font=(bold?'bold ':'')+sz+'px "DejaVu Sans"';p.fillStyle=col;p.textAlign=align;p.textBaseline='middle'
   const l=p.measureText(s).width
   if(l>max+1)throw Error([s,l,max].join(' '))
   p.fillText(s,x,y)
  }
  function seg(x,y,X,Y,col=ink,lw=3,arrow=false){
   p.beginPath();p.moveTo(x,y);p.lineTo(X,Y);p.lineWidth=lw;p.lineCap='round';p.strokeStyle=col;p.stroke()
   if(arrow){p.save();p.translate(X,Y);p.rotate(Math.atan2(Y-y,X-x));p.beginPath();p.moveTo(0,0);p.lineTo(-16,-9);p.lineTo(-16,9);p.closePath();p.fillStyle=col;p.fill();p.restore()}
  }
  const chip=(x,y,s,fill,col=ink,r=29)=>{
   box(x-r,y-r,r*2,r*2,r,fill,col,2.5)
   txt(s,x,y+1,Math.floor(r*1.05),col)
  }
  function header(title,desc){
   box(0,0,1440,810,0,bg);box(0,0,1440,12,0,teal)
   txt(title,720,70,48,ink,1,'center',1360);txt(desc,720,135,28,muted,0,'center',1360)
  }
  function panel(x,w,s){
   box(x,195,w,470,26,'#dbe1db')
   box(x,188,w,470,26,'white',ink,2.8)
   txt(s,x+w/2,235,30,ink,1,'center',w-26);seg(x+20,275,x+w-20,275,line,2)
  }
  function tail(s){
   box(35,699,1370,82,24,mint,teal,2.4);txt(s,720,740,29,teal,1,'center',1325)
  }
  const worlds=n=>Array.from({length:2**n},(_,v)=>v.toString(2).padStart(n,'0').split('').map(Number))
  const frequencies=n=>Array.from({length:n+1},(_,x)=>worlds(n).filter(w=>w.reduce((a,b)=>a+b)===x).length)
  const bars=(x,y,counts,width,unit,k)=>{
   const n=counts.length,den=counts.reduce((a,b)=>a+b),bw=width/n
   for(let j=0;j<=Math.max(...counts);j+=n>3?2:1){
    const Y=y-j*unit;seg(x,Y,x+width,Y,line,2)
    txt(j?j+'/'+den:'0',x-11,Y,23,muted,0,'right')
   }
   for(const [j,num] of counts.entries()){
    const X=x+(j+.5)*bw
    if(num)box(X-.28*bw,y-num*unit,.56*bw,num*unit,[7,7,0,0],j===k?gold:light,j===k?dark:blue,2.7)
    txt(num?num+'/'+den:'0',X,y-num*unit-24,25,j===k?dark:blue)
    txt(j,X,y+34,26,ink)
   }
   seg(x,y,x+width+4,y);seg(x,y,x,y-Math.max(...counts)*unit-40)
  }
  if(id==='5927ca6a'){
   header('Wie oft fällt Kopf?','Zwei unabhängige Würfe mit einer fairen Münze. X zählt, wie oft Kopf (K) fällt. Z steht für Zahl.')
   panel(35,465,'Vom Wurf zur Kopfzahl');panel(525,366,'Tabelle');panel(916,489,'Säulendiagramm')
   for(const [i,w] of worlds(2).entries()){
    const k=w[0]+w[1],y=330+85*i
    for(const [j,v] of w.entries())chip(105+72*j,y,v?'K':'Z',v?gold:light,v?dark:blue)
    seg(228,y,360,330+k*127.5+(k===1?(i===1?-11:11):0),k===1?teal:muted,4,true)
   }
   for(let j=0;j<3;j++)chip(415,330+j*127.5,''+j,j===1?mint:'#f1f5f8',j===1?teal:ink,34)
   txt('x',617,325);txt('P(X = x)',776,325,27)
   seg(553,363,863,363,muted,2)
   for(let j=0;j<3;j++){
    const y=409+j*85
    if(j===1)box(547,y-34,322,68,12,cream)
    txt(j,617,y,32);txt(frequencies(2)[j]+'/4',776,y,32)
   }
   seg(686,300,686,615,line,2)
   txt('P(X = x)',1008,310,24,muted)
   bars(1010,570,frequencies(2),347,99,1);txt('x',1376,604,24,muted)
   tail('ZK und KZ zählen beide. Die Wahrscheinlichkeit für X = 1 ist 2/4 = 1/2.')
  }else if(id==='837b015a'){
   header('Vier Versuche, zweimal Kopf','X zählt, wie oft Kopf erscheint. Vergleiche die Münze mit zwei Kopf- und zwei Zahlkarten.')
   panel(35,670,'Vier unabhängige Münzwürfe');panel(735,670,'Vier Karten ohne Zurücklegen')
   txt('Faire Münze, p = 1/2',420,310,25,teal)
   txt('P(X = x)',138,310,23,muted);bars(152,531,frequencies(4),492,26,2)
   txt('x',675,563,24,muted)
   txt('P(X = 2) = 6 · (1/2)⁴ = 3/8',370,613,30)
   for(const [j,v] of ['K','K','Z','Z'].entries())chip(945+82*j,337,v,v==='K'?gold:light,v==='K'?dark:blue,28)
   txt('Wie groß ist die Chance auf Kopf?',1070,411,27,ink)
   for(const [j,s] of ['Beim ersten Zug','Nach einer Kopfkarte'].entries()){
    const y=467+j*58
    txt(s,792,y,24,ink,0,'left')
    const n=[2,1][j],d=[4,3][j]
    box(1080,y-14,160,28,5,'#e3eaed');box(1080,y-14,160*n/d,28,5,teal)
    txt(n+'/'+d,1300,y,26,teal)
   }
   txt('Alle vier Karten gezogen',1070,582,24,muted,0)
   txt('P(X = 2) = 1',1070,620,30)
   tail('Die Ziehungen sind abhängig. Hier passt die Binomialformel nur zur Münze.')
  }else{
   header('Welches Ereignis ist wahrscheinlicher?','Drei rote (R) und zwei blaue (B) Kugeln. Wir ziehen zweimal ohne Zurücklegen.')
   panel(35,793,'Vom Baumdiagramm zu den Pfaden');panel(852,553,'Pfade zusammenfassen')
   const ball=(x,y,n)=>chip(x,y,n?'B':'R',n?light:rose,n?blue:red,25)
   const edge=(x,y,X,Y,n,s)=>{
    const col=n?blue:red;seg(x,y,X,Y,col,3)
    const mx=(x+X)/2,my=(y+Y)/2
    box(mx-31,my-20,62,40,9,'white');txt(s,mx,my,23,col)
   }
   const calc=[]
   for(let a=0;a<2;a++){
    const y=375+170*a
    edge(105,460,299,y,a,[3,2][a]+'/5')
    for(let b=0;b<2;b++){
     const v=2*a+b,Y=332.5+v*85,r=[3,2][a],s=[3,2][b]-Number(a===b)
     edge(299,y,482,Y,b,s+'/4')
     ball(482,Y,b);calc.push(r*s)
     const color=v===0?red:v===3?muted:teal
     txt('RB'[a]+'RB'[b],553,Y,24,color);txt(r+'/5 · '+s+'/4 = '+r*s+'/20',683,Y,23,color)
    }
    ball(299,y,a)
   }
   chip(105,460,'●','#fff',ink,17)
   for(let v=0;v<4;v++)seg(787,332.5+85*v,890,332.5+85*v,v===0?red:v===3?muted:teal,3.8,true)
   box(901,297,473,71,13,rose)
   txt('Zweimal Rot',922,333,25,red,1,'left');txt('6/20',1298,333,27,red)
   box(901,381,473,155,13,mint)
   txt('Genau einmal Rot',1137,418,26,teal)
   txt('6/20 + 6/20 = 12/20',1137,485,28,teal)
   box(901,550,473,77,13,'#ecf0f3')
   txt('Kein Rot',922,588,24,muted,1,'left');txt('2/20',1298,588,26,muted)
   if(calc.join(',')!=='6,6,6,2')throw Error('tree')
   tail('Genau einmal Rot ist doppelt so wahrscheinlich wie zweimal Rot.')
  }
  return c.toDataURL('image/png')
 },id)
 process.stdout.write(Buffer.from(data.split(',')[1],'base64'))
}finally{await browser.close()}
