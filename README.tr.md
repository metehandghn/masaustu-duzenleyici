<p align="center"><img src="build/icon.png" alt="Masaüstü Düzenleyici" width="120"></p>

<h1 align="center">Masaüstü Düzenleyici</h1>

<p align="center">
  Masaüstündeki dağınıklığı toplamak için Windows uygulaması. Dosyaları <b>benzer isme</b>, <b>dosya türüne</b> ve <b>var olan klasörlerine</b> göre gruplar. Hangi grupların klasöre konacağını sen tikleyerek seçersin, her işlem tek tek geri alınabilir.
</p>

<p align="center">
  <a href="https://github.com/metehandghn/masaustu-duzenleyici/releases/latest"><img src="https://img.shields.io/github/v/release/metehandghn/masaustu-duzenleyici?label=s%C3%BCr%C3%BCm&style=flat-square" alt="Sürüm"></a>
  <a href="https://github.com/metehandghn/masaustu-duzenleyici/releases"><img src="https://img.shields.io/github/downloads/metehandghn/masaustu-duzenleyici/total?label=indirme&style=flat-square&color=2ea44f" alt="İndirme"></a>
  <img src="https://img.shields.io/badge/platform-Windows-0078D6?style=flat-square&logo=windows&logoColor=white" alt="Windows">
  <img src="https://img.shields.io/badge/Electron-33-47848F?style=flat-square&logo=electron&logoColor=white" alt="Electron">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/metehandghn/masaustu-duzenleyici?label=lisans&style=flat-square" alt="Lisans"></a>
</p>

<p align="center">
  <a href="https://github.com/metehandghn/masaustu-duzenleyici/releases/latest"><img src="https://img.shields.io/badge/%C4%B0ND%C4%B0R-Windows%20x64-0078D6?style=for-the-badge&logo=windows&logoColor=white" alt="Windows için indir"></a>
</p>

<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/LANGUAGE-ENGLISH-0078D7?style=flat-square" alt="English"></a>
  <a href="README.tr.md"><img src="https://img.shields.io/badge/D%C4%B0L-T%C3%9CRK%C3%87E-E30A17?style=flat-square" alt="Türkçe"></a>
</p>

---

![Masaüstü Düzenleyici ekran görüntüsü](docs/ekran-goruntusu.png)

<details><summary>Karanlık tema</summary>

![Karanlık tema](docs/ekran-goruntusu-karanlik.png)

</details>

## Özellikler

