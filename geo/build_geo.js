// Makes src/geo.js: the outline of every fare area, plus the parts of Japan where we only have the rate of the area next door.
// Needs: npm i mapshaper@0.6.102, and the municipality TopoJSON (MLIT National Land Numerical Information N03, 2021, simplified by SmartNews Media Research Institute):
// https://raw.githubusercontent.com/smartnews-smri/japan-topography/main/data/municipality/topojson/s0010/N03-21_210101.json
// Run: node geo/build_geo.js <that file>
const fs=require('fs'),path=require('path'),ms=require(require.resolve('mapshaper',{paths:[process.cwd(),__dirname]}));
const t=JSON.parse(fs.readFileSync(process.argv[2])),gs=Object.values(t.objects)[0].geometries;
const S=s=>new Set(s.split(/[\s、]+/).filter(Boolean));
// Each prefecture: list of [area, municipalities]; a list ending in no names is the rest. '~' marks an area whose own notice we have not seen.
const R={
北海道:[['hk_sapporo',S('札幌市 江別市 石狩市 北広島市 小樽市')],['hk_chitose',S('千歳市 恵庭市 岩見沢市 三笠市 夕張市 由仁町 長沼町 栗山町 南幌町 美唄市 奈井江町 月形町 浦臼町 芦別市 赤平市 歌志内市 上砂川町 滝川市 砂川市 新十津川町 当別町 新篠津村 共和町 岩内町 泊村 神恵内村 積丹町 古平町 仁木町 余市町 赤井川村 蘭越町 ニセコ町 真狩村 留寿都村 喜茂別町 京極町 倶知安町 寿都町 黒松内町 島牧村')],['hk_hakodate',S('函館市 北斗市 七飯町')],['hk_hakodateb',S('知内町 木古内町 松前町 福島町 江差町 上ノ国町 厚沢部町 乙部町 八雲町 せたな町 今金町 鹿部町 森町 長万部町 奥尻町')],['hk_muroran',S('室蘭市 登別市 苫小牧市 白老町 伊達市 壮瞥町 豊浦町 洞爺湖町 安平町 厚真町 むかわ町 日高町 平取町 新冠町 新ひだか町 浦河町 様似町 えりも町')],['hk_kushiro',S('釧路市 釧路町 根室市 厚岸町 浜中町 標茶町 弟子屈町 鶴居村 白糠町 別海町 中標津町 標津町 羅臼町')],['hk_obihiro',S('帯広市 音更町 芽室町 幕別町 中札内村 更別村 池田町 豊頃町 広尾町 大樹町 浦幌町 足寄町 陸別町 本別町 士幌町 上士幌町 鹿追町 新得町 清水町')],['hk_kitami',S('北見市 訓子府町 置戸町 佐呂間町 網走市 大空町 美幌町 津別町 斜里町 清里町 小清水町 紋別市 滝上町 興部町 西興部村 雄武町 遠軽町 湧別町')],['hk_asahikawa']],
青森県:[['aomori',S('青森市 平内町 蓬田村 弘前市 西目屋村 十和田市 八戸市 おいらせ町 階上町 五戸町 南部町 三沢市')],['aomori~']],
岩手県:[['iwate',S('盛岡市 滝沢市 矢巾町 紫波町')],['iwate~']],
宮城県:[['sendai',S('仙台市')],['miyagi']],
秋田県:[['akita']],
山形県:[['yamagata']],
福島県:[['fukushima',S('福島市 伊達市 桑折町 国見町 郡山市 本宮市 三春町 大玉村 白河市 西郷村 会津若松市 湯川村 磐梯町 会津美里町')],['fukushima~']],
茨城県:[['ibaraki']],栃木県:[['tochigi']],
群馬県:[['gunma_n',S('渋川市 東吾妻町 高山村 中之条町 長野原町 草津町 嬬恋村')],['gunma_n~',S('沼田市 片品村 川場村 昭和村 みなかみ町')],['gunma']],
埼玉県:[['saitama_n',S('熊谷市 行田市 加須市 本庄市 羽生市 深谷市 美里町 上里町 寄居町 秩父市 横瀬町 皆野町 長瀞町 小鹿野町')],['gunma',S('神川町')],['saitama']],
千葉県:[['chiba']],
東京都:[['tama',S('立川市 府中市 国立市 調布市 狛江市 小金井市 国分寺市 小平市 西東京市 昭島市 武蔵村山市 東大和市 東村山市 清瀬市 東久留米市 八王子市 日野市 多摩市 稲城市 町田市 青梅市 福生市 あきる野市 羽村市 瑞穂町 日の出町 奥多摩町 檜原村')],['tokyo_i',S('神津島村')],['tokyo_i~',S('大島町 利島村 新島村 三宅村 御蔵島村 八丈町 青ヶ島村 小笠原村')],['tokyo']],
神奈川県:[['yokohama',S('横浜市 川崎市 横須賀市 三浦市')],['hakone',S('小田原市 南足柄市 大井町 開成町 山北町 松田町 箱根町 湯河原町 真鶴町')],['shonan']],
新潟県:[['niigata',S('新潟市 聖籠町')],['niigata_o',S('上越市 長岡市 新発田市 三条市 妙高市 小千谷市 燕市 見附市 加茂市 南魚沼市 湯沢町 五泉市 佐渡市')],['niigata_o~']],
富山県:[['toyama',S('富山市 黒部市 魚津市 滑川市 入善町 朝日町')],['toyama~']],
石川県:[['ishikawa',S('金沢市 白山市 かほく市 野々市市 津幡町 内灘町 小松市 加賀市 能美市 川北町 七尾市 輪島市')],['ishikawa~']],
福井県:[['fukui',S('福井市 鯖江市 あわら市 坂井市 永平寺町 越前町 敦賀市 美浜町 若狭町 越前市 南越前町 池田町 大野市 小浜市')],['fukui~']],
山梨県:[['yamanashi',S('甲府市 甲斐市 中央市 昭和町 山梨市 甲州市 笛吹市')],['fuji',S('大月市 都留市 富士吉田市 富士河口湖町 鳴沢村 西桂町')],['fuji~',S('忍野村 山中湖村 道志村 上野原市 小菅村 丹波山村')],['yamanashi~']],
長野県:[['nagano']],
岐阜県:[['takayama',S('高山市 飛騨市 白川村')],['gifu~',S('郡上市 下呂市 七宗町 八百津町 白川町 東白川村')],['gifu']],
静岡県:[['izu',S('熱海市 伊東市 下田市 伊豆市 東伊豆町 河津町 南伊豆町 松崎町 西伊豆町')],['shizuoka~',S('川根本町')],['shizuoka']],
愛知県:[['nagoya',S('名古屋市 瀬戸市 津島市 尾張旭市 豊明市 日進市 愛西市 清須市 北名古屋市 弥富市 あま市 長久手市 東郷町 豊山町 大治町 蟹江町 飛島村')],['aichi~',S('設楽町 東栄町 豊根村')],['aichi']],
三重県:[['mie~',S('尾鷲市 熊野市 紀北町 御浜町 紀宝町')],['mie']],
滋賀県:[['shiga']],
京都府:[['kyoto_n',S('宮津市 京丹後市 伊根町 与謝野町')],['kyoto_n~',S('綾部市 福知山市 舞鶴市 亀岡市 南丹市 京丹波町')],['kyoto']],
大阪府:[['osaka']],
兵庫県:[['kobe',S('神戸市 尼崎市 西宮市 芦屋市 伊丹市 宝塚市 川西市 明石市 猪名川町')],['hyogo~',S('洲本市 南あわじ市 淡路市')],['hyogo']],
奈良県:[['nara']],
和歌山県:[['wakayama',S('和歌山市 海南市 紀の川市 岩出市 紀美野町 かつらぎ町 田辺市 新宮市 みなべ町 白浜町 上富田町 すさみ町 那智勝浦町 太地町 古座川町 北山村 串本町')],['wakayama~']],
鳥取県:[['tottori']],
島根県:[['shimane~',S('海士町 西ノ島町 知夫村 隠岐の島町')],['shimane']],
岡山県:[['okayama',S('岡山市 倉敷市 早島町 津山市')],['okayama~']],
広島県:[['hiroshima',S('広島市 廿日市市 府中町 海田町 熊野町 坂町')],['hiroshima_o',S('呉市 東広島市 尾道市 福山市 安芸太田町 北広島町')],['hiroshima_o~']],
山口県:[['yamaguchi',S('山口市 防府市')],['yamaguchi~']],
徳島県:[['tokushima',S('徳島市 石井町 神山町 佐那河内村 勝浦町 上勝町')],['tokushima~']],
香川県:[['naoshima',S('直島町')],['naoshima~',S('土庄町 小豆島町')],['kagawa~',S('さぬき市 東かがわ市 三木町 綾川町')],['kagawa']],
愛媛県:[['ehime',S('松山市 東温市 砥部町 松前町 今治市')],['ehime~']],
高知県:[['kochi']],
福岡県:[['fukuoka',S('福岡市 春日市 大野城市 筑紫野市 太宰府市 古賀市 糸島市 那珂川市 宇美町 篠栗町 志免町 須恵町 新宮町 久山町 粕屋町')],['kitakyushu',S('北九州市 中間市 芦屋町 水巻町 岡垣町 遠賀町')],['fukuoka_o']],
佐賀県:[['saga',S('佐賀市 鳥栖市 基山町 上峰町 みやき町 唐津市')],['saga~']],
長崎県:[['nagasaki~',S('対馬市 壱岐市 五島市 新上五島町 小値賀町')],['nagasaki']],
熊本県:[['kumamoto',S('熊本市 合志市 菊陽町 益城町 嘉島町 人吉市 山鹿市 阿蘇市 南小国町 小国町 産山村 高森町 西原村 南阿蘇村')],['kumamoto~']],
大分県:[['oita',S('大分市 別府市 国東市')],['oita~']],
宮崎県:[['miyazaki']],
鹿児島県:[['amami',S('奄美市 大和村 宇検村 瀬戸内町 龍郷町')],['amami~',S('喜界町 徳之島町 天城町 伊仙町 和泊町 知名町 与論町')],['kagoshima']],
沖縄県:[['yaeyama',S('宮古島市 久米島町 石垣市')],['yaeyama~',S('多良間村 竹富町 与那国町 渡嘉敷村 座間味村 粟国村 渡名喜村 南大東村 北大東村 伊江村 伊平屋村 伊是名村')],['okinawa']]
};
const used={};
for(const g of gs){
  const p=g.properties,a=p.N03_001,rules=R[a];if(!rules)throw Error(a);
  // Designated cities keep their name in N03_003 and the ward in N03_004; counties are also in N03_003, so test both.
  const hit=rules.find(([,s])=>!s||s.has(p.N03_004)||(/市$/.test(p.N03_003||'')&&s.has(p.N03_003)));
  if(hit[1])for(const n of[p.N03_004,p.N03_003])if(hit[1].has(n))used[a+n]=1;
  g.properties={a:hit[0]};
}
for(const a in R)for(const[,s]of R[a])for(const n of s||[])if(!used[a+n])console.error('no such municipality:',a,n);
ms.applyCommands('-i in.json -dissolve a -filter-islands min-area=0.3km2 -simplify 45% keep-shapes -clean -o out.json format=topojson quantization=30000 no-point-to-arc',{'in.json':JSON.stringify(t)}).catch(()=>ms.applyCommands('-i in.json -dissolve a -simplify 45% keep-shapes -o out.json format=topojson quantization=30000',{'in.json':JSON.stringify(t)})).then(o=>{
  const j=JSON.parse(o['out.json']),q=Object.values(j.objects)[0].geometries.map(g=>[g.properties.a,g.type==='Polygon'?[g.arcs]:g.arcs]);
  fs.writeFileSync(path.join(__dirname,'../src/geo.js'),'// Generated by geo/build_geo.js. Based on National Land Numerical Information (Administrative Zones), MLIT Japan.\nconst GEO='+JSON.stringify({k:j.transform.scale.map(x=>+x.toPrecision(8)),o:j.transform.translate,arcs:j.arcs,z:q})+';\n');
  console.log(q.length,'areas',fs.statSync(path.join(__dirname,'../src/geo.js')).size,'bytes');
});
