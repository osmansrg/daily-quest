# STATE — Daily Quest v2 (2026-12-13)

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

## Kararlar
- Android TV iptal (kod eski repoda kaldı, yeni repoya taşınmadı).
- Oyun rafı kaldırıldı; "Oyun oynadım" günlük görev olarak duruyor.
- v1 verisi v2'ye taşındı (12 Ara: dumbbell 3 set).
- Ayar anahtarı `dq2.config` (v1 ayarları kullanılmaz).

## Sıradaki olası adımlar
- Aylık özet kartını PNG olarak indirme.
- PWA (ana ekrana ekle, offline).
- Level atlama / ödül açılma animasyonu.
