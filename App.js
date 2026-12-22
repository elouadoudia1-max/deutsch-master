import React, { useEffect, useMemo, useState } from "react";
import {
  SafeAreaView, View, Text, TouchableOpacity, ScrollView, StyleSheet,
  StatusBar, TextInput, Alert
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Speech from "expo-speech";

const COLORS = {
  ink: "#18332D", green: "#58B368", greenDark: "#2F855A",
  pale: "#EAF6EC", cream: "#F5F7F2", white: "#FFFFFF",
  muted: "#718078", yellow: "#FFD66B", red: "#D95D5D", line: "#E4EAE3"
};

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

const LESSONS = [
  { id:"a1-1", level:"A1", unit:"الأساسيات", title:"التحيات والتعارف", subtitle:"قل مرحباً وقدّم نفسك", minutes:5, xp:20,
    vocab:[["Hallo","مرحباً"],["Guten Morgen","صباح الخير"],["Guten Abend","مساء الخير"],["Wie heißt du?","ما اسمك؟"],["Ich heiße…","اسمي…"],["Danke","شكراً"]],
    grammar:"في الألمانية تبدأ الأسماء بحرف كبير. للسؤال عن الاسم نقول: Wie heißt du? والإجابة: Ich heiße Ali.",
    questions:[
      {q:"ما معنى Guten Morgen؟",a:["مساء الخير","صباح الخير","إلى اللقاء"],correct:1,why:"Guten Morgen تعني صباح الخير."},
      {q:"كيف تقول «اسمي أحمد»؟",a:["Ich bin danke","Ich heiße Ahmed","Wie geht's?"],correct:1,why:"Ich heiße Ahmed = اسمي أحمد."},
      {q:"ما معنى Danke؟",a:["شكراً","من فضلك","عفواً"],correct:0,why:"Danke تعني شكراً."}
    ]},
  { id:"a1-2", level:"A1", unit:"الأساسيات", title:"الأرقام من 1 إلى 10", subtitle:"تعلّم العدّ بالألمانية", minutes:4, xp:20,
    vocab:[["eins","واحد"],["zwei","اثنان"],["drei","ثلاثة"],["vier","أربعة"],["fünf","خمسة"],["sechs","ستة"]],
    grammar:"الأرقام الأساسية تُستخدم في العمر والأسعار وأرقام الهاتف. مثال: Ich bin 20 Jahre alt.",
    questions:[
      {q:"ما معنى drei؟",a:["اثنان","ثلاثة","أربعة"],correct:1,why:"drei تعني ثلاثة."},
      {q:"ما معنى fünf؟",a:["خمسة","ستة","سبعة"],correct:0,why:"fünf تعني خمسة."},
      {q:"كيف تقول اثنان؟",a:["eins","zwei","zehn"],correct:1,why:"zwei تعني اثنان."}
    ]},
  { id:"a2-1", level:"A2", unit:"الحياة اليومية", title:"في المطعم", subtitle:"اطلب الطعام بأدب", minutes:6, xp:25,
    vocab:[["Die Speisekarte","قائمة الطعام"],["Ich hätte gern…","أودّ…"],["Das Wasser","الماء"],["Die Rechnung","الفاتورة"],["lecker","لذيذ"],["ohne","بدون"]],
    grammar:"للطلب بأدب يمكنك استخدام Ich hätte gern… وتعني «أودّ…». مثال: Ich hätte gern einen Kaffee.",
    questions:[
      {q:"كيف تطلب الفاتورة؟",a:["Die Rechnung, bitte","Guten Morgen","Ich bin müde"],correct:0,why:"Die Rechnung, bitte = الفاتورة من فضلك."},
      {q:"ما معنى lecker؟",a:["غالي","لذيذ","بارد"],correct:1,why:"lecker تعني لذيذ."},
      {q:"ما معنى Ich hätte gern…؟",a:["أودّ…","لا أعرف","أين المحطة؟"],correct:0,why:"تُستخدم لطلب شيء بأدب."}
    ]},
  { id:"b1-1", level:"B1", unit:"التواصل", title:"إبداء الرأي", subtitle:"عبّر عن وجهة نظرك", minutes:7, xp:30,
    vocab:[["Meiner Meinung nach","في رأيي"],["Ich bin der Ansicht","أنا أرى"],["zustimmen","يوافق"],["ablehnen","يرفض"],["denn","لأن"],["allerdings","مع ذلك"]],
    grammar:"Meiner Meinung nach يتبعها غالباً ترتيب الفعل في المرتبة الثانية: Meiner Meinung nach ist Deutsch interessant.",
    questions:[
      {q:"ما معنى Meiner Meinung nach؟",a:["في رأيي","على الفور","على الرغم من"],correct:0,why:"هذا التعبير يعني «في رأيي»."},
      {q:"ما معنى zustimmen؟",a:["يرفض","يوافق","ينسى"],correct:1,why:"zustimmen تعني يوافق."},
      {q:"اختر المقابل الأقرب لـ allerdings.",a:["مع ذلك","غداً","بسرعة"],correct:0,why:"allerdings تعني مع ذلك/لكن."}
    ]},
  { id:"b2-1", level:"B2", unit:"اللغة المتقدمة", title:"الحجج والنقاش", subtitle:"قدّم رأياً مدعوماً بالحجج", minutes:8, xp:35,
    vocab:[["einerseits","من ناحية"],["andererseits","من ناحية أخرى"],["darüber hinaus","علاوة على ذلك"],["die Voraussetzung","الشرط المسبق"],["die Auswirkung","التأثير"],["berücksichtigen","يأخذ بعين الاعتبار"]],
    grammar:"في الجمل التابعة مع obwohl و während يأتي الفعل المصرف في النهاية: Obwohl es regnet, gehe ich spazieren.",
    questions:[
      {q:"ما معنى darüber hinaus؟",a:["علاوة على ذلك","في الأسفل","على الأقل"],correct:0,why:"تُستخدم لإضافة حجة أو معلومة."},
      {q:"أين يأتي الفعل في جملة obwohl؟",a:["في البداية","في النهاية من الجملة التابعة","لا يتغير"],correct:1,why:"في الجملة التابعة يأتي الفعل المصرف في النهاية."},
      {q:"ما معنى berücksichtigen؟",a:["يتجاهل","يأخذ بعين الاعتبار","يختار"],correct:1,why:"berücksichtigen تعني يأخذ بعين الاعتبار."}
    ]},
  { id:"c1-1", level:"C1", unit:"الدقة اللغوية", title:"التعبير الدقيق", subtitle:"فروق دقيقة في المعنى", minutes:9, xp:40,
    vocab:[["die Einschätzung","التقييم"],["nachvollziehbar","يمكن تفهّمه"],["die Rahmenbedingung","الظرف الإطاري"],["etwas in Betracht ziehen","يأخذ شيئاً بعين الاعتبار"],["maßgeblich","أساسي/حاسم"],["folglich","وبالتالي"]],
    grammar:"في المستوى المتقدم، ركّز على اختيار أدوات الربط التي توضّح العلاقة المنطقية بين الأفكار، مثل folglich للنتيجة و hingegen للمقابلة.",
    questions:[
      {q:"ما معنى folglich؟",a:["وبالتالي","بالرغم من","مبدئياً"],correct:0,why:"folglich أداة ربط للنتيجة."},
      {q:"ما معنى nachvollziehbar؟",a:["غامض","يمكن تفهّمه","مبالغ فيه"],correct:1,why:"تعني أن الفكرة أو السبب مفهوم ويمكن تتبعه."},
      {q:"ما معنى maßgeblich؟",a:["ثانوي","حاسم أو مؤثر","مؤقت"],correct:1,why:"maßgeblich تعني حاسم أو ذا تأثير كبير."}
    ]},
  { id:"c2-1", level:"C2", unit:"الإتقان", title:"التعابير الدقيقة", subtitle:"افهم المعنى الضمني والسياق", minutes:10, xp:45,
    vocab:[["etwas liegt nahe","الأمر مرجّح/واضح"],["mitnichten","قطعاً لا"],["unumgänglich","لا مفرّ منه"],["die Tragweite","مدى الأهمية/العواقب"],["ambivalent","ملتبس/ذو وجهين"],["implizieren","يستلزم ضمناً"]],
    grammar:"في C2 لا يكفي فهم المفردات منفردة؛ انتبه للسياق والسجل اللغوي والنبرة والمعنى الضمني.",
    questions:[
      {q:"ما معنى mitnichten؟",a:["قطعاً لا","ربما","بالتأكيد نعم"],correct:0,why:"mitnichten تعبير فصيح يعني قطعاً لا."},
      {q:"ما معنى unumgänglich؟",a:["اختياري","لا مفرّ منه","غير واضح"],correct:1,why:"unumgänglich تعني لا يمكن تجنّبه."},
      {q:"ما معنى implizieren؟",a:["يستلزم ضمناً","يشرح بالتفصيل","ينفي"],correct:0,why:"implizieren تعني يتضمن أو يستلزم ضمناً."}
    ]}
];

function PrimaryButton({title,onPress,disabled=false,secondary=false}) {
  return <TouchableOpacity disabled={disabled} onPress={onPress} style={[styles.button, secondary && styles.secondaryButton, disabled && {opacity:.45}]}>
    <Text style={[styles.buttonText, secondary && {color:COLORS.ink}]}>{title}</Text>
  </TouchableOpacity>;
}
function Header({title,back}) {
  return <View style={styles.header}>
    {back ? <TouchableOpacity onPress={back} style={styles.back}><Text style={styles.backText}>‹</Text></TouchableOpacity> : <Text style={styles.logo}>DM</Text>}
    <Text style={styles.headerTitle}>{title}</Text><View style={{width:38}}/>
  </View>;
}

export default function App() {
  const [screen,setScreen] = useState("home");
  const [selectedLevel,setSelectedLevel] = useState("A1");
  const [lesson,setLesson] = useState(null);
  const [qIndex,setQIndex] = useState(0);
  const [choice,setChoice] = useState(null);
  const [feedback,setFeedback] = useState(false);
  const [correctCount,setCorrectCount] = useState(0);
  const [progress,setProgress] = useState({xp:0,completed:[],best:{},streak:1});
  const [loaded,setLoaded] = useState(false);
  const [tab,setTab] = useState("home");
  const [tutorMode,setTutorMode] = useState("pronunciation");
  const [tutorAnswer,setTutorAnswer] = useState("");
  const [tutorStep,setTutorStep] = useState(0);
  const tutorTasks = [
    {level:"A1", prompt:"Stell dich bitte vor.", meaning:"عرّف بنفسك من فضلك.", sample:"Hallo! Ich heiße Ahmed. Ich komme aus Marokko."},
    {level:"A2", prompt:"Was machst du normalerweise am Wochenende?", meaning:"ماذا تفعل عادة في عطلة نهاية الأسبوع؟", sample:"Am Wochenende treffe ich Freunde und koche gern."},
    {level:"B1", prompt:"Warum lernst du Deutsch?", meaning:"لماذا تتعلم الألمانية؟", sample:"Ich lerne Deutsch, weil ich in Deutschland arbeiten möchte."},
    {level:"B2", prompt:"Welche Vorteile hat eine Ausbildung?", meaning:"ما فوائد التكوين المهني؟", sample:"Eine Ausbildung verbindet praktische Erfahrung mit theoretischem Wissen."}
  ];

  useEffect(() => {
    (async()=> {
      try { const raw=await AsyncStorage.getItem("dm-progress-v1"); if(raw) setProgress(JSON.parse(raw)); }
      catch(e) {} finally { setLoaded(true); }
    })();
  }, []);
  useEffect(() => { if(loaded) AsyncStorage.setItem("dm-progress-v1",JSON.stringify(progress)).catch(()=>{}); },[progress,loaded]);

  const lessons = LESSONS.filter(x=>x.level===selectedLevel);
  const completedCount = progress.completed.length;
  const accuracy = Object.values(progress.best).length
    ? Math.round(Object.values(progress.best).reduce((a,b)=>a+b,0)/Object.values(progress.best).length) : 0;

  function openLesson(item) { setLesson(item); setScreen("lesson"); }
  function startQuiz() { setQIndex(0);setChoice(null);setFeedback(false);setCorrectCount(0);setScreen("quiz"); }
  function submitAnswer() {
    if(choice===null) return;
    if(choice===lesson.questions[qIndex].correct) setCorrectCount(v=>v+1);
    setFeedback(true);
  }
  function nextQuestion() {
    if(qIndex+1<lesson.questions.length){setQIndex(v=>v+1);setChoice(null);setFeedback(false);}
    else {
      const total=correctCount+(choice===lesson.questions[qIndex].correct?1:0);
      const pct=Math.round(total/lesson.questions.length*100);
      setProgress(p=>({
        ...p, xp:p.xp+(pct>=60?lesson.xp:5),
        completed:p.completed.includes(lesson.id)?p.completed:[...p.completed,lesson.id],
        best:{...p.best,[lesson.id]:Math.max(p.best[lesson.id]||0,pct)}
      }));
      setScreen("result");setCorrectCount(total);
    }
  }

  if(!loaded) return <SafeAreaView style={styles.safe}><Text style={styles.loading}>Deutsch Master</Text></SafeAreaView>;

  return <SafeAreaView style={styles.safe}>
    <StatusBar barStyle="dark-content" backgroundColor={COLORS.cream}/>
    {screen==="tutor" ? <>
      <Header title="AI Deutsch Tutor" back={()=>setScreen("home")}/>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.lessonHero}><Text style={styles.eyebrow}>DEUTSCH MASTER • {selectedLevel}</Text><Text style={styles.heroTitle}>مدرّسك الألماني الذكي 🤖</Text><Text style={styles.heroSub}>تدرّب على النطق والمحادثة والامتحان الشفوي في مكان واحد.</Text></View>
        <View style={styles.tutorModes}>
          {[["pronunciation","🎙️","تصحيح النطق"],["conversation","💬","محادثة صوتية"],["exam","🎓","امتحان شفوي"]].map(([id,emoji,label])=><TouchableOpacity key={id} onPress={()=>{setTutorMode(id);setTutorAnswer("");}} style={[styles.tutorMode,tutorMode===id&&styles.tutorModeActive]}><Text style={styles.tutorEmoji}>{emoji}</Text><Text style={[styles.tutorModeText,tutorMode===id&&{color:COLORS.greenDark}]}>{label}</Text></TouchableOpacity>)}
        </View>
        <View style={styles.quizCard}>
          <Text style={styles.quizLabel}>{tutorMode==="pronunciation"?"تدريب النطق":tutorMode==="conversation"?"تدريب المحادثة":"محاكاة الامتحان الشفوي"} • {tutorTasks[tutorStep].level}</Text>
          <Text style={styles.question}>{tutorTasks[tutorStep].prompt}</Text><Text style={styles.muted}>{tutorTasks[tutorStep].meaning}</Text>
          <TouchableOpacity style={styles.listenButton} onPress={()=>Speech.speak(tutorTasks[tutorStep].prompt,{language:"de-DE",rate:0.88})}><Text style={styles.listenText}>🔊 استمع إلى السؤال بالألمانية</Text></TouchableOpacity>
          <Text style={styles.sectionTitle}>اكتب إجابتك للتدرب</Text>
          <TextInput value={tutorAnswer} onChangeText={setTutorAnswer} placeholder="Schreibe deine Antwort auf Deutsch..." placeholderTextColor={COLORS.muted} multiline style={styles.tutorInput}/>
          <TouchableOpacity style={styles.listenButton} onPress={()=>tutorAnswer.trim()&&Speech.speak(tutorAnswer,{language:"de-DE",rate:0.88})}><Text style={styles.listenText}>🔊 استمع إلى إجابتك</Text></TouchableOpacity>
          <View style={styles.note}><Text style={styles.noteText}>مثال للإجابة: {tutorTasks[tutorStep].sample}</Text></View>
          <PrimaryButton title="السؤال التالي ←" onPress={()=>{setTutorStep(v=>(v+1)%tutorTasks.length);setTutorAnswer("");}}/>
        </View>
        <View style={styles.aiNotice}><Text style={styles.aiNoticeTitle}>مهم: ربط الذكاء الاصطناعي</Text><Text style={styles.aiNoticeText}>تشغيل الصوت الألماني متاح بعد تثبيت مكتبة النطق. أما الاستماع إلى صوتك، وتصحيح النطق تلقائياً، والحوار الصوتي المباشر، وتقييم الامتحان بدرجات حقيقية فتحتاج إلى خدمة تعرف على الكلام وتقييم النطق وواجهة خلفية آمنة. هذه النسخة لا تدّعي أنها تنفّذ ذلك قبل ربط الخدمة.</Text></View>
      </ScrollView>
    </> : screen==="lesson" ? <>
      <Header title="الدرس" back={()=>setScreen("home")}/>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.lessonHero}><Text style={styles.eyebrow}>{lesson.level} • {lesson.unit}</Text><Text style={styles.heroTitle}>{lesson.title}</Text><Text style={styles.heroSub}>{lesson.subtitle}</Text><Text style={styles.lessonMeta}>⏱ {lesson.minutes} دقائق   ·   ⭐ {lesson.xp} XP</Text></View>
        <Text style={styles.sectionTitle}>الكلمات الجديدة</Text>
        {lesson.vocab.map(([de,ar],i)=><View key={de} style={styles.wordRow}><View style={styles.wordNumber}><Text style={styles.wordNumberText}>{i+1}</Text></View><View style={{flex:1}}><Text style={styles.german}>{de}</Text><Text style={styles.arabic}>{ar}</Text></View><Text style={styles.wordIcon}>🔊</Text></View>)}
        <Text style={styles.sectionTitle}>قاعدة اليوم</Text>
        <View style={styles.note}><Text style={styles.noteText}>{lesson.grammar}</Text></View>
        <PrimaryButton title="ابدأ الاختبار ←" onPress={startQuiz}/>
      </ScrollView>
    </> : screen==="quiz" ? <>
      <Header title="اختبار الدرس" back={()=>setScreen("lesson")}/>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.progressTrack}><View style={[styles.progressFill,{width:`${(qIndex+1)/lesson.questions.length*100}%`}]}/></View>
        <Text style={styles.muted}>السؤال {qIndex+1} من {lesson.questions.length}</Text>
        <View style={styles.quizCard}><Text style={styles.quizLabel}>اختر الإجابة الصحيحة</Text><Text style={styles.question}>{lesson.questions[qIndex].q}</Text>
          {lesson.questions[qIndex].a.map((a,i)=><TouchableOpacity key={a} disabled={feedback} onPress={()=>setChoice(i)} style={[styles.answer,choice===i&&styles.answerSelected,feedback&&i===lesson.questions[qIndex].correct&&styles.answerCorrect,feedback&&choice===i&&i!==lesson.questions[qIndex].correct&&styles.answerWrong]}>
            <Text style={[styles.answerLetter,choice===i&&{color:COLORS.greenDark}]}>{String.fromCharCode(65+i)}</Text><Text style={styles.answerText}>{a}</Text>{feedback&&i===lesson.questions[qIndex].correct?<Text>✓</Text>:null}
          </TouchableOpacity>)}
          {feedback&&<View style={styles.explain}><Text style={styles.explainText}>{lesson.questions[qIndex].why}</Text></View>}
        </View>
        {!feedback ? <PrimaryButton title="تحقق من الإجابة" onPress={submitAnswer} disabled={choice===null}/> : <PrimaryButton title={qIndex+1===lesson.questions.length?"عرض النتيجة":"السؤال التالي ←"} onPress={nextQuestion}/>}
      </ScrollView>
    </> : screen==="result" ? <>
      <Header title="نتيجة الاختبار" back={()=>setScreen("home")}/>
      <View style={styles.resultWrap}><Text style={styles.trophy}>🏆</Text><Text style={styles.resultTitle}>أحسنت! انتهى الاختبار</Text><Text style={styles.resultScore}>{correctCount} / {lesson.questions.length}</Text><Text style={styles.resultHint}>{correctCount>=2?"عمل رائع! واصل التقدم.":"لا بأس، راجع الدرس وحاول مرة أخرى."}</Text><PrimaryButton title="العودة إلى الرئيسية" onPress={()=>{setScreen("home");setTab("home");}}/><PrimaryButton title="إعادة الاختبار" secondary onPress={startQuiz}/></View>
    </> : screen==="profile" ? <>
      <Header title="ملفي الشخصي"/>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileCard}><Text style={styles.avatar}>🇩🇪</Text><Text style={styles.profileName}>متعلم الألمانية</Text><Text style={styles.muted}>رحلتك نحو الطلاقة تبدأ بخطوة</Text></View>
        <View style={styles.statsGrid}><Stat label="إجمالي النقاط" value={progress.xp+" XP"}/><Stat label="الدروس المكتملة" value={completedCount}/><Stat label="أفضل متوسط" value={accuracy+"%"}/></View>
        <Text style={styles.sectionTitle}>مستويات اللغة</Text>
        {LEVELS.map((l,i)=><TouchableOpacity key={l} onPress={()=>{setSelectedLevel(l);setScreen("home");setTab("home");}} style={styles.levelRow}><View style={styles.levelBadge}><Text style={styles.levelBadgeText}>{l}</Text></View><View style={{flex:1}}><Text style={styles.levelName}>{["مبتدئ","مبتدئ مرتفع","متوسط","فوق المتوسط","متقدم","إتقان"][i]}</Text><Text style={styles.muted}>{l==="A1"?"ابدأ من هنا": "دروس ومفردات "+l}</Text></View><Text style={styles.chevron}>›</Text></TouchableOpacity>)}
      </ScrollView>
    </> : <>
      <Header title="Deutsch Master"/>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.welcome}><View style={{flex:1}}><Text style={styles.welcomeSmall}>Guten Tag! 👋</Text><Text style={styles.welcomeTitle}>هيا نتعلم الألمانية</Text><Text style={styles.welcomeSub}>خطوة صغيرة كل يوم تصنع فرقاً كبيراً.</Text></View><Text style={styles.welcomeFlag}>🇩🇪</Text></View>
        <View style={styles.statsGrid}><Stat label="النقاط" value={progress.xp+" ⭐"}/><Stat label="الدروس" value={completedCount+" ✓"}/><Stat label="السلسلة" value={progress.streak+" 🔥"}/></View>
        <TouchableOpacity style={styles.tutorBanner} onPress={()=>setScreen("tutor")}><Text style={styles.tutorBannerEmoji}>🤖</Text><View style={{flex:1}}><Text style={styles.tutorBannerTitle}>AI Deutsch Tutor</Text><Text style={styles.tutorBannerSub}>النطق • المحادثة • الامتحان الشفوي</Text></View><Text style={styles.chevron}>›</Text></TouchableOpacity>
        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>اختر مستواك</Text><Text style={styles.muted}>CEFR</Text></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:9,paddingVertical:4}}>
          {LEVELS.map(l=><TouchableOpacity key={l} onPress={()=>setSelectedLevel(l)} style={[styles.levelPill,selectedLevel===l&&styles.levelPillActive]}><Text style={[styles.levelPillText,selectedLevel===l&&{color:COLORS.white}]}>{l}</Text></TouchableOpacity>)}
        </ScrollView>
        <View style={styles.levelIntro}><View><Text style={styles.levelIntroTitle}>المستوى {selectedLevel}</Text><Text style={styles.levelIntroSub}>{({A1:"البداية من الصفر",A2:"تواصل في المواقف اليومية",B1:"استقلالية في التواصل",B2:"نقاش وفهم أعمق",C1:"استخدام متقدم ومرن",C2:"إتقان دقيق للغة"})[selectedLevel]}</Text></View><Text style={styles.levelEmoji}>🎯</Text></View>
        <Text style={styles.sectionTitle}>مسار التعلم</Text>
        {lessons.length ? lessons.map((item,i)=><TouchableOpacity key={item.id} onPress={()=>openLesson(item)} style={styles.lessonCard}>
          <View style={[styles.lessonIcon,{backgroundColor:i===0?"#E8F4E9":"#FFF2D6"}]}><Text style={{fontSize:24}}>{i===0?"📚":"✏️"}</Text></View>
          <View style={{flex:1}}><Text style={styles.lessonTitle}>{item.title}</Text><Text style={styles.lessonSub}>{item.subtitle}</Text><Text style={styles.lessonSub}>⏱ {item.minutes} دقائق · ⭐ {item.xp} XP</Text></View>
          <View style={styles.lessonArrow}><Text style={{color:COLORS.greenDark,fontSize:20}}>›</Text></View>
        </TouchableOpacity>) : <View style={styles.empty}><Text style={{fontSize:32}}>🚧</Text><Text style={styles.emptyTitle}>المحتوى قيد الإعداد</Text><Text style={styles.muted}>سيتم إضافة دروس هذا المستوى في تحديث لاحق.</Text></View>}
        <View style={styles.tip}><Text style={styles.tipTitle}>💡 نصيحة اليوم</Text><Text style={styles.tipText}>خصص 10 إلى 15 دقيقة يومياً للمفردات والمراجعة. الاستمرارية أهم من الدراسة الطويلة المتقطعة.</Text></View>
      </ScrollView>
    </>}
    {["home","profile"].includes(screen)&&<View style={styles.tabBar}>
      <TouchableOpacity onPress={()=>{setScreen("home");setTab("home");}} style={styles.tab}><Text style={styles.tabIcon}>🏠</Text><Text style={[styles.tabLabel,tab==="home"&&styles.tabActive]}>الرئيسية</Text></TouchableOpacity>
      <TouchableOpacity onPress={()=>{setScreen("profile");setTab("profile");}} style={styles.tab}><Text style={styles.tabIcon}>👤</Text><Text style={[styles.tabLabel,tab==="profile"&&styles.tabActive]}>ملفي</Text></TouchableOpacity>
    </View>}
  </SafeAreaView>;
}

