# Sándor Mihály | Masszázs

Magyar nyelvű kampányoldal, tizenegy önálló technikaoldallal. A kész, statikusan hosztolható webhely a `dist/` könyvtárban található. A lapok szövege, képei és navigációja JavaScript nélkül elérhetők.

## Helyi előnézet

```sh
node scripts/build.mjs
python3 -m http.server 8785 --bind 127.0.0.1 --directory dist
```

Az előnézet a [http://127.0.0.1:8785/](http://127.0.0.1:8785/) címen nyílik meg.

## Közzététel Netlify-on

A Git-tároló importálásakor a Netlify a gyökérkönyvtárban lévő [netlify.toml](netlify.toml) alapján futtatja a `node scripts/build.mjs` parancsot, és a `dist/` könyvtárat teszi közzé. A kanonikus URL-ekhez, az oldaltérképhez és a megosztási képekhez a Netlify a webhely elsődleges domainjét adja át. A domain módosítása után futtasson új buildet.

## Kampányadatok

A [site.config.mjs](site.config.mjs) tartalmazza a nyilvános telefonszámot, a települést, a címet és a végleges éles URL eredetét. Tatabánya megjelenik a főoldal keresési címében és leírásában, valamint a szolgáltatások strukturált adataiban. A telefonszámot nemzetközi formátumban kell megadni, országkóddal. A mező kitöltése után az időpontgombok telefonhívást indítanak. A pontos cím megadásával a helyi vállalkozás strukturált adatai is megjelennek. A frissítéshez futtassa újra a fenti buildparancsot.

Az éles HTTPS-cím alapján készül a kanonikus URL, a képeket is felsoroló XML-oldaltérkép, a robots.txt oldaltérkép-hivatkozása, a Facebookhoz használt Open Graph és az X-kártya. Minden aloldal egyedi keresési leírást és megosztási képet kap. A címet a nyilvános kampány URL-jéhez kell igazítani. Nyilvános közzététel után az oldaltérkép a Google Search Console-ban adható meg.

A technikák szövege és szakmai forrásai a [scripts/services.mjs](scripts/services.mjs) fájlban szerkeszthetők. A Sport D Scanner és az NLS leírása a készülékek gyártójának és típusának megerősítése után pontosítható.

## Képek

A [dist/media](dist/media) mappában vannak a webre tömörített WebP-illusztrációk és az 1200 × 630 képpontos megosztási JPEG-ek. A képek a beépített ImageGen eszközzel készültek, meleg irányfénnyel, olívazöld és grafitszürke tónusokkal, felirat és márkajelzés nélkül.

- `hero` — közeli, oldalról fényképezett vállmasszázs, a fekvő vendéggel, sötét törölközővel és az arcon kívülre komponált masszőrrel.
- `gyogymasszazs` — fekvő vendég váll- és felkarmasszázsa oldalnézetből, visszafogott stúdiófényben, sötét olívazöld takarással. A kép az ImageGen beépített eszközével készült.
- `svedmasszazs`, `sportmasszazs`, `izuleti-kimozgatas`, `kopolyozes` — négy önálló fotórészlet kézi vállmasszázsról, lábszármasszázsról, megtámasztott alkarról és száraz köpölyökről.
- `gepi-masszazsagy`, `tens`, `ems`, `nls-technologia` — négy önálló fotórészlet egy általános gépi ágyról, elektródás vezérlőről, combra helyezett elektródákról és egy elmosódott eszközös munkafelületről.
- `studio` — üres, meleg fényű szoba, sötét masszázságy és letisztult berendezés.
- `lagy-csontkovacsolas`, `sport-d-scanner` — két külön fotórészlet kézzel megtámasztott csuklóról és zárt eszköztokot ábrázoló munkafelületről.
