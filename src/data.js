// Fares: standard car, metered, upper-limit rate. One line per fare area:
// id | first km | first yen | metres per step | yen per step | seconds per step at 10 km/h or less (0 = not published where we looked, estimated from the distance step) | source | prefecture | city names en;ja;ko
// GO = https://go.goinc.jp/search/<prefecture>. Checked 26 Dec 2026. Municipalities are assigned to areas in geo/build_geo.js.
const FARES = `
hk_sapporo|1.05|600|272|100|100|https://wwwtb.mlit.go.jp/hokkaido/content/000362037.pdf|hokkaido|Sapporo, Otaru;札幌・小樽;삿포로·오타루
hk_chitose|1.4|740|293|100|105|https://wwwtb.mlit.go.jp/hokkaido/content/000362037.pdf|hokkaido|Chitose, Niseko;千歳・ニセコ;지토세·니세코
hk_asahikawa|1.31|750|281|100|105|https://wwwtb.mlit.go.jp/hokkaido/content/000362037.pdf|hokkaido|Asahikawa, Furano;旭川・富良野;아사히카와·후라노
hk_hakodate|1.35|700|267|100|100|https://wwwtb.mlit.go.jp/hokkaido/content/000362037.pdf|hokkaido|Hakodate;函館;하코다테
hk_hakodateb|1.4|700|276|100|100|https://wwwtb.mlit.go.jp/hokkaido/content/000362037.pdf|hokkaido|Around Hakodate;函館周辺;하코다테 주변
hk_muroran|1.3|700|275|100|100|https://wwwtb.mlit.go.jp/hokkaido/content/000362037.pdf|hokkaido|Noboribetsu, Tomakomai;登別・苫小牧;노보리베쓰·도마코마이
hk_kushiro|1.4|800|259|100|95|https://wwwtb.mlit.go.jp/hokkaido/content/000362037.pdf|hokkaido|Kushiro, Nemuro;釧路・根室;구시로·네무로
hk_obihiro|1.4|760|226|80|85|https://wwwtb.mlit.go.jp/hokkaido/content/000362037.pdf|hokkaido|Obihiro;帯広;오비히로
hk_kitami|1.4|750|293|100|105|https://wwwtb.mlit.go.jp/hokkaido/content/000362037.pdf|hokkaido|Kitami, Abashiri;北見・網走;기타미·아바시리
aomori|0.9|700|244|100|90|https://narichotaxi.co.jp/lifetaxi/fares/|aomori|
iwate|1|700|266|100|0|GO|iwate|
sendai|1.3|700|275|100|0|GO|miyagi|Sendai;仙台;센다이
miyagi|1.2|800|254|100|0|GO|miyagi|Outside Sendai;仙台以外;센다이 외
akita|1|600|206|100|75|https://wwwtb.mlit.go.jp/tohoku/at/docs/20260427press.pdf|akita|
yamagata|1.2|700|240|100|90|https://wwwtb.mlit.go.jp/tohoku/yg/press/yg-press_20260219_ys.pdf|yamagata|
fukushima|1|700|260|100|0|GO|fukushima|
ibaraki|1|500|231|100|0|GO|ibaraki|
tochigi|0.9|500|221|100|0|GO|tochigi|
gunma|1.237|600|239|100|0|GO|gunma|Maebashi, Takasaki;前橋・高崎;마에바시·다카사키
gunma_n|1.1|600|189|100|0|GO|gunma|Kusatsu, Shibukawa;草津・渋川;구사쓰·시부카와
saitama|1.027|500|213|100|0|GO|saitama|Saitama City, Kawagoe;さいたま・川越;사이타마시·가와고에
saitama_n|0.941|500|233|100|0|GO|saitama|Kumagaya, Chichibu;熊谷・秩父;구마가야·지치부
chiba|1.06|500|221|100|80|https://www.taxi-chiba.jp/taxi-fare/|chiba|
tokyo|1|500|232|100|85|https://www.daiwaj.com/sites/default/files/imce/2026-04/20260416_3.pdf|tokyo|23 wards, Musashino, Mitaka;23区・武蔵野・三鷹;23구·무사시노·미타카
tama|1|500|211|100|0|GO|tokyo|Tama;多摩;다마
tokyo_i|2|790|214|80|0|GO|tokyo|Islands;島しょ;섬 지역
yokohama|1|500|214|100|80|https://greencab.co.jp/20260316_fare_revision/|kanagawa|Yokohama, Kawasaki;横浜・川崎;요코하마·가와사키
shonan|1|500|223|100|0|GO|kanagawa|Kamakura, Sagamihara;鎌倉・相模原;가마쿠라·사가미하라
hakone|1.1|600|209|100|0|GO|kanagawa|Odawara, Hakone;小田原・箱根;오다와라·하코네
niigata|1.01|700|274|100|0|GO|niigata|Niigata City;新潟市;니가타시
niigata_o|1.08|700|226|100|85|https://www.okesa-taxi.jp/services/taxi_fare/|niigata|Outside Niigata City;新潟市以外;니가타시 외
toyama|0.93|600|195|100|70|https://wwwtb.mlit.go.jp/hokushin/content/000375539.pdf|toyama|
ishikawa|1.22|700|226|100|0|GO|ishikawa|
fukui|1.06|650|233|100|0|GO|fukui|
yamanashi|1.1|600|231|100|0|GO|yamanashi|Kofu;甲府;고후
fuji|1.2|600|229|100|0|GO|yamanashi|Mt. Fuji, Kawaguchiko;富士山・河口湖;후지산·가와구치코
nagano|1.06|700|200|100|75|https://www.alpico.co.jp/taxi/farelist/|nagano|
gifu|1.03|660|227|100|0|GO|gifu|Gifu City, Tajimi;岐阜市・多治見;기후시·다지미
takayama|1.03|650|203|100|0|GO|gifu|Takayama, Shirakawa-go;高山・白川郷;다카야마·시라카와고
shizuoka|1.17|700|285|100|0|GO|shizuoka|Shizuoka, Hamamatsu;静岡・浜松;시즈오카·하마마쓰
izu|1.15|700|248|100|0|GO|shizuoka|Atami, Izu;熱海・伊豆;아타미·이즈
nagoya|0.91|500|232|100|85|https://wwwtb.mlit.go.jp/chubu/press/pdf/jikou2025091101.pdf|aichi|Nagoya;名古屋;나고야
aichi|1.05|650|228|100|0|GO|aichi|Outside Nagoya, Centrair;名古屋以外・中部空港;나고야 외·주부공항
mie|1.18|700|231|100|0|GO|mie|
shiga|0.9|500|218|100|0|GO|shiga|
kyoto|0.9|500|255|100|95|https://www.yasakataxi.jp/news/upload/265-0.pdf|kyoto|Kyoto City, Uji;京都市・宇治;교토시·우지
kyoto_n|1.2|600|210|100|0|GO|kyoto|Amanohashidate, Maizuru;天橋立・舞鶴;아마노하시다테·마이즈루
osaka|1.2|600|231|100|85|https://www.osakataxi.or.jp/fare/|osaka|
kobe|1.3|700|225|100|85|http://www.shintetsu.co.jp/taxi/images/fare2025.pdf|hyogo|Kobe, Nishinomiya;神戸・西宮;고베·니시노미야
hyogo|1.2|700|225|100|0|GO|hyogo|Himeji, Kinosaki;姫路・城崎;히메지·기노사키
nara|1.3|750|246|100|0|GO|nara|
wakayama|1.2|650|250|100|0|GO|wakayama|
tottori|1.45|800|275|100|0|https://kaigotaxi-kochi.com/pref-tottori.html|tottori|
shimane|1.31|800|229|100|0|GO|shimane|
okayama|1.1|700|250|100|0|GO|okayama|
hiroshima|1.45|800|300|100|110|https://wwwtb.mlit.go.jp/chugoku/content/000361364.pdf|hiroshima|Hiroshima City;広島市;히로시마시
hiroshima_o|1.42|800|288|100|0|GO|hiroshima|Miyajima, Fukuyama;宮島・福山;미야지마·후쿠야마
yamaguchi|1.42|800|275|100|0|GO|yamaguchi|
tokushima|1.5|750|310|100|0|GO|tokushima|
kagawa|1.5|800|275|100|0|GO|kagawa|Takamatsu, Kotohira;高松・琴平;다카마쓰·고토히라
naoshima|1.5|650|257|100|0|GO|kagawa|Naoshima;直島;나오시마
ehime|1|600|315|100|0|GO|ehime|
kochi|1|650|298|100|0|GO|kochi|
fukuoka|1.1|600|287|100|105|https://wwwtb.mlit.go.jp/kyushu/content/000374925.pdf|fukuoka|Fukuoka City, Dazaifu;福岡市・太宰府;후쿠오카시·다자이후
kitakyushu|1.6|860|253|80|95|https://wwwtb.mlit.go.jp/kyushu/content/000352856.pdf|fukuoka|Kitakyushu;北九州;기타큐슈
fukuoka_o|1.5|780|255|80|0|GO|fukuoka|Kurume, Yanagawa;久留米・柳川;구루메·야나가와
saga|1.5|900|276|100|0|GO|saga|
nagasaki|1|770|263|100|0|GO|nagasaki|
kumamoto|1.2|700|312|100|0|GO|kumamoto|
oita|1|650|299|100|0|GO|oita|
miyazaki|1|600|285|100|0|GO|miyazaki|
kagoshima|1.3|770|145|50|0|GO|kagoshima|Mainland, Yakushima;本土・屋久島;본토·야쿠시마
amami|1.3|600|370|100|135|https://nisikawa.net/n-1taxi/ooshima.html|kagoshima|Amami;奄美;아마미
okinawa|1.65|650|350|100|140|https://newmo-taxi.jp/yuikaji/price/|okinawa|Main island;沖縄本島;본섬
yaeyama|1.136|500|463|100|170|https://ishigakijima-rentacar.com/ishigaki-taxi-fare/|okinawa|Ishigaki, Miyako;石垣・宮古;이시가키·미야코
`.trim().split('\n');
// Prefecture names: en|zh-Hans|zh-Hant|ko|ja
const PREFS = Object.fromEntries(`Hokkaido|北海道|北海道|홋카이도|北海道
Aomori|青森|青森|아오모리|青森
Iwate|岩手|岩手|이와테|岩手
Miyagi|宫城|宮城|미야기|宮城
Akita|秋田|秋田|아키타|秋田
Yamagata|山形|山形|야마가타|山形
Fukushima|福岛|福島|후쿠시마|福島
Ibaraki|茨城|茨城|이바라키|茨城
Tochigi|栃木（日光）|栃木（日光）|도치기 (닛코)|栃木（日光）
Gunma|群马|群馬|군마|群馬
Saitama|埼玉|埼玉|사이타마|埼玉
Chiba|千叶|千葉|지바|千葉
Tokyo|东京|東京|도쿄|東京
Kanagawa|神奈川|神奈川|가나가와|神奈川
Niigata|新潟|新潟|니가타|新潟
Toyama|富山|富山|도야마|富山
Ishikawa|石川（金泽）|石川（金澤）|이시카와 (가나자와)|石川（金沢）
Fukui|福井|福井|후쿠이|福井
Yamanashi|山梨|山梨|야마나시|山梨
Nagano|长野|長野|나가노|長野
Gifu|岐阜|岐阜|기후|岐阜
Shizuoka|静冈|靜岡|시즈오카|静岡
Aichi|爱知|愛知|아이치|愛知
Mie|三重|三重|미에|三重
Shiga|滋贺|滋賀|시가|滋賀
Kyoto|京都|京都|교토|京都
Osaka|大阪|大阪|오사카|大阪
Hyogo|兵库|兵庫|효고|兵庫
Nara|奈良|奈良|나라|奈良
Wakayama|和歌山|和歌山|와카야마|和歌山
Tottori|鸟取|鳥取|돗토리|鳥取
Shimane|岛根|島根|시마네|島根
Okayama|冈山|岡山|오카야마|岡山
Hiroshima|广岛|廣島|히로시마|広島
Yamaguchi|山口|山口|야마구치|山口
Tokushima|德岛|德島|도쿠시마|徳島
Kagawa|香川|香川|가가와|香川
Ehime|爱媛|愛媛|에히메|愛媛
Kochi|高知|高知|고치|高知
Fukuoka|福冈|福岡|후쿠오카|福岡
Saga|佐贺|佐賀|사가|佐賀
Nagasaki|长崎|長崎|나가사키|長崎
Kumamoto|熊本|熊本|구마모토|熊本
Oita|大分|大分|오이타|大分
Miyazaki|宫崎|宮崎|미야자키|宮崎
Kagoshima|鹿儿岛|鹿兒島|가고시마|鹿児島
Okinawa|冲绳|沖繩|오키나와|沖縄`.split('\n').map(l=>{const n=l.split('|');return[n[0].toLowerCase(),n]}));
const AREAS = {};
for(const l of FARES){
  const[id,km0,y0,inc,step,sec,src,pref,c]=l.split('|'),p=PREFS[pref],[en,ja,ko]=c.split(';');
  AREAS[id]={n:p.map((x,i)=>c?`${x}: ${i===0?en:i===3?ko:ja}`:x),base:[+km0,+y0],inc:+inc,step:+step,sec:+sec||Math.round(inc*.36/5)*5,estSec:!+sec,src:src==='GO'?'https://go.goinc.jp/search/'+pref:src};
}
AREAS.kyoto.long=AREAS.osaka.long=9000;
// All-day winter surcharge of 20% [first day, last day as month*100+day]. Not added on top of the night surcharge.
AREAS.hk_sapporo.winter=[1210,326]; // https://www.sk-taxi.or.jp/news/news-2715/
AREAS.aomori.winter=[1201,229]; // https://narichotaxi.co.jp/lifetaxi/fares/
// Airport flat fares [Haneda day, Haneda night, Narita day, Narita night], km taxi group, from 20 Apr 2026. 0 = none.
const FLAT_SRC='https://www.km-group.co.jp/press/topics/2026/5292/';
const FLAT = {
  Chiyoda:['千代田',7600,9000,26000,30000],Chuo:['中央',0,0,26000,30000],Minato:['港',0,0,28000,33000],Daiba:['台場',0,0,21000,25000],
  Shinjuku:['新宿',9000,10700,28000,33000],Bunkyo:['文京',9300,10900,26000,30000],Taito:['台東',9100,10800,26000,30000],Sumida:['墨田',9100,10700,21000,25000],
  Koto:['江東',0,0,21000,25000],Shinagawa:['品川',0,0,28000,33000],Meguro:['目黒',0,0,28000,33000],Ota:['大田',0,0,28000,33000],
  Setagaya:['世田谷',8900,10400,30000,36000],Shibuya:['渋谷',8500,10000,28000,33000],Nakano:['中野',9900,11700,30000,36000],Suginami:['杉並',10800,12600,30000,36000],
  Toshima:['豊島',11200,13200,28000,33000],Kita:['北',11000,13000,28000,33000],Arakawa:['荒川',10400,12200,26000,30000],Itabashi:['板橋',12300,14500,30000,36000],
  Nerima:['練馬',12800,15100,30000,36000],Adachi:['足立',11100,13100,26000,30000],Katsushika:['葛飾',11300,13400,21000,25000],Edogawa:['江戸川',9000,10500,21000,25000]
};
// id | lat | lon | Tokyo ward | en | zh-Hans | zh-Hant | ko | ja
const PLACES = `
hnd|35.5450|139.7690|HND|Haneda Airport (Terminal 3)|羽田机场（3号航站楼）|羽田機場（第3航廈）|하네다공항 (제3터미널)|羽田空港 第3ターミナル
nrt|35.7650|140.3860|NRT|Narita Airport (Terminal 1)|成田机场（1号航站楼）|成田機場（第1航廈）|나리타공항 (제1터미널)|成田空港 第1ターミナル
tokyo|35.6812|139.7671|Chiyoda|Tokyo Station|东京站|東京車站|도쿄역|東京駅
ginza|35.6717|139.7650|Chuo|Ginza|银座|銀座|긴자|銀座四丁目交差点
tsukiji|35.6655|139.7707|Chuo|Tsukiji Outer Market|筑地场外市场|築地場外市場|츠키지 장외시장|築地場外市場
shinjuku|35.6896|139.7006|Shinjuku|Shinjuku Station|新宿站|新宿車站|신주쿠역|新宿駅
shibuya|35.6580|139.7016|Shibuya|Shibuya Station|涩谷站|澀谷車站|시부야역|渋谷駅
harajuku|35.6764|139.6993|Shibuya|Meiji Shrine, Harajuku|明治神宫（原宿）|明治神宮（原宿）|메이지 신궁 (하라주쿠)|明治神宮（原宿口）
asakusa|35.7119|139.7966|Taito|Senso-ji Temple, Asakusa|浅草寺|淺草寺|센소지 (아사쿠사)|浅草 雷門
ueno|35.7138|139.7770|Taito|Ueno Station|上野站|上野車站|우에노역|上野駅
akihabara|35.6984|139.7731|Chiyoda|Akihabara Station|秋叶原站|秋葉原車站|아키하바라역|秋葉原駅
ikebukuro|35.7295|139.7109|Toshima|Ikebukuro Station|池袋站|池袋車站|이케부쿠로역|池袋駅
roppongi|35.6605|139.7292|Minato|Roppongi Hills|六本木新城|六本木新城|롯폰기 힐스|六本木ヒルズ
tower|35.6586|139.7454|Minato|Tokyo Tower|东京塔|東京鐵塔|도쿄타워|東京タワー
skytree|35.7101|139.8107|Sumida|Tokyo Skytree|东京晴空塔|東京晴空塔|도쿄 스카이트리|東京スカイツリー
shinagawa|35.6285|139.7388|Minato|Shinagawa Station|品川站|品川車站|시나가와역|品川駅
odaiba|35.6275|139.7757|Daiba|Odaiba|台场|台場|오다이바|お台場海浜公園
toyosu|35.6491|139.7898|Koto|teamLab Planets, Toyosu|teamLab Planets（丰洲）|teamLab Planets（豐洲）|팀랩 플래닛 (도요스)|チームラボプラネッツ TOKYO（豊洲）
disney|35.6329|139.8804||Tokyo Disneyland|东京迪士尼乐园|東京迪士尼樂園|도쿄 디즈니랜드|東京ディズニーランド
yokohama|35.4658|139.6223||Yokohama Station|横滨站|橫濱車站|요코하마역|横浜駅
minatomirai|35.4546|139.6313||Minato Mirai|港未来21|港未來21|미나토미라이|みなとみらい駅
chinatown|35.4437|139.6460||Yokohama Chinatown|横滨中华街|橫濱中華街|요코하마 차이나타운|横浜中華街
kyoto|34.9858|135.7588||Kyoto Station|京都站|京都車站|교토역|京都駅
kiyomizu|34.9949|135.7806||Kiyomizu-dera Temple|清水寺|清水寺|기요미즈데라|清水寺
gion|35.0037|135.7751||Gion|祇园|祇園|기온|祇園四条
kinkakuji|35.0394|135.7292||Kinkaku-ji (Golden Pavilion)|金阁寺|金閣寺|금각사|金閣寺
ginkakuji|35.0270|135.7960||Ginkaku-ji (Silver Pavilion)|银阁寺|銀閣寺|은각사|銀閣寺
fushimi|34.9671|135.7727||Fushimi Inari Shrine|伏见稻荷大社|伏見稻荷大社|후시미 이나리 신사|伏見稲荷大社
arashiyama|35.0130|135.6778||Arashiyama|岚山|嵐山|아라시야마|嵐山 渡月橋
nijo|35.0142|135.7482||Nijo Castle|二条城|二條城|니조성|二条城
kix|34.4350|135.2440||Kansai Airport (KIX)|关西国际机场|關西國際機場|간사이국제공항|関西国際空港 第1ターミナル
umeda|34.7025|135.4959||Osaka Station, Umeda|大阪站（梅田）|大阪車站（梅田）|오사카역 (우메다)|大阪駅
shinosaka|34.7335|135.5003||Shin-Osaka Station|新大阪站|新大阪車站|신오사카역|新大阪駅
namba|34.6659|135.5010||Namba, Dotonbori|难波、道顿堀|難波、道頓堀|난바·도톤보리|なんば駅
osakacastle|34.6873|135.5262||Osaka Castle|大阪城|大阪城|오사카성|大阪城公園
usj|34.6654|135.4323||Universal Studios Japan|日本环球影城|日本環球影城|유니버설 스튜디오 재팬|ユニバーサル・スタジオ・ジャパン
tennoji|34.6466|135.5133||Tennoji Station|天王寺站|天王寺車站|덴노지역|天王寺駅
kaiyukan|34.6545|135.4289||Osaka Aquarium Kaiyukan|海游馆|海遊館|가이유칸 수족관|海遊館
itami|34.7911|135.4413||Osaka Itami Airport|大阪伊丹机场|大阪伊丹機場|오사카 이타미공항|大阪国際空港（伊丹空港）
sannomiya|34.6946|135.1955||Kobe Sannomiya Station|神户三宫站|神戶三宮車站|고베 산노미야역|神戸三宮駅
shinkobe|34.7065|135.1959||Shin-Kobe Station|新神户站|新神戶車站|신고베역|新神戸駅
harborland|34.6795|135.1840||Kobe Harborland|神户临海乐园|神戶臨海樂園|고베 하버랜드|神戸ハーバーランド umie
nara|34.6810|135.8280||Nara Park|奈良公园|奈良公園|나라공원|奈良公園
nagoya|35.1709|136.8815||Nagoya Station|名古屋站|名古屋車站|나고야역|名古屋駅
nagoyacastle|35.1847|136.8997||Nagoya Castle|名古屋城|名古屋城|나고야성|名古屋城
sakae|35.1709|136.9084||Sakae|荣|榮|사카에|栄駅
atsuta|35.1275|136.9087||Atsuta Shrine|热田神宫|熱田神宮|아쓰타 신궁|熱田神宮
centrair|34.8584|136.8124||Chubu Centrair Airport|中部国际机场|中部國際機場|주부국제공항|中部国際空港 セントレア
sapporo|43.0687|141.3508||Sapporo Station|札幌站|札幌車站|삿포로역|札幌駅
susukino|43.0555|141.3530||Susukino|薄野|薄野|스스키노|すすきの駅
shiroikoi|43.0887|141.2716||Shiroi Koibito Park|白色恋人公园|白色戀人公園|시로이 코이비토 파크|白い恋人パーク
otaru|43.1977|140.9936||Otaru Station|小樽站|小樽車站|오타루역|小樽駅
chitose|42.7873|141.6810||New Chitose Airport|新千岁机场|新千歲機場|신치토세공항|新千歳空港
hiroshima|34.3976|132.4754||Hiroshima Station|广岛站|廣島車站|히로시마역|広島駅
peace|34.3927|132.4524||Peace Memorial Park|和平纪念公园|和平紀念公園|평화기념공원|広島平和記念公園
miyajima|34.3118|132.3033||Miyajimaguchi (ferry to Miyajima)|宫岛口（宫岛渡轮）|宮島口（宮島渡輪）|미야지마구치 (페리)|宮島口桟橋
hakata|33.5898|130.4207||Hakata Station|博多站|博多車站|하카타역|博多駅
fukap|33.5970|130.4480||Fukuoka Airport|福冈机场|福岡機場|후쿠오카공항|福岡空港 国内線ターミナル
tenjin|33.5914|130.3989||Tenjin|天神|天神|텐진|天神駅
dazaifu|33.5215|130.5349||Dazaifu Tenmangu Shrine|太宰府天满宫|太宰府天滿宮|다자이후 텐만구|太宰府天満宮
naha|26.2064|127.6465||Naha Airport|那霸机场|那霸機場|나하공항|那覇空港
kokusai|26.2156|127.6853||Kokusai Street, Naha|国际通|國際通|국제거리 (나하)|国際通り
shuri|26.2170|127.7195||Shuri Castle|首里城|首里城|슈리성|首里城公園
american|26.3166|127.7570||American Village, Chatan|美国村（北谷）|美國村（北谷）|아메리칸 빌리지|北谷町 美浜アメリカンビレッジ
churaumi|26.6943|127.8780||Churaumi Aquarium|美丽海水族馆|美麗海水族館|추라우미 수족관|沖縄美ら海水族館
kamakura|35.3190|139.5505||Kamakura Station|镰仓站|鎌倉車站|가마쿠라역|鎌倉駅
hakone|35.2331|139.1035||Hakone-Yumoto Station|箱根汤本站|箱根湯本車站|하코네유모토역|箱根湯本駅
kawaguchiko|35.4983|138.7687||Kawaguchiko Station (Mt. Fuji)|河口湖站（富士山）|河口湖車站（富士山）|가와구치코역 (후지산)|河口湖駅
gotemba|35.3078|138.9640||Gotemba Premium Outlets|御殿场奥特莱斯|御殿場Outlets|고텐바 프리미엄 아울렛|御殿場プレミアム・アウトレット
atami|35.1038|139.0778||Atami Station|热海站|熱海車站|아타미역|熱海駅
nikko|36.7472|139.6190||Nikko Station|日光站|日光車站|닛코역|JR日光駅
kusatsu|36.6229|138.5966||Kusatsu Onsen|草津温泉|草津溫泉|구사쓰 온천|草津温泉 湯畑
karuizawa|36.3430|138.6351||Karuizawa Station|轻井泽站|輕井澤車站|가루이자와역|軽井沢駅
naganosta|36.6433|138.1887||Nagano Station|长野站|長野車站|나가노역|長野駅
matsumoto|36.2308|137.9644||Matsumoto Station|松本站|松本車站|마쓰모토역|松本駅
takayama|36.1411|137.2513||Takayama Station|高山站|高山車站|다카야마역|高山駅
shirakawago|36.2578|136.9063||Shirakawa-go|白川乡|白川鄉|시라카와고|白川郷
kanazawa|36.5780|136.6480||Kanazawa Station|金泽站|金澤車站|가나자와역|金沢駅
kenrokuen|36.5621|136.6625||Kenroku-en Garden|兼六园|兼六園|겐로쿠엔|兼六園
sendai|38.2602|140.8824||Sendai Station|仙台站|仙台車站|센다이역|仙台駅
matsushima|38.3700|141.0610||Matsushima|松岛|松島|마쓰시마|松島海岸駅
aomoristn|40.8290|140.7340||Aomori Station|青森站|青森車站|아오모리역|青森駅
morioka|39.7016|141.1363||Morioka Station|盛冈站|盛岡車站|모리오카역|盛岡駅
hakodate|41.7737|140.7264||Hakodate Station|函馆站|函館車站|하코다테역|函館駅
niseko|42.8618|140.6985||Niseko Hirafu|二世古比罗夫|二世古比羅夫|니세코 히라후|ニセコひらふ
furano|43.3469|142.3911||Furano Station|富良野站|富良野車站|후라노역|富良野駅
asahikawa|43.7629|142.3583||Asahikawa Station|旭川站|旭川車站|아사히카와역|旭川駅
ise|34.4550|136.7258||Ise Grand Shrine (Naiku)|伊势神宫（内宫）|伊勢神宮（內宮）|이세 신궁 (내궁)|伊勢神宮 内宮
himeji|34.8394|134.6939||Himeji Castle|姬路城|姬路城|히메지성|姫路城
koyasan|34.2130|135.5860||Koyasan|高野山|高野山|고야산|高野山 金剛峯寺
okayama|34.6664|133.9177||Okayama Station|冈山站|岡山車站|오카야마역|岡山駅
kurashiki|34.5960|133.7717||Kurashiki Bikan Quarter|仓敷美观地区|倉敷美觀地區|구라시키 미관지구|倉敷美観地区
sakyu|35.5421|134.2283||Tottori Sand Dunes|鸟取砂丘|鳥取砂丘|돗토리 사구|鳥取砂丘
izumo|35.3996|132.6855||Izumo Taisha Shrine|出云大社|出雲大社|이즈모 대사|出雲大社
takamatsu|34.3506|134.0469||Takamatsu Station|高松站|高松車站|다카마쓰역|高松駅
dogo|33.8520|132.7864||Dogo Onsen, Matsuyama|道后温泉（松山）|道後溫泉（松山）|도고 온천 (마쓰야마)|道後温泉本館
kokura|33.8866|130.8826||Kokura Station, Kitakyushu|小仓站（北九州）|小倉車站（北九州）|고쿠라역 (기타큐슈)|小倉駅
nagasaki|32.7523|129.8707||Nagasaki Station|长崎站|長崎車站|나가사키역|長崎駅
kumamoto|32.7898|130.6886||Kumamoto Station|熊本站|熊本車站|구마모토역|熊本駅
beppu|33.2795|131.5003||Beppu Station|别府站|別府車站|벳푸역|別府駅
yufuin|33.2627|131.3553||Yufuin Station|由布院站|由布院車站|유후인역|由布院駅
miyazakistn|31.9157|131.4320||Miyazaki Station|宫崎站|宮崎車站|미야자키역|宮崎駅
kagoshimac|31.5838|130.5413||Kagoshima-Chuo Station|鹿儿岛中央站|鹿兒島中央車站|가고시마추오역|鹿児島中央駅
ishigaki|24.3964|124.2450||Ishigaki Airport|石垣机场|石垣機場|이시가키공항|新石垣空港
miyako|24.7828|125.2950||Miyako Airport|宫古机场|宮古機場|미야코공항|宮古空港
`.trim().split('\n').map(l=>{const[id,lat,lon,ward,...n]=l.split('|');return{id,lat:+lat,lon:+lon,ward,n}});
