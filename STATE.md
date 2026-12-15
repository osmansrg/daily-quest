# STATE — Daily Quest v2 (güncelleme: 2026-12-14 17:10)

## Yayın
- Kod: https://github.com/osmansrg/daily-quest (public) → https://osmansrg.github.io/daily-quest/
- Veri: https://github.com/osmansrg/daily-quest-data (private), dosya `log.json` (version 2)
- Token: fine-grained, sadece daily-quest-data, Contents RW.
- Tasarım: https://claude.ai/artifact/UYDnEYBu6sa5kZfsr14zWF (sayfa "Web v2")

## v2 özellikleri
- Spor: kategoriler (Yürüyüş, Dumbbell, Plank, Squat, Şınav, Koşu + kendi kategorin; birim km/dk/sn/set/tekrar), haftalık grafik, rekor.
- Okuma: okunuyor (sayfa ilerlemesi) → Bitirdim → Tamamlananlar (puan).
- Yatırım: hedef başına para birimi (TL/USD), aylık plan, aylık girişler, birikim + projeksiyon grafiği, aylık çubuk grafik.
- Rozetler (14 Ara, Ödüller yerine): otomatik, kalıcı başarım koleksiyonu; görseller piksel arabalar (garaj). Ayrıntı aşağıda.
- Aylık özet: rapor kartı, A–D not, geçen aya göre fark.
- QR ile telefon eşleme.
- Günlük görev tamamlanınca: sağdan piksel kupa bildirimi + ses (assets/gorev-tamam.mp3, kullanıcının "One More Life Remaining" dosyasının 51,35–55,3 sn final kısmı). Yönetim > Kutlama: ses aç/kapat, dene.