- **Benzer isim:** `rapor_v1`, `rapor_v2`, `Rapor son (1)` → **Rapor**. Sayılar, `v2`, `(1)`, `son`, `final`, `kopya` gibi ekler ve `index.html.txt` gibi çift uzantılar yok sayılır. Türkçe karakterler ve `I/ı` farkı doğru işlenir.
- **Dosya türü:** Resimler, videolar, PDF'ler, Word, Excel, sunumlar, arşivler, kısayollar ve diğerleri.
- **Tür + isim:** Benzer isimli dosyalar türüne göre de ayrılır, örneğin **Site - Videolar** ve **Site - Resimler**.
- **Kalan dosyalar:** Hiçbir gruba girmeyen dosyalar listenin sonunda tek bir kartta toplanır; oradan sürüklenip istenen karta ya da yeni bir klasöre bırakılabilir.
- **Kalıcı kurallar:** Klasör bazlı kurallar tanımlayabilirsin, örneğin **Faturalar** klasörüne "adı *fatura* ile başlayan **veya** *dekont* içeren" dosyalar. Koşullar: adı şununla başlıyor / şunu içeriyor / şununla bitiyor, türü ve uzantısı. Bir kuralda koşullar "ve" ile birleştirilebilir. Hedef, masaüstündeki bir klasör adı ya da başka bir yerdeki tam yol olabilir. Herhangi bir grup kartındaki ⭐ ile o gruptan kural önerisi alınır. Kurala uyan dosyalar **Kurallar** sekmesinde tikli gelir; istersen "Açılışta kuralları otomatik uygula" ile uygulama açılınca sormadan taşınır.
- **Var olan klasörler:** Klasörlerin içine bakar. Dışarıdaki yeni dosya bir klasördekilerle aynı isim ve türdeyse, ya da klasörün adı bir türse (**Videolar**, **Faturalar**), o klasöre eklemeyi önerir.
- **Sen seçersin:** Her grubu ya da gruptaki tek tek dosyaları tikleyebilirsin. Klasör adını değiştirebilir, dosyaları sürükleyip başka gruba ya da yeni bir klasöre taşıyabilirsin.
- **Masaüstünü sırala:** Klasörleme sonrası dağınık kalan simgeleri tek tuşla türe, ada, eklenme tarihine, değiştirme tarihine ya da boyuta göre düzenli dizer. Windows'un kendi "Sıralama ölçütü" özelliğini kullanır, dosyalara dokunmaz. Windows'un "Simgeleri otomatik düzenle" ayarı sen değiştirmedikçe olduğu gibi kalır; açık tutmak, dolu bir masaüstünde yeni dosyaların hep görünür yerde çıkmasını sağlar. Windows yeni gelen dosyayı sıralamaya katmadan sona ekler; **Yeni dosya gelince yeniden sırala** açıksa uygulama seçilen sıralamayı arka planda tekrarlar, örneğin eklenme tarihine göre sıralıysa yeni dosya hep sol üstte çıkar.
- **Kopyalar:** İçeriği birebir aynı olan dosyaları bulur (önce boyut, sonra SHA-1 karşılaştırması) ve fazlalarını **Kopyalar** klasörüne taşımayı önerir. Her kopyanın yanında hangi dosyayla aynı olduğu yazar; en eski dosya asıl kabul edilir ve yerinde kalır.
- **Eski dosyalar:** 1, 3, 6 ya da 12 aydır değiştirilmemiş dosyaları **Arşiv** klasörüne önerir. Kısayollar hariç tutulur.
- **Arka planda çalışma:** Pencere kapatılınca uygulama sistem tepsisinde çalışmaya devam eder ve masaüstünü izler. Kurallar otomatikse yeni gelen dosyalara da uygular ve taşıdığında bildirim gösterir. İstenirse her yeni dosya için de bildirim açılabilir. İstenirse Windows açılınca arka planda başlar.
- **Tema:** ⋯ → Ayarlar'dan **Sistem** (Windows'u takip eder), **Açık** ya da **Koyu** seçilebilir.
- **Dil:** Türkçe ve İngilizce. Varsayılan olarak Windows dilini takip eder, ⋯ → Ayarlar → Dil'den değiştirilebilir. Önerilen klasör adları (Resimler / Images…) da dile göre gelir; dil değişince mevcut kurallar çalışmaya devam eder.
- **İlk açılış rehberi:** İlk açılışta 5 adımlık kısa bir tanıtım gösterir; ⋯ menüsünden tekrar açılabilir.
- **Güvenli taşıma:** Hiçbir dosyanın üzerine yazılmaz. Aynı isimde dosya varsa `dosya (2).pdf` olarak kaydedilir. Taşımadan önce özet gösterilir.
- **Seçmeli geri alma:** Son 50 işlem saklanır. İstediğin işlemi ya da bir işlemin içindeki tek bir klasörü geri alabilirsin. Var olan klasörlere eklenen dosyalar geri alınınca klasör ve içindeki eski dosyalar yerinde kalır.
- **Otomatik güncelleme:** Uygulama açılışta ve 6 saatte bir GitHub Releases'e bakar; yeni sürümü arka planda indirir ve bildirim gösterir.
- **OneDrive uyumlu:** Eşitleme sırasında kilitlenen klasörler için silme tekrar denenir.
- **Simgeler hep güncel:** Bazı bilgisayarlarda Windows Gezgini, başka programların masaüstüne kaydettiği dosyaları göstermiyor (dosya klasörde var, masaüstünde yok; F5 de çözmüyor). Uygulama arka planda masaüstüne eklenen ve masaüstünden taşınan her öğeyi Windows'a tek tek bildirir, böylece yeni dosyalar hemen görünür ve taşınanların simgesi geride kalmaz. Uygulama kapalıyken gelen dosyalar da bir sonraki açılışta fark edilip bildirilir. Bunların çalışması için uygulamanın açık olması gerekir; ilk açılışta Windows ile birlikte başlamak isteyip istemediğini sorar.

## Kurulum

