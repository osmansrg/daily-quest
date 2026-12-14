# Daily Quest v2

Kişisel, oyunlaştırılmış günlük takip sitesi: spor kategorileri, Kindle okuma takibi, yatırım hedefleri (TL ve USD), otomatik başarım rozetleri, aylık rapor kartı. XP, level, seri ve streak freeze ile.

Build adımı yok: düz HTML + CSS + ES modülleri, GitHub Pages'te çalışır.

## Yapı

```
index.html          giriş
css/style.css       tema
js/logic.js         XP, level, seri, aylık özet, yatırım ve rozet hesapları (saf fonksiyonlar)
js/github.js        GitHub Contents API ile okuma/yazma + QR eşleme kodu
js/app.js           arayüz: #/bugun #/spor #/okuma #/yatirim #/rozetler #/ozet #/yonetim
js/vendor/qrcode.js QR üretici (MIT, Kazuhiko Arase)
data/log.json       boş şablon (token olmayan ziyaretçi bunu görür)
```

## Veri

Asıl veri **private** `osmansrg/daily-quest-data` reposundaki `log.json` dosyasında durur. Site bu dosyayı fine-grained token ile okur ve her kayıtta commit eder. Token sadece tarayıcının `localStorage`'ında saklanır.

Token ayarları: Only select repositories → `daily-quest-data`, Permissions → Contents: Read and write.

## Cihaz ekleme

Bağlı cihazda Yönetim → **Telefonu eşle** → QR oluştur. Telefonun kamerasıyla okut; bağlantı kendiliğinden kurulur. QR 10 dakika geçerlidir ve token içerir, paylaşma.

## Yerelde çalıştırma

```bash
python3 -m http.server 8000
```

## Güncelleme yayınlarken

Tarayıcı eski dosyaları önbellekten okumasın diye `index.html` ve `js/app.js` içindeki `?v=...` değerini her yayında artır (hepsi aynı değer).
