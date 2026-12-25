// §I2-3g　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · wpnask.js：早上問「武器鈍了可以拿去保養嗎」，照他手上的武器說（v23.44 試跑：弓手問劍鈍了）
//   拿劍的照原本的（dqvoice.js）；弓、弩說弓弦，法杖說光變暗，匕首、飛鏢、長槍把「劍」換掉；你的回答和做完那句一起換。花多少、效果都不變
//   dqText 的兩個出口都會經過這裡，所以從外面包一層，不改裡面那行
'use strict';
const WPA = {
  bow:{ ask:{ just:['弓弦鬆了。我試拉了一下，箭掉在自己腳邊。可以拿去保養嗎？', '弓弦有一點鬆。可以拿去給老葛看一下嗎？'], vain:['弓弦鬆了啦。……射歪的話你會笑我吧？可以拿去保養嗎？', '弓弦要換了。是你出的錢，我才問。'], big:['弓弦鬆掉了！昨天射出去，咻的一聲都沒有！可以去保養嗎？', '這把弓沒力氣了，跟我早上一樣。可以拿去保養嗎？'], lazy:['弓弦鬆了，射一隻要多拉兩下。保養一下就能早點下班。', '保養弓是投資。報帳單我寫好了。'], timid:['弓、弓弦鬆了……我怕它射到一半斷掉。可以拿去保養嗎？', '那個……弓拉起來怪怪的。可以……拿去保養嗎？'], cheery:['弓弦唱歌走音了！可以帶它去保養嗎？', '箭今天都飛去看花了！帶弓去保養好不好？'] }, base:'弓弦有點鬆了，可以拿去保養嗎？', done:'保養好了，拉起來順多了' },
  staff:{ ask:{ just:['法杖的光變暗了。我擦過，還是暗。可以拿去保養嗎？', '法杖今天要叫兩次才會亮。可以拿去保養嗎？'], vain:['法杖不太亮了啦。……我只是順便說一下。可以拿去保養嗎？', '法杖要保養了。是你出的錢，我才問。'], big:['法杖不亮了！昨天想拿它烤肉，只有一點點溫！可以去保養嗎？', '這根法杖沒力氣了，跟我早上一樣。可以拿去保養嗎？'], lazy:['法杖變暗了，打一隻要多唸兩次。保養一下就能早點下班。', '保養法杖是投資。報帳單我寫好了。'], timid:['法、法杖不太亮了……晚上會很黑。可以拿去保養嗎？', '那個……法杖閃了兩下。會不會壞掉？可以去保養嗎？'], cheery:['法杖今天在打瞌睡！帶它去保養好不好？', '法杖的光變小小的！可以拿去保養嗎？'] }, base:'法杖的光有點暗了，可以拿去保養嗎？', done:'保養好了，用起來順多了' } };
WPA.xbow = WPA.bow; WPA.rod = WPA.staff;
const WPA_N = { dagger:'匕首', darts:'飛鏢', lance:'長槍' };
const WPA_O = [['去保養吧，帳記事務所', '去！東西壞了比較貴', '去，順便幫我問有沒有打折'], ['再撐一下，下個月再去', '再撐一下，還能用', '先用著，小心一點']];
const wpaK = h => { const k = wTypeOf(h); return WPA[k] || WPA_N[k] ? k : ''; };
const wpnDone = h => { const k = wpaK(h); return WPA[k] ? WPA[k].done : WPA_N[k] ? '磨好了，用起來順多了' : '磨好了，砍起來順多了'; };
{ const t0 = dqText; dqText = function(q, h){ const r = t0.apply(this, arguments); if (!q || q.id !== 'sharpen') return r; const k = wpaK(h); if (WPA[k]) return pickS(v6(WPA[k].ask, h) || [WPA[k].base]); return WPA_N[k] ? r.replace(/劍/g, WPA_N[k]) : r; }; }
{ const o0 = dqOpts; dqOpts = function(q){ if (!q || q.id !== 'sharpen' || !wpaK(H())) return o0.apply(this, arguments); const D = DQO.sharpen; DQO.sharpen = WPA_O; try { return o0.apply(this, arguments); } finally { DQO.sharpen = D; } }; }
