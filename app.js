(() => {
"use strict";

const SUPABASE_URL = "https://sxrcbmwjoksgrnfaaobo.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_0zjOewOYn7k98vCZo6qC_g_oniLk1Mn";
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const $ = id => document.getElementById(id);
let selectedRoundId = null;

async function api(action, payload = {}) {
  const { data, error } = await supabase.functions.invoke("quizlab-api", { body: { action, ...payload } });
  if (error) throw new Error(error.message || "Anfrage fehlgeschlagen");
  if (data?.error) throw new Error(data.error);
  return data;
}
function message(id, text, isError = false) {
  const el = $(id); if (!el) return;
  el.textContent = text; el.style.color = isError ? "#ff9aaa" : "";
}
function setSignedIn(user) {
  $("authForm").classList.toggle("hidden", !!user);
  $("signedIn").classList.toggle("hidden", !user);
  $("workspace").classList.toggle("hidden", !user);
  $("authState").textContent = user ? "Angemeldet" : "Nicht angemeldet";
  $("userEmail").textContent = user ? user.email : "";
  $("connectionStatus").innerHTML = "<i></i> Supabase verbunden";
  if (user) loadRounds().catch(e => message("roundMessage", e.message, true));
}
async function loadRounds() {
  const data = await api("list");
  const host = $("roundList"); host.replaceChildren();
  if (!data.rounds?.length) { host.textContent = "Noch keine Testrunden. Erstelle oben deine erste Runde."; return; }
  data.rounds.forEach(round => {
    const item = document.createElement("div"); item.className = "round-item";
    const info = document.createElement("div");
    const title = document.createElement("strong"); title.textContent = round.title;
    const detail = document.createElement("small"); detail.textContent = "Test-PIN: " + round.pin + " · Status: " + round.status;
    info.append(title, detail);
    const choose = document.createElement("button"); choose.className = "secondary"; choose.textContent = "Auswählen";
    choose.addEventListener("click", () => {
      selectedRoundId = round.id; $("selectedRound").value = round.id;
      message("roundMessage", "Ausgewählt: " + round.title + " (PIN " + round.pin + ")");
      loadQuestions(round.pin).catch(e => message("roundMessage", e.message, true));
    });
    item.append(info, choose); host.append(item);
  });
}
async function loadQuestions(pin) {
  const data = await api("get", { pin });
  const host = $("savedQuestions"); host.replaceChildren();
  if (!data.questions?.length) { host.textContent = "Diese Runde hat noch keine Fragen."; return; }
  data.questions.forEach((q, idx) => {
    const p = document.createElement("p"); p.className = "saved-question";
    p.textContent = (idx + 1) + ". " + q.question_text + " · Richtige Antwort: " + q.options[q.correct_option];
    host.append(p);
  });
}
$("signUp").addEventListener("click", async () => {
  const email = $("email").value.trim(), password = $("password").value;
  if (!email || password.length < 8) return message("authMessage", "Bitte E-Mail und ein Passwort mit mindestens 8 Zeichen eingeben.", true);
  message("authMessage", "Account wird erstellt …");
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return message("authMessage", error.message, true);
  if (data.session) { message("authMessage", "Account erstellt und angemeldet."); setSignedIn(data.user); }
  else message("authMessage", "Registrierung gestartet. Bitte bestätige den Link in deiner E-Mail und melde dich danach hier an.");
});
$("signIn").addEventListener("click", async () => {
  const email = $("email").value.trim(), password = $("password").value;
  if (!email || !password) return message("authMessage", "Bitte E-Mail und Passwort eingeben.", true);
  message("authMessage", "Anmeldung läuft …");
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return message("authMessage", error.message, true);
  message("authMessage", "Erfolgreich angemeldet."); setSignedIn(data.user);
});
$("signOut").addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();
  if (error) return message("authMessage", error.message, true);
  setSignedIn(null); message("authMessage", "Du bist abgemeldet.");
});
$("createRound").addEventListener("click", async () => {
  const title = $("roundTitle").value.trim();
  if (!title) return message("roundMessage", "Bitte gib einen Titel ein.", true);
  try {
    const data = await api("create", { title });
    message("roundMessage", "Testrunde erstellt! Deine PIN: " + data.round.pin);
    $("roundTitle").value = ""; await loadRounds();
  } catch (e) { message("roundMessage", e.message, true); }
});
$("addQuestion").addEventListener("click", async () => {
  if (!selectedRoundId) return message("roundMessage", "Bitte wähle zuerst eine Testrunde aus.", true);
  const question = $("newQuestion").value.trim();
  const options = [0,1,2,3].map(i => $("opt"+i).value.trim()).filter(Boolean);
  const correct = Number($("correct").value);
  if (!question || options.length < 2 || correct >= options.length) return message("roundMessage", "Bitte eine Frage, mindestens zwei Antworten und eine gültige richtige Antwort eingeben.", true);
  try {
    await api("add_question", { round_id: selectedRoundId, question, options, correct_option: correct });
    message("roundMessage", "Frage wurde gespeichert.");
    ["newQuestion","opt0","opt1","opt2","opt3"].forEach(id => $(id).value = "");
    await loadRounds();
    const selected = $("roundList").querySelectorAll(".round-item button");
    // Refresh saved questions for the selected round by locating its PIN in the current list.
    const rounds = await api("list");
    const round = rounds.rounds.find(r => r.id === selectedRoundId);
    if (round) await loadQuestions(round.pin);
  } catch (e) { message("roundMessage", e.message, true); }
});