- Oyunlaştırma: level atlama ekranı (8-bit ses), günün meydan okuması (tarihten türetilir, tamamlanınca günün XP'si 2×); kartta üstte tek satır başlık + sağda "2× XP" rozeti (`.ch-top`, `.ch-badge`), rekor bildirimi (kategori bazında en iyi gün), 21:00 sonrası seri tehlike uyarısı.
- Aylık özet: Instagram hikâyesi için 1080×1920 PNG (js/story.js, Canvas), mobilde Paylaş, masaüstünde indir.
- Okuma: Kindle (%) / normal kitap (sayfa); günlük görev 20 sayfa ya da %2; haftalık görev 3 spor + 4 okuma günü.

- Sayaçlı görevler (hedef sayı + birim; su = 8 bardak), Bugün'de "Bu hafta" karşılaştırma kartları.
- Açık / koyu tema (üst bar düğmesi, `dq2.theme`, ilk açılışta sistem ayarı).
- Bugün düzeni: Seri > Meydan okuma (sağ sütunda serinin altında, tamamlanınca sönük yeşil çerçeve + yeşil check) > Bugün > Okuma > Günlük görevler > Spor (mobil); masaüstünde sol kart içinde aynı sıra. Masaüstü satırları ortak ızgara: sol alan + 340 px sağ sütun, 20 px aralık. Mobilde tüm kartlar 12 px kenar, 16 px aralık; üst bar iki satır.

## 13 Ara eklemeleri (juice + RPG)
- Uçan XP: XP değişen her işlemde tıklanan yerden `+N XP` + piksel parçacıkları (`floatXp`). Üst XP çubuğu eski→yeni kayar ve parlar (`animateXpBar`); level atlanırsa önce %100, sonra modal "LV a ▶ LV b" + iki sesli 8-bit fanfar (`fanfare`, Web Audio).
- Sayaçlı görev kutucukları tıklanabilir (`qset`; dolu son kutuya tekrar basınca bir geri); dolanlar sırayla `pop`.
- Combo: aynı gün spor + okuma görevi = +0,5× (`COMBO_SINCE = 2026-12-13`, geçmiş XP değişmez). Meydan okuma +1×; ikisi toplanır (2,5×). Bugün başlığında `1.5× COMBO` rozeti, aktifleşince bildirim.
- Meydan okuma kartında geri sayım (gün sonu `dayEndHour`; son 3 saat kırmızı, 30 sn'de bir güncellenir).
- Heatmap: özel ipucu (tarih, XP, spor/okuma/görev özeti, 2×/combo etiketi); tıklama o güne gider.
- Özet: "Karakter statları" radar (STR spor, INT okuma + kitap + kilometre taşı, WIS yatırım: aylık katkı / plan oranında (en fazla 2× planXp); `statXp`). Bu ay dolu, geçen ay kesikli; stat leveli `levelStep / 2`. Günlük görev XP'si statlara sayılmaz.
- Yatırım: what-if kaydırıcısı (plan ×0,25–×3), grafikte yeşil kesikli senaryo çizgisi + "N ay önce/geç" metni. Veri yazmaz.
- Okunuyor kartı: kapak rengi yansıması (CORS izin verirse kapaktan, yoksa kitap tonu), 3D kapak, hover'da sağ üstte ×, "Bugün +%x / +N sf" ya da okuma serisi rozeti, 10 px çubuk (gradient + parlayan uç), birleşik kontrol `[−] [değer] [+] [++]`, Bitirdim %100'e kadar sönük, %100'de yeşil + pulse.
- Kilometre taşları: %25/%50/%75 geçilince +15 XP (`settings.milestoneXp`, varsayılan 15). `book.ms = { "25": "YYYY-MM-DD" }` olarak saklanır; sadece o güncellemede geçilen taş sayılır (geriye dönük yok).
- 3D (three.js) sayfa denendi, beğenilmedi, silindi (cb0f795).

## 13 Ara akşam: Yatırım sayfası v3
- Başlangıç bakiyesi: `goal.initial` (birikime/grafiğe dahil; aylık çubuk ve plan XP'sine dahil değil). Ayarlar modalında "… girişini başlangıç bakiyesine taşı" (ilk ay > plan × 3 ise görünür). Taşıyınca o ayın plan XP'si düşer.
- Katkı geçmişi: `goal.log = [{ id, date, month, amount }]`; `entries` aylık toplam olarak kalır (XP hesapları buna bakar). Log'u olmayan eski aylar "aylık toplam" satırı (`m:YYYY-MM`). Satır: tarih rozeti (tekil "13 Ara", eski toplam "Ara 26" gri) + tutar + kalem / çöp ikon butonları; silme iki aşamalı. `entries`'i de günceller. Satır: tarih rozeti (tekil "13 Ara", eski aylık toplam gri "Ara 26") + tutar + kalem / çöp ikon butonları.
- Grafik: Y ızgarası (niceStep), sağ uçta "Hedef: ₺3,6 mn" etiketi, hover ipucu (ay, birikim, plana / senaryoya fark; gelecek = TAHMİN). Legend'dan Hedef kaldırıldı.
- Yeni hedef formu `+ Yeni hedef` kesikli kartla modal'a taşındı; hedef ayarları (ad, tutar, plan, başlangıç) "Ayarlar" modalında; silme orada, iki aşamalı onay.
- Başlık sağı: tek özet şeridi (ay · TL · USD · plan x/y).
- Katkı ekle: hazır tutar düğmeleri ve "Kalanı tamamla" kaldırıldı (14 Ara); yalnız tutar + ay girişi.
- What-if: plan üstü erken → yeşil "N ay daha erken (Ay Yıl)", plan altı → turuncu kutu + "Plan altında: N ay gecikme".
- "Son girişi geri al" kaldırıldı (geçmişten düzenlenir).

## 13 Ara: Bugün · Spor yenilendi
- Kart durumları: seçili = 1,5 px #FF9F1C çerçeve, -2 px kalkma; tamamlanan = nötr zemin, sadece sağ üst küçük yeşil tik. Boş kartta sönük "En iyi N birim" ya da "0 birim".
- Çekmece (`sportDock`): kategori etiketi + hızlı seçim (`SPORT_PRESETS`: km 2/5, tekrar 20/50, set 3/5, dk 15/30, sn 30/60/90) + ↺ geri al (son kayıt). Stepper `−step [input] +step`, input elle yazılır (Enter = kaydet).
- Kaydet butonunda canlı "Yeni rekor" rozeti (bugün + giriş > önceki en iyi gün).
- `sn` birimli kategoride (Plank) bugün için kronometre: "▶ 60 sn Başlat"; bitince otomatik kayıt; "Bitir ve kaydet" geçen süreyi yazar (5 sn altı kaydetmez), × iptal. Durum `S.timer` (sayfa yenilenince sıfırlanır).

- Üst bardaki durum: "Bağlı" ve "Kaydedildi" (ok) yalnızca yeşil nokta; metin title + ekran okuyucuda.

## 13 Ara gece: Bugün v4 (kompakt)
- Sıra: başlık > Hızlı alışkanlıklar şeridi (`.habits`; sayaçlı görevde gövde +1, sağda −) > Okuma > Spor. Masaüstünde bölümler iç kutu yerine `.t-sec` (1px `--sep` ayırıcı); mobilde ayrı kartlar.
- Tek "tamam" rengi: `--accent` check rozeti (görev, okuma rozeti, spor kartı). Seçim/odak: nötr açık halka `--focus`. Yüzey tonu `--raise`.
- Okuma: tam genişlik hedef çubuğu kaldırıldı; sağ üstte "Bugün 50 sayfa · %9 Kindle" rozeti (tamamsa yeşil check). Kitap tek satır: 96×144 kapak (`cover md`, mobilde 72×108; mobilde ilerleme alt satırda tam genişlik). İlerleme bloğu Okuma kartıyla aynı: büyük %42 + "~N günde biter" + elle % kutusu, tam boy `rd-bar`), başlık, yazar · format, ince neon çubuk + %, +%1/+%5.
- Spor: yatay kompakt kategori kartları; çekmece çerçevesiz tek satır (preset | stepper | Kaydet · +XP | ↺), kategori başlığı kaldırıldı. Mobilde: stepper + ↺ / preset / Kaydet.

- Bugün okuma satırında +%1/+%5 yok; yalnızca elle yüzde/sayfa kutusu.
- Okuma sayfası "Okunuyor": eski `readingCard` tasarımı korunur (grid2); kart çerçevesi yok; kontrol = elle %/sayfa kutusu + Bitirdim (`.rd-ctrl`), ±% butonları kaldırıldı. Kapak `img` padding 0, köşe 10px (Bugün küçük kapak 6px). `bookRow` yalnız Bugün sayfasında.

- Özet > Karakter statları: stat çubuğu = bu ayki kazanç / ayın en yüksek statı (eskiden level içi ilerlemeydi, level atlayınca boş görünüyordu); altta "Lv N+1 için X XP".

- Bugün kitap satırı yansıması: Okuma kartıyla aynı bulanık daire (`.read-line.read-neon::before`), kırpma kapsayıcı kartta (`.card.clip`).

- Bugün > Yatırım hedefleri kartı: her hedefin altında `monthHint` ("Aralık planına ₺X kaldı · cur / plan" ya da yeşil check "planı tamam").

- Seri kartı (`.seri-card`): sağ üst "Min. N işlem/gün"; rekora eşitse altın "Rekor"; kupa arkasında altın radyal ışıltı; tamamsa yeşil "✓ Bugün tamam" rozeti; sıradaki freeze kalkanı seri % freezeEvery oranında buz mavisi dolu; metin "x / max freeze · N gün sonra +1" (muted).

- Üst bar: Yönetim sekmesi navdan çıktı, sağda dişli ikonu (aktifken yeşil). Logo = Bugün kısayolu, hover neon parlama. XP "into / need · %N" + title "Sonraki seviyeye X XP"; %85+ nabız. Seri rozeti `streakPill`: gün bitimine kalan süre (tamamsa gizli), son 3 saatte yanıp söner; 30 sn tick. Masaüstünde sticky + blur cam (mobilde değil: alt nav header içinde fixed).

## 13 Ara gece: Özet v2
- Spor dağılımı: çubuk = seans sayısı (birimler kıyaslanmaz), etiket "N seans · toplam birim"; "En çok" öne çıkanı da seansa göre.
- Ay notu ipucu (yalnız içinde bulunulan ay): bir üst nota ardışık kaç aktif gün gerektiği ((a+x)/(d+x) ≥ eşik); sığmazsa "Ay sonuna N gün kaldı".
- KPI kutuları: geçen ay verisi yoksa tire yok, kutu dikeyde ortalı (`.tile.nosub`).
- Karakter statları: radar altında sınıf rozeti (`charClass`: STR Vanguard/Atlet, INT Scholar/Bilgin, WIS Sage/Stratejist, dengeli All-Rounder/Paladin, boş Çırak). Köşelerde hover/odak ipucu (bu ay, toplam XP, Lv, sonraki levele kalan). Kesikli karşılaştırma: geçen ay, yoksa tüm zamanların aylık ortalaması.
- Not: `node --check` ES modülünü yakalamıyor; `node --experimental-default-type=module --check js/app.js` kullan.

## 14 Ara: Rozetler (Ödüller kaldırıldı)
- Elle tanımlanan Ödüller sayfası, "Ödülü al", ödül formu ve level-up modalındaki ödül satırı kaldırıldı. `#/oduller` → `#/rozetler`'e yönlenir. Eski `data.rewards` log.json'da durur ama kullanılmaz.
- `logic.js`: `BADGE_FAMILIES` (aile: id, ad, ikon, kurdele rengi, `fmt`, `steps`), `BADGE_TIERS` (Bronz, Gümüş, Altın, Zümrüt, Elmas, Efsane = eşik sırası), `badgeMetrics`, `badgeList`, `newBadges`.
- Aileler: seri (en uzun), level, spor günü, km (birimi km olan kategoriler), squat/şınav/plank toplamı (kategori varsa), kitap, okuma günü, meydan okuma, combo günü, haftalık görev, günlük görev sayısı, plan serisi (bir hedefte planı üst üste tutturulan ay; içinde bulunulan ay seriyi bozmaz), hedef yüzdesi.
- Kalıcılık: `data.badges = { "aile:eşik": "YYYY-MM-DD" }`. `commit()` her kayıtta `syncBadges()` çağırır; yeni geçilen eşik bugünün tarihiyle yazılır, commit mesajına "+ N rozet" eklenir. Metrik sonradan düşse de rozet kalır.
- İlk açılışta geçmiş kayıtlardan açılan rozetler o günün tarihiyle yazılır (`rozetler: geçmiş kayıtlardan` commit'i). Bu yüzden Aralık 2026 özetinde rozet sayısı yüksek görünür.
- Bildirim: tek tek "YENİ ROZET!" toast'ı (en fazla 3), daha fazlaysa tek "N ROZET AÇILDI!".
- Görsel: 16×16 piksel madalya (`medalSvg`, app.js): kademe rengi gövde, aile rengi kurdele, ortada ailenin ikonu. Kilitli = gri; sıradaki biraz daha belirgin.
- Bugün: "Sıradaki ödül" kartı yerine "Sıradaki rozet" (en yakın rozet + ilerleme + toplam x / y). Özet: "Kazanılan rozet" kutusu (`monthStats().badges`).
- Salt okunur modda rozetler hesaplanıp gösterilir ama yazılmaz.

## 14 Ara: Özet > İçgörüler
- `logic.js` `insights(data, today, 90)`: son 90 gün, bugün hariç, ilk kayıttan itibaren. En az `INSIGHT_MIN_DAYS = 14` gün; azsa "N gün daha veri gerekiyor".
- Desenler (eşiği geçen gösterilir, `score`a göre sıralı, en fazla 6): spor ↔ okuma korelasyonu (iki yönden güçlü olanı; oran ≥2 ise "N kat", değilse "%X daha yüksek/düşük", fark ≥10 puan, her grupta ≥5 gün); en verimli gün (ort. işlem) ve en çok aksatılan gün (aktif oranı, fark ≥10 puan); en çok spor yapılan gün; hafta sonu ve hafta içi spor (fark ≥15 puan); momentum (son 14 gün ve önceki 14 gün aktif oranı, fark ≥10 puan); aksatılan günün ertesinde geri dönüş oranı (≥4 örnek); kitap bitirme hızı (≥2 kitap, started/finished).
- `app.js` `insightSection()`: Özet'in en altında, seçili aydan bağımsız. Solda içgörü satırları (`.ins`, metindeki `**x**` kalın), sağda "Haftanın günleri" aktif gün oranı çubukları (en iyi yeşil, en kötü kırmızı).

## 14 Ara: Kitap bitti kutlaması
- `finishbook` → `S.bookPop = b`; `afterChange` `bookDone(b, then)` açar. Level de atlandıysa level-up penceresi kitap penceresi kapanınca gelir (`then`).
- `bookDone`: `.lvup.bkdone` pencere; "KİTAP BİTTİ!", 120×180 kapak (eğik, altın ışıltı), başlık/yazar, çipler (+bookXp XP, "N günde bitti" (started varsa), "YYYY hedefi: n / yearlyBookGoal"), 1–5 yıldız puan (`data-action="rate"`, pencerede anında boyanır), "Harika!" / arka plan / Esc kapatır.
- `confetti()`: tam ekran canvas (z 70), piksel kare konfeti: iki alt köşe topu + 250 ms sonra ortadan patlama, 3,4 sn, 900 ms sonra ikinci tur. `prefers-reduced-motion` açıksa yok.
- Ses `SFX.book` = `bookTune()` (Web Audio 8-bit arpej + akor, ≈2,3 sn). Aynı anda gelen rozet / gün tamam sesleri susturulur.

## 14 Ara: Prestige (Yeni Oyun+)
- Veri: `data.prestige = [{ date, level, xp }]` (`xp` = o anki level XP'si). Ayarlar: `prestigeLevel` (50), `prestigeBonusPct` (10); Yönetim > Kurallar'da.
- `computeStats`: kazançlar tarihine göre `prestigeMult(data)(key)` ile çarpılır = 1 + bonus × (o tarihten ÖNCE yapılan prestige sayısı) → prestige gününden sonraki günler bonuslu. Gün XP'si, haftalık bonus (haftanın ilk günü), kitap (`finished`), kilometre taşı (`ms` tarihi), plan XP (`ay-31`). `xpTotal` = ömür boyu efektif XP; `xp` = xpTotal − Σ prestige.xp (level XP'si, ≥0). Ayrıca `prestige`, `xpMult`, `peakLevel`. `monthStats.xp` de çarpanlı.
- Prestige olabilirlik (`prestigeInfo`): level ≥ prestigeLevel, YA DA 24 Aralık'tan itibaren o yıl prestige yapılmadıysa LV 10+.
- Arayüz: üst barda LV'nin solunda mor piksel yıldızlar (5'ten fazlaysa sayı), hazırken LV hapı mor nabız. Bugün'de "PRESTIGE HAZIR!" şeridi. Rozetler sayfasının başında Prestige kartı (yıldızlar, çarpan, LV x / hedef çubuğu, geçmiş, düğme). Onay penceresi (neler sıfırlanır / kalır) → `prestigedo` → kutlama (PRESTIGE N!, dönen yıldız, fanfar + kitap melodisi, konfeti). `afterChange` prestige değişiminde XP animasyonunu atlar.
- Rozet: "Yeniden doğuş" ailesi (1, 2, 3, 5, 10 prestige); level ailesi `peakLevel` kullanır.
- story.js alt satırı `xpTotal` gösterir.

## 14 Ara: Yıl özeti (Wrapped)
- Rota `#/yil` ya da `#/yil/YYYY` (nav'da yok). Girişler: Özet başlığında "YYYY Wrapped" düğmesi; Bugün'de Aralık ve 1–15 Ocak'ta "YILIN ÖZETİ HAZIR" bandı (yıl sayfası açılınca `dq2.wrapSeen.YYYY` ile gizlenir).
- `logic.js` `yearStats(data, year, today)`: 1 Ocak → min(31 Aralık, bugün). Aktif gün, en uzun seri, prestige çarpanlı XP, sayfa / Kindle %, okuma günü, km, kategori toplamları, meydan okuma, combo, günlük görev, en iyi gün, aylara göre aktif gün / XP, en verimli hafta günü, biten kitaplar, yıl içi yatırım girişi (TRY/USD) + yıl sonu birikim + plan x/y, yıl sonu level (`computeStats(data, to)`), o yıl kazanılan rozetler, prestige'ler, `statXp`. `yearsWithData` yıl seçici için.
- `app.js` `pageWrapped()`: her zaman koyu "sinematik" sayfa; hero (dev piksel yıl) + 6 bölüm: 01 Karakter (LV, prestige yıldızları, sınıf, STR/INT/WIS), 02 Okuma (sayfa, kitap rafı), 03 Spor (km, kategori çubukları), 04 Yatırım, 05 Ritim (en uzun seri, 12 ay çubuk), 06 Anlar (en iyi gün, sayaçlar, rozet madalyaları) + kapanış. Bölüm renkleri `t-*` sınıfları (global `.blue` vb. ile çakışmasın diye).
- Animasyon `wrappedFx()`: IntersectionObserver ile görününce açılır, sayılar `cu()` ile sayarak artar; açılan bölümler `S.wrSeen` ile yeniden çizimde animasyonsuz kalır. Hareket azaltmada animasyon yok.

## 14 Ara: Zaman Kalkanı (Sınır Muhafızı)
- Özel günlük görev `{ id: 'boundary', kind: 'boundary', xp: 20, icon: 'shield' }`. `normalize` eski veriye bir kez ekler (`settings.boundaryInit`); silinirse geri gelmez. XP / işlem / seri normal görev gibi sayılır.
- Ayarlar (Yönetim > Kurallar): `workEndHour` 17, `workEndMinute` 30, `boundaryGraceMin` 30. Yalnız hafta içi; hafta sonu Bugün'de gizli.
- `boundaryState(data, key, now)`: weekend | before | open (bitiş ≤ şimdi ≤ bitiş + tolerans) | missed | done; `day.boundaryAt = 'HH:MM'`.
- Bugün şeridi (yalnız bugün): before = sönük "17:30 · 02s 49dk"; open = parlayan "İşi kapattım · N dk · +20" (`data-action="boundary"`, toast "SINIR MUHAFIZI!" + ses); done = saat + check (dokununca geri alır); missed = "kaçtı". Geçmiş günlerde normal görev gibi işaretlenir. `tickCountdowns` durum değişince yeniden çizer.
- Rozet ailesi "Sınır Muhafızı" (1, 5, 20, 50, 100, 250 gün). İçgörü: zamanında kapattığın hafta içi günlerde aktif gün oranı ile diğerleri.

## 14 Ara: Sezon boss'ları, Pazar muhasebesi, Dinlenme günü
- **Merkezi kurallar** (`logic.js`): `minActions(data, key)` (hafta planı varsa onun `min`'i, yoksa `minActionsForDay`), `isActive(data, key)`, `isRest(day)`. Tüm seri / aktif gün hesapları (computeStats, monthStats, weekCompare, insights, yearStats, seasonProgress) bunları kullanır.
- **Dinlenme günü**: `day.rest = true`. `dayXp` = 0, statXp atlar; seri ne artar ne bozulur (freeze harcanmaz); insights'ta sayılmaz; heatmap'te `--rest` rengi. Bugün başlığında "Dinlen" düğmesi (`data-action="rest"`, görüntülenen gün), dinlenme bandı + "Geri al". `cleanupDay` rest'li günü silmez; dinlenme günü kutlama tetiklemez.
- **Pazar muhasebesi**: `data.weeks[pazartesi] = { min, focus, at }`. Bant: Pazar 17:00+ (gelecek hafta) ya da Pzt–Salı (bu hafta) planlanmadıysa. `reviewOpen(wk)` 3 adım: 1) geçen hafta günlük XP çubukları, en iyi / en zayıf gün + ilk 2 içgörü; 2) en az işlem (yoğun = ayar−1, normal, güçlü = ayar+1); 3) odak STR / INT / CRT. CRT = günlük görevler (Sınır Muhafızı dahil); WIS haftalık değil aylık olduğu için odak seçeneği değil. Odak `dayXp` / `statXp`'de ilgili parçayı `FOCUS_MULT = 1.25` ile çarpar. Bugün başlığında "INT 1,25×" etiketi; seri kartında haftalık min.
- **Sezonlar**: `data.seasons['YYYY-Qn'] = { goals: { metrik: hedef }, reward, defeated, claimed }`. Metrikler `SEASON_METRICS` (aktif gün, kitap, yatırım ₺/$, spor günü, km, okuma günü, sayfa, sezon içi seri, meydan okuma). `seasonProgress`: hedef yüzdeleri, HP = 100 − ortalama %, kalan gün. Boss'lar `BOSSES` (Q1 Buz Golemi, Q2 Bahar Hydrası, Q3 Kızgın Ejder, Q4 Hasat Lichi), 16×16 piksel sprite `bossSvg`.
- Rota `#/sezon` (masaüstü nav'da "Sezon"; mobilde Bugün'deki boss kartından). Arena: boss + HP çubuğu, hedef çubukları, ödül kutusu, "Hedefleri düzenle"; form (`data-form="season"`). "Bu hafta" kartı (plan + sihirbazı aç), geçmiş sezonlar. `commit()` içinde `syncSeason()`: hedefler %100 olunca `defeated` yazılır, "BOSS YENİLDİ!" penceresi + konfeti; "Ödülümü aldım" → `claimed`.

## 14 Ara: Rozet garajı (arabalar)
- Rozet görselleri madalya yerine piksel arabalar: `js/cars.js` (yeni). Her rozet ailesi bir seri, her kademe bir model; hayali markalar (gerçek modeller çizilmiyor — kullanıcıyla kararlaştırıldı). 17 seri / 86 araba, `CARS[aile] = { tpl, brand, series, cars:[{ model, year, note, B, A, R, mods, made }] }`.
- Çizim: 40×18 ızgara, şablon (`T`: endurance, supercar, restomod, hothatch, gt, offroad, muscle, lowrider, roadster, wagon, rally, hybrid, kei, interceptor, bus, sedan, streamliner) + süs (`wing`, `num`, `stripe`, `scoop`, `gold`, `rack`), otomatik dış hat; `carSvg(aile, kademe, genişlik, cls)`, `carInfo`. Siyah gövde yerine `#2B2F45` (dış hat görünsün diye).
- Nadirlik = kademe: Bronz 50.000, Gümüş 10.000, Altın 2.000, Zümrüt 500, Elmas 50, Efsane 1 adet (`RARITY`).
- `app.js`: `medalSvg` artık arabayı döner (genişlik = size × 1,6; araba yoksa eski madalya `medalPixel`). Kilitli = silüet (CSS filter). Rozetler sayfasında her araba `.bd-t` (tabindex, dokununca da açılır) + `.car-tip` bilgi kartı: model, seri · yıl, nadirlik çipi, not, koşul + tarih; kilitliyse "??? · seri" + koşul. Toast: "GARAJA YENİ ARABA!". `.car-tip` gizliyken `display: none` (yer kaplayıp mobilde sayfayı 421 px'e genişletiyordu); mobil / dokunmatikte `position: fixed`, ekranın altında alt menünün üstünde.

## 14 Ara: Mobil düzen düzeltmeleri
- Özet başlığı (mobil): `.month-nav` tam genişlik; "Instagram kartı" + "YYYY Wrapped" altında 2 sütun (`.sum-actions`).
- Bugün kartı (mobil): `mobileHead()` — 1) "Bugün" + Dinlen, 2) tam genişlik gün seçici `.day-nav` (tarih + günün XP'si), 3) combo / odak etiketleri ayrı satırda. Görev çipleri (`.habits`) mobilde yatay kaydırma yerine alt alta sarılır. "Bu hafta" alt başlığı tam satıra iner (`.wk-head`). Masaüstü başlığı (`.t-head-d`): tek satır grid — "Bugün" solda | dar gün seçici (`.day-nav.d`, "14 Aralık Pzt" + XP rozeti) ortada | combo / odak / Dinlen sağa yaslı; hepsi 34 px ve aynı hizada. Günün XP'si `xpBadge()` rozeti (mobil ve masaüstü).

- Bugün (masaüstü): sol sütun `.t-left` = Bugün kartı (içerik yüksekliğinde, artık esnemiyor) + altında `weekRow(true)` — 4 sütunlu, kareye yakın (`aspect-ratio 1/.78`) "Bu hafta" kutuları (`.week-sq`, `.tile.wk-sq`), hepsi Aralık özeti gibi tek dış kartta (`.card.wk-compact`). Mobilde "Bu hafta" eskisi gibi altta. Sağ sütunda Sıradaki rozet + ısı haritası `.eq2` grid ile eşit yükseklik; masaüstü ısı haritası 20 hafta, 11 px sabit kare hücre (`.heat.fixed`), mobil 12 hafta.

## 14 Ara: Bu hafta v2 (KPI kartları)
- `weekRow()` tek sürüm (masaüstü sol sütunda, mobilde altta), dış kart `.wk-compact`. Kart `.wk2` (buton, `data-action="wkgo"` → Spor (haftalık görünüm) / Okuma / Özet): üstte 24 px renkli ikon kutusu + etiket, sağ üstte trend rozeti (yalnız geçen hafta verisi varsa); ortada değer + 7 günlük mikro grafik (Spor/Okuma: P–P kare noktalar, gelecek gün çerçeveli, dinlenme mavi; XP: mini çubuklar; Tam gün: yüzde halkası); altta bağlamsal özet (`statXp` STR/INT XP'si, günlük ort. XP, haftalık oran). Köşeden hafif radial gradient (üst renk şeridi kaldırıldı); hover'da çerçeve aydınlanır.
- Seri kartı `overflow: hidden` (kupa ışıltısı mobilde sayfayı 7 px taşırıyordu).

- Rakamlar (15 Ara): `.tile-v` (tüm KPI kutuları) ve seri sayısı (`.display.orange`) Press Start 2P; boyutlar 15 / 17 / 34 px (mobil 14 / 15 / 30). Birim ("gün") `.tile-v .u` ile küçük Inter. Test için yazı tipleri npm `@fontsource/*` paketlerinden yerelde sunulur (Google Fonts sandbox'ta kapalı).

## 15 Ara: Yatırım katkı kaynağı
- Log girişinde `src`: `maas` (Maaş), `kira` (Kira getirisi), `faiz` (Faiz getirisi), `diger` (Diğer); `SOURCES` app.js. Kaynağı olmayan eski girişler "Belirtilmemiş". `g.entries` (aylık toplam) değişmedi; tüm hesaplar aynı.
- Katkı ekle formunda "Kaynak" seçimi (son seçilen hatırlanır, `S.lastSrc`). Katkı geçmişinde tutarın yanında kaynak çipi; düzenlemede tutar + kaynak. Eski aylık toplama kaynak verilince `{ monthly: true, src }` log girişine dönüşür (ay rozetiyle görünür).
- Tooltip: birikim grafiğinde gerçekleşen aylarda ve "Aylık yatırılan" çubuklarında (`radar-hit` + `data-rtip`) ayın kaynak kırılımı (`monthSources(g, mk)`).
- `sourceCard(g)`: yılın kaynak dağılımı (yığılmış çubuk + tutar / %) ve bu ayın kırılımı; Katkı ekle ile Katkı geçmişi arasında.

- Okuma kartı rozeti (15 Ara): kitap bazında günlük okuma `day.rb = { kitapId: miktar }` (Kindle %, normal kitap sayfa; `readProgress` → `bookDay`). "Bugün +…" o kitabın kendi bugünkü okuması; hiç başlanmamış (%0) kitapta rozet yok. Okuma > İstatistik "Bu ay kitap ilerlemesi" = bu ay basılı kitaplarda okunan sayfa (`paperPagesMonth`, yalnız `day.rb`; eski `day.pages` sayılmaz). Bugün sayfasında yalnız başlanmış kitaplar listelenir (hiçbiri başlanmamışsa ilk okunacak kitap). Kitaba atanmamış okuma (`unassigned` = günün toplamı − `rb` toplamı) aynı türde başlanmış tek kitaba (`soleReader`) gösterilir; yeni kayıtta (`bookDay`) bu kitap az önce başladıysa diğer tek başlanmış kitaba, değilse bu kitaba da yazılabilir.

- Kindle okuma süresi (15 Ara): `settings.kindleSecPerPct` (varsayılan 114 sn = %14 ≈ 26,5 dk; Yönetim > Kurallar). `kMin(pct)`, `fmtDur(dk)`. Okuma kartında "~1 sa 10 dk okundu · ~2 sa kaldı" (başlanmamışsa toplam tahmini süre), Bugün satırında okunan süre, rozet "Bugün +%14 · 27 dk", İstatistik'te "Bu ay Kindle okuma süresi" ve "Toplam Kindle okuma süresi". Tüm kitaplar için tek oran (kitap bazında oran yok). Kindle kitabında isteğe bağlı `b.pages` (Okuma kartında "Bitirdim · +XP" düğmesinin sağındaki sayfa kutusu, Kitap ekle'de "Sayfa sayısı"): %1 = pages/100 × `kindleSecPerPage` (53 sn, Cinayet Dosyası 215 sf'den kalibre); yoksa `kindleSecPerPct` (`secPerPct(b)`, `kMin(pct, b)`, ay toplamı `kindleMonthMin`). "~N günde biter" (`readPace`): Kindle'da `settings.kindleDailyMin` (27 dk) / kitabın %1 süresi; basılı kitapta son 14 günün kitap bazında sayfa ortalaması (yoksa 26 sf).

## Yayın kontrolü (her push'tan sonra ZORUNLU)
14 Ara: Pages art arda push'larda bozuk yayın yaptı (logic.js ve style.css 0 byte, site "Yükleniyor…"da takıldı). Kod sağlam olsa da her push'tan sonra:
1. `gh run list -R osmansrg/daily-quest -L 1` ile "pages build and deployment" işinin `completed success` olmasını bekle (failure/cancelled ise yeni push gerekir).
2. Canlı dosya boyutlarını kontrol et. Çalışma alanından github.io'ya erişim yok; kullanıcının Chrome sekmesinde (Claude in Chrome) şu JS'i çalıştır:
   `const o=[];for(const f of ['index.html','js/app.js','js/logic.js','js/cars.js','js/story.js','js/github.js','js/vendor/qrcode.js','css/style.css']){const r=await fetch('/daily-quest/'+f+'?nc='+Date.now(),{cache:'no-store'});o.push(f+' '+r.status+' '+(await r.text()).length)}o`
3. Herhangi biri 0 byte ya da 200 değilse: sürüm sorgusunu (`?v=`) artırıp yeniden push et, 1–2'yi tekrarla.
4. Push'ları seyrek tut: birkaç değişikliği tek commit'te topla; önceki yayın bitmeden yeni push yapma.

- Günlük işlem sayısı (`dayActions`): her farklı spor kategorisi ayrı işlem; aynı kategoride birden çok kayıt 1 sayılır. + okuma + her görev.

## Çalışma notları
- Önbellek: her yayında `index.html`, `js/app.js`, `js/story.js` içindeki `?v=YYYYMMDDNN` değerini artır (şu an 2026121436).
- Veri reposunu elle değiştirince açık sekmeler yenilenmeli (aksi halde 409 çakışma).
- Sesler: assets/gorev-tamam.mp3 (günlük görev), diğerleri Web Audio 8-bit.

## Kararlar
- Android TV iptal (kod eski repoda kaldı, yeni repoya taşınmadı).
- Oyun rafı kaldırıldı; "Oyun oynadım" günlük görev olarak duruyor.
- v1 verisi v2'ye taşındı (12 Ara: dumbbell 3 set).
- Ayar anahtarı `dq2.config` (v1 ayarları kullanılmaz).

## Sıradaki olası adımlar
- Yıl özeti için Instagram story PNG.
- PWA (ana ekrana ekle, offline kuyruk).
- Telegram seri hatırlatıcı (veri reposunda Actions cron).
- Boss / çok günlük görev zinciri, spor programı, yıllık okuma hedefi, canlı kur, günlük not, JSON/CSV dışa aktarma.
