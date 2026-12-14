// Daily Quest — rozet garajı: her rozet ailesi bir araba serisi, her kademe bir model (hayali markalar).
// Arabalar 40×18 piksel ızgarada şablon + kademe varyasyonlarıyla çizilir (yandan, sağa bakar).

export const CAR_W = 40, CAR_H = 18;
export const RARITY = ['50.000', '10.000', '2.000', '500', '50', '1'];

// Şablon katmanları: ['p', [[x,y]...], renk] çokgen · ['r', x, y, w, h, renk, zorla] dikdörtgen (zorla yoksa yalnız gövde üstüne) · ['w', cx, cy, r] tekerlek · ['d', x, y, renk] piksel
// Renk anahtarları: B gövde, A vurgu, W cam, L far, T stop, X koyu, C krom, G altın, N numara zemini
const T = {
  endurance: { L: [36, 10], T: [2, 10], ops: [
    ['p', [[1, 11], [6, 9], [16, 8], [20, 5], [27, 5], [31, 8], [38, 9], [39, 12], [39, 14], [1, 14]], 'B'],
    ['p', [[21, 6], [26, 6], [29, 8], [18, 8]], 'W'], ['r', 2, 12, 37, 1, 'A'], ['w', 9, 14, 3], ['w', 32, 14, 3]] },
  supercar: { L: [37, 10], T: [3, 11], ops: [
    ['p', [[2, 12], [4, 9], [18, 7], [36, 9], [38, 11], [38, 14], [2, 14]], 'B'], ['p', [[13, 8], [18, 5], [25, 5], [30, 8]], 'B'],
    ['p', [[19, 6], [24, 6], [28, 8], [15, 8]], 'W'], ['r', 6, 11, 4, 1, 'X'], ['w', 9, 14, 3], ['w', 31, 14, 3]] },
  restomod: { L: [38, 11], T: [1, 11], ops: [
    ['p', [[1, 10], [7, 9], [13, 6], [24, 6], [30, 9], [39, 10], [39, 14], [1, 14]], 'B'],
    ['p', [[14, 7], [23, 7], [27, 9], [12, 9]], 'W'], ['r', 1, 12, 39, 1, 'C'], ['w', 8, 14, 3], ['w', 32, 14, 3]] },
  hothatch: { L: [35, 9], T: [4, 9], ops: [
    ['p', [[4, 9], [8, 8], [12, 4], [28, 4], [33, 8], [36, 9], [36, 14], [4, 14]], 'B'],
    ['p', [[13, 5], [19, 5], [19, 8], [11, 8]], 'W'], ['p', [[21, 5], [27, 5], [31, 8], [21, 8]], 'W'], ['r', 4, 11, 33, 1, 'A'], ['w', 10, 14, 3], ['w', 30, 14, 3]] },
  gt: { L: [38, 11], T: [1, 11], ops: [
    ['p', [[1, 10], [5, 9], [14, 9], [18, 6], [26, 6], [30, 9], [39, 10], [39, 14], [1, 14]], 'B'],
    ['p', [[19, 7], [25, 7], [28, 9], [16, 9]], 'W'], ['r', 31, 10, 6, 1, 'A'], ['w', 8, 14, 3], ['w', 32, 14, 3]] },
  offroad: { L: [36, 10], T: [3, 9], ops: [
    ['p', [[3, 5], [32, 5], [33, 8], [37, 9], [37, 13], [3, 13]], 'B'],
    ['r', 5, 6, 8, 3, 'W'], ['r', 14, 6, 9, 3, 'W'], ['p', [[24, 6], [31, 6], [32, 8], [24, 8]], 'W'], ['r', 3, 10, 35, 1, 'A'],
    ['r', 0, 8, 3, 5, 'X', 1], ['w', 10, 13, 4], ['w', 30, 13, 4]] },
  muscle: { L: [38, 11], T: [1, 11], ops: [
    ['p', [[1, 9], [10, 8], [15, 5], [25, 5], [29, 8], [39, 9], [39, 14], [1, 14]], 'B'],
    ['p', [[16, 6], [24, 6], [27, 8], [14, 8]], 'W'], ['r', 1, 10, 39, 1, 'A'], ['w', 8, 14, 3], ['w', 32, 14, 3]] },
  lowrider: { L: [38, 10], T: [0, 10], ops: [
    ['p', [[0, 9], [4, 8], [12, 8], [15, 5], [25, 5], [28, 8], [39, 9], [39, 13], [0, 13]], 'B'],
    ['p', [[16, 6], [24, 6], [26, 8], [14, 8]], 'W'], ['r', 0, 11, 40, 1, 'C'], ['p', [[0, 7], [3, 7], [4, 8], [0, 8]], 'B'], ['w', 8, 14, 3], ['w', 31, 14, 3]] },
  roadster: { L: [37, 10], T: [2, 10], ops: [
    ['p', [[2, 10], [6, 8], [15, 8], [22, 8], [34, 8], [38, 10], [38, 14], [2, 14]], 'B'],
    ['p', [[22, 5], [23, 5], [25, 8], [24, 8]], 'W'], ['r', 15, 7, 4, 1, 'X'], ['r', 2, 11, 37, 1, 'A'], ['w', 9, 14, 3], ['w', 31, 14, 3]] },
  wagon: { L: [37, 10], T: [1, 9], ops: [
    ['p', [[1, 5], [26, 5], [30, 8], [38, 9], [38, 14], [1, 14]], 'B'],
    ['r', 3, 6, 7, 3, 'W'], ['r', 12, 6, 8, 3, 'W'], ['p', [[21, 6], [25, 6], [28, 8], [21, 8]], 'W'], ['r', 1, 11, 38, 1, 'A'], ['w', 8, 14, 3], ['w', 31, 14, 3]] },
  rally: { L: [36, 10], T: [3, 10], ops: [
    ['p', [[3, 9], [9, 8], [13, 5], [27, 5], [31, 8], [37, 9], [37, 14], [3, 14]], 'B'],
    ['p', [[14, 6], [20, 6], [20, 8], [12, 8]], 'W'], ['p', [[22, 6], [26, 6], [29, 8], [22, 8]], 'W'],
    ['r', 3, 11, 35, 1, 'A'], ['r', 15, 4, 8, 1, 'X', 1], ['d', 16, 3, 'L'], ['d', 19, 3, 'L'], ['d', 22, 3, 'L'], ['w', 9, 14, 3], ['w', 31, 14, 3]] },
  hybrid: { L: [37, 11], T: [3, 11], ops: [
    ['p', [[3, 11], [8, 8], [16, 5], [26, 5], [34, 8], [38, 11], [38, 14], [3, 14]], 'B'],
    ['p', [[17, 6], [25, 6], [31, 8], [12, 8]], 'W'], ['r', 6, 12, 30, 1, 'A'], ['w', 10, 14, 3], ['w', 31, 14, 3]] },
  kei: { L: [30, 10], T: [8, 9], ops: [
    ['p', [[8, 6], [26, 6], [29, 9], [31, 10], [31, 14], [8, 14]], 'B'],
    ['r', 10, 7, 7, 2, 'W'], ['p', [[19, 7], [25, 7], [27, 9], [19, 9]], 'W'], ['r', 8, 11, 24, 1, 'A'], ['w', 13, 14, 3], ['w', 26, 14, 3]] },
  interceptor: { L: [38, 10], T: [1, 10], ops: [
    ['p', [[1, 9], [10, 8], [14, 5], [26, 5], [30, 8], [39, 9], [39, 14], [1, 14]], 'B'],
    ['r', 13, 8, 15, 4, 'A'], ['p', [[15, 6], [20, 6], [20, 8], [13, 8]], 'W'], ['p', [[21, 6], [25, 6], [28, 8], [21, 8]], 'W'],
    ['r', 17, 4, 3, 1, 'T', 1], ['r', 20, 4, 3, 1, 'N', 1], ['w', 8, 14, 3], ['w', 32, 14, 3]] },
  bus: { L: [36, 11], T: [3, 11], ops: [
    ['p', [[3, 3], [34, 3], [37, 6], [37, 14], [3, 14]], 'B'], ['p', [[3, 3], [34, 3], [37, 6], [37, 9], [3, 9]], 'A'],
    ['r', 6, 5, 6, 3, 'W'], ['r', 13, 5, 6, 3, 'W'], ['r', 20, 5, 6, 3, 'W'], ['p', [[27, 5], [33, 5], [35, 7], [27, 7]], 'W'], ['w', 10, 14, 3], ['w', 31, 14, 3]] },
  sedan: { L: [38, 10], T: [0, 10], ops: [
    ['p', [[0, 9], [8, 9], [12, 5], [27, 5], [31, 9], [39, 9], [39, 14], [0, 14]], 'B'],
    ['p', [[13, 6], [18, 6], [18, 8], [11, 8]], 'W'], ['r', 20, 6, 5, 3, 'W'], ['p', [[26, 6], [27, 6], [29, 8], [26, 8]], 'W'],
    ['r', 0, 11, 40, 1, 'C'], ['w', 7, 14, 3], ['w', 32, 14, 3]] },
  streamliner: { L: [38, 11], T: [1, 11], ops: [
    ['p', [[0, 11], [6, 9], [30, 8], [38, 10], [39, 12], [39, 14], [0, 14]], 'B'], ['p', [[1, 5], [4, 5], [7, 9], [1, 9]], 'A'],
    ['p', [[20, 8], [24, 6], [28, 8]], 'W'], ['r', 2, 12, 36, 1, 'A'], ['w', 8, 14, 2], ['w', 32, 14, 2]] }
};

