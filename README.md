# QuizLab – sicheres Quiz-Test-Dashboard

Responsive Testoberfläche für eigene Quizrunden auf iPad und Desktop.

## Start
Öffne `index.html` über einen statischen Webserver oder GitHub Pages. Erstelle ein Konto mit E-Mail und Passwort, melde dich an und erstelle eigene Testrunden samt Fragen und Testlösungen.

## Backend
- Supabase-Projekt WCZ
- Edge Function `quizlab-api` mit JWT-Prüfung
- Daten liegen im nicht exponierten Schema `quizlab`
- Jede Runde ist einem angemeldeten Konto zugeordnet
- Der Service-Key bleibt ausschließlich serverseitig
- Im Browser wird nur ein Publishable Key verwendet

## Sicherheit
Die Anwendung dient ausschließlich eigenen oder ausdrücklich autorisierten Quiztests. Sie verbindet sich nicht mit Kahoot-Live-Spielen, liest keine fremden Live-Fragen aus und automatisiert keine Antworten auf fremden Quizplattformen.
