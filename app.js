const demoQuestions = [
  {q:"Welche Sprache läuft direkt im Browser?",a:["JavaScript","SQL","Python ohne Runtime","C"],correct:0},
  {q:"Wofür steht RLS bei Supabase?",a:["Realtime Login Service","Row Level Security","Remote Link Sharing","Read List Sync"],correct:1},
  {q:"Wo sollte eine geheime Service-Role-Key gespeichert werden?",a:["Im HTML","Im öffentlichen GitHub-Repo","Nur serverseitig als Secret","Im Browser-LocalStorage"],correct:2}
];
let index=0, running=false, answered=false;
const $=id=>document.getElementById(id);
function render(){
  const item=demoQuestions[index]; answered=false;
  $("counter").textContent=`Frage ${index+1} von ${demoQuestions.length}`;
  $("timer").textContent="Demo";
  $("question").textContent=item.q;
  $("answers").replaceChildren();
  item.a.forEach((answer,i)=>{
    const button=document.createElement("button");
    button.className="answer";button.type="button";button.textContent=answer;
    button.addEventListener("click",()=>choose(i));$("answers").append(button);
  });
  $("feedback").textContent="Wähle eine Antwort, um die lokale Auswertung zu testen.";
  $("next").disabled=true;$("reveal").disabled=false;
}
function choose(choice){
  if(!running||answered)return;answered=true;
  const item=demoQuestions[index];const buttons=[...$("answers").children];
  buttons.forEach((b,i)=>{b.disabled=true;if(i===item.correct)b.classList.add("correct");else if(i===choice)b.classList.add("wrong")});
  $("feedback").textContent=choice===item.correct?"Richtig – die Demo-Auswertung stimmt.":"Nicht richtig – die grün markierte Antwort ist die Demo-Lösung.";
  $("next").disabled=false;
}
$("start").addEventListener("click",()=>{
  const pin=$("pin").value.trim();
  if(!/^\d{4,8}$/.test(pin)){ $("feedback").textContent="Bitte eine Test-PIN mit 4 bis 8 Ziffern eingeben.";return; }
  index=0;running=true;$("start").disabled=true;$("stop").disabled=false;render();
});
$("stop").addEventListener("click",()=>{
  running=false;$("start").disabled=false;$("stop").disabled=true;$("next").disabled=true;$("reveal").disabled=true;
  $("question").textContent="Test beendet.";$("answers").replaceChildren();$("counter").textContent="Gestoppt";$("timer").textContent="—";$("feedback").textContent="Du kannst jederzeit einen neuen lokalen Test starten.";
});
$("next").addEventListener("click",()=>{
  if(!running)return;
  if(index<demoQuestions.length-1){index++;render();}
  else{$("question").textContent="Alle Demo-Fragen abgeschlossen."; $("answers").replaceChildren();$("counter").textContent="Fertig";$("next").disabled=true;$("reveal").disabled=true;$("feedback").textContent="Der lokale Testlauf ist abgeschlossen.";}
});
$("reveal").addEventListener("click",()=>{
  if(!running||answered)return;const correct=demoQuestions[index].correct;
  choose(correct);$("feedback").textContent="Lösung eingeblendet. Die Auswahl wurde nur lokal simuliert.";
});
document.querySelectorAll(".tab").forEach(tab=>tab.addEventListener("click",()=>{
  document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t===tab));
  document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("hidden",p.id!==tab.dataset.tab));
}));