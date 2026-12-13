# STATE — Daily Quest v2 (güncelleme: 2026-12-13 17:35)

## Yayın
- Kod: https://github.com/osmansrg/daily-quest (public) → https://osmansrg.github.io/daily-quest/
- Veri: https://github.com/osmansrg/daily-quest-data (private), dosya `log.json` (version 2)
- Token: fine-grained, sadece daily-quest-data, Contents RW.
- Tasarım: https://claude.ai/artifact/UYDnEYBu6sa5kZfsr14zWF (sayfa "Web v2")

## v2 özellikleri
- Spor: kategoriler (Yürüyüş, Dumbbell, Plank, Squat, Şınav, Koşu + kendi kategorin; birim km/dk/sn/set/tekrar), haftalık grafik, rekor.
- Okuma: okunuyor (sayfa ilerlemesi) → Bitirdim → Tamamlananlar (puan).
- Yatırım: hedef başına para birimi (TL/USD), aylık plan, aylık girişler, birikim + projeksiyon grafiği, aylık çubuk grafik.
- Ödüller: koşul (seri, level, kitap, aylık spor günü, yatırım %, haftalık görev) → Ödülü al.
- Aylık özet: rapor kartı, A–D not, geçen aya göre fark.
- QR ile telefon eşleme.
- Günlük görev tamamlanınca: sağdan piksel kupa bildirimi + ses (assets/gorev-tamam.mp3, kullanıcının "One More Life Remaining" dosyasının 51,35–55,3 sn final kısmı). Yönetim > Kutlama: ses aç/kapat, dene.

- Oyunlaştırma: level atlama ekranı (8-bit ses), günün meydan okuması (tarihten türetilir, tamamlanınca günün XP'si 2×), rekor bildirimi (kategori bazında en iyi gün), 21:00 sonrası seri tehlike uyarısı.
- Aylık özet: Instagram hikâyesi için 1080×1920 PNG (js/story.js, Canvas), mobilde Paylaş, masaüstünde indir.
- Okuma: Kindle (%) / normal kitap (sayfa); günlük görev 20 sayfa ya da %2; haftalık görev 3 spor + 4 okuma günü.

- Sayaçlı görevler (hedef sayı + birim; su = 8 bardak), Bugün'de "Bu hafta" karşılaştırma kartları.
- Açık / koyu tema (üst bar düğmesi, `dq2.theme`, ilk açılışta sistem ayarı).
- Bugün düzeni: Seri > Bugün (meydan okuma) > Okuma > Günlük görevler > Spor (mobil); masaüstünde sol kart içinde aynı sıra. Masaüstü satırları ortak ızgara: sol alan + 340 px sağ sütun, 20 px aralık. Mobilde tüm kartlar 12 px kenar, 16 px aralık; üst bar iki satır.

## Çalışma notları
- Önbellek: her yayında `index.html`, `js/app.js`, `js/story.js` içindeki `?v=YYYYMMDDNN` değerini artır (şu an 2026121314).
- Veri reposunu elle değiştirince açık sekmeler yenilenmeli (aksi halde 409 çakışma).
- Sesler: assets/gorev-tamam.mp3 (günlük görev), diğerleri Web Audio 8-bit.

## Kararlar
- Android TV iptal (kod eski repoda kaldı, yeni repoya taşınmadı).
- Oyun rafı kaldırıldı; "Oyun oynadım" günlük görev olarak duruyor.
- v1 verisi v2'ye taşındı (12 Ara: dumbbell 3 set).
- Ayar anahtarı `dq2.config` (v1 ayarları kullanılmaz).

## Sıradaki olası adımlar
- Aylık özet kartını PNG olarak indirme.
- PWA (ana ekrana ekle, offline).
- Level atlama / ödül açılma animasyonu.