// Süslemeler (mods): kademe yükseldikçe eklenir
const MOD = {
  wing: [['wing']],
  num: [['r', 10, 10, 3, 2, 'N']],
  stripe: [['r', 2, 8, 37, 1, 'A']],
  scoop: [['scoop']],
  gold: [['r', 2, 13, 36, 1, 'G']],
  rack: [['rack']]
};

// [aile, şablon, marka, seri adı, [[model, yıl, motor/not, gövde, vurgu, jant, [mods]] ...]]
const S = [
  ['streak', 'endurance', 'Vantor', 'Dayanıklılık yarışçısı', [
    ['Endura GT', 1968, 'V8 · 4.7 L · ilk 24 saat aracı', '#2D6BE0', '#F4F7FF', '#C7CCDD', []],
    ['Endura LM', 1972, 'V8 · 5.0 L · sınıf galibi', '#F4F7FF', '#2D6BE0', '#C7CCDD', ['num']],
    ['24H Coupé', 1979, 'V12 · uzun gece sürüşleri için', '#FFD43B', '#14101F', '#14101F', ['num', 'wing']],
    ['Sarthe Prototype', 1985, 'Turbo B6 · 380 km/s', '#2B2F45', '#FF9F43', '#FFD43B', ['num', 'wing']],
    ['Longtail', 1995, 'V12 · uzatılmış kuyruk', '#E8433A', '#F4F7FF', '#F4F7FF', ['num', 'wing', 'stripe']],
    ['Eternum', 2024, 'Hibrit V10 · tek üretim', '#B79CFF', '#FFD43B', '#FFD43B', ['num', 'wing', 'gold']]]],
  ['level', 'supercar', 'Kestrel', 'Süper araba', [
    ['S1', 1984, 'V8 · 3.0 L', '#F4F7FF', '#14101F', '#C7CCDD', []],
    ['S2 Turbo', 1989, 'Çift turbo V8', '#2B2F45', '#E8433A', '#C7CCDD', ['stripe']],
    ['Wedge', 1992, 'V12 · kama tasarım', '#E8433A', '#14101F', '#C7CCDD', []],
    ['V12', 2003, 'V12 · 6.0 L · 340 km/s', '#FFD43B', '#14101F', '#14101F', ['scoop']],
    ['Hyper', 2015, 'Hibrit V8 · 950 bg', '#2FB3A3', '#14101F', '#FFD43B', ['scoop', 'wing']],
    ['Apex', 2026, 'Dört motorlu elektrik · prototip', '#B8FF3C', '#14101F', '#14101F', ['scoop', 'wing', 'gold']]]],
  ['prestige', 'restomod', 'Phoenix', 'Restomod klasik', [
    ['’65 Reborn', 2020, 'Klasik kasa, modern V8', '#2D6BE0', '#F4F7FF', '#C7CCDD', []],
    ['’71 Reborn', 2021, 'Elektrikli dönüşüm', '#8BD12E', '#14101F', '#C7CCDD', ['stripe']],
    ['Spyder Reborn', 2022, 'Üstü açık, karbon gövde', '#FF9F43', '#14101F', '#14101F', ['stripe']],
    ['Coupé Reborn', 2024, 'Elde yapım, 12 ay', '#2B2F45', '#FFD43B', '#FFD43B', ['stripe', 'gold']],
    ['Ash', 2026, 'Küllerinden doğan tek araç', '#FF7A45', '#FFD43B', '#FFD43B', ['stripe', 'gold', 'scoop']]]],
  ['sportDays', 'hothatch', 'Draxx', 'Hot hatch', [
    ['Zip', 1976, 'R4 · 1.3 L', '#FFD43B', '#14101F', '#C7CCDD', []],
    ['Zip GTi', 1983, 'R4 · 1.8 L enjeksiyon', '#F4F7FF', '#E8433A', '#14101F', []],
    ['Zip 16V', 1988, 'R4 16 supap', '#E8433A', '#14101F', '#F4F7FF', ['stripe']],
    ['Zip Evo', 1993, 'Turbo · dört çeker', '#2D6BE0', '#FFD43B', '#FFD43B', ['wing']],
    ['Zip R', 2006, 'Turbo R4 · 310 bg', '#2B2F45', '#B8FF3C', '#B8FF3C', ['wing', 'stripe']],
    ['Zip R Clubsport', 2019, 'Pist versiyonu · tek seri', '#B8FF3C', '#14101F', '#14101F', ['wing', 'num', 'gold']]]],
  ['km', 'gt', 'Solenne', 'Grand tourer', [
    ['Voyage', 1958, 'R6 · 3.4 L', '#9DB8E0', '#F4F7FF', '#C7CCDD', []],
    ['Voyage GT', 1966, 'R6 · 4.0 L', '#2F6B4F', '#F4EBD0', '#C7CCDD', []],
    ['Riviera', 1974, 'V8 · kıyı yolu klasiği', '#C8793A', '#F4EBD0', '#C7CCDD', ['stripe']],
    ['GT V8', 1987, 'V8 · 5.3 L', '#2B2F45', '#C7CCDD', '#C7CCDD', ['stripe']],
    ['Continental', 2001, 'W12 · kıtalar arası', '#6E4FD0', '#F4F7FF', '#F4F7FF', ['stripe', 'gold']],
    ['Odyssey', 2023, 'V12 · tek üretim', '#F4EBD0', '#C98B1E', '#FFD43B', ['stripe', 'gold']]]],
  ['squat', 'offroad', 'Nordvik', 'Arazi 4×4', [
    ['Trail', 1962, 'R4 dizel', '#7A8B3A', '#5A3A1F', '#9AA0C3', ['rack']],
    ['Trail LWB', 1975, 'Uzun şasi', '#F4EBD0', '#5A3A1F', '#14101F', ['rack']],
    ['Ridge', 1990, 'V8 · çamur lastikleri', '#C8793A', '#14101F', '#14101F', ['rack']],
    ['Summit 6×6', 2012, 'V8 · altı tekerlek ruhu', '#2B2F45', '#FFD43B', '#FFD43B', ['rack', 'gold']]]],
  ['pushup', 'muscle', 'Brannock', 'Muscle car', [
    ['Bolt', 1964, 'V8 · 289', '#E8433A', '#F4F7FF', '#C7CCDD', []],
    ['Bolt SS', 1967, 'V8 · 396', '#2D6BE0', '#F4F7FF', '#C7CCDD', ['stripe']],
    ['Thunderhead', 1969, 'V8 · 427', '#FF9F43', '#14101F', '#FFD43B', ['stripe', 'scoop']],
    ['Thunderhead 454', 1970, 'V8 · 454 · son çekiç', '#2B2F45', '#FFD43B', '#FFD43B', ['stripe', 'scoop', 'wing']]]],
  ['plank', 'lowrider', 'Lowell', 'Lowrider', [
    ['Cruiser', 1949, 'V8 · beyaz yanaklı lastik', '#9DB8E0', '#F4F7FF', '#F4F7FF', []],
    ['Cruiser Deluxe', 1958, 'V8 · krom paket', '#FF6FB5', '#F4F7FF', '#F4F7FF', ['stripe']],
    ['Hopper', 1963, 'Hidrolik süspansiyon', '#2FB3A3', '#F4EBD0', '#FFD43B', ['stripe']],
    ['Kustom ’64', 1964, 'Şeker boya · elde', '#6E4FD0', '#FFD43B', '#FFD43B', ['stripe', 'gold']]]],
  ['books', 'roadster', 'Alba', 'Klasik roadster', [
    ['Spider', 1955, 'R4 · 1.5 L', '#E8433A', '#F4EBD0', '#C7CCDD', []],
    ['Barchetta', 1958, 'R4 · 2.0 L', '#F4EBD0', '#E8433A', '#C7CCDD', []],
    ['Mille', 1961, 'V6 · bin mil yarışı', '#2D6BE0', '#F4F7FF', '#C7CCDD', ['num']],
    ['Corsa', 1953, 'V12 · yarış roadsterı', '#8B1A1A', '#F4F7FF', '#F4F7FF', ['num', 'stripe']],
    ['Monoposto', 1950, 'R8 · tek koltuk', '#2F6B4F', '#FFD43B', '#FFD43B', ['num', 'stripe']],
    ['Prima', 1937, 'R6 · markanın ilk ve tek prototipi', '#C98B1E', '#14101F', '#FFD43B', ['gold', 'stripe']]]],
  ['readDays', 'wagon', 'Marrow', 'Station wagon', [
    ['Estate', 1971, 'R4 · aile aracı', '#2F6B4F', '#C8793A', '#C7CCDD', []],
    ['Estate Turbo', 1984, 'Turbo R5', '#9AA0C3', '#E8433A', '#14101F', ['stripe']],
    ['Shooting Brake', 1992, 'V6 · av arabası', '#2B2F45', '#C7CCDD', '#C7CCDD', []],
    ['Brake V8', 2004, 'V8 · 500 bg', '#2D6BE0', '#14101F', '#14101F', ['scoop']],
    ['Brake One', 2018, 'Tek üretim · elde deri', '#F4EBD0', '#C98B1E', '#FFD43B', ['gold']]]],
  ['challenges', 'rally', 'Kaskad', 'Ralli', [
    ['Rally', 1973, 'R4 · orman etapları', '#F4F7FF', '#E8433A', '#F4F7FF', ['num']],
    ['Rally Turbo', 1981, 'Turbo R4', '#FFD43B', '#2D6BE0', '#F4F7FF', ['num']],
    ['Group B', 1985, 'Turbo · 4WD · 500 bg', '#E8433A', '#F4F7FF', '#F4F7FF', ['num', 'wing']],
    ['Evo', 1986, 'Kanatlı homologasyon', '#2B2F45', '#B8FF3C', '#B8FF3C', ['num', 'wing']],
    ['Pikes', 1987, 'Tırmanış canavarı · 50 adet', '#2D6BE0', '#FFD43B', '#FFD43B', ['num', 'wing', 'gold']]]],
  ['combo', 'hybrid', 'Volta', 'Hibrit', [
    ['Duo', 1999, 'Benzin + elektrik', '#9DB8E0', '#2D6BE0', '#C7CCDD', []],
    ['Duo Plus', 2008, 'Şarj edilebilir hibrit', '#F4F7FF', '#2FB3A3', '#C7CCDD', []],
    ['Spark', 2014, 'Hibrit spor', '#2FB3A3', '#14101F', '#14101F', ['stripe']],
    ['Twin-E', 2022, 'Çift motor · 500 adet', '#B8FF3C', '#14101F', '#14101F', ['stripe', 'wing']]]],
  ['weeks', 'kei', 'Mochi', 'Şehir arabası', [
    ['360', 1960, 'İki silindir · 360 cc', '#FF6FB5', '#F4F7FF', '#C7CCDD', []],
    ['Van', 1968, 'Küçük ticari', '#F4EBD0', '#2FB3A3', '#C7CCDD', []],
    ['Turbo', 1987, 'Turbo · 64 bg', '#E8433A', '#14101F', '#14101F', ['stripe']],
    ['Gull', 1991, 'Martı kapı · orta motor', '#FFD43B', '#14101F', '#14101F', ['stripe']],
    ['Roadster', 1993, 'Mikro roadster · 50 adet', '#2D6BE0', '#F4F7FF', '#FFD43B', ['stripe', 'gold']]]],
  ['boundary', 'interceptor', 'Warden', 'Takip arabası', [
    ['Patrol', 1972, 'R6 · devriye', '#2B2F45', '#F4F7FF', '#C7CCDD', []],
    ['Interceptor', 1979, 'V8 · otoyol takibi', '#2D6BE0', '#F4F7FF', '#C7CCDD', ['stripe']],
    ['Pursuit', 1988, 'Turbo V6', '#F4F7FF', '#2D6BE0', '#14101F', ['stripe']],
    ['Interceptor V8', 1997, 'V8 · 4.6 L', '#2B2F45', '#B8FF3C', '#14101F', ['stripe']],
    ['Pursuit GT', 2010, 'V8 · 600 bg', '#2FB3A3', '#14101F', '#F4F7FF', ['stripe', 'scoop']],
    ['Night', 2025, 'Elektrik · sessiz takip · tek', '#2B2F45', '#7FD7FF', '#7FD7FF', ['stripe', 'scoop', 'gold']]]],
  ['quests', 'bus', 'Hollo', 'Minibüs ve kamp aracı', [
    ['Bus', 1955, 'Hava soğutmalı boxer', '#2FB3A3', '#F4EBD0', '#C7CCDD', []],
    ['Panorama', 1962, 'Panoramik camlar', '#E8433A', '#F4EBD0', '#C7CCDD', []],
    ['Skylight', 1963, 'Tavan pencereleri', '#FF9F43', '#F4EBD0', '#F4F7FF', ['rack']],
    ['Camper', 1970, 'Açılır tavan · 500 adet', '#2F6B4F', '#F4EBD0', '#FFD43B', ['rack', 'gold']]]],
  ['planRun', 'sedan', 'Aurum', 'Lüks sedan', [
    ['600', 1965, 'V8 · 6.3 L', '#2B2F45', '#C7CCDD', '#C7CCDD', []],
    ['Limousine', 1972, 'Uzun şasi V8', '#3A3550', '#C7CCDD', '#C7CCDD', ['stripe']],
    ['Silver', 1980, 'V8 · gümüş seri', '#B9C3D6', '#14101F', '#F4F7FF', ['stripe']],
    ['Landau', 1990, 'Açılır arka tavan', '#6E1A3A', '#F4EBD0', '#FFD43B', ['stripe']],
    ['Sovereign', 2015, 'V12 · 50 adet', '#2B2F45', '#C98B1E', '#FFD43B', ['stripe', 'gold']]]],
  ['goalPct', 'streamliner', 'Zenith', 'Hız rekoru ve konsept', [
    ['Streamliner', 1938, 'V12 · tuz gölü rekoru', '#C7CCDD', '#E8433A', '#C7CCDD', []],
    ['Jet', 1964, 'Türbin motor', '#2D6BE0', '#F4F7FF', '#F4F7FF', []],
    ['Arrow', 1983, 'Jet itiş · 1.000 km/s', '#F4F7FF', '#E8433A', '#14101F', ['stripe']],
    ['Mach', 1997, 'Ses hızı denemesi', '#2B2F45', '#FFD43B', '#FFD43B', ['stripe']],
    ['Horizon', 2030, 'Konsept · tek araç', '#B79CFF', '#7FD7FF', '#7FD7FF', ['stripe', 'gold']]]]
];