function Stat({label,value}) { return <View style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>; }

const styles=StyleSheet.create({
 safe:{flex:1,backgroundColor:COLORS.cream},loading:{margin:30,fontSize:24,color:COLORS.ink,fontWeight:"800"},
 header:{height:58,paddingHorizontal:18,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},
 logo:{width:38,height:38,borderRadius:13,backgroundColor:COLORS.green,overflow:"hidden",textAlign:"center",textAlignVertical:"center",color:COLORS.white,fontWeight:"900"},
 back:{width:38,height:38,borderRadius:13,backgroundColor:COLORS.white,alignItems:"center",justifyContent:"center"},backText:{fontSize:30,color:COLORS.ink,lineHeight:32},
 headerTitle:{fontSize:18,fontWeight:"800",color:COLORS.ink},
 content:{padding:18,paddingBottom:30,gap:14},
 welcome:{backgroundColor:COLORS.ink,borderRadius:24,padding:20,flexDirection:"row",alignItems:"center",minHeight:142},
 welcomeSmall:{color:"#BFE5C5",fontWeight:"700",fontSize:14},welcomeTitle:{color:COLORS.white,fontSize:22,fontWeight:"900",marginTop:8},welcomeSub:{color:"#D8E8DC",fontSize:12,marginTop:7,lineHeight:19},welcomeFlag:{fontSize:52,marginLeft:8},
 statsGrid:{flexDirection:"row",gap:9},stat:{flex:1,backgroundColor:COLORS.white,borderRadius:17,paddingVertical:15,alignItems:"center",borderWidth:1,borderColor:COLORS.line},statValue:{fontSize:18,fontWeight:"900",color:COLORS.ink},statLabel:{fontSize:11,color:COLORS.muted,marginTop:5},
 sectionHeader:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:4},sectionTitle:{fontSize:18,fontWeight:"900",color:COLORS.ink,marginTop:5},muted:{fontSize:12,color:COLORS.muted},
 levelPill:{paddingVertical:10,paddingHorizontal:20,borderRadius:13,backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.line},levelPillActive:{backgroundColor:COLORS.greenDark,borderColor:COLORS.greenDark},levelPillText:{fontWeight:"900",color:COLORS.ink},
 levelIntro:{backgroundColor:COLORS.pale,borderRadius:18,padding:16,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},levelIntroTitle:{fontSize:18,fontWeight:"900",color:COLORS.ink},levelIntroSub:{fontSize:12,color:COLORS.muted,marginTop:4},levelEmoji:{fontSize:32},
 lessonCard:{backgroundColor:COLORS.white,borderRadius:18,padding:13,flexDirection:"row",alignItems:"center",gap:12,borderWidth:1,borderColor:COLORS.line},lessonIcon:{width:52,height:52,borderRadius:15,alignItems:"center",justifyContent:"center"},lessonTitle:{fontSize:15,fontWeight:"800",color:COLORS.ink},lessonSub:{fontSize:11,color:COLORS.muted,marginTop:4},lessonArrow:{width:30,height:30,borderRadius:10,backgroundColor:COLORS.pale,alignItems:"center",justifyContent:"center"},
 tip:{padding:16,backgroundColor:"#FFF4D8",borderRadius:17,marginTop:5},tipTitle:{fontSize:14,fontWeight:"900",color:COLORS.ink},tipText:{fontSize:12,color:"#665B3F",lineHeight:20,marginTop:6},
 tabBar:{height:66,backgroundColor:COLORS.white,borderTopWidth:1,borderTopColor:COLORS.line,flexDirection:"row",justifyContent:"space-around",alignItems:"center"},tab:{alignItems:"center",gap:2,flex:1},tabIcon:{fontSize:19},tabLabel:{fontSize:11,color:COLORS.muted},tabActive:{color:COLORS.greenDark,fontWeight:"900"},
 lessonHero:{backgroundColor:COLORS.ink,borderRadius:22,padding:20},eyebrow:{color:"#BFE5C5",fontWeight:"800",fontSize:12},heroTitle:{fontSize:25,color:COLORS.white,fontWeight:"900",marginTop:10},heroSub:{color:"#D8E8DC",marginTop:6,fontSize:13},lessonMeta:{color:"#BFE5C5",fontSize:12,marginTop:15},
 wordRow:{backgroundColor:COLORS.white,borderRadius:14,padding:13,flexDirection:"row",alignItems:"center",gap:12,borderWidth:1,borderColor:COLORS.line},wordNumber:{width:28,height:28,borderRadius:9,backgroundColor:COLORS.pale,alignItems:"center",justifyContent:"center"},wordNumberText:{fontWeight:"800",color:COLORS.greenDark},german:{fontSize:16,fontWeight:"900",color:COLORS.ink},arabic:{fontSize:12,color:COLORS.muted,marginTop:3},wordIcon:{fontSize:18},
 note:{backgroundColor:COLORS.pale,padding:16,borderRadius:16},noteText:{fontSize:13,color:COLORS.ink,lineHeight:23,textAlign:"right"},
 button:{backgroundColor:COLORS.greenDark,padding:16,borderRadius:15,alignItems:"center",marginTop:7},buttonText:{color:COLORS.white,fontSize:15,fontWeight:"900"},secondaryButton:{backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.line},
 progressTrack:{height:8,backgroundColor:"#DCE7DC",borderRadius:8,overflow:"hidden"},progressFill:{height:8,backgroundColor:COLORS.green,borderRadius:8},
 quizCard:{backgroundColor:COLORS.white,borderRadius:22,padding:18,borderWidth:1,borderColor:COLORS.line,marginTop:8},quizLabel:{fontSize:12,color:COLORS.greenDark,fontWeight:"900"},question:{fontSize:22,color:COLORS.ink,fontWeight:"900",marginTop:15,marginBottom:15,textAlign:"right",lineHeight:33},
 answer:{borderWidth:1,borderColor:COLORS.line,borderRadius:14,padding:14,flexDirection:"row",alignItems:"center",gap:12,marginTop:9},answerSelected:{borderColor:COLORS.green,backgroundColor:COLORS.pale},answerCorrect:{borderColor:COLORS.greenDark,backgroundColor:"#E3F5E5"},answerWrong:{borderColor:COLORS.red,backgroundColor:"#FCEAEA"},answerLetter:{fontWeight:"900",color:COLORS.muted,width:22},answerText:{flex:1,color:COLORS.ink,fontSize:14,fontWeight:"700",textAlign:"right"},
 explain:{backgroundColor:"#F1F6EF",padding:12,borderRadius:12,marginTop:13},explainText:{color:COLORS.ink,fontSize:12,lineHeight:20,textAlign:"right"},
 resultWrap:{flex:1,alignItems:"center",justifyContent:"center",padding:24,gap:14},trophy:{fontSize:72},resultTitle:{fontSize:23,fontWeight:"900",color:COLORS.ink},resultScore:{fontSize:48,fontWeight:"900",color:COLORS.greenDark},resultHint:{fontSize:14,color:COLORS.muted,marginBottom:10},
 profileCard:{backgroundColor:COLORS.white,borderRadius:20,padding:22,alignItems:"center"},avatar:{fontSize:48},profileName:{fontSize:19,fontWeight:"900",color:COLORS.ink,marginTop:8},
 levelRow:{backgroundColor:COLORS.white,borderRadius:15,padding:12,flexDirection:"row",alignItems:"center",gap:12,borderWidth:1,borderColor:COLORS.line},levelBadge:{width:48,height:44,borderRadius:12,backgroundColor:COLORS.pale,alignItems:"center",justifyContent:"center"},levelBadgeText:{fontWeight:"900",color:COLORS.greenDark},levelName:{fontWeight:"800",color:COLORS.ink},chevron:{fontSize:25,color:COLORS.muted},
 empty:{backgroundColor:COLORS.white,padding:25,borderRadius:18,alignItems:"center",gap:8},emptyTitle:{fontWeight:"900",fontSize:16,color:COLORS.ink},
 tutorBanner:{backgroundColor:"#E6F4E8",borderRadius:18,padding:15,flexDirection:"row",alignItems:"center",gap:12,borderWidth:1,borderColor:"#CDE6D0"},tutorBannerEmoji:{fontSize:30},tutorBannerTitle:{fontSize:16,fontWeight:"900",color:COLORS.ink},tutorBannerSub:{fontSize:11,color:COLORS.muted,marginTop:4},
 tutorModes:{flexDirection:"row",gap:7},tutorMode:{flex:1,backgroundColor:COLORS.white,borderWidth:1,borderColor:COLORS.line,borderRadius:14,paddingVertical:13,alignItems:"center",gap:5},tutorModeActive:{backgroundColor:COLORS.pale,borderColor:COLORS.green},tutorEmoji:{fontSize:21},tutorModeText:{fontSize:11,fontWeight:"800",color:COLORS.ink,textAlign:"center"},
 listenButton:{backgroundColor:COLORS.pale,padding:13,borderRadius:13,alignItems:"center"},tutorInput:{minHeight:95,backgroundColor:COLORS.cream,borderWidth:1,borderColor:COLORS.line,borderRadius:14,padding:13,textAlignVertical:"top",color:COLORS.ink,fontSize:15},listenText:{color:COLORS.greenDark,fontWeight:"900"},
 aiNotice:{backgroundColor:"#FFF4D8",padding:15,borderRadius:15,gap:6},aiNoticeTitle:{fontWeight:"900",color:COLORS.ink},aiNoticeText:{fontSize:12,color:"#665B3F",lineHeight:20}
});