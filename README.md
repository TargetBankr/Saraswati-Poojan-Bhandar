# सरस्वती पूजन भंडार (Demo)

Hisar ki pooja samaan dukaan ki website. Store (`/`) aur dukaan panel (`/admin.html`, demo PIN `1234`).

## Chalane ke liye
GitHub Pages: branch `main`, folder `/ (root)`. Online payment Pages par nahi chalta (server functions chahiye).
Netlify: repo jodein, build command khaali rakhein. `netlify.toml` baaki sambhal leta hai.
Local: `python3 -m http.server 8000`

## Demo ki seema (asli dukaan se pehle theek karna zaroori)
- Data browser ke localStorage mein hai. Admin ke badlaav aur orders sirf usi phone mein dikhte hain.
  Customer ka order dukaan tak **sirf WhatsApp message se** pahunchta hai.
- Admin PIN browser mein check hota hai, yeh asli security nahi hai.
- Rate andaaze se hain. Item photos AI se bani hain (`assets/items/`); asli photo aaye to badlein.
- Approve hone par: database + asli admin login (jaise Supabase).

## Online payment (Razorpay)
1. `js/config.js` mein Key ID daalein.
2. Netlify > Environment variables: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`.
3. Pehle test keys se check karein.

Secret key repo mein kabhi commit na karein. Server rate `js/core.js` ki default list se ginta hai,
isliye live payment database judne ke baad hi chalu karein (tab tak COD).
Payment ka record bhi abhi sirf customer ke phone mein rehta hai; Razorpay dashboard se milaan karein.