supabase.auth.onAuthStateChange((_event, session) => setSignedIn(session?.user ?? null));
(async () => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    setSignedIn(session?.user ?? null);
  } catch (e) {
    $("connectionStatus").textContent = "Verbindung fehlgeschlagen";
    message("authMessage", "Supabase-Verbindung fehlgeschlagen: " + e.message, true);
  }
})();

// Lokale, harmlose Beispieldemo – unabhängig von gespeicherten eigenen Testrunden.
const demoQuestions = [
  {q:"Welche Sprache läuft direkt im Browser?",a:["JavaScript","SQL","Python ohne Runtime","C"],correct:0},
  {q:"Wofür steht RLS bei Supabase?",a:["Realtime Login Service","Row Level Security","Remote Link Sharing","Read List Sync"],correct:1},
  {q:"Wo sollte eine geheime Service-Role-Key gespeichert werden?",a:["Im HTML","Im öffentlichen GitHub-Repo","Nur serverseitig als Secret","Im Browser-LocalStorage"],correct:2}
];
let index=0, running=false, answered=false;
function renderDemo() {
  const item=demoQuestions[index]; answered=false;
  $("counter").textContent=`Frage ${index+1} von ${demoQuestions.length}`;
  $("timer").textContent="Demo"; $("question").textContent=item.q; $("answers").replaceChildren();
  item.a.forEach((answer,i)=>{const b=document.createElement("button");b.className="answer";b.type="button";b.textContent=answer;b.addEventListener("click",()=>chooseDemo(i));$("answers").append(b);});
  $("feedback").textContent="Wähle eine Antwort, um die lokale Auswertung zu testen.";
  $("next").disabled=true; $("reveal").disabled=false;
}
function chooseDemo(choice) {
  if(!running||answered)return; answered=true;
  const item=demoQuestions[index], buttons=[...$("answers").children];
  buttons.forEach((b,i)=>{b.disabled=true;if(i===item.correct)b.classList.add("correct");else if(i===choice)b.classList.add("wrong");});
  $("feedback").textContent=choice===item.correct?"Richtig – die Demo-Auswertung stimmt.":"Nicht richtig – die grün markierte Antwort ist die Demo-Lösung.";
  $("next").disabled=false;
}
$("start").addEventListener("click",()=>{const pin=$("pin").value.trim();if(!/^\d{4,8}$/.test(pin)){message("feedback","Bitte eine Demo-PIN mit 4 bis 8 Ziffern eingeben.",true);return;}index=0;running=true;$("start").disabled=true;$("stop").disabled=false;renderDemo();});
$("stop").addEventListener("click",()=>{running=false;$("start").disabled=false;$("stop").disabled=true;$("next").disabled=true;$("reveal").disabled=true;$("question").textContent="Test beendet.";$("answers").replaceChildren();$("counter").textContent="Gestoppt";$("timer").textContent="—";$("feedback").textContent="Du kannst jederzeit einen neuen lokalen Test starten.";});
$("next").addEventListener("click",()=>{if(!running)return;if(index<demoQuestions.length-1){index++;renderDemo();}else{$("question").textContent="Alle Demo-Fragen abgeschlossen.";$("answers").replaceChildren();$("counter").textContent="Fertig";$("next").disabled=true;$("reveal").disabled=true;$("feedback").textContent="Der lokale Testlauf ist abgeschlossen."; }});
$("reveal").addEventListener("click",()=>{if(!running||answered)return;chooseDemo(demoQuestions[index].correct);$("feedback").textContent="Lösung eingeblendet. Die Auswahl wurde nur lokal simuliert.";});
document.querySelectorAll(".tab").forEach(tab=>tab.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t===tab));document.querySelectorAll("#play,#security").forEach(p=>p.classList.toggle("hidden",p.id!==tab.dataset.tab));}));

})();