export const CARS = {};
for (const [fam, tpl, brand, series, list] of S) {
  CARS[fam] = { tpl, brand, series, cars: list.map(([model, year, note, B, A, R, mods], i) => ({ model: `${brand} ${model}`, year, note, B, A, R, mods, made: RARITY[i] })) };
}

// ---------- raster ----------
function inPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const cache = new Map();
function grid(fam, i) {
  const k = `${fam}:${i}`;
  if (cache.has(k)) return cache.get(k);
  const s = CARS[fam], c = s.cars[i], t = T[s.tpl];
  const pal = { B: c.B, A: c.A, W: '#BFE8FF', L: '#FFF3A8', T: '#FF4D4D', X: '#14101F', C: '#E3E7F2', G: '#FFD43B', N: '#F4F7FF' };
  const g = Array.from({ length: CAR_H }, () => Array(CAR_W).fill(null));
  const put = (x, y, col) => { if (x >= 0 && y >= 0 && x < CAR_W && y < CAR_H) g[y][x] = col; };
  const run = (op) => {
    if (op[0] === 'p') {
      const pts = op[1];
      for (let y = 0; y < CAR_H; y++) for (let x = 0; x < CAR_W; x++) if (inPoly(x + 0.5, y + 0.5, pts)) put(x, y, pal[op[2]]);
    } else if (op[0] === 'r') {
      for (let y = op[2]; y < op[2] + op[4]; y++) for (let x = op[1]; x < op[1] + op[3]; x++) if (op[6] || (g[y]?.[x] && g[y][x] !== pal.W)) put(x, y, pal[op[5]]);
    } else if (op[0] === 'wing') {
      // arka kanat: gövdenin en arka sütununun 2 piksel üstünde, ortada dikme
      let x0 = 0;
      while (x0 < CAR_W && !g.some((row) => row[x0])) x0 += 1;
      const topAt = (x) => { for (let y = 0; y < CAR_H; y++) if (g[y][x]) return y; return CAR_H; };
      const ty = Math.min(topAt(x0 + 1), topAt(x0 + 2), topAt(x0 + 3));
      for (let x = x0; x < x0 + 5; x++) put(x, ty - 2, pal.A);
      put(x0 + 2, ty - 1, pal.X);
    } else if (op[0] === 'scoop' || op[0] === 'rack') {
      // scoop: kaputun (ön) üst yüzeyine çıkıntı · rack: tavanın üstüne bagaj rafı
      const xs = op[0] === 'scoop' ? [27, 28, 29, 30, 31] : Array.from({ length: CAR_W }, (_, x) => x);
      const top = (x) => { for (let y = 0; y < CAR_H; y++) if (g[y][x] && g[y][x] !== pal.W) return y; return -1; };
      if (op[0] === 'scoop') {
        const hood = xs.filter((x) => top(x) >= 7);
        for (const x of hood.slice(0, 3)) put(x, top(x) - 1, pal.X);
      } else {
        const roof = Math.min(...xs.map(top).filter((y) => y >= 0));
        const span = xs.filter((x) => top(x) === roof);
        for (const x of span) put(x, roof - 1, pal.X);
        if (span.length) { put(span[0], roof - 2, pal.X); put(span[span.length - 1], roof - 2, pal.X); }
      }
    } else if (op[0] === 'd') put(op[1], op[2], pal[op[3]]);
    else if (op[0] === 'w') {
      const [, cx, cy, r] = op;
      for (let y = cy - r - 1; y <= cy + r + 1; y++) for (let x = cx - r - 1; x <= cx + r + 1; x++) {
        const d2 = (x - cx) ** 2 + (y - cy) ** 2;
        if (d2 <= (r + 0.3) ** 2) put(x, y, d2 <= (r - 1.5) ** 2 ? c.R : '#1B1B22');
      }
    }
  };
  for (const op of t.ops) if (op[0] !== 'w') run(op);
  for (const m of c.mods) for (const op of MOD[m] || []) run(op);
  put(t.L[0], t.L[1], pal.L);
  put(t.T[0], t.T[1], pal.T);
  for (const op of t.ops) if (op[0] === 'w') run(op);
  // dış hat
  const out = g.map((row) => row.slice());
  for (let y = 0; y < CAR_H; y++) for (let x = 0; x < CAR_W; x++) {
    if (g[y][x]) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g[y + dy]?.[x + dx])) out[y][x] = '#14101F';
  }
  cache.set(k, out);
  return out;
}

// Araba SVG'si (genişlik verilir, yükseklik orana göre). Kilitliyse CSS silüete çevirir.
export function carSvg(fam, i, width = 64, cls = '') {
  if (!CARS[fam]?.cars[i]) return '';
  const g = grid(fam, i);
  let rects = '';
  g.forEach((row, y) => {
    let x = 0;
    while (x < CAR_W) {
      const col = row[x];
      if (!col) { x += 1; continue; }
      let w = 1;
      while (x + w < CAR_W && row[x + w] === col) w += 1;
      rects += `<rect x="${x}" y="${y}" width="${w + 0.02}" height="1.02" fill="${col}"/>`;
      x += w;
    }
  });
  const h = Math.round((width * CAR_H) / CAR_W);
  return `<svg class="car ${cls}" width="${width}" height="${h}" viewBox="0 0 ${CAR_W} ${CAR_H}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}
export const carInfo = (fam, i) => (CARS[fam] ? { ...CARS[fam].cars[i], brand: CARS[fam].brand, series: CARS[fam].series } : null);
