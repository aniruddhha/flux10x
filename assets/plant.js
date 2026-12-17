// Plant-wide capabilities. No network requests or machine connections.
(() => {
'use strict';
const $=id=>document.getElementById(id);
const info=[
 ['Digital twin','Compare a robot with its virtual counterpart.','Where does the cycle lose time?',
 ['Mirror joint positions and controller states in a virtual cell.','Replay stops to isolate robot motion from PLC waits.','Test layouts, capacity and control sequences before commissioning.']],
 ['Predictive maintenance','Spot a rising vibration trend before a stop.','When should maintenance inspect the spindle?',
 ['Track bearing vibration, temperature and motor current under comparable loads.','Review anomalies against the operating baseline.','Plan inspections using condition trends and asset-specific life estimates.']],
 ['Manufacturing dashboards','Compare output against the shift plan.','Will this line meet its shift target?',
 ['Track good parts, throughput and work in progress by line.','Compare planned and actual output across shifts.','Monitor energy per good part alongside production losses.']],
 ['Industrial connectivity','Follow a machine signal to the edge gateway.','How can different machines share one data model?',
 ['Read PLC tags and CNC data using OPC UA, Modbus or MTConnect.','Bring legacy equipment online with sensors and edge gateways.','Normalize units and timestamps before publishing over MQTT.']],
 ['OEE & loss intelligence','See how small losses change good-part output.','Which loss costs the most good parts?',
 ['Break down availability, performance and quality losses.','Rank downtime causes, short stops and speed losses by impact.','Estimate recoverable output and the cost of lost production.']],
 ['Enterprise integration','Trace a completed part from PLC to ERP.','How does one part update a production order?',
 ['Match equipment events to MES work orders and SCADA records.','Post confirmed production quantities to ERP systems such as SAP.','Route maintenance events to a CMMS with equipment and fault details.']]
];
const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
const launch=document.createElement('button');
launch.id='plantOpen';launch.setAttribute('aria-haspopup','dialog');
launch.innerHTML=icon('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z')+'Capabilities';
$('tour').before(launch);
const modal=document.createElement('dialog');
modal.id='plant';modal.setAttribute('aria-labelledby','plantTitle');
modal.innerHTML=`<div class="pwrap"><div class="pbar"><button id="pBack">${icon('M20 12H4m7-7-7 7 7 7')}<span id="pBackText"></span></button>
<div class="tools"><span class="badge">Simulated data</span><button class="circle" id="pClose" aria-label="Close capabilities">${icon('M6 6l12 12M18 6 6 18')}</button></div></div>
<div class="phead"><div><div class="eyebrow" id="pKicker"></div><h2 tabindex="-1" id="plantTitle"></h2></div></div>
<div id="pContent"></div></div>`;
document.body.append(modal);
const aqua='#61efff',amber='#ffbd55',soft='#7f9db4',green='#68edb8',line='#345162',dark='#0a1b28';
const rect=(x,y,w,h,c,r=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const txt=(x,y,text,cls='',anchor='middle')=>`<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`;
const path=(d,c,w=2,dash='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const grid=Array.from({length:5},(_,i)=>path('M8 '+(10+i*19)+'H312','#28424e',.7)).join('');
const svg=body=>'<svg viewBox="0 0 320 115" aria-hidden="true" class="art">'+body+'</svg>';
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const round=n=>Math.round(n*10)/10;
function arm(x,c,t,wire){
 const angle=.45+.42*Math.sin(t*Math.PI/5*2),b=.31+.4*Math.cos(t*Math.PI/5*2);
 const a=x+38*Math.sin(angle),y=76-38*Math.cos(angle),u=a+39*Math.cos(b),v=y-39*Math.sin(b);
 const d='M'+x+' 76 L'+a+' '+y+' L'+u+' '+v;
 return rect(x-20,85,40,6,line)+rect(x-12,75,24,10,c)+path(d,c,12)+path(d,wire?dark:'#bd7717',wire?8:2,wire?'':'4 3')+
 [[x,76],[a,y],[u,v]].map(([i,j])=>dot(i,j,8,c)+dot(i,j,5,dark)+dot(i,j,2,c)).join('')+
 path('M'+u+' '+(v+9)+'v5m-6 6v-6h12v6',soft,3)
}
function flow(labels,f,stage){
 let s='';
 for(let i=0;i<3;i++){
  const x=i*110+50,c=i<stage?green:i===stage?aqua:soft;
  if(i<2){s+=path('M'+(x+34)+' 48h42',line,2,'3 4');if(i===stage)s+=dot(x+34+42*f,48,4,aqua)}
  s+=rect(x-33,20,66,56,line,8)+rect(x-32,21,64,54,dark,7);
  if(i===0)s+=many(4,j=>rect(x-19+j*10,33,8,30,c,1)+dot(x-15+j*10,40,1.7,dark));
  if(i===1)s+=many(3,j=>rect(x-19,32+j*12,38,9,c,2)+dot(x+12,36+j*12,2,dark));
  if(i===2)s+=rect(x-20,32,40,27,c,2)+rect(x-17,35,34,21,dark)+rect(x-10,62,20,3,c)+many(4,j=>rect(x-12+7*j,49-j*3,4,5+j*3,c,1));
  s+=txt(x,98,labels[i],i===stage?'cyan':'');
 }
 return s
}
const vib=x=>1.2+4.1*x*x+.17*Math.sin(x*38);
const shiftRate=[98,94,88,106,109,110,108,107];
function production(t){
 const h=Math.min(8,t*.8),i=Math.floor(h);
 return [Math.floor(h*110),Math.floor(shiftRate.slice(0,i).reduce((a,b)=>a+b,0)+(h-i)*(shiftRate[i]||0)),h]
}
function art(i,t,k){
 if(i===0)return svg(arm(45,amber,t,false)+arm(217,aqua,t,true)+path('M139 54h42',line,2,'3 4')+dot(139+(t%1)*42,54,3,aqua)+txt(81,109,'ROBOT')+txt(251,109,'TWIN','cyan'));
 if(i===1){
 const n=Math.min(1,t/10),y=x=>95-vib(x)*15;
 return svg(grid+path('M8 35H312',amber,1,'5 4')+txt(10,28,'4.0 mm/s alert','','start')+
 path('M8 '+y(0)+many(80,j=>{let x=(j+1)*n/80;return ' L'+(8+x*304)+' '+y(x)}),aqua,2.5)+dot(8+304*n,y(n),4,vib(n)>=4?amber:aqua)+txt(8,109,'DAY 1','','start')+txt(312,109,'DAY 30','','end'))
 }
 if(i===2){
 const h=production(t)[2];
 return svg(grid+many(8,j=>{let f=Math.max(0,Math.min(1,h-j)),x=14+j*38;return rect(x,9,24,80,'#253e50')+rect(x,89-80*f*shiftRate[j]/110,24,80*f*shiftRate[j]/110,aqua)+txt(x+12,106,'H'+(j+1))}))
 }
 if(i===3||i===5)return svg(flow(i===3?['MACHINE','EDGE','MQTT']:['PLC','MES','ERP'],t%1,Math.min(2,Math.floor(t/3))));
 const [a,p,q]=k,values=[a,p,q],o=a*p*q/10000;
 return svg(many(3,j=>{let r=46-j*9,l=2*Math.PI*r;return '<circle cx="60" cy="57" r="'+r+'" stroke="'+line+'" stroke-width="5"/><circle transform="rotate(-90 60 57)" cx="60" cy="57" r="'+r+'" stroke="'+[aqua,green,amber][j]+'" stroke-width="5" stroke-dasharray="'+l*values[j]/100+' '+l+'"/>'})+txt(60,62,Math.round(o)+'%','cyan')+
 many(3,j=>rect(129,24+j*28,8,8,[aqua,green,amber][j])+txt(146,32+j*28,['Availability','Performance','Quality'][j],'','start')+txt(306,32+j*28,values[j]+'%','cyan','end')))
}
let active=-1,elapsed=0,paused=false,handle=0,previous=0,lastDraw=0,values,protocol;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const duration=[Infinity,10,10,8,0,8];
const timeLabel=x=>Math.floor(x*60)+' min';
function update(){
 const t=elapsed,i=active;
 if(i<0){
  for(let j=0;j<6;j++){
   const n=duration[j],v=n&&isFinite(n)?(t+j*2+4)%(n+2):t;
   $('mini'+j).innerHTML=art(j,v,[Math.round(89+6*Math.sin(t)),93,97])
  }
  return
 }
 $('pGraph').innerHTML=art(i,t,values);
 let data,summary;
 if(i===0){
 const j1=round((.45+.42*Math.sin(t*Math.PI/5*2))*180/Math.PI),j2=round((.31+.4*Math.cos(t*Math.PI/5*2))*180/Math.PI);
 data=[['Robot J1',j1+'°'],['Twin J1',j1+'°'],['Forearm',j2+'°']];
 summary='Both arms use the same simulated joint positions. Pause and move the cycle slider to inspect a pose.';
 $('cycleTime').value=t===10?10:t%10;$('cycleRead').value=(t===10?10:t%10).toFixed(1)+' s'
 }
 if(i===1){
 const v=vib(t/10),day=Math.round(1+29*t/10);
 data=[['RMS · mm/s',v.toFixed(2)],['Limit','4 mm/s'],['Sample','Day '+day]];
 summary=v>=4?'Alert · Vibration crossed the example limit. Compare spindle load and inspect the bearings before scheduling work.':'Monitoring · Vibration is below the example limit. The trace covers 30 simulated days.'
 }
 if(i===2){
 let [planned,actual,h]=production(t);
 data=[['Good parts',actual],['Plan',planned],['Gap',actual-planned]];
 summary='Shift time '+timeLabel(h)+' of 480 min. The target is 110 good parts per hour. '+(h>=3?'Hour 3 produced 88 parts, the largest hourly shortfall.':'Each bar tracks hourly output against the plan.')
 }
 if(i===3){
 const stage=Math.min(2,Math.floor(t/3));
 data=[['Source',protocol],['Spindle','1,480 rpm'],['Delivery',t>=7?'Received':stage===0?'Reading':'Sending']];
 summary=[protocol+' reads a simulated spindle speed from the machine.','The edge gateway attaches the machine ID, timestamp and unit.','The gateway publishes the reading to the MQTT topic plant/cnc01/rpm.'][stage]
 }
 if(i===4){
 const [a,p,q]=values,o=a*p*q/10000,ideal=480,good=ideal*o/100;
 const losses=[ideal*(1-a/100),ideal*a/100*(1-p/100),ideal*a*p/10000*(1-q/100)],big=Math.max(...losses);
 data=[['OEE',o.toFixed(1)+'%'],['Good parts',Math.round(good)],['Lost parts',ideal-Math.round(good)]];
 summary='480 planned minutes at one part per minute. '+(big>0?'Largest loss by part equivalent is '+['downtime','reduced speed','rejects'][losses.indexOf(big)]+' ('+round(big)+' parts).':'All 480 planned parts are good.')
 }
 if(i===5){
 const stage=Math.min(2,Math.floor(t/3));
 data=[['Order','WO-204'],['MES count',t>=4?241:240],['ERP count',t>=7?241:240]];
 summary=t>=7?'ERP confirmed the updated order quantity. Both systems now show 241 completed parts.':['The PLC signals that one more component has passed inspection.','MES checks the event against the open order before recording the good part.','MES sends the confirmed production quantity to ERP.'][stage]
 }
 $('pStats').innerHTML=data.map(([label,v])=>'<div><span>'+label+'</span><b>'+v+'</b></div>').join('');
 $('pReading').textContent=summary;
}
function frame(now){
 if(!modal.open||paused)return;
 if(previous)elapsed+=Math.min(1,(now-previous)/1000);
 previous=now;
 if(active===0&&elapsed>10)elapsed%=10;
 if(elapsed>=duration[active]){elapsed=duration[active];paused=true}
 if(now-lastDraw>70||paused){update();lastDraw=now}
 if(paused){if($('pRun'))$('pRun').textContent='Replay';return}
 handle=requestAnimationFrame(frame)
}
function animate(play){
 cancelAnimationFrame(handle);previous=lastDraw=0;paused=!play;update()
 if($('pRun'))$('pRun').textContent=elapsed>=duration[active]?'Replay':paused?'Play':'Pause'
 if(play)handle=requestAnimationFrame(frame)
}
function show(index){
 const old=active;active=index;elapsed=0;values=[90,92,98];protocol='OPC UA';
 const home=index<0;
 $('pBackText').textContent=home?'Factory floor':'All capabilities';
 $('pKicker').textContent=home?'flux10x AI Systems':'Capability 0'+(index+1)+' / 06';
 $('plantTitle').textContent=home?'Industrial capabilities':info[index][0];
 if(home){
 $('pContent').innerHTML='<div class="pgrid">'+info.map(([name,note],j)=>`<button class="pcard" id="card${j}"><span class="pair"><span class="num">0${j+1}</span>${icon('M5 19 19 5M6 5h13v13')}</span><span id="mini${j}"></span><h3>${name}</h3><span class="note">${note}</span></button>`).join('')+'</div>';
 info.forEach((_,j)=>$('card'+j).onclick=()=>show(j))
 }else{
 const [, ,question,points]=info[index];
 $('pContent').innerHTML=`<div class="detail"><div class="story"><h4>${question}</h4><ul>${points.map(v=>'<li>'+v+'</li>').join('')}</ul></div>
 <div class="lab"><div class="eyebrow">${['Joint synchronization','Spindle vibration · mm/s','Hourly output · 8 h shift','Signal path','Overall equipment effectiveness','Production confirmation'][index]}</div>
 <div id="pGraph"></div><div class="stats" id="pStats"></div><div class="reading" id="pReading"></div>
 <div class="pcontrols" id="pControls"></div></div></div>`;
 const controls=$('pControls');
 if(index===4){
 controls.innerHTML=['Availability','Performance','Quality'].map((v,j)=>`<label>${v}<input id="factor${j}" type="range" min="0" max="100" value="${values[j]}"><output id="percent${j}">${values[j]}%</output></label>`).join('')+'<button class="pbutton alt" id="pReset">Reset</button>';
 values.forEach((_,j)=>$('factor'+j).oninput=e=>{values[j]=Number(e.target.value);$('percent'+j).value=values[j]+'%';update()})
 }else{
 controls.innerHTML=(index===0?'<label>Cycle time<input id="cycleTime" type="range" min="0" max="10" step=".1"><output id="cycleRead"></output></label>':'')+
 '<button class="pbutton" id="pRun"></button><button class="pbutton alt" id="pReset">Reset</button>'+
 (index===3?'<button class="pbutton alt" id="sourceType">Use Modbus</button>':'');
 if(index===0)$('cycleTime').oninput=e=>{elapsed=Number(e.target.value);animate(false)};
 if(index===3)$('sourceType').onclick=()=>{protocol=protocol==='OPC UA'?'Modbus':'OPC UA';$('sourceType').textContent='Use '+(protocol==='Modbus'?'OPC UA':'Modbus');elapsed=0;animate(true)};
 $('pRun').onclick=()=>{if(elapsed>=duration[index])elapsed=0;animate(paused)}
 }
 $('pReset').onclick=()=>{elapsed=0;if(index===4){values=[90,92,98];values.forEach((v,j)=>{$('factor'+j).value=v;$('percent'+j).value=v+'%'})}animate(false)}
 }
 modal.scrollTop=0;
 if(home&&old>=0)$('card'+old).focus();else $('plantTitle').focus({preventScroll:true});
 if(home&&reduced.matches)elapsed=3;
 animate(!reduced.matches&&index!==4)
}
function exit(){cancelAnimationFrame(handle);active=-1;modal.close();launch.focus({preventScroll:true})}
$('pBack').onclick=()=>active<0?exit():show(-1);
$('pClose').onclick=exit;
modal.oncancel=e=>{e.preventDefault();exit()};
modal.onkeydown=e=>e.stopPropagation();
launch.onclick=()=>{modal.showModal();show(-1)}
})();
