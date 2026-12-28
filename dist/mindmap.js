/* 교과서 사진의 본문·지도·학습 자료를 중심으로 직접 요약한 공부 자료입니다.
 * 중심 주제 → 교과서 소주제 → 핵심 개념 → 설명 순서이며, 퀴즈 해설을 그대로 재사용하지 않습니다.
 * 소장처·견학 장소·활동 지시문은 학습 내용에 넣지 않습니다. 조선 86쪽은 제공 자료에 없습니다. */
const STUDY_MAP=(()=>{
 const detail=(label,page)=>({label,page});
 const concept=(label,page,...contents)=>({label,children:contents.map(text=>detail(text,page))});
 const topic=(label,children)=>({label,children});
 const maps={
  three:{name:'삼국시대',subtitle:'신라 폴더',chapter:'three',scope:'32~49',root:topic('경쟁하고 교류하며 발전한 고대 국가',[
   topic('고대 국가의 발전',[
    concept('삼국과 가야의 성장','32','철기 문화를 바탕으로 고구려·백제·신라·가야가 성장했어요.','삼국은 왕의 권력을 강화하고 영토를 넓히며 다른 나라와 교류했어요.'),
    concept('고구려의 건국과 발전','32~33','주몽이 압록강 유역의 졸본 지역에 고구려를 세웠어요.','광개토 대왕은 만주 지역으로 영토를 넓히고, 신라에 침입한 왜를 물리쳤어요.','장수왕은 수도를 평양성으로 옮기고 백제의 한성을 차지했어요.'),
    concept('백제의 건국과 발전','32~33','고구려에서 내려온 온조가 한강 유역에 백제를 세웠어요.','근초고왕 때 남쪽으로 영토를 넓히고 고구려의 평양성을 공격해 북쪽으로도 세력을 넓혔어요.','중국·한반도 남부·왜를 잇는 바닷길로 교류했어요. 칠지도는 백제와 왜의 교류를 보여 줘요.'),
    concept('신라의 건국과 발전','32~34','혁거세가 경주 지역에 신라를 세웠어요.','진흥왕 때 한강 유역을 차지하고 가야를 멸망시켜 영토를 넓혔어요.','서울 북한산 신라 진흥왕 순수비는 신라가 한강 유역을 차지했음을 알려 줘요.'),
    concept('가야의 발전과 변화','32,34','가야는 낙동강 하류의 여러 나라가 이룬 연맹이에요. 수로가 가야를 대표하는 왕이 되었어요.','철이 풍부해 철기 문화가 발달했어요. 덩이쇠로 도구를 만들고 돈처럼 사용했어요.','여러 나라와 교류했지만 하나로 통합되지 못하고 신라에 흡수되었어요.'),
    concept('한강 유역을 차지하려 한 까닭','35','한강 유역은 한반도 중앙에 있어 여러 지역을 연결하는 교통의 중심지였어요.','한강과 바닷길을 이용해 중국과 교류하기 편리했어요.'),
    concept('신라의 삼국 통일','35','신라는 당과 동맹을 맺고 백제와 고구려를 차례로 멸망시켰어요.','당이 한반도 전체를 지배하려 하자 신라는 당과 싸워 이기고 삼국 통일을 이루었어요.'),
    concept('발해의 건국','35','고구려 출신 대조영이 고구려 유민과 말갈 집단을 이끌고 고구려의 옛 땅에 발해를 세웠어요.','발해는 고구려를 이은 나라임을 밝히고 당의 문물과 제도를 받아들여 발전했어요.')
   ]),
   topic('주변 나라와의 교류',[
    concept('중국·북방 민족·서역과 교류','36','삼국과 가야는 서로 교류하고 중국·북방 민족·일본·서역의 여러 나라와도 교류했어요.','중국에서 한자·유교·불교·도교 등을 받아들여 정치와 문화의 발전에 활용했어요.','신라 무덤의 유리그릇과 금으로 장식한 보검은 먼 지역과의 교류를 보여 줘요.'),
    concept('일본에 문화를 전함','37','삼국과 가야는 일본에 문화를 전해 일본의 발전에 영향을 주었어요.','특히 백제는 일본과 긴밀하게 지내며 유교와 불교의 발전을 도왔어요.','고분 벽화·불상·금동관의 닮은 모습에서 문화 교류를 알 수 있어요.'),
    concept('통일신라의 교류','38~39','통일신라는 발해·당·일본과 교류했어요. 당에는 신라인들이 모여 살던 신라방이 있었어요.','장보고는 청해진을 설치해 해적을 물리치고 신라·당·일본의 해상 무역을 이끌었어요.'),
    concept('당에서 활동한 사람들','39','최치원은 당의 과거에 합격해 관리로 활동하고 신라로 돌아와 나라를 다스릴 방법을 제안했어요.','혜초는 불교를 배우고 인도와 서역을 여행한 내용을 《왕오천축국전》에 기록했어요.'),
    concept('발해의 교류와 해동성국','38','발해는 당·신라·거란 등으로 이어지는 교통로를 만들어 교류했어요.','당은 크게 번성한 발해를 바다 동쪽의 번성한 나라라는 뜻인 해동성국이라고 불렀어요.','발해에서 발견된 소그드 은화는 중앙아시아와의 교류를 보여 줘요.')
   ]),
   topic('고대 국가 사람들의 생활',[
    concept('신분 제도와 골품제','40','고대 국가의 신분은 귀족·평민·천민으로 나뉘었고 대대로 이어졌어요.','신라의 골품제는 관직의 등급뿐 아니라 옷감·집의 크기·혼인 상대 등도 제한했어요.'),
    concept('귀족의 생활','41','왕족을 비롯한 귀족은 높은 관직을 차지하고 많은 땅과 노비를 소유했어요.','비단옷을 입고 좋은 음식을 먹으며 기와집에서 부유하게 살았어요.'),
    concept('평민과 천민의 생활','42','평민은 대부분 농민이었어요. 베옷을 입고 초가집에 살며 보리나 조를 먹었어요.','평민은 세금을 내고 나라의 큰 공사에 동원되었으며 군대에도 갔어요.','천민의 대부분은 노비였어요. 관청이나 귀족에 속해 고된 일을 하고 주인의 소유물로 여겨졌어요.'),
    concept('고구려의 진대법','42','식량이 부족한 봄에 농민에게 곡식을 빌려주고 수확하는 가을에 갚게 했어요.'),
    concept('고대 국가의 놀이','43','윷놀이·바둑·장기·주사위 놀이·씨름·투호·격구·연날리기·사냥 등을 즐겼어요.','씨름·격구·사냥은 전쟁에 대비해 무예를 익히는 놀이였어요.','주령구는 신라의 왕과 귀족이 사용한 주사위로, 각 면에 놀이 벌칙이 적혀 있어요.')
   ]),
   topic('고대 국가의 문화',[
    concept('불교와 유교','44,48','삼국은 왕실과 귀족을 중심으로 불교를 받아들여 나라의 힘을 하나로 모으려 했어요. 절·탑·불상을 많이 남겼어요.','유교는 나라를 다스리는 데 활용했어요. 학교에서 가르치고 당에 가서 공부하기도 했어요.'),
    concept('고구려의 문화','44','금동 연가 7년명 여래 입상은 고구려의 대표적인 불교 유물이에요.','돌로 만든 방이 있는 무덤을 남겼어요. 무덤 벽과 천장의 그림은 당시 생각과 생활을 보여 줘요.'),
    concept('백제의 문화','45','미륵사는 백제의 큰 절로, 지금은 절터와 익산 미륵사지 석탑 등이 남아 있어요.','백제 금동 대향로는 봉황·연꽃·용 등을 세밀하게 표현해 뛰어난 공예 기술을 보여 줘요.','무령왕릉은 벽돌로 만든 무덤이에요. 도자기와 동전 등은 다른 나라와의 교류를 보여 줘요.'),
    concept('신라와 가야의 문화','46','신라는 분황사·황룡사 같은 절을 세웠어요. 금관과 천마도 등이 무덤에서 발견되었어요.','경주 첨성대는 별·해·달의 움직임을 관측한 시설로 알려져 있어요.','가야의 고분에서는 금동관·갑옷·칼·토기 등이 나왔어요. 판갑옷과 투구는 철기 기술을 보여 줘요.'),
    concept('통일신라의 문화','47','불교가 일반 백성에게도 널리 퍼졌어요. 불국사와 석굴암은 대표적인 불교 유적이에요.','불국사에는 삼층 석탑과 다보탑이 있어요. 석굴암은 뛰어난 돌 건축 기술을 보여 줘요.','삼층 석탑에서 발견된 《무구정광대다라니경》은 오래된 목판 인쇄물이에요.'),
    concept('발해의 문화','48','고구려 문화를 이어받고 중국 문화도 받아들여 독창적인 문화를 발전시켰어요.','석등의 연꽃 조각과 수막새의 모습은 고구려 문화와 닮았어요.')
   ])
  ])},
  goryeo:{name:'고려',chapter:'goryeo',scope:'52~67',root:topic('다양성을 품은 고려',[
   topic('고려의 건국과 나라의 발전',[
    concept('후삼국과 고려 건국','52','통일신라 말에 나라가 혼란해지고 농민 봉기가 일어났어요. 지방에서는 호족이 성장했어요.','견훤은 후백제, 궁예는 후고구려를 세웠어요. 신라와 함께 후삼국으로 나뉘었어요.','왕건은 918년에 고려를 세우고 개경을 도읍으로 정했어요. 936년에 후삼국을 통일했어요.'),
    concept('나라의 기틀을 다짐','52~53','왕건은 백성의 세금을 줄이고 호족을 견제하면서도 존중해 자기편으로 만들었어요.','불교를 널리 믿었지만 나라를 다스리는 기본 사상으로는 유교를 삼았어요.','과거제는 시험으로 관리를 뽑는 제도예요. 유교 지식을 시험하고 학교를 세워 교육을 장려했어요.'),
    concept('거란의 침입을 이겨 냄','54','고려는 송과 가깝게 지냈고, 송과 사이가 좋지 않은 거란은 고려를 침략했어요.','서희는 외교 담판으로 압록강 동쪽의 강동 6주를 얻었어요.','강감찬은 1019년 귀주 대첩에서 거란군을 크게 물리쳤어요. 이후 거란과 외교 관계를 맺어 평화를 유지했어요.'),
    concept('무신 정변과 몽골의 침입','55','문신의 차별에 불만이 쌓인 무신들이 정변을 일으켜 권력을 차지했어요.','몽골이 여러 차례 침입하자 고려는 강화도로 도읍을 옮겼어요. 백성도 섬이나 산성에서 저항했어요.','오랜 전쟁 뒤 몽골과 화친했으나 원의 간섭을 받았어요. 원의 힘이 약해진 뒤 간섭에서 벗어났어요.')
   ]),
   topic('고려의 대외 교류',[
    concept('다양한 나라와 교류','56','송·거란·여진·일본뿐 아니라 동남아시아와 아라비아 상인들과도 교류했어요.','특히 송과 활발하게 교류하며 여러 문물을 받아들였어요.'),
    concept('국제 무역항 벽란도','56','벽란도는 개경 가까운 예성강 하구에 있던 고려의 국제 무역항이에요.','외국 상인을 통해 고려가 널리 알려졌고, 고려라는 이름에서 코리아가 비롯되었어요.'),
    concept('수출품과 수입품','56','고려는 인삼·삼베·나전 칠기 등을 외국에 보냈어요.','송에서는 비단·약재·서적 등을 들여왔어요.'),
    concept('원과 주고받은 문화','57','원과 교류하면서 화약을 개발해 무기가 발전했고, 목화 재배에 성공해 솜옷과 솜이불을 만들었어요.','몽골 여성의 외출용 모자를 본뜬 족두리가 고려에서 유행했어요.','몽골에서는 고려에서 전해진 상추쌈이 유행했어요.')
   ]),
   topic('고려 사람들의 생활',[
    concept('양인과 천인','58','고려는 양인과 천인으로 나뉜 신분제 사회였어요. 신분은 대체로 자손에게 이어졌어요.','왕족과 대대로 높은 벼슬에 오른 가문이 높은 지배층을 이루었어요. 낮은 직급의 관리와 직업 군인은 중간 계층이었어요.','양인 중에는 농민이 가장 많았어요. 세금·노동력·특산물 등을 나라에 바쳤어요.','천인의 대부분은 노비였어요. 재산으로 취급되어 심한 차별을 받았어요.'),
    concept('가족 안의 권리와 의무','59','아들과 딸은 부모의 재산을 똑같이 나누어 받고 부모의 제사 비용도 똑같이 부담하는 것이 원칙이었어요.','딸이나 외손자가 제사를 모시기도 했어요.','여성은 벼슬에 오를 수 없었고 남성보다 사회 활동에 많은 제약을 받았어요.')
   ]),
   topic('생활에 영향을 준 불교',[
    concept('백성의 마음을 하나로 모음','60','왕부터 일반 백성까지 많은 사람이 불교를 믿고 개인·나라의 안녕을 빌었어요.','절에서는 종교 활동뿐 아니라 물건을 사고파는 경제활동도 이루어졌어요. 장례와 제사를 불교식으로 지내기도 했어요.'),
    concept('연등회와 팔관회','61','연등회는 매년 초나 봄에 열렸어요. 등불을 밝히고 행렬을 따라 돌며 소원을 빌었어요.','팔관회는 11월에 열려 나라와 왕실의 안녕을 빌었어요. 외국 사신과 상인도 참여했어요.')
   ]),
   topic('고려의 문화',[
    concept('팔만대장경','62','대장경은 불교의 가르침을 모아 정리한 기록물이에요. 불교의 힘으로 전쟁을 이겨 내려고 목판에 새겼어요.','거란과의 전쟁 때 만든 초조대장경이 몽골의 침입으로 불타자 다시 만들었어요. 목판 8만여 장을 써서 팔만대장경이라고 불러요.','조선 시대에 지은 해인사 장경판전은 바람과 습도를 고려해 대장경판을 잘 보관하도록 설계되었어요.'),
    concept('목판 인쇄와 금속 활자','63','목판은 같은 내용을 여러 번 인쇄하기 좋지만 책의 내용이 달라지면 새 판이 필요했어요.','금속 활자는 단단해 오래 쓸 수 있고 필요한 글자를 골라 여러 종류의 책을 인쇄할 수 있었어요.','《직지》는 오늘날까지 전해지는 금속 활자 인쇄본 가운데 가장 오래된 책이에요.'),
    concept('금속 활자를 만드는 과정','63','밀랍에 글자를 새기고 밀랍 가지에 붙인 뒤 거푸집으로 감싸요.','거푸집을 가열해 밀랍을 녹여 내고 쇳물을 부어요. 식은 뒤 거푸집을 떼어 활자를 완성해요.'),
    concept('고려청자의 특징과 쓰임새','64','고려청자는 푸른 빛깔의 도자기로 고려를 대표하는 공예품이에요.','지배층은 물병·찻잔·접시·주전자·베개·기와·의자 등을 청자로 만들어 사용했어요.','처음에는 맑고 투명한 푸른빛의 순청자를 만들었고, 이후 상감 기법을 활용한 청자가 발달했어요.'),
    concept('상감 기법과 투각','64','상감 기법은 도자기 표면을 파서 무늬를 새긴 뒤 다른 색의 흙을 채워 굽는 기법이에요.','투각은 표현할 대상에 구멍이 나도록 만드는 기법이에요.'),
    concept('교과서에 나온 고려청자','64','청자 어룡형 주전자 · 청자 상감 모란 구름 학 무늬 베개 · 청자 상감 운학문 매병','청자 투각 의자 · 청자 투각 칠보무늬 뚜껑 향로','청자의 이름에는 무늬나 모양, 주전자·매병·베개 같은 쓰임새가 담겨 있어요.'),
    concept('단원 마무리: 이전 시대의 무덤','67','고인돌은 청동기 시대의 무덤이에요. 67쪽 단원 마무리에서 앞선 시대의 유산을 복습해요.')
   ])
  ])},
  joseon:{name:'조선',chapter:'joseon',scope:'72~85, 87~91',root:topic('유교 문화가 발달한 조선',[
   topic('조선 전기의 건국과 대외 관계',[
    concept('새로운 나라 조선의 건국','74','고려 말에는 일부 세력이 많은 토지를 차지하고 노비를 늘려 나라가 어려워졌어요.','왜구와 홍건적을 물리치며 성장한 이성계는 뜻이 맞는 사람들과 1392년에 조선을 세웠어요.','조선은 유교를 나라를 다스리는 기본 원리로 삼았어요. 건국에 참여한 사람들은 성리학의 가르침을 따랐어요.'),
    concept('유교 정신이 반영된 한양','74~75','1394년에 수도를 한양으로 옮겼어요. 한강이 흐르고 바다가 가까워 물자를 나르기 편리했어요.','한양 중심에 왕이 살며 나라를 다스리는 경복궁을 지었어요. 동쪽에는 왕과 왕비의 제사를 지내는 종묘를 두었어요.','서쪽에는 토지와 곡식의 신에게 제사를 지내는 사직단을 두었어요. 도성의 큰 문 이름에도 유교의 덕목을 담았어요.'),
    concept('주변 나라와의 교류','76','명과 사신을 보내고 물품을 주고받으며 친밀하게 지냈어요. 일본·여진과도 좋은 관계를 유지하려 했어요.','침입이 이어지면 강하게 대응했어요. 세종 때 여진을 물리치고 압록강 유역에 4군, 두만강 유역에 6진을 설치했어요.','왜구의 근거지인 쓰시마섬을 정벌했어요.'),
    concept('임진왜란','77','1592년에 일본군이 조선을 침략했어요. 전쟁 초기에 조선은 일본군의 공격을 막아 내지 못했어요.','이순신의 수군과 전국 각지의 의병이 활약하고 명도 군대를 보내 도왔어요. 조선은 일본군을 물리쳤어요.','7년 동안 이어진 전쟁은 백성과 나라에 큰 피해를 주었어요. 유성룡은 당시 경험을 《징비록》에 기록했어요.'),
    concept('병자호란','78','만주에서 성장한 후금은 이름을 청으로 바꾸고 1636년에 조선을 침략했어요.','조선은 남한산성에서 맞섰지만 끝내 청에 항복했어요. 물품을 바쳐야 했고 많은 백성이 청에 끌려갔어요.','김상헌은 명과의 의리를 지키며 끝까지 싸우자고 했어요. 최명길은 나라와 백성을 지키기 위해 우선 화해하자고 했어요.'),
    concept('전쟁 속 백성의 생활','77~79','전쟁으로 집과 건물이 불타고 백성은 굶주림·질병·피난으로 고통을 겪었어요.','오희문의 《쇄미록》과 남평 조씨의 《병자일기》에서도 전쟁 중 사람들의 어려운 생활을 살펴볼 수 있어요.')
   ]),
   topic('유교가 다스림과 생활에 준 영향',[
    concept('기본 법전 경국대전','80','조선은 유교의 가르침에 따라 나라를 다스리고 사회 질서를 유지하려고 《경국대전》을 만들었어요.','일상생활뿐 아니라 정치·경제·사회 등 여러 분야의 법 조항을 담았어요.'),
    concept('교육과 과거 시험','81','어릴 때 가정이나 서당에서 한자와 유교의 가르침을 배웠어요. 서당에서는 《천자문》으로 한자를 배웠어요.','향교나 서원에서 유학을 공부하고 과거를 준비했어요. 뛰어난 학생은 한양의 성균관에서 공부하기도 했어요.','과거 시험에 합격하면 관리가 되어 나라의 일을 맡았어요.'),
    concept('유교 예절의 실천','82','부모에게 효도하고 나라에 충성하는 것을 중요하게 여겼어요.','결혼·장례·제사를 유교 예절에 따라 치렀고 여러 사람 사이에서 예의를 지키려 했어요.'),
    concept('삼강행실도','82','유교 예절을 실천한 사람들의 이야기를 모아 백성의 본보기가 되게 했어요.','글을 모르는 사람도 이해하도록 그림을 함께 실었어요. 최루백의 효도 이야기도 담겨 있어요.')
   ]),
   topic('조선 사람들의 신분과 생활',[
    concept('부모에게서 이어받은 신분','84','조선 사람들은 부모의 신분을 물려받았어요. 신분은 크게 양인과 천인으로 나뉘었어요.','양인은 양반·중인·상민으로 나뉘었어요. 양반이 아니면 과거에 합격해 높은 관직에 오르기 어려웠어요.'),
    concept('양반과 중인','85','양반은 유교를 공부하고 관리가 되어 나랏일에 참여했어요. 대체로 생활이 풍족하고 교육 기회를 많이 누렸어요.','중인은 높은 관리를 돕거나 의학·법률·통역 같은 전문적인 일을 했어요.'),
    concept('상민과 천인','85','상민은 농업·상업 등에 종사했고 대부분 농민이었어요. 살림과 교육 기회가 넉넉하지 못했어요.','천인의 대부분은 노비였어요. 양반이나 나라의 재산으로 여겨져 주인을 위해 일했어요.'),
    concept('나라에 지는 의무, 국역','85','국역은 나라의 큰 공사에 동원되는 부역과 군대에 가는 군역을 가리켜요.','관리로서 나랏일에 참여한 양반은 국역을 면제받았어요.'),
    concept('양반집 어린이의 승경도놀이','87','숫자가 적힌 방망이인 윤목을 굴려 말을 옮기며 높은 관직에 오르기를 겨뤘어요.','놀이판의 관직 이름을 자연스럽게 익힐 수 있었어요.')
   ]),
   topic('조선 전기의 문화와 과학',[
    concept('훈민정음 창제','88','한자는 배우기 어려워 교육 기회가 적은 백성은 글을 읽고 쓰는 데 불편을 겪었어요.','세종은 모든 사람이 쉽게 읽고 쓸 수 있도록 훈민정음 28자를 만들고 1446년에 널리 알렸어요.','훈민정음은 백성을 가르치는 바른 소리라는 뜻이에요. 우리말을 소리 나는 대로 적을 수 있었어요.'),
    concept('다양한 책의 편찬','89','종이를 만드는 기술과 인쇄술이 발달해 여러 분야의 책을 펴냈어요.','《농사직설》은 농민의 경험을 바탕으로 우리나라 환경에 맞는 농사법을 정리했어요.','《향약집성방》은 우리나라에서 나는 약초를 이용한 치료법을 정리했어요.'),
    concept('양반 중심의 문화와 도자기','89','양반은 유교의 가르침에 따라 검소함을 강조했어요. 실용적인 분청사기와 백자를 사용했어요.','분청사기는 청자의 그릇 표면에 흰 흙을 바르고 다시 구운 자기예요.','교과서 유물: 분청사기 철화 연꽃 물고기무늬 병 · 백자 끈 무늬 병'),
    concept('농사에 도움을 준 과학','90','계절과 날씨의 변화를 정확하게 알아 농사에 도움을 주려고 과학 기구를 만들었어요.','혼천의는 해·달·별의 움직임을 관찰하는 기구예요.'),
    concept('시각과 비의 양을 잰 기구','90','자격루는 물을 이용해 시각을 알려 주는 물시계예요.','앙부일구는 해의 그림자로 시각을 알아보는 해시계예요.','측우기는 비가 내린 양을 재는 기구예요. 한양뿐 아니라 여러 지방에 보내 사용했어요.')
   ])
  ])}
 };
 maps.occupation=typeof module!=='undefined'?require('./occupation-mindmap.js'):OCCUPATION_STUDY_MAP;
 // Use the same textbook crops as the quiz, with explicit concept matching.
 // Only the picture, its name and page are shared; quiz prompts stay out of study notes.
 const photoSources=typeof module!=='undefined'
  ?{three:require('./bank.js').photoBank(2),goryeo:require('./goryeo.js').photoBank(2),joseon:require('./joseon.js').photoBank(2)}
  :{three:photoBank(2),goryeo:GORYEO.photoBank(2),joseon:JOSEON.photoBank(2)};
 const photoLinks={
  three:{'고대 국가의 놀이':['dice','wrestling','hunting'],'고구려의 문화':['yeonga'],'백제의 문화':['mireuk','incense','tomb'],'신라와 가야의 문화':['cheomseongdae','crown'],'통일신라의 문화':['buddha','dabotap']},
  goryeo:{'원과 주고받은 문화':['g-jokduri'],'연등회와 팔관회':['g-festival'],'팔만대장경':['g-blocks'],'목판 인쇄와 금속 활자':['g-jikji','g-type'],'교과서에 나온 고려청자':['g-pillow','g-stool','g-vase','g-incense','g-teapot']},
  joseon:{'유교 정신이 반영된 한양':['j-gyeongbok','j-jongmyo','j-sajik','j-sungnye'],'기본 법전 경국대전':['j-gyeongguk'],'교육과 과거 시험':['j-seodang'],'삼강행실도':['j-samgang'],'훈민정음 창제':['j-hunmin'],'다양한 책의 편찬':['j-nongsa','j-medical'],'양반 중심의 문화와 도자기':['j-buncheong','j-white'],'농사에 도움을 준 과학':['j-honcheon'],'시각과 비의 양을 잰 기구':['j-sundial','j-rain']}
 };
 const photoNames={wrestling:'각저총의 씨름도',hunting:'무용총의 수렵도','g-incense':'청자 투각 칠보무늬 뚜껑 향로','g-festival':'연등회 모습','j-seodang':'김홍도의 「서당」'};
 for(const [chapter,links] of Object.entries(photoLinks)){
  const concepts=maps[chapter].root.children.flatMap(topic=>topic.children);
  for(const [label,keys] of Object.entries(links)){
   const node=concepts.find(n=>n.label===label);if(!node)throw Error(`사진을 연결할 개념이 없어요: ${label}`);
   for(const key of keys){
    const image=`photos/${chapter==='three'?'':chapter+'/'}${key}.jpg`;
    const source=photoSources[chapter].find(p=>p.image===image);if(!source)throw Error(`교과서 사진이 없어요: ${image}`);
    const name=photoNames[key]??source.a;
    node.children.push({label:name,page:key==='g-blocks'?'63':source.page,image,alt:`교과서 사진: ${name}`,chapter});
   }
  }
 }
 const additions=typeof module!=='undefined'?require('./mindmap-photo-additions.js'):MINDMAP_PHOTO_ADDITIONS;
 for(const photo of additions){
  const node=maps[photo.chapter].root.children.flatMap(t=>t.children).find(n=>n.label===photo.concept);
  if(!node)throw Error(`교과서 사진의 학습 가지를 찾을 수 없어요: ${photo.concept}`);
  node.children.push({...photo,alt:`교과서 사진: ${photo.label}`});
 }
 const choices=['three','goryeo','joseon','occupation'];
 const nodeWidth=depth=>depth===0?220:depth===1?220:depth===2?240:310;
 const nodeX=depth=>{let x=32;for(let i=0;i<depth;i++)x+=nodeWidth(i)+50;return x;};
 // Stable IDs and inherited chapter/color avoid mixing sources or branches.
 for(const [key,map] of Object.entries(maps)){
  function assign(node,path,depth=0,color=0){node.id=`map-${key}-${path}`;node.depth=depth;node.chapter??=map.chapter;node.color=color;node.children??=[];node.children.forEach((child,i)=>assign(child,`${path}-${i}`,depth+1,depth===0?i:color));}
  assign(map.root,'root');
 }
 class Tree{
  constructor(key){if(!maps[key])throw Error('나라를 선택해 주세요.');this.map=maps[key];this.root=this.map.root;this.expanded=new Set();this.selected=this.root.id;this.byId=new Map();this.parents=new Map();const visit=(node,parent)=>{this.byId.set(node.id,node);if(parent)this.parents.set(node.id,parent.id);node.children.forEach(c=>visit(c,node));};visit(this.root);}
  visible(){const list=[];const visit=node=>{list.push(node);if(this.expanded.has(node.id))node.children.forEach(visit);};visit(this.root);return list;}
  collapse(id){const node=this.byId.get(id);if(!node)return false;const visit=n=>{this.expanded.delete(n.id);n.children.forEach(visit);};visit(node);this.selected=id;return true;}
  toggle(id){const node=this.byId.get(id);if(!node?.children.length||!this.visible().some(n=>n.id===id))return false;if(this.expanded.has(id))return this.collapse(id);this.expanded.add(id);this.selected=node.children[0].id;return true;}
  next(){const visible=this.visible();const selected=this.byId.get(this.selected);const closed=node=>node.children.length&&!this.expanded.has(node.id);let target=visible.find(n=>n.id===this.selected&&closed(n));if(!target&&selected){const descendants=[];const visit=n=>{if(this.expanded.has(n.id))n.children.forEach(c=>{descendants.push(c);visit(c);});};visit(selected);target=descendants.find(closed);}target??=visible.find(closed);if(!target)return false;return this.toggle(target.id);}
  reset(){this.expanded.clear();this.selected=this.root.id;}
  trail(id=this.selected){const list=[];while(id){list.unshift(this.byId.get(id));id=this.parents.get(id);}return list;}
 }
 function layout(tree,heights={}){
  const gap=18,positions=new Map();
  const nodeHeight=n=>heights[n.id]??(n.children.length?64:110);
  const subtree=n=>{if(!tree.expanded.has(n.id))return nodeHeight(n);return Math.max(nodeHeight(n),n.children.reduce((sum,c)=>sum+subtree(c),0)+gap*(n.children.length-1));};
  function place(node,top){const height=subtree(node),own=nodeHeight(node);positions.set(node.id,{id:node.id,x:nodeX(node.depth),y:top+(height-own)/2,width:nodeWidth(node.depth),height:own});if(tree.expanded.has(node.id)){const total=node.children.reduce((s,c)=>s+subtree(c),0)+gap*(node.children.length-1);let childTop=top+(height-total)/2;for(const child of node.children){place(child,childTop);childTop+=subtree(child)+gap;}}}
  place(tree.root,32);
  const edges=[];for(const n of tree.visible())if(tree.expanded.has(n.id))for(const child of n.children)edges.push({from:n.id,to:child.id,color:child.color});
  return {positions,edges,width:Math.max(...Array.from(positions.values(),p=>p.x+p.width))+32,height:subtree(tree.root)+64};
 }
 return {maps,choices,nodeWidth,Tree,layout};
})();
if(typeof module!=='undefined')module.exports=STUDY_MAP;
