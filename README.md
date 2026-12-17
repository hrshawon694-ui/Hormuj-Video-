# হরমুজ ম্যাপ-ভিডিও (Remotion, 1080x1920, 30fps, 179.5 সেকেন্ড)

## কমান্ড
    npm install
    npm run studio
    npm run render

প্রিভিউ (প্রথম ১০ সেকেন্ড): `npm run render:preview`

## ফোল্ডার
- `public/audio/voice.mp3` — আপনার ভয়েসওভার
- `public/maps/reference.jpg` — আপনার দেওয়া রেফারেন্স ম্যাপ (ভিডিওর শুরুর শটে হুবহু দেখা যায়)
- `public/maps/ocean.jpg`, `land.jpg` — রেফারেন্স ম্যাপ থেকে বানানো সমুদ্র ও স্থল টেক্সচার (দেশের সীমানার ভেতরে বসে)
- `public/maps/grain.png` — গভীর জুমে রিলিফ/ঢেউয়ের দানা
- `public/sfx/*.wav` — নিজে বানানো সাউন্ড ইফেক্ট (একই নামে নিজের ফাইল বসালেই বদলে যাবে)
- `src/config.ts` — সব সময়, ক্যামেরা কীফ্রেম, রুট, কিওয়ার্ড (SRT-র শব্দ-সময় অনুযায়ী)
- `src/MapVideo.tsx` — সাউন্ড ইফেক্টের টাইমিং `buildSfx()`-এ

## নোট
- দেশের সীমানা `world-atlas` (Natural Earth, পাবলিক ডোমেইন) থেকে npm install-এ আসে।
- ফন্ট (Hind Siliguri) প্রথম রেন্ডারে Google Fonts থেকে নামে, তাই ইন্টারনেট লাগবে।
- স্যাটেলাইট টাইল ব্যবহার হয়নি, তাই টাইল-মিস বা কালো ফ্রেমের সমস্যা নেই।
- ডিসক্রিপশনে ক্রেডিট: Borders: Natural Earth · Map texture: আপনার দেওয়া রেফারেন্স ছবি (লাইসেন্স অনুযায়ী উৎস দিন) · Data: UKMTO, EIA, Reuters, AP, Suez Canal Authority, Daily Star
