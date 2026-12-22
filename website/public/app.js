const $=s=>document.querySelector(s);
const say=t=>{if(!("speechSynthesis"in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="de-DE";u.rate=.85;speechSynthesis.speak(u)};
const letters=[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ","Ä","Ö","Ü","ß"];
$("#letters").innerHTML=letters.map(x=>'<span class="item"><b>'+x+'</b> <button class="speak" data-s="'+x+'">🔊</button></span>').join("");
const nums=["null","eins","zwei","drei","vier","fünf","sechs","sieben","acht","neun","zehn","elf","zwölf","dreizehn","vierzehn","fünfzehn","sechzehn","siebzehn","achtzehn","neunzehn","zwanzig"];
$("#numbers").innerHTML=nums.map((x,i)=>'<span class="item">'+i+' — <b>'+x+'</b> <button class="speak" data-s="'+x+'">🔊</button></span>').join("");
const data={greetings:[["Hallo!","مرحباً"],["Guten Morgen!","صباح الخير"],["Wie heißt du?","ما اسمك؟"],["Ich heiße…","اسمي…"],["Danke!","شكراً"]],phrases:[["Ich lerne Deutsch.","أنا أتعلم الألمانية."],["Ich verstehe nicht.","أنا لا أفهم."],["Bitte langsam.","من فضلك ببطء."],["Können Sie mir helfen?","هل يمكنك مساعدتي؟"],["Wie viel kostet das?","كم ثمن هذا؟"]]};
for(const k of Object.keys(data))$("#"+k).innerHTML=data[k].map(([de,ar])=>'<p><b>'+de+'</b> — '+ar+' <button class="speak" data-s="'+de+'">🔊</button></p>').join("");
document.addEventListener("click",e=>{if(e.target.dataset.s)say(e.target.dataset.s)});
let history=[];
function add(t,c){const d=document.createElement("div");d.className=c;d.textContent=t;$("#chat").append(d);$("#chat").scrollTop=$("#chat").scrollHeight;return d;}
async function askTutor(m){add(m,"user");history.push({role:"user",content:m});const pending=add("أفكر في إجابة...","bot");try{const r=await fetch("/api/tutor",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:m,level:$("#level").value,mode:$("#mode").value,history:history.slice(-10)})});const d=await r.json();if(!r.ok)throw Error(d.error||"خطأ في الخادم");pending.textContent=d.reply;history.push({role:"assistant",content:d.reply});}catch(err){pending.textContent="تعذر الاتصال بالمدرس الذكي: "+err.message;}}
$("#form").onsubmit=async e=>{e.preventDefault();const m=$("#message").value.trim();if(!m)return;$("#message").value="";await askTutor(m);};
$("#mode").onchange=()=>{history=[];$("#chat").innerHTML="";if($("#mode").value==="daily"){add("Hallo! 😊 Lass uns Deutsch sprechen. Wie war dein Tag heute? — مرحباً! لنتحدث بالألمانية. كيف كان يومك اليوم؟","bot");}else{add("اكتب جملة بالألمانية وسأصححها وأشرح لك الخطأ بالعربية.","bot");}};
$("#start-daily").onclick=()=>{$("#mode").value="daily";$("#mode").dispatchEvent(new Event("change"));};
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
const mic=$("#mic"),micStatus=$("#mic-status");
if(!SpeechRecognition){mic.disabled=true;micStatus.textContent="التعرّف الصوتي غير مدعوم في هذا المتصفح. جرّب Chrome على Android أو اكتب إجابتك.";}
else{const recognition=new SpeechRecognition();recognition.lang="de-DE";recognition.interimResults=false;recognition.maxAlternatives=1;let listening=false;
recognition.onstart=()=>{listening=true;mic.textContent="⏹ إيقاف الاستماع";micStatus.textContent="أستمع الآن... تحدث بالألمانية.";};
recognition.onend=()=>{listening=false;mic.textContent="🎙️ تحدث بالألمانية";};
recognition.onerror=e=>{listening=false;mic.textContent="🎙️ تحدث بالألمانية";micStatus.textContent=e.error==="not-allowed"?"اسمح للموقع باستعمال الميكروفون من إعدادات المتصفح.":"لم أتمكن من التقاط الصوت. حاول مجدداً أو اكتب إجابتك."};
recognition.onresult=async e=>{const transcript=e.results[0][0].transcript;$("#message").value=transcript;micStatus.textContent="تم تحويل كلامك إلى نص وإرساله للمدرس.";await askTutor(transcript);$("#message").value="";};
mic.onclick=()=>{if(listening)recognition.stop();else{try{recognition.start()}catch(err){micStatus.textContent="انتظر لحظة ثم حاول مجدداً."}}};}
$("#year").textContent=new Date().getFullYear();