### Hazır kurulum dosyası

[Releases](../../releases) sayfasından `Masaustu-Duzenleyici-Setup-x.x.x.exe` dosyasını indirip çalıştır. 1.3.4 ve sonrası **kendini otomatik günceller**: yeni sürüm arka planda iner, uygulamadan çıkınca kurulur (tepsi menüsünden hemen de kurulabilir).

Uygulama imzalı olmadığı için Windows SmartScreen uyarı verebilir. **Ek bilgi** → **Yine de çalıştır** ile devam edebilirsin.

### Kaynak koddan çalıştırma

[Node.js](https://nodejs.org) (LTS) gerekir.

```bash
git clone <bu deponun adresi>
cd masaustu-duzenleyici
npm install
npm start
```

npm Electron'un kurulum betiğini onay istediği için çalıştırmadıysa:

```bash
npm install-scripts approve electron
npm rebuild electron
```

### Kurulum dosyası oluşturma

```bash
npm run dist
```

`dist/` klasöründe `Masaustu-Duzenleyici-Setup-x.x.x.exe`, `latest.yml` ve `.blockmap` dosyaları oluşur. Otomatik güncellemenin çalışması için GitHub'da `vX.Y.Z` etiketli release'e bu **üç dosyanın üçü de** yüklenmelidir. Simge, GitHub'dan ek araç indirmeden `rcedit` ile .exe'ye yazılır.

## Nasıl çalışır

Gruplama sırası şöyledir:

1. Dosya adları anlamlı kelimelere ayrılır, gürültü ekleri atılır.
2. Temizlenmiş adı aynı olan dosyalar gruplanır. Kalanlar ilk kelimelerine göre ikinci kez denenir (`Fatura Ocak`, `Fatura Şubat` → **Fatura**).
3. İsim grupları ayrıca türlerine göre bölünür (**Tür + isim**).
4. Her türün bütün dosyaları ayrı bir tür grubunda toplanır.
5. Alt klasörler taranır ve içlerindeki dosyaların baskın kelimesi ve türüne göre bir profil çıkarılır. Dışarıdaki dosyalar bu profillerle karşılaştırılır.

Aynı dosya birden fazla grupta görünebilir. Birden çok grup seçilirse dosya **ilk tiklenen** gruba gider, diğer kartlarda yanında `→ klasör adı` yazar.

`desktop.ini`, gizli dosyalar ve `package.json` ya da `node_modules` içeren proje klasörleri dikkate alınmaz.

## Proje yapısı

| Dosya | Görevi |
|---|---|
| `main.js` | Electron ana süreci, pencere ve IPC kanalları |
| `preload.js` | Arayüze açılan güvenli fonksiyonlar (`contextIsolation`) |
| `fileops.js` | Tarama, taşıma, işlem geçmişi ve geri alma |
| `desktop-arrange.js` | Masaüstü simgelerini Explorer'ın görünümü (IFolderView2) üzerinden sıralama |
| `grouping.js` | Gruplama ve var olan klasörlerle eşleştirme |
| `renderer.js`, `index.html`, `styles.css` | Arayüz, sürükle-bırak, geçmiş penceresi |
| `build/` | Simge dosyaları ve paketleme sonrası simgeyi .exe'ye yazan betik |

## Teknolojiler

- [Electron](https://www.electronjs.org/) ve Node.js `fs/promises`
- Saf HTML, CSS ve JavaScript (çerçeve kullanılmadı)
- [electron-builder](https://www.electron.build/) (NSIS kurulum dosyası), [electron-updater](https://www.electron.build/auto-update) (otomatik güncelleme) ve [rcedit](https://github.com/electron/rcedit)

## Bilinen sınırlar

- Sadece Windows'ta test edildi.
- Alt klasörlerin yalnızca ilk seviyesine bakılır.
- İsim benzerliği kurala dayalıdır. Kelime sırası farklı ya da yazım hatalı adlar eşleşmeyebilir.
- O an açık olan dosyalar (ör. Word'de açık bir belge) taşınamaz. Uygulama bunları listeler.
- Ortak masaüstündeki (`C:\Users\Public\Desktop`) kısayollar listelenmez.

## Lisans

[MIT](LICENSE) © 2026 Metehan Dağhan
