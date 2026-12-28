from pathlib import Path
from PIL import Image,ImageOps,ImageDraw
import json
repo=Path(__file__).resolve().parents[1];base=repo.parent;rows=[]
def add(key,label,page,topic,concept,rect,caption,quiz=False,kind='document'):
 name='KakaoTalk_20261228_213043579'+('' if page==133 else f'_{133-page:02d}')+'.jpg'
 rows.append(dict(key=key,label=label,page=str(page),topic=topic,concept=concept,source='일제강점기/'+name,crop=rect,image=f'photos/occupation/{key}.jpg',caption=caption,quiz=quiz,kind=kind))
add('us-march','미국에서 독립을 요구하며 행진하는 한국인들',117,1,'3·1 운동의 확산',(.045,.015,.96,.62),'미국에서도 태극기를 들고 한국의 독립을 요구했어요.')
add('treaty','을사늑약 풍자화',118,0,'일제의 침략',(.24,.60,.90,.91),'일본군의 위협 아래 을사늑약이 체결된 상황을 풍자한 그림이에요.')
add('army','항일 의병의 모습',119,1,'항일 의병과 실력 양성 운동',(.54,.30,.91,.51),'다양한 사람들이 나라를 지키려고 의병에 참여했어요.')
add('daesung','대성 학교',119,1,'항일 의병과 실력 양성 운동',(.60,.65,.92,.785),'평양에 세운 학교에서 새로운 학문을 가르쳤어요.')
add('teachers','제복을 입고 칼을 찬 교사',120,0,'한국인을 차별한 통치',(.035,.60,.51,.95),'1910년대에 교사가 제복을 입고 칼을 찬 모습을 보여 주는 사진이에요.')
add('censorship','검열로 기사가 삭제된 신문',120,0,'한국인을 차별한 통치',(.52,.60,.89,.91),'일제는 자신들을 비판하는 기사를 신문에 싣지 못하게 했어요.')
add('rice','군산항에 쌓인 쌀가마니',121,0,'경제 수탈',(.02,.49,.96,.96),'쌀이 일본으로 많이 나가 한국인이 먹을 쌀이 부족해졌어요.')
add('language','일본어 사용을 선전하는 포스터',122,0,'전쟁 동원과 학교생활',(.08,.32,.49,.55),'일제는 한국인이 일본인처럼 생각하고 행동하도록 일본어 사용을 강요했어요.')
add('shrine','신사에 참배하는 학생들',122,0,'전쟁 동원과 학교생활',(.52,.32,.94,.55),'일제는 학생들에게 신사 참배를 하게 했어요.')
add('forced-army','강제로 군대에 입대한 한국인들',122,0,'전쟁 동원과 학교생활',(.035,.61,.49,.89),'한국인들은 일제의 침략 전쟁에 강제로 동원되었어요.')
add('metal','무기를 만들려고 빼앗은 금속 제품들',122,0,'전쟁 동원과 학교생활',(.52,.61,.95,.91),'일제는 전쟁에 필요한 금속 제품을 빼앗았어요.')
add('textbook','일제 강점기 국어 교과서',123,0,'전쟁 동원과 학교생활',(.15,.24,.44,.43),'당시 국어 교과서가 일본어로 쓰여 있음을 보여 줘요.',True)
add('classroom','일제 강점기의 수업 모습',123,0,'전쟁 동원과 학교생활',(.46,.40,.81,.61),'일제는 한국어와 한국 역사 교육을 금지하고 일본어를 가르쳤어요.')
add('students','독립 만세를 외치며 행진하는 여학생들',124,1,'3·1 운동의 확산',(.03,.64,.65,.97),'학생을 비롯한 여러 사람이 3·1 운동에 참여했어요.')
add('kim-gu','김구',126,1,'대한민국 임시 정부',(.505,.585,.69,.75),'대한민국 임시 정부에서 활동하며 한인 애국단을 조직했어요.',True,'person')
add('yun-bonggil','윤봉길',125,1,'대한민국 임시 정부',(.82,.70,.92,.86),'상하이 훙커우 공원에서 의거를 일으켰어요.',True,'person')
add('kim-jwajin','김좌진',126,1,'무장 독립운동',(.41,.235,.505,.31),'다른 독립군과 함께 청산리에서 일본군을 물리쳤어요.',True,'person')
add('hong-beomdo','홍범도',126,1,'무장 독립운동',(.79,.29,.90,.40),'이끄는 독립군 부대가 봉오동 전투에서 승리했어요.',True,'person')
add('kim-gu-card','김구와 윤봉길',125,1,'대한민국 임시 정부',(.71,.70,.94,.89),'김구와 윤봉길은 한인 애국단의 활동으로 독립운동에 힘썼어요.')
add('rice-tower','쌀가마로 쌓은 탑',128,2,'새로운 도시의 등장',(.05,.57,.29,.89),'일제가 군산항을 넓힌 일을 기념하며 쌀가마를 쌓아 만든 탑이에요.')
add('customs','옛 군산 세관',128,2,'새로운 도시의 등장',(.29,.58,.95,.87),'수출입 물품의 세금을 정하고 걷는 일을 맡았어요.',True)
add('football','제1회 경평 축구전 전단',129,2,'대중문화와 일상생활',(.46,.27,.74,.41),'경성과 평양 대표팀의 축구 경기는 많은 인기를 끌었어요.',True)
add('department','종로에 있던 한 백화점',129,2,'대중문화와 일상생활',(.54,.55,.98,.73),'승강기와 자동계단을 갖춘 백화점이 인기를 끌었어요.')
add('shinheung','신흥 무관 학교 옛터 추정지',130,2,'해외 이주와 독립운동 지원',(.57,.43,.94,.58),'만주에 세운 신흥 무관 학교의 옛터로 추정하는 곳이에요.')
add('mine','일본 광산에 강제로 동원된 한국인',130,2,'해외 이주와 독립운동 지원',(.075,.73,.52,.89),'일제의 침략 전쟁 때문에 강제로 끌려간 사람도 있었어요.')
add('hawaii','하와이 사탕수수 농장에서 일하는 한국인',130,2,'해외 이주와 독립운동 지원',(.54,.73,.95,.90),'하와이 이주민은 일하며 번 돈을 독립운동 자금으로 보내기도 했어요.')
add('children','세계 어린이 운동 발상지 기념비',131,3,'권리와 차별에 맞선 사람들',(.59,.025,.96,.295),'방정환은 어린이를 인격적으로 대할 것을 주장하고 어린이날을 만들었어요.')
add('gang-juryong','을밀대와 강주룡',131,3,'권리와 차별에 맞선 사람들',(.04,.505,.49,.90),'강주룡은 노동자 임금 삭감에 반대해 을밀대 지붕에 올라 시위했어요.')
add('shin-chaeho','신채호',132,3,'우리 역사와 우리말 지키기',(.20,.29,.41,.465),'역사책으로 일제의 역사 왜곡을 반박하고 자부심과 애국심을 심어 주었어요.',True,'person')
add('dictionary','큰사전 원고',132,3,'우리 역사와 우리말 지키기',(.54,.29,.86,.477),'조선어 학회가 우리말 사전을 만들려고 작성한 원고예요.',True)
add('jeon-hyeongpil','전형필',132,3,'문화유산 지키기',(.105,.50,.30,.735),'재산을 들여 문화유산을 사들여 지켰어요.',True,'person')
add('celadon','청자 모자원숭이모양 연적',132,3,'문화유산 지키기',(.735,.535,.89,.72),'전형필이 일본 사람에게서 되찾은 고려청자예요.',True)
for row in rows:
 im=ImageOps.exif_transpose(Image.open(base/row['source'])).convert('RGB');crop=im.crop(tuple(round(v*(im.width if i%2==0 else im.height)) for i,v in enumerate(row['crop'])));crop.thumbnail((1400,1400));out=repo/'dist'/row['image'];out.parent.mkdir(parents=True,exist_ok=True);crop.save(out,quality=92)
(repo/'dist/occupation-photos.js').write_text('const OCCUPATION_PHOTOS='+json.dumps(rows,ensure_ascii=False,indent=1)+';\nif(typeof module!=="undefined")module.exports=OCCUPATION_PHOTOS;\n',encoding='utf-8')
for start in range(0,len(rows),12):
 sheet=Image.new('RGB',(1400,3*290),'white');d=ImageDraw.Draw(sheet)
 for i,r in enumerate(rows[start:start+12]):
  im=Image.open(repo/'dist'/r['image']);im.thumbnail((335,250));x=i%4*350;y=i//4*290;sheet.paste(im,(x,y+25));d.text((x,y),r['key']+' p'+r['page'],fill='black')
 sheet.save(base/f'occupation-crops-{start//12}.jpg')
print('Extracted',len(rows),'photos;',sum(r['quiz'] for r in rows),'quiz pictures')
