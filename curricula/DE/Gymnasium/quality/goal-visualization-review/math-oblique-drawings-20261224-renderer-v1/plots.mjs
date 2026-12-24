// Eight drawings of points, arrows, lines and boxes in space, calculated from their spatial coordinates.
import {createRequire} from 'node:module'
const {chromium}=createRequire(process.cwd()+'/app/package.json')('playwright')
const plans=['19f170e4','f242a3e8','57f6d5e4','075f1ef2','aae119f2','7680701b','d81d888c','eb6bfdd9']
const id=process.argv[2]
if(!plans.includes(id))throw Error('Unknown oblique drawing')
const browser=await chromium.launch({args:['--disable-gpu']})
try {
 const page=await browser.newPage()
 const data=await page.evaluate(id=>{
  const c=document.createElement('canvas'),p=c.getContext('2d')
  c.width=2160;c.height=1215;p.scale(1.5,1.5)
  const ink='#122e46',teal='#006c64',mint='#d9f4e9',blue='#1963a3',light='#ddedff',red='#a23234',rose='#ffdfd9',cream='#ffefc2',dark='#674211',violet='#5b3f8c',muted='#435d70',line='#ccd8df',bg='#fcf8ef'
  const box=(x,y,w,h,r,fill,stroke='',lw=2)=>{
   p.beginPath();p.roundRect(x,y,w,h,r);p.fillStyle=fill;p.fill()
   if(stroke){p.lineWidth=lw;p.strokeStyle=stroke;p.stroke()}
  }
  const txt=(s,x,y,sz=26,col=ink,bold=1,align='center',max=1440,halo='')=>{
   p.font=(bold?'bold ':'')+sz+'px "DejaVu Sans"';p.textAlign=align;p.textBaseline='middle'
   const l=p.measureText(s).width
   if(l>max+1)throw Error([s,l,max].join(' '))
   if(halo){p.lineJoin='round';p.lineWidth=9;p.strokeStyle=halo;p.strokeText(s,x,y)}
   p.fillStyle=col;p.fillText(s,x,y)
  }
  const seg=(a,b,col=ink,lw=3,dash=[],arrow=false)=>{
   p.beginPath();p.setLineDash(dash);p.moveTo(...a);p.lineTo(...b);p.lineWidth=lw;p.lineCap=dash.length?'butt':'round';p.strokeStyle=col;p.stroke();p.setLineDash([])
   if(arrow){p.save();p.translate(...b);p.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));p.beginPath();p.moveTo(7,0);p.lineTo(-14,-9);p.lineTo(-14,9);p.closePath();p.fillStyle=col;p.fill();p.restore()}
  }
  const face=(points,fill)=>{p.beginPath();points.forEach((a,i)=>i?p.lineTo(...a):p.moveTo(...a));p.closePath();p.fillStyle=fill;p.fill()}
  const dot=(a,r,fill,stroke=ink)=>{p.beginPath();p.arc(...a,r,0,2*Math.PI);p.fillStyle=fill;p.fill();p.lineWidth=2.6;p.strokeStyle=stroke;p.stroke()}
  // One unit along y goes right, one along z goes up, one along x goes half a unit left and half a unit down.
  const oblique=(ox,oy,unit)=>(x,y,z)=>[ox+unit*(y-x/2),oy-unit*(z-x/2)]
  const tuple=v=>'('+v.map(n=>String(n).replace('-','−')).join('|')+')'
  const header=(title,desc)=>{
   box(0,0,1440,810,0,bg);box(0,0,1440,12,0,teal)
   txt(title,720,66,46,ink,1,'center',1360);txt(desc,720,126,26,muted,0,'center',1370)
  }
  const tail=s=>{box(35,712,1370,72,22,mint,teal,2.4);txt(s,720,749,26,teal,1,'center',1330)}

  const names=['x','y','z'],colours=[red,blue,teal],fills=[rose,light,mint]
  // The tuple with one coloured entry per direction, then one row of meaning per entry.
  const entries=(label,size,v,meaning)=>{
   box(860,168,545,522,26,'white',ink,2.8)
   txt(label,938,222,size)
   ;['(','|','|',')'].forEach((s,i)=>txt(s,1022+i*108,220,42))
   v.forEach((n,i)=>{const X=1076+i*108,s=tuple([n]).slice(1,-1);box(X-31,191,62,62,14,fills[i],colours[i],2.6);txt(s,X,223,36,colours[i])})
   v.forEach((n,i)=>{
    const Y=316+i*82
    box(886,Y-31,62,62,14,fills[i],colours[i],2.6);txt(tuple([n]).slice(1,-1),917,Y+1,34,colours[i])
    txt(meaning[i][0],970,Y-16,25,colours[i],1,'left',425);txt(meaning[i][1],970,Y+17,25,ink,0,'left',425)
   })
   seg([886,542],[1379,542],line,2)
  }

  // A coordinate sits as a coloured mark at its axis, so nobody reads it as the length of a guide line.
  const chip=(n,x,y,i)=>{box(x-14,y-14,28,28,7,fills[i],colours[i],2);txt(n,x,y+1,20,colours[i])}
  // Three axes from the origin with their unit ticks; the labels sit clear of the arrow heads.
  const axes=(at,reach,ticks,labels,below=false,marked=[])=>{
   [0,1,2].forEach(i=>{const e=[0,0,0];e[i]=reach[i];seg(at(0,0,0),at(...e),ink,3.2,[],true)
    const [X,Y]=at(...e);txt(labels[i],X+[24,20,20][i],Y+[4,0,4][i],23,ink,1,'left')})
   for(let i=0;i<3;i++)for(let n=1;n<=ticks[i];n++){
    const v=[0,0,0];v[i]=n;const [X,Y]=at(...v),main=marked[i]===n
    if(i===0){seg([X-5,Y-5],[X+5,Y+5],ink,2.2);if(main)chip(n,X-25,Y-9,0);else txt(n,X-18,Y-9,18,muted,0)}
    if(i===1){seg([X,Y-6],[X,Y+6],ink,2.2);if(main)chip(n,X,Y-25,1);else txt(n,X+(below?10:-11),Y+(below?14:-15),18,muted,0)}
    if(i===2){seg([X-6,Y],[X+6,Y],ink,2.2);txt(n,X-19,Y,18,muted,0)}
   }
  }
  // Two letters with the arrow above them, as the lesson writes the vector from one point to another.
  const vec=(s,x,y,sz,col,align='left',halo='')=>{
   txt(s,x,y,sz,col,1,align,200,halo)
   const l=p.measureText(s).width,a=align==='left'?x:x-l/2,Y=y-sz*.86
   p.beginPath();p.moveTo(a,Y);p.lineTo(a+l,Y);p.moveTo(a+l-6,Y-5);p.lineTo(a+l,Y);p.lineTo(a+l-6,Y+5);p.lineWidth=2.6;p.lineCap='round';p.strokeStyle=col;p.stroke()
   return a+l
  }
  const arrow=(a,b,col,lw,gap)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=1-gap/l;seg(a,[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],col,lw,[],true)}
  const hide=(a,b,col=ink,lw=2.8,on=11,off=8)=>{
   const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round((l+off)/(on+off)),k=l/(n*on+(n-1)*off);seg(a,b,col,lw,[on*k,off*k])
  }
  const same=(a,b)=>a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<1e-6)

  if(id==='19f170e4'){
   const order=[-2,3,1],U=66
   header('Ein Flugbefehl, zwei Drohnen','In der Halle zeigt x zum Tor, y zum Fenster und z nach oben. Eine Einheit ist ein Meter.')
   box(35,168,800,522,26,'white',ink,2.8)
   // Only the three directions matter here, so the small cross names no origin.
   const cross=oblique(170,330,U)
   ;[[1.5,0,0],[0,1.6,0],[0,0,1.5]].forEach(e=>seg(cross(0,0,0),cross(...e),ink,3.4,[],true))
   txt('x (Tor)',cross(1.5,0,0)[0]+17,cross(1.5,0,0)[1]+12,22,ink,1,'left')
   txt('y (Fenster)',cross(0,1.6,0)[0]+14,cross(0,1.6,0)[1],22,ink,1,'left')
   txt('z (oben)',cross(0,0,1.5)[0]+18,cross(0,0,1.5)[1]+4,22,ink,1,'left')
   const ends=[]
   for(const [name,x,y] of [['1',95,636],['2',478,464]]){
    const at=oblique(x,y,U),way=[[0,0,0],[-2,0,0],[-2,3,0],[-2,3,1]].map(v=>at(...v))
    for(let i=0;i<3;i++)seg(way[i],way[i+1],colours[i],5.5,[13,7])
    txt('−2',(way[0][0]+way[1][0])/2-25,(way[0][1]+way[1][1])/2-13,25,red)
    txt('3',(way[1][0]+way[2][0])/2+45,way[1][1]+23,25,blue)
    txt('1',way[2][0]+20,(way[2][1]+way[3][1])/2+7,25,teal)
    const [a,b]=[way[0],way[3]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=1-17/l
    seg(a,[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],dark,6.5,[],true)
    dot(a,10,'white');dot(b,10,'#ffd472')
    txt('Start '+name,a[0]+16,a[1]+22,22,ink,1,'left');txt('Ziel '+name,b[0]+1,b[1]-26,22,ink,1,'center')
    ends.push([b[0]-a[0],b[1]-a[1]].map(n=>Math.round(n/U*1e6)/1e6))
   }
   if(ends[0].join()!=='4,-2'||ends[1].join()!=='4,-2')throw Error('displacement')
   entries('Befehl:',28,order,[['Änderung in x','2 m vom Tor weg'],['Änderung in y','3 m zum Fenster hin'],['Änderung in z','1 m nach oben']])
   txt('Das Minus kehrt nur die x-Richtung um.',892,567,23,ink,0,'left',500)
   txt('Auch als Spalte geschrieben:',892,633,23,ink,0,'left',430)
   order.forEach((n,i)=>txt(tuple([n]).slice(1,-1),1294-(n<0?8:0),604+i*29,23,colours[i]))
   p.lineWidth=3;p.strokeStyle=ink
   for(const side of [-1,1]){p.beginPath();p.ellipse(1288+side*24,633,12,43,0,side>0?-Math.PI/2:Math.PI/2,side>0?Math.PI/2:Math.PI*1.5);p.stroke()}
   tail('Gleiche Richtung und gleiche Länge: derselbe Vektor. Das Ziel hängt vom Start ab.')
  }else if(id==='f242a3e8'){
   const lamp=[3,6,4],foot=[3,6,0],U=68
   header('Wo hängt die Lampe im Gewächshaus?','Der Ursprung O ist eine Bodenmarke. x zeigt nach Osten, y nach Norden, z nach oben. Einheit: 1 m.')
   box(35,168,800,522,26,'white',ink,2.8)
   const at=oblique(225,522,U)
   const floor=[at(0,0,0),at(3,0,0),at(...foot),at(0,6,0)]
   face(floor,'#f3f6f8')
   // The lines back to the marks 6 on y and 4 on z. Straight down or across, the lamp lies between two marks.
   ;[[foot,[0,6,0]],[lamp,[0,6,4]],[[0,6,4],[0,0,4]],[[0,6,4],[0,6,0]]].forEach(([a,b])=>hide(at(...a),at(...b),muted,2.2,8,7))
   const ends=[[4.1,0,0],[0,6.65,0],[0,0,4.75]]
   ends.forEach((e,i)=>seg(at(0,0,0),at(...e),ink,3.4,[],true))
   for(let i=0;i<3;i++)for(let n=1;n<=[3,6,4][i];n++){
    const v=[0,0,0];v[i]=n;const [X,Y]=at(...v)
    if(i===0){seg([X-6,Y-6],[X+6,Y+6],ink,2.4);txt(n,X-19,Y-11,20,muted,0)}
    if(i===1){seg([X,Y-7],[X,Y+7],ink,2.4);txt(n,X-15,Y-19,20,muted,0)}
    if(i===2){seg([X-7,Y],[X+7,Y],ink,2.4);txt(n,X-22,Y,20,muted,0)}
   }
   txt('x (Osten)',at(...ends[0])[0]+22,at(...ends[0])[1]+4,23,ink,1,'left')
   txt('y (Norden)',at(...ends[1])[0]+16,at(...ends[1])[1],22,ink,1,'left',145)
   txt('z (oben)',at(...ends[2])[0]+20,at(...ends[2])[1]+4,23,ink,1,'left')
   const steps=[[0,0,0],[3,0,0],foot,lamp].map(v=>at(...v))
   for(let i=0;i<3;i++)seg(steps[i],steps[i+1],colours[i],6.5,[15,8])
   dot(at(0,0,0),7,'white');txt('O',at(0,0,0)[0]+19,at(0,0,0)[1]+21,24)
   txt('3',(steps[0][0]+steps[1][0])/2+23,(steps[0][1]+steps[1][1])/2+13,27,red,1,'center',90,'#f3f6f8')
   txt('6',(steps[1][0]+steps[2][0])/2,steps[1][1]+27,27,blue)
   txt('4',steps[2][0]+21,steps[3][1]+92,27,teal)
   dot(steps[2],8,'white');txt('F = '+tuple(foot),steps[2][0]+18,steps[2][1]+25,24,ink,1,'left')
   dot(steps[3],13,'#ffd472');txt('L = '+tuple(lamp),steps[3][0]-24,steps[3][1]-2,28,ink,1,'right')
   entries('L =',38,lamp,[['x-Koordinate','3 m nach Osten'],['y-Koordinate','6 m nach Norden'],['z-Koordinate','4 m über dem Boden']])
   txt('F = '+tuple(foot)+' liegt senkrecht unter L.',892,577,23,ink,0,'left',490)
   txt('z-Koordinate 0: F liegt auf dem Boden.',892,616,23,ink,0,'left',500)
   txt('Reihenfolge immer x, y, z.',892,655,23,ink,1,'left',490)
   if(!same(steps[3],at(0,4.5,2.5))||!same(steps[2],at(0,4.5,-1.5)))throw Error('lamp')
   tail('Der Ort steht erst fest, wenn Ursprung, Richtungen und Einheit bekannt sind.')
  }else if(id==='57f6d5e4'){
   const A=[0,1,3],B=[0,5,3],C=[2,4,0],D=[2,4,5],onG=[0,3,3],onH=[2,4,4],U=72
   header('Stößt die Stange an das Rohr?','Das Rohr läuft an der Rückwand entlang, die Stange steht davor. Eine Einheit ist ein Meter.')
   box(35,168,800,522,26,'white',ink,2.8)
   const at=oblique(190,556,U)
   face([at(0,0,0),at(0,6.6,0),at(0,6.6,4.5),at(0,0,4.5)],'#eef4fb')
   face([at(0,0,0),at(2.9,0,0),at(2.9,6.6,0),at(0,6.6,0)],'#f1efe8')
   axes(at,[3.3,7.4,4.85],[2,6,4],['x','y','z'])
   txt('Rückwand x = 0',at(0,5.2,0)[0],at(0,0,1.35)[1],20,muted,0,'center',200)
   seg(at(0,.3,3),at(0,6.45,3),blue,2.6);seg(at(...A),at(...B),blue,8)
   seg(at(...D),at(2,4,5.45),red,2.6);hide(at(...C),at(2,4,-.5),red,2.6,7,6);seg(at(...C),at(...D),red,8)
   seg(at(...C),at(0,4,0),muted,2.4,[7,6]);txt('2 m',at(1,4,0)[0]+29,at(1,4,0)[1]+10,20,muted,1)
   for(const [n,v,col,dx,dy] of [['A',A,blue,16,-29],['B',B,blue,22,-29],['C',C,red,80,17],['D',D,red,86,-4]]){
    dot(at(...v),8,'white',col);txt(n+' = '+tuple(v),at(...v)[0]+dx,at(...v)[1]+dy,22,col,1,'center',200)
   }
   txt('g',at(0,6.45,3)[0]+17,at(0,6.45,3)[1],26,blue);txt('h',at(2,4,1.6)[0]-20,at(2,4,1.6)[1],26,red)
   txt('dünn: g und h über die',713,622,17,muted,0,'center',230);txt('Punkte hinaus verlängert',713,646,17,muted,0,'center',230)
   if(!same(at(...onG),at(...onH))||!same(at(...onG),at(0,3,3)))throw Error('crossing')
   p.beginPath();p.arc(...at(...onG),21,0,2*Math.PI);p.lineWidth=3.4;p.strokeStyle=dark;p.stroke()
   txt('Kreuzung im Bild',at(...onG)[0]+27,at(...onG)[1]+34,21,dark,1,'left',220)
   box(860,168,545,522,26,'white',ink,2.8)
   txt('Rohr g',892,206,28,blue,1,'left');txt('durch A = '+tuple(A)+' und B = '+tuple(B),892,241,23,ink,0,'left',490)
   txt('Überall ist x = 0.',892,275,23,ink,0,'left',490)
   txt('Stange h',892,327,28,red,1,'left');txt('durch C = '+tuple(C)+' und D = '+tuple(D),892,362,23,ink,0,'left',490)
   txt('Überall ist x = 2.',892,396,23,ink,0,'left',490)
   seg([886,428],[1379,428],line,2)
   txt('Beim Bildpaar (3|3) liegen',892,461,23,ink,0,'left',490)
   // The image pair (y - x/2 | z - x/2) of both points, worked out in front of the learner.
   for(const [v,name,Y,fill,col] of [[onG,'g',485,light,blue],[onH,'h',543,rose,red]]){
    if(v[1]-v[0]/2!==3||v[2]-v[0]/2!==3)throw Error('pair')
    box(892,Y,480,46,14,fill,col,2.4);txt('auf '+name+' '+tuple(v),908,Y+24,23,col,1,'left',190)
    txt(`(${v[1]} − ${v[0]/2} | ${v[2]} − ${v[0]/2}) = (3|3)`,1356,Y+24,21,ink,0,'right',250)
   }
   txt('Kein Punkt kann zugleich x = 0 und x = 2',892,621,23,ink,0,'left',500);txt('haben. Rohr und Stange treffen sich nicht.',892,653,23,ink,0,'left',500)
   tail('Eine Kreuzung im Bild ist noch kein Schnittpunkt im Raum.')
  }else if(id==='075f1ef2'){
   const O=[0,0,0],P=[3,4,6],Q=[1,5,3],U=55,PQ=Q.map((n,i)=>n-P[i])
   header('Ortsvektor oder Richtungsvektor?','Ein Greifer fährt von P nach Q. Der Ursprung O liegt am Fuß des Roboters. Einheit: 1 dm.')
   box(35,168,800,522,26,'white',ink,2.8)
   const at=oblique(278,559,U)
   face([at(0,0,0),at(3.5,0,0),at(3.5,6.2,0),at(0,6.2,0)],'#f3f6f8')
   // From the marks on the floor to the point below and up to P or Q.
   for(const v of [P,Q]){const foot=[v[0],v[1],0]
    ;[[[v[0],0,0],foot],[[0,v[1],0],foot],[foot,v]].forEach(([a,b])=>hide(at(...a),at(...b),muted,2.2,8,7));dot(at(...foot),5,'white',muted)}
   axes(at,[3.9,7.1,6.5],[3,6,6],['x','y','z'],true)
   txt('Boden',at(2,2,0)[0],at(2,2,0)[1],20,muted,0,'center',90)
   arrow(at(...O),at(...P),violet,6,15);arrow(at(...O),at(...Q),violet,6,15);arrow(at(...P),at(...Q),dark,6.5,15)
   dot(at(...O),8,'white');dot(at(...P),10,'white');dot(at(...Q),10,'#ffd472')
   txt('O',at(...O)[0]-20,at(...O)[1]-13,24)
   txt('P = '+tuple(P),at(...P)[0]+16,at(...P)[1]-14,24,ink,1,'left',200);txt('Q = '+tuple(Q),at(...Q)[0]+20,at(...Q)[1]-6,24,ink,1,'left',200)
   const mid=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),[A,B,C]=[at(...O),at(...P),at(...Q)]
   vec('OP',mid(A,B,.58)[0]-36,mid(A,B,.58)[1]+4,24,violet,'center','white')
   vec('OQ',mid(A,C,.62)[0]+20,mid(A,C,.62)[1]+36,24,violet,'center','white')
   vec('PQ',mid(B,C,.5)[0]+36,mid(B,C,.5)[1]-2,24,dark,'center','white')
   box(860,168,545,522,26,'white',ink,2.8)
   txt('Ortsvektor: Wo liegt der Punkt?',892,203,23,violet,1,'left',500)
   txt('= '+tuple(P),vec('OP',892,251,25,violet)+12,251,25,ink,1,'left');txt('= '+tuple(Q),vec('OQ',1140,251,25,violet)+12,251,25,ink,1,'left')
   txt('Der Anfang ist immer O.',892,291,23,ink,0,'left',490)
   seg([886,321],[1379,321],line,2)
   txt('Richtungsvektor: Wie komme ich hin?',892,354,23,dark,1,'left',500)
   txt('Ende minus Anfang, jeder Eintrag für sich:',892,389,22,ink,0,'left',500)
   const num=v=>tuple([v]).slice(1,-1)
   PQ.forEach((n,i)=>{const Y=432+i*46
    box(892,Y-19,38,38,10,fills[i],colours[i],2.2);txt(names[i],911,Y,22,colours[i])
    txt(num(Q[i])+' − '+num(P[i])+' = '+num(n),952,Y+1,25,colours[i],1,'left',300)})
   txt('= '+tuple(PQ),vec('PQ',892,585,27,dark)+12,585,27,ink,1,'left')
   txt('Probe: ('+P.map((n,i)=>n+(PQ[i]<0?' − ':' + ')+Math.abs(PQ[i])).join(' | ')+') = '+tuple(Q),892,644,23,ink,0,'left',500)
   if(!same(PQ,[-2,1,-3])||!same(P.map((n,i)=>n+PQ[i]),Q)||[P,Q].some(v=>v[0]%2===0))throw Error('arrow')
   tail('Ein Ortsvektor beginnt in O. Ein Richtungsvektor darf überall beginnen.')
  }else if(id==='7680701b'){
   const [X4,Y5,Z3]=[4,5,3],U=49
   header('Einen Quader im Schrägbild zeichnen','Beispiel: 4 Einheiten lang in x-Richtung, 5 breit in y-Richtung und 3 hoch in z-Richtung.')
   const back=[[0,0,0],[0,Y5,0],[0,Y5,Z3],[0,0,Z3]],front=back.map(([,y,z])=>[X4,y,z])
   const step=(n,name,lines,draw)=>{
    const px=35+(n-1)*463.5;box(px,168,443,522,26,'white',ink,2.8)
    box(px+24,186,44,44,22,teal,'');txt(n,px+46,209,25,'white');txt(name,px+84,209,24,ink,1,'left',345)
    const at=oblique(px+148,461,U);draw(at)
    lines.forEach((l,i)=>txt(l,px+221.5,(lines.length>2?604:626)+i*28,21,ink,0,'center',425))
   }
   const ring=(at,points,col,lw,dash=[])=>points.forEach((v,i)=>seg(at(...v),at(...points[(i+1)%4]),col,lw,dash))
   step(1,'Rechteck bei x = 0',['Vom Ursprung O aus 5 nach rechts','und 3 nach oben.'],at=>{
    face(back.map(v=>at(...v)),light)
    ;[[4.6,0,0],[0,5.62,0],[0,0,3.8]].forEach((e,i)=>{seg(at(0,0,0),at(...e),dark,2.6,[],true);const [a,b]=at(...e);txt(names[i],a+[23,-3,20][i],b+[4,-22,3][i],23,dark)})
    ring(at,back,ink,4);dot(at(0,0,0),7,'white');txt('O',at(0,0,0)[0]+19,at(0,0,0)[1]+21,22,ink)
    txt('5',at(0,2.7,0)[0],at(0,2.7,0)[1]+22,25,blue);txt('3',at(0,0,1.5)[0]-19,at(0,0,1.5)[1],25,teal)
   })
   step(2,'Rechteck bei x = 4',['Pro x-Einheit eine halbe nach links','und eine halbe nach unten,','für 4 Einheiten also 2 und 2.'],at=>{
    face(back.map(v=>at(...v)),'#f3f6f8');ring(at,back,'#8fa3b3',2.6)
    face(front.map(v=>at(...v)),'#ddedffcc');ring(at,back,'#8fa3b3',2.6);ring(at,front,ink,4)
    back.forEach((v,i)=>arrow(at(...v),at(...front[i]),red,3.6,9))
    dot(at(0,0,0),7,'white');txt('O',at(0,0,0)[0]+19,at(0,0,0)[1]-17,22,ink)
   })
   step(3,'Eckpaare verbinden',['Der Blick kommt von der Seite','großer x-, y- und z-Werte. Die drei','Kanten an O sind verdeckt.'],at=>{
    face([front[0],front[1],front[2],front[3]].map(v=>at(...v)),light);face([front[1],back[1],back[2],front[2]].map(v=>at(...v)),'#cfe3f7');face([front[3],front[2],back[2],back[3]].map(v=>at(...v)),'#f7fbff')
    ;[back[1],back[3],front[0]].forEach(v=>hide(at(0,0,0),at(...v)))
    ring(at,front,ink,4);seg(at(...back[1]),at(...back[2]),ink,4);seg(at(...back[2]),at(...back[3]),ink,4)
    ;[1,2,3].forEach(i=>seg(at(...back[i]),at(...front[i]),ink,4))
    dot(at(0,0,0),7,'white');txt('O',at(0,0,0)[0]+19,at(0,0,0)[1]-17,22,ink)
   })
   const at=oblique(0,0,1);if(!back.every((v,i)=>same(at(...front[i]).map((n,k)=>n-at(...v)[k]),[-2,2])))throw Error('shift')
   tail('Kanten, die am Quader parallel sind, bleiben im Bild parallel.')
  }else if(id==='d81d888c'){
   const P=[5,4,6],F=[5,4,0],U=61
   header('Wie hoch schwebt der Ballon?','Der Boden ist die Ebene z = 0. Eine Einheit ist ein Meter.')
   box(35,168,800,522,26,'white',ink,2.8)
   const at=oblique(318,444,U)
   face([at(0,0,0),at(6.6,0,0),at(6.6,6.2,0),at(0,6.2,0)],'#f3f6f8')
   for(let x=1;x<7;x++)seg(at(x,0,0),at(x,6.2,0),'#dbe3e9',1.6);for(let y=1;y<7;y++)seg(at(0,y,0),at(6.6,y,0),'#dbe3e9',1.6)
   axes(at,[7,7,4.1],[6,6,3],['x','y','z'])
   txt('Boden',at(1.5,5.5,0)[0],at(1.5,5.5,0)[1],21,muted,0,'center',120,'#f3f6f8')
   seg(at(0,0,0),at(5,0,0),blue,5.5,[13,7]);seg(at(5,0,0),at(...F),blue,5.5,[13,7])
   // P lies five metres in front of the y-axis, so this line passes over the axis without a break.
   seg(at(...F),at(...P),teal,5.5)
   txt('5 m',at(3.5,0,0)[0]+52,at(3.5,0,0)[1]+1,25,blue,1,'center',80,'#f3f6f8');txt('4 m',at(5,2,0)[0],at(5,2,0)[1]+24,25,blue)
   const [X,Y]=at(...P),low=at(...F)[1],axis=at(0,1,0)[1]
   if(!same([X,(axis-Y)/U,(low-Y)/U],[at(0,1.5,0)[0],3.5,6]))throw Error('balloon')
   const measure=(x,from,col,label,at)=>{
    hide([X+17,Y],[x-11,Y],muted,2,6,5)
    seg([x,from-3],[x,Y],col,3.4,[8,6]);seg([x-11,from],[x+11,from],col,3.4);seg([x-11,Y],[x+11,Y],col,3.4);label.forEach((s,i)=>txt(s,x+10,at+(2*i+1-label.length)*14,23,col,1,'left',200,'#ffffffd9'))
   }
   // Both measures stand between two ticks of the y-axis.
   measure(X+2*U,axis,red,['nur 3,5','Bildeinheiten'],(axis+Y)/2);measure(X+U,low,teal,['6 m'],(axis+low)/2+8)
   dot(at(...F),9,'white');txt('F = '+tuple(F),at(...F)[0]+18,at(...F)[1]+17,24,ink,1,'left',200)
   dot([X,Y],16,'#ffd472');txt('P = '+tuple(P),X+14,Y-34,26,ink,1,'left',220)
   box(860,168,545,522,26,'white',ink,2.8)
   const mark=(ok,x,y)=>{box(x-19,y-19,38,38,19,ok?teal:red,'');p.beginPath();if(ok){p.moveTo(x-9,y+1);p.lineTo(x-3,y+8);p.lineTo(x+10,y-7)}else{p.moveTo(x-7,y-7);p.lineTo(x+7,y+7);p.moveTo(x+7,y-7);p.lineTo(x-7,y+7)};p.lineWidth=4;p.lineCap='round';p.strokeStyle='white';p.stroke()}
   mark(true,912,216);txt('Ab dem Lotpunkt F: 6 m',944,217,24,teal,1,'left',440)
   txt('F liegt auf dem Boden, genau unter',944,254,22,ink,0,'left',440);txt('dem Ballon.',944,285,22,ink,0,'left',440)
   mark(false,912,346);txt('Ab der y-Achse: zu kurz',944,347,24,red,1,'left',440)
   txt('So zählst du nur 3,5 Bildeinheiten.',944,381,22,ink,0,'left',440);txt('Die Achse liegt nicht unter dem',944,410,22,ink,0,'left',440);txt('Ballon, sondern 5 m weiter hinten.',944,439,22,ink,0,'left',440)
   seg([886,467],[1379,467],line,2)
   txt('Kennst du F, liest du den Ort ab:',892,497,23,ink,1,'left',500)
   ;[['x und y','am Boden bei F: 5 und 4',blue],['z','die Höhe über F: 6',teal]].forEach(([a,b,col],i)=>{txt(a,892,540+i*36,23,col,1,'left',120);txt(b,1010,540+i*36,23,ink,0,'left',390)})
   txt('Zusammen: P = '+tuple(P),892,635,26,ink,1,'left',490)
   tail('Die Höhe wird ab dem Lotpunkt gemessen, nicht ab der y-Achse.')
  }else if(id==='eb6bfdd9'){
   const H=[4,6,5],twin=[6,7,6],U=42
   header('Ein Punkt in drei Ansichten','Die Geometriesoftware zeigt den Haken H = '+tuple(H)+' eines Krans. Eine Einheit ist ein Meter.')
   // A window bar and a drawing area of its own, then what this view tells and what it leaves open.
   const view=(n,name,tells,open,draw)=>{
    const px=35+(n-1)*463.5;box(px,168,443,522,26,'white',ink,2.8)
    p.save();p.beginPath();p.roundRect(px+1.4,169.4,440.2,519.2,24.6);p.clip();p.fillStyle='#dfe7ed';p.fillRect(px,168,443,50);p.restore();seg([px+1.4,218],[px+441.6,218],ink,2.4)
    ;['#c9d4dc','#c9d4dc','#c9d4dc'].forEach((c,i)=>dot([px+376+i*22,193],6,c,'#8fa3b3'));txt(name,px+28,194,24,ink,1,'left',330)
    draw(px);txt(tells,px+221.5,617,22,teal,1,'center',425);txt(open,px+221.5,655,21,ink,0,'center',425)
   }
   const flat=(x0,y0,[a,b],[u,v],[na,nb])=>{
    seg([x0,y0],[x0+U*6.6,y0],ink,3.2,[],true);seg([x0,y0],[x0,y0-U*6.6],ink,3.2,[],true)
    txt(na,x0+U*6.6+20,y0+1,23);txt(nb,x0+18,y0-U*6.6+2,23,ink,1,'left')
    for(let n=1;n<=6;n++){
     seg([x0+U*n,y0-6],[x0+U*n,y0+6],ink,2.2);if(n===u)chip(n,x0+U*n,y0+25,a);else txt(n,x0+U*n,y0+20,18,muted,0)
     seg([x0-6,y0-U*n],[x0+6,y0-U*n],ink,2.2);if(n===v)chip(n,x0-26,y0-U*n,b);else txt(n,x0-19,y0-U*n,18,muted,0)
    }
    const at=[x0+U*u,y0-U*v];hide([x0+U*u,y0-9],at,muted,2.8,10,7);hide([x0+9,y0-U*v],at,muted,2.8,10,7);return at
   }
   const mark=(at,dx=22,dy=-20)=>{dot(at,11,'#ffd472');txt('H',at[0]+dx,at[1]+dy,26)}
   view(1,'Schrägbild','Zeigt das Bildpaar ('+[4,3].join('|')+')','Auch der Punkt '+tuple(twin)+' läge hier.',px=>{
    const at=oblique(px+132,470,38);face([at(0,0,0),at(4.8,0,0),at(4.8,6.5,0),at(0,6.5,0)],'#f3f6f8')
    axes(at,[5.7,7,5.7],[4,6,5],['x','y','z'],false,[H[0],H[1]]);const F=[H[0],H[1],0],[X,Y]=at(...F)
    hide(at(H[0],0,0),at(...F),muted,2.8,10,7);hide(at(0,H[1],0),at(...F),muted,2.8,10,7);seg(at(...F),at(...H),teal,4.4);dot(at(...F),6,'white')
    txt('z = 5',X+39,at(4,6,3.6)[1],21,teal,1,'center',90);txt(tuple(F),X+2,Y+24,20,ink,0,'center',120)
    if(!same(at(...H),at(...twin))||!same(at(...H),at(0,4,3)))throw Error('view')
    mark(at(...H),24,-16)
   })
   view(2,'Draufsicht','Zeigt x = 4 und y = 6','Blick von oben, z fehlt.',px=>mark(flat(px+72,556,[0,1],[H[0],H[1]],['x','y'])))
   view(3,'Seitenansicht','Zeigt y = 6 und z = 5','Blick entlang der x-Achse, x fehlt.',px=>mark(flat(px+72,556,[1,2],[H[1],H[2]],['y','z'])))
   tail('Nur die Ansicht wechselt. Der Punkt und seine drei Koordinaten bleiben gleich.')
  }else{
   header('Eine Kiste, zwei Bezugssysteme','4 m in x-, 6 m in y-Richtung, 3 m hoch. Verdeckt: gestrichelte Kanten, gepunktete Achsenstücke.')
   const size=[4,6,3],letters='ABCDEFGH'
   const corner=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]]
   const edges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]
   const place=[['left',-6,25],['right',-14,-4],['left',12,18],['left',-6,25],['right',-14,-14],['right',-14,-4],['left',7,29],['right',34,-22]]
   const draw=(px,name,origin,why)=>{
    box(px,162,687,534,26,'white',ink,2.8)
    txt(name,px+343,194,27,ink,1,'center',655)
    const U=58,at=oblique(px+121+116,463,U)
    const world=corner.map(k=>k.map((b,i)=>b*size[i])),pos=world.map(v=>at(...v))
    face([pos[4],pos[5],pos[6],pos[7]],'#f7fbff');face([pos[1],pos[2],pos[6],pos[5]],light);face([pos[2],pos[3],pos[7],pos[6]],'#cfe3f7')
    // The camera looks from large x, y and z, so exactly the three edges at A stay hidden.
    const hidden=edges.filter(e=>e.includes(0)),seen=edges.filter(e=>!e.includes(0))
    if(hidden.length!==3||seen.length!==9)throw Error('edges')
    // Axes: the part inside the box is hidden, the part outside is drawn solid with its arrow.
    const start=origin,reach=size.map((s,i)=>s+[1.3,1.2,1.05][i]+(start.some(v=>v)?[0,0,.75][i]:0))
    for(let i=0;i<3;i++){
     const exit=[...start],end=[...start];exit[i]=size[i];end[i]=reach[i]
     if(start.some(v=>v))seg(at(...start),at(...exit),dark,2.6,[4,6])
     seg(at(...exit),at(...end),dark,3.2,[],true)
     const [X,Y]=at(...end);txt('xyz'[i],X+[29,0,20][i],Y+[5,start.some(v=>v)?25:-23,0][i],25,dark)
    }
    if(start.some(v=>v))[[0,2],[1,3]].forEach(([a,b])=>seg(pos[a],pos[b],'#8fa3b3',1.8,[3,5]))
    hidden.forEach(([a,b])=>hide(pos[a],pos[b],ink,2.6,10,7));seen.forEach(([a,b])=>seg(pos[a],pos[b],ink,3.4))
    world.forEach((v,i)=>{
     const [align,dx,dy]=place[i],shown=v.map((n,k)=>n-start[k]),[X,Y]=pos[i],main=i===6
     dot(pos[i],main?9:5,main?'#ffd472':ink)
     const label=letters[i]+' '+tuple(shown)
     if(main){p.font='bold 20px "DejaVu Sans"';const w=p.measureText(label).width;if(w+8>2*U-8)throw Error('G label '+w);box(X+dx-3,Y+dy-16,w+8,33,8,cream,dark,2)}
     txt(label,X+dx+(main?1:0),Y+dy+(main?1:0),main?20:19,main?dark:ink,main?1:0,align,240,i===0?'#e8f2fd':'')
    })
    dot(at(...start),8,'white',dark);if(start.some(v=>v))txt('O',at(...start)[0]+18,at(...start)[1]+20,23,dark,1,'center',60,'#e8f2fd')
    txt(why,px+343,667,21,muted,1,'center',660)
    return world[6].map((n,k)=>n-start[k])
   }
   const first=draw(25,'Ursprung in der Ecke A',[0,0,0],'Günstig, wenn von dieser Ecke aus gemessen wird.')
   const second=draw(728,'Ursprung O mitten auf der Bodenfläche',[2,3,0],'Günstig, wenn das Vorzeichen die Seite angeben soll.')
   if(first.join()!=='4,6,3'||second.join()!=='2,3,3')throw Error('corner G')
   tail('Die Ecke G bleibt, wo sie ist. Nur ihre Zahlen wechseln: '+tuple(first)+' wird zu '+tuple(second)+'.')
  }
  return c.toDataURL('image/png')
 },id)
 process.stdout.write(Buffer.from(data.split(',')[1],'base64'))
}finally{await browser.close()}
