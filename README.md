# QuizLab – sicheres Quiz-Test-Dashboard

Eine responsive, lokal laufende Demo zum Testen von Quizfragen, Antwortauswertung und QA-Checklisten.

## Starten
Einfach `index.html` im Browser öffnen. Es werden keine Pakete, Konten oder API-Schlüssel benötigt.

## Bereiche
- **Quiz-Test:** simulierte Fragen, lokale Antwortauswertung sowie Start/Stop.
- **Sicherheitscheck:** Checkliste für eine eigene Quiz-Anwendung bzw. ausdrücklich autorisierte Testumgebung.

## Wichtige Grenze
Dieses Projekt verbindet sich **nicht** mit Kahoot und tritt keinen echten Live-Spielen bei. Es liest keine fremden Live-Fragen aus und klickt keine Antworten in fremden Spielen. Die Beispieldaten dienen ausschließlich zum Testen der eigenen Oberfläche.

## Supabase später anbinden
Für eine eigene Testanwendung kann Supabase verwendet werden. Lege dafür getrennte Testtabellen und passende Row Level Security (RLS)-Policies an. Niemals den Service-Role-Key oder andere Geheimnisse in `app.js`, HTML oder ein öffentliches GitHub-Repository schreiben. Privilegierte Zugriffe gehören in eine geschützte Edge Function oder einen eigenen Server.

## Deployment
Das Projekt kann als statische Website gehostet werden, z. B. über GitHub Pages.