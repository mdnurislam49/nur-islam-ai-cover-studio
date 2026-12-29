# Nur Islam AI Cover Studio

বাংলা মোবাইল-ফ্রেন্ডলি AI cover app starter. Backend uses Wav Cover API.

## যা লাগবে
- Node.js 18 বা তার পরের সংস্করণ
- Wav API account ও API key (অ্যাকাউন্ট/পেমেন্ট ব্যবস্থাপনায় অভিভাবকের সহায়তা নাও)
- ইন্টারনেট সংযোগ

## চালানোর নিয়ম
1. ZIP extract করো।
2. কম্পিউটারে project folder খুলে terminal-এ `npm install` চালাও।
3. `.env.example` কপি করে `.env` নাম দাও।
4. `.env`-এ `WAV_API_KEY=...`-এর জায়গায় ব্যক্তিগত API key বসাও। API key কখনো HTML, GitHub public repo বা চ্যাটে দেবে না।
5. `npm start` চালাও।
6. ব্রাউজারে `http://localhost:3000` খোলো।

শুধু Android ফোনে local HTML ফাইল খুললে Backend চলবে না। Node.js চালাতে পারে এমন hosting/server-এ এই project deploy করতে হবে; সেখানে Environment Variables/Secrets-এ `WAV_API_KEY` বসাতে হবে।

## API ব্যবহার
- Voice list: `GET /api/voices`
- Submit cover: `POST /api/cover` (multipart fields: `audio`, `voice_id`, optional `pitch`)
- Check task: `GET /api/status/:taskId`

Wav API:
- Cover: https://docs.wav.com/api-documentation/conversions/cover
- Voice list: https://docs.wav.com/api-documentation/endpoint/getAllVoices
- Status: https://docs.wav.com/api-documentation/index/statuscheck

## গুরুত্বপূর্ণ
- এই starter-এ আসল API key নেই। API key যোগ ও backend deploy না করা পর্যন্ত AI processing চলবে না।
- Wav Cover endpoint অনুযায়ী সর্বোচ্চ অডিও দৈর্ঘ্য ৮ মিনিট; UI-তে ৫০ MB file cap আছে।
- Wav API credits/charges প্রযোজ্য হতে পারে; আগে dashboard-এ pricing/credit estimate যাচাই করো।
- কেবল নিজের তৈরি বা ব্যবহারের অধিকার থাকা অডিও এবং অনুমোদিত কণ্ঠ ব্যবহার করো। বাস্তব ব্যক্তির কণ্ঠ নকল করার আগে তার স্পষ্ট অনুমতি নাও।
- Public production launch-এর আগে authentication, user quotas, upload storage cleanup, HTTPS, abuse protection এবং privacy/retention policy যোগ করতে হবে।
