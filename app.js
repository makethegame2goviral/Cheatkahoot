(() => {
"use strict";
const $ = id => document.getElementById(id);
let selectedFile = null;
$("imageFile").addEventListener("change", event => {
  selectedFile = event.target.files?.[0] || null;
  $("readImage").disabled = !selectedFile;
  $("recognized").value = "";
  if (!selectedFile) { $("previewWrap").classList.add("hidden"); $("progress").textContent = "Wähle ein Bild aus, um zu beginnen."; return; }
  if (!/^image\/(png|jpeg|webp)$/.test(selectedFile.type)) { selectedFile = null; $("readImage").disabled = true; $("progress").textContent = "Bitte PNG, JPG oder WEBP auswählen."; return; }
  $("preview").src = URL.createObjectURL(selectedFile);
  $("previewWrap").classList.remove("hidden");
  $("progress").textContent = "Bild bereit. Klicke auf „Text erkennen“.";
});
$("readImage").addEventListener("click", async () => {
  if (!selectedFile) return;
  if (!window.Tesseract) { $("progress").textContent = "OCR-Bibliothek konnte nicht geladen werden. Prüfe deine Internetverbindung und lade die Seite neu."; return; }
  $("readImage").disabled = true;
  $("progress").textContent = "Texterkennung läuft … Das kann einen Moment dauern.";
  try {
    const result = await Tesseract.recognize(selectedFile, "deu+eng", {
      logger: info => {
        if (info.status === "recognizing text" && typeof info.progress === "number") {
          $("progress").textContent = "Texterkennung: " + Math.round(info.progress * 100) + "%";
        }
      }
    });
    $("recognized").value = result.data.text.trim();
    $("progress").textContent = result.data.text.trim() ? "Fertig. Bitte den erkannten Text kontrollieren." : "Kein Text erkannt. Versuche ein schärferes Bild.";
  } catch (error) {
    $("progress").textContent = "Fehler bei der Texterkennung: " + (error?.message || "Unbekannter Fehler");
  } finally { $("readImage").disabled = !selectedFile; }
});
$("clear").addEventListener("click", () => {
  selectedFile = null; $("imageFile").value = ""; $("recognized").value = "";
  $("preview").removeAttribute("src"); $("previewWrap").classList.add("hidden");
  $("readImage").disabled = true; $("progress").textContent = "Wähle ein Bild aus, um zu beginnen.";
});
})();