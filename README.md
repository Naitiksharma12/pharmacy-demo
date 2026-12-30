# Pharmacy demo (Crownfield Technologies)
**Run locally:** `python -m http.server 8000`, then open http://localhost:8000/generator.html (do not double-click the files).
**Deploy:** upload this folder to GitHub Pages (Settings → Pages), Netlify or any static host. Paths are relative.
**Links:** `index.html?id=&name=&phone=&whatsapp=&address=&type=retail|hospital&logo=`
**Limits:** admin edits live in localStorage, per browser and per pharmacy id. They do not sync to other devices. There is no login; link parameters can be edited by anyone. Not for real pharmacy records.
**Data:** all medicines are fictional samples (`medicines.json`). Verify disclosure requirements against the official UPFSDA notice before any real use.
**Backend later:** replace `read`, `write` and `meds` in `script.js` with API calls and add authentication.
**Libraries:** SheetJS and qrcodejs load from cdnjs.
Theme (theme.css, theme.js) comes from blood-lab.html; the 3D scene loads three.js from jsDelivr.
