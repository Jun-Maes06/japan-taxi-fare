// Fares: standard car, metered. base[km, yen], inc = metres per ¥100, sec = seconds per ¥100 at 10 km/h or less.
// Checked 25 Dec 2026. Update here when an area revises its fares.
const AREAS = {
  tokyo:{n:['Tokyo (23 wards)','东京23区','東京23區','도쿄 23구','東京23区'],base:[1.0,500],inc:232,sec:85,from:'2026-04-20',src:'https://www.daiwaj.com/sites/default/files/imce/2026-04/20260416_3.pdf'},
  chiba:{n:['Chiba, Narita, Disney','千叶、成田、迪士尼','千葉、成田、迪士尼','지바·나리타·디즈니','千葉・成田・ディズニー'],base:[1.06,500],inc:221,sec:80,from:'2026-03-16',src:'https://www.taxi-chiba.jp/taxi-fare/'},
  yokohama:{n:['Yokohama, Kawasaki','横滨、川崎','橫濱、川崎','요코하마·가와사키','横浜・川崎'],base:[1.0,500],inc:214,sec:80,from:'2026-03-16',src:'https://greencab.co.jp/20260316_fare_revision/'},
  kyoto:{n:['Kyoto','京都','京都','교토','京都'],base:[0.9,500],inc:255,sec:95,long:9000,from:'2025-08-06',src:'https://www.yasakataxi.jp/news/upload/265-0.pdf'},
  osaka:{n:['Osaka','大阪','大阪','오사카','大阪'],base:[1.2,600],inc:231,sec:85,long:9000,from:'2025-11-05',src:'https://www.osakataxi.or.jp/fare/'},
  kobe:{n:['Kobe','神户','神戶','고베','神戸'],base:[1.3,700],inc:225,sec:85,from:'2025-11-27',src:'http://www.shintetsu.co.jp/taxi/images/fare2025.pdf'},
  nagoya:{n:['Nagoya','名古屋','名古屋','나고야','名古屋'],base:[0.91,500],inc:232,sec:85,from:'2025-10-14',src:'https://wwwtb.mlit.go.jp/chubu/press/pdf/jikou2025091101.pdf'},
  sapporo:{n:['Sapporo, Otaru','札幌、小樽','札幌、小樽','삿포로·오타루','札幌・小樽'],base:[1.05,600],inc:272,sec:100,winter:true,from:'2025-12-17',src:'https://wwwtb.mlit.go.jp/hokkaido/content/000362131.pdf'},
  hiroshima:{n:['Hiroshima','广岛','廣島','히로시마','広島'],base:[1.45,800],inc:300,sec:110,from:'2025-12-05',src:'https://wwwtb.mlit.go.jp/chugoku/content/000361364.pdf'},
  fukuoka:{n:['Fukuoka','福冈','福岡','후쿠오카','福岡'],base:[1.1,600],inc:287,sec:105,from:'2026-07-01',src:'https://wwwtb.mlit.go.jp/kyushu/content/000374925.pdf'},
  okinawa:{n:['Okinawa main island','冲绳本岛','沖繩本島','오키나와 본섬','沖縄本島'],base:[1.65,650],inc:350,sec:140,from:'2026-08-24',src:'https://newmo-taxi.jp/yuikaji/price/'}
};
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
// id | area ('-' = destination only) | lat | lon | Tokyo ward | en | zh-Hans | zh-Hant | ko | ja
const PLACES = `
hnd|tokyo|35.5450|139.7690|HND|Haneda Airport (Terminal 3)|羽田机场（3号航站楼）|羽田機場（第3航廈）|하네다공항 (제3터미널)|羽田空港 第3ターミナル
nrt|chiba|35.7650|140.3860|NRT|Narita Airport (Terminal 1)|成田机场（1号航站楼）|成田機場（第1航廈）|나리타공항 (제1터미널)|成田空港 第1ターミナル
tokyo|tokyo|35.6812|139.7671|Chiyoda|Tokyo Station|东京站|東京車站|도쿄역|東京駅
ginza|tokyo|35.6717|139.7650|Chuo|Ginza|银座|銀座|긴자|銀座四丁目交差点
tsukiji|tokyo|35.6655|139.7707|Chuo|Tsukiji Outer Market|筑地场外市场|築地場外市場|츠키지 장외시장|築地場外市場
shinjuku|tokyo|35.6896|139.7006|Shinjuku|Shinjuku Station|新宿站|新宿車站|신주쿠역|新宿駅
shibuya|tokyo|35.6580|139.7016|Shibuya|Shibuya Station|涩谷站|澀谷車站|시부야역|渋谷駅
harajuku|tokyo|35.6764|139.6993|Shibuya|Meiji Shrine, Harajuku|明治神宫（原宿）|明治神宮（原宿）|메이지 신궁 (하라주쿠)|明治神宮（原宿口）
asakusa|tokyo|35.7119|139.7966|Taito|Senso-ji Temple, Asakusa|浅草寺|淺草寺|센소지 (아사쿠사)|浅草 雷門
ueno|tokyo|35.7138|139.7770|Taito|Ueno Station|上野站|上野車站|우에노역|上野駅
akihabara|tokyo|35.6984|139.7731|Chiyoda|Akihabara Station|秋叶原站|秋葉原車站|아키하바라역|秋葉原駅
ikebukuro|tokyo|35.7295|139.7109|Toshima|Ikebukuro Station|池袋站|池袋車站|이케부쿠로역|池袋駅
roppongi|tokyo|35.6605|139.7292|Minato|Roppongi Hills|六本木新城|六本木新城|롯폰기 힐스|六本木ヒルズ
tower|tokyo|35.6586|139.7454|Minato|Tokyo Tower|东京塔|東京鐵塔|도쿄타워|東京タワー
skytree|tokyo|35.7101|139.8107|Sumida|Tokyo Skytree|东京晴空塔|東京晴空塔|도쿄 스카이트리|東京スカイツリー
shinagawa|tokyo|35.6285|139.7388|Minato|Shinagawa Station|品川站|品川車站|시나가와역|品川駅
odaiba|tokyo|35.6275|139.7757|Daiba|Odaiba|台场|台場|오다이바|お台場海浜公園
toyosu|tokyo|35.6491|139.7898|Koto|teamLab Planets, Toyosu|teamLab Planets（丰洲）|teamLab Planets（豐洲）|팀랩 플래닛 (도요스)|チームラボプラネッツ TOKYO（豊洲）
disney|chiba|35.6329|139.8804||Tokyo Disneyland|东京迪士尼乐园|東京迪士尼樂園|도쿄 디즈니랜드|東京ディズニーランド
yokohama|yokohama|35.4658|139.6223||Yokohama Station|横滨站|橫濱車站|요코하마역|横浜駅
minatomirai|yokohama|35.4546|139.6313||Minato Mirai|港未来21|港未來21|미나토미라이|みなとみらい駅
chinatown|yokohama|35.4437|139.6460||Yokohama Chinatown|横滨中华街|橫濱中華街|요코하마 차이나타운|横浜中華街
kyoto|kyoto|34.9858|135.7588||Kyoto Station|京都站|京都車站|교토역|京都駅
kiyomizu|kyoto|34.9949|135.7806||Kiyomizu-dera Temple|清水寺|清水寺|기요미즈데라|清水寺
gion|kyoto|35.0037|135.7751||Gion|祇园|祇園|기온|祇園四条
kinkakuji|kyoto|35.0394|135.7292||Kinkaku-ji (Golden Pavilion)|金阁寺|金閣寺|금각사|金閣寺
ginkakuji|kyoto|35.0270|135.7960||Ginkaku-ji (Silver Pavilion)|银阁寺|銀閣寺|은각사|銀閣寺
fushimi|kyoto|34.9671|135.7727||Fushimi Inari Shrine|伏见稻荷大社|伏見稻荷大社|후시미 이나리 신사|伏見稲荷大社
arashiyama|kyoto|35.0130|135.6778||Arashiyama|岚山|嵐山|아라시야마|嵐山 渡月橋
nijo|kyoto|35.0142|135.7482||Nijo Castle|二条城|二條城|니조성|二条城
kix|osaka|34.4350|135.2440||Kansai Airport (KIX)|关西国际机场|關西國際機場|간사이국제공항|関西国際空港 第1ターミナル
umeda|osaka|34.7025|135.4959||Osaka Station, Umeda|大阪站（梅田）|大阪車站（梅田）|오사카역 (우메다)|大阪駅
shinosaka|osaka|34.7335|135.5003||Shin-Osaka Station|新大阪站|新大阪車站|신오사카역|新大阪駅
namba|osaka|34.6659|135.5010||Namba, Dotonbori|难波、道顿堀|難波、道頓堀|난바·도톤보리|なんば駅
osakacastle|osaka|34.6873|135.5262||Osaka Castle|大阪城|大阪城|오사카성|大阪城公園
usj|osaka|34.6654|135.4323||Universal Studios Japan|日本环球影城|日本環球影城|유니버설 스튜디오 재팬|ユニバーサル・スタジオ・ジャパン
tennoji|osaka|34.6466|135.5133||Tennoji Station|天王寺站|天王寺車站|덴노지역|天王寺駅
kaiyukan|osaka|34.6545|135.4289||Osaka Aquarium Kaiyukan|海游馆|海遊館|가이유칸 수족관|海遊館
itami|osaka|34.7911|135.4413||Osaka Itami Airport|大阪伊丹机场|大阪伊丹機場|오사카 이타미공항|大阪国際空港（伊丹空港）
sannomiya|kobe|34.6946|135.1955||Kobe Sannomiya Station|神户三宫站|神戶三宮車站|고베 산노미야역|神戸三宮駅
shinkobe|kobe|34.7065|135.1959||Shin-Kobe Station|新神户站|新神戶車站|신고베역|新神戸駅
harborland|kobe|34.6795|135.1840||Kobe Harborland|神户临海乐园|神戶臨海樂園|고베 하버랜드|神戸ハーバーランド umie
nara|-|34.6810|135.8280||Nara Park|奈良公园|奈良公園|나라공원|奈良公園
nagoya|nagoya|35.1709|136.8815||Nagoya Station|名古屋站|名古屋車站|나고야역|名古屋駅
nagoyacastle|nagoya|35.1847|136.8997||Nagoya Castle|名古屋城|名古屋城|나고야성|名古屋城
sakae|nagoya|35.1709|136.9084||Sakae|荣|榮|사카에|栄駅
atsuta|nagoya|35.1275|136.9087||Atsuta Shrine|热田神宫|熱田神宮|아쓰타 신궁|熱田神宮
centrair|-|34.8584|136.8124||Chubu Centrair Airport|中部国际机场|中部國際機場|주부국제공항|中部国際空港 セントレア
sapporo|sapporo|43.0687|141.3508||Sapporo Station|札幌站|札幌車站|삿포로역|札幌駅
susukino|sapporo|43.0555|141.3530||Susukino|薄野|薄野|스스키노|すすきの駅
shiroikoi|sapporo|43.0887|141.2716||Shiroi Koibito Park|白色恋人公园|白色戀人公園|시로이 코이비토 파크|白い恋人パーク
otaru|sapporo|43.1977|140.9936||Otaru Station|小樽站|小樽車站|오타루역|小樽駅
chitose|-|42.7873|141.6810||New Chitose Airport|新千岁机场|新千歲機場|신치토세공항|新千歳空港
hiroshima|hiroshima|34.3976|132.4754||Hiroshima Station|广岛站|廣島車站|히로시마역|広島駅
peace|hiroshima|34.3927|132.4524||Peace Memorial Park|和平纪念公园|和平紀念公園|평화기념공원|広島平和記念公園
miyajima|hiroshima|34.3118|132.3033||Miyajimaguchi (ferry to Miyajima)|宫岛口（宫岛渡轮）|宮島口（宮島渡輪）|미야지마구치 (페리)|宮島口桟橋
hakata|fukuoka|33.5898|130.4207||Hakata Station|博多站|博多車站|하카타역|博多駅
fukap|fukuoka|33.5970|130.4480||Fukuoka Airport|福冈机场|福岡機場|후쿠오카공항|福岡空港 国内線ターミナル
tenjin|fukuoka|33.5914|130.3989||Tenjin|天神|天神|텐진|天神駅
dazaifu|fukuoka|33.5215|130.5349||Dazaifu Tenmangu Shrine|太宰府天满宫|太宰府天滿宮|다자이후 텐만구|太宰府天満宮
naha|okinawa|26.2064|127.6465||Naha Airport|那霸机场|那霸機場|나하공항|那覇空港
kokusai|okinawa|26.2156|127.6853||Kokusai Street, Naha|国际通|國際通|국제거리 (나하)|国際通り
shuri|okinawa|26.2170|127.7195||Shuri Castle|首里城|首里城|슈리성|首里城公園
american|okinawa|26.3166|127.7570||American Village, Chatan|美国村（北谷）|美國村（北谷）|아메리칸 빌리지|北谷町 美浜アメリカンビレッジ
churaumi|okinawa|26.6943|127.8780||Churaumi Aquarium|美丽海水族馆|美麗海水族館|추라우미 수족관|沖縄美ら海水族館
`.trim().split('\n').map(l=>{const[id,a,lat,lon,ward,...n]=l.split('|');return{id,area:a==='-'?null:a,lat:+lat,lon:+lon,ward,n}});
// Extra points used only to recognise which fare area a searched address or GPS position is in. '-' = not covered.
const ANCHORS = `tokyo 35.5614 139.7160|tokyo 35.6118 139.6266|tokyo 35.6437 139.6690|tokyo 35.7056 139.6659|tokyo 35.7045 139.6200|tokyo 35.7379 139.6540|tokyo 35.7750 139.6300|tokyo 35.7780 139.7210|tokyo 35.7495 139.8050|tokyo 35.7800 139.8100|tokyo 35.7660 139.8480|tokyo 35.7330 139.8810|tokyo 35.6640 139.8590|tokyo 35.7030 139.5800|tokyo 35.5900 139.7280|yokohama 35.5308 139.6970|yokohama 35.5757 139.6595|yokohama 35.6035 139.6100|yokohama 35.5870 139.5650|yokohama 35.5075 139.6176|yokohama 35.4660 139.5330|yokohama 35.3370 139.6200|chiba 35.6131 140.1133|chiba 35.7016 139.9850|chiba 35.7850 139.9010|chiba 35.8620 139.9710|chiba 35.7760 140.3180|chiba 35.7210 139.9310|- 35.8617 139.6455|- 35.8070 139.7240|- 35.8260 139.8060|- 35.7950 139.5700|- 35.6940 139.4140|- 35.6550 139.4470|- 35.6550 139.3390|- 35.5420 139.4450|- 35.3190 139.5500|- 35.3390 139.4870|kyoto 34.9330 135.7610|kyoto 35.0600 135.7500|kyoto 34.8840 135.8000|kyoto 34.9270 135.6950|- 35.0045 135.8686|osaka 34.8160 135.5680|osaka 34.8510 135.6180|osaka 34.8130 135.6490|osaka 34.7810 135.4690|osaka 34.6790 135.6000|osaka 34.5730 135.4830|osaka 34.4610 135.3700|osaka 34.4060 135.3270|kobe 34.7360 135.3410|kobe 34.7330 135.4060|kobe 34.6490 134.9930|kobe 34.6570 135.1450|- 34.8270 134.6900|nagoya 35.0960 136.9300|nagoya 35.1640 136.9680|- 35.0830 137.1560|- 35.3040 136.8000|- 35.4090 136.7570|sapporo 43.0320 141.4720|sapporo 43.1040 141.5360|sapporo 42.9900 141.3500|hiroshima 34.3680 132.3400|- 34.4400 132.9190|- 34.2490 132.5650|fukuoka 33.5350 130.4700|fukuoka 33.5800 130.2600|- 33.8860 130.8820|- 33.3190 130.5080|okinawa 26.3340 127.8050|okinawa 26.5910 127.9770|okinawa 26.1230 127.6650|okinawa 26.7300 128.1700|- 35.2330 139.1060|- 35.2560 139.1550`
  .split('|').map(s=>{const[a,x,y]=s.split(' ');return{area:a==='-'?null:a,lat:+x,lon:+y}}).concat(PLACES);
