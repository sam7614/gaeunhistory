from pathlib import Path
import json
from PIL import Image,ImageOps,ImageDraw
repo=Path(__file__).resolve().parents[1]
base=repo.parent
# Normalized bounds follow EXIF orientation; only crop the supplied textbook pages.
rows=[]
def add(chapter,key,name,page,concept,rect,source=None):
 if source is None:
  if chapter=='three': source='신라/KakaoTalk_20261009_131304504'+('' if page==49 else f'_{49-page:02d}')+'.jpg'
  elif chapter=='goryeo': source='고려/KakaoTalk_20261104_222001800'+('' if page==67 else f'_{ {52:15,53:14,54:12,55:10,56:13,57:11,58:9,59:8,60:7,61:6,62:5,63:4,64:3,65:2,66:1}[page]:02d}')+'.jpg'
  else: source=f'조선_읽기/IMG_{page+6682 if page<=85 else page+6681}.jpg'
 rows.append(dict(chapter=chapter,key=key,label=name,page=str(page),concept=concept,source=source,crop=rect,image=f'photos/{chapter}/map-{key}.jpg'))
add('three','seven-sword','칠지도',33,'백제의 건국과 발전',(.18,.63,.30,.865))
add('three','gwanggaeto','광개토 대왕릉비',33,'고구려의 건국과 발전',(.56,.615,.71,.865))
add('three','jinheung','서울 북한산 신라 진흥왕 순수비',34,'신라의 건국과 발전',(.035,.71,.28,.91))
add('three','iron','덩이쇠',34,'가야의 발전과 변화',(.60,.73,.94,.82))
add('three','wanghoedo','중국에 방문한 삼국 사신의 모습 — 왕회도',36,'중국·북방 민족·서역과 교류',(.68,.435,.95,.60))
add('three','afrasiab','아프라시아브 궁전 벽화',36,'중국·북방 민족·서역과 교류',(.12,.73,.45,.88))
add('three','glass','경주 황남 대총에서 발견된 유리 제품',36,'중국·북방 민족·서역과 교류',(.49,.75,.67,.87))
add('three','sword','경주 계림로 보검',36,'중국·북방 민족·서역과 교류',(.70,.75,.94,.91))
add('three','susanri','고구려 수산리 고분 벽화',37,'일본에 문화를 전함',(.15,.26,.35,.48))
add('three','takamatsu','일본 다카마쓰 고분 벽화',37,'일본에 문화를 전함',(.37,.26,.56,.48))
add('three','pensive','삼국 시대의 금동 미륵보살 반가 사유상',37,'일본에 문화를 전함',(.61,.38,.77,.64))
add('three','japan-pensive','일본의 목조 미륵보살 반가 사유상',37,'일본에 문화를 전함',(.79,.38,.94,.65))
add('three','gaya-crown','가야 금동관',37,'일본에 문화를 전함',(.39,.78,.53,.88))
add('three','japan-crown','일본 금동관',37,'일본에 문화를 전함',(.56,.77,.71,.89))
add('three','sogdian','발해 성터에서 발견된 소그드 은화',38,'발해의 교류와 해동성국',(.09,.25,.31,.40))
add('three','warrior','경주 원성왕릉 무인석',38,'통일신라의 교류',(.70,.335,.94,.78))
add('three','anak','안악 3호분의 부엌·고기 창고·수레 창고',41,'귀족의 생활',(.06,.255,.93,.48))
add('three','outing','수산리 고분의 귀족 나들이',41,'귀족의 생활',(.065,.66,.94,.88))
add('three','yeonga-back','금동 연가 7년명 여래 입상의 뒷면',44,'고구려의 문화',(.26,.53,.405,.72))
add('three','dancing','무용총에 그려진 춤추는 사람들',44,'고구려의 문화',(.46,.64,.96,.85))
add('three','king-ornament','무령왕릉에서 나온 왕관 꾸미개',45,'백제의 문화',(.50,.55,.76,.72))
add('three','bunhwang','경주 분황사 모전석탑',46,'신라와 가야의 문화',(.52,.015,.955,.24))
add('three','rider-cup','도기 기마 인물형 뿔잔',46,'신라와 가야의 문화',(.52,.55,.66,.72))
add('three','armor','판갑옷과 투구',46,'신라와 가야의 문화',(.70,.55,.85,.72))
add('three','gaya-tombs','고령 지산동 고분군',46,'신라와 가야의 문화',(.07,.86,.97,.94))
add('three','bulguksa','경주 불국사 전경',47,'통일신라의 문화',(.025,.60,.965,.90))
add('three','three-story','경주 불국사 삼층 석탑',47,'통일신라의 문화',(.025,.225,.31,.72))
add('three','dharani','무구정광대다라니경',47,'통일신라의 문화',(.33,.435,.75,.505))
add('three','balhae-lantern','발해의 석등',48,'발해의 문화',(.105,.025,.39,.52))
add('three','goguryeo-tile','고구려 수막새',48,'발해의 문화',(.425,.305,.665,.51))
add('three','balhae-tile','발해 수막새',48,'발해의 문화',(.69,.305,.94,.51))
add('three','imsin','임신서기석',48,'불교와 유교',(.82,.56,.95,.78))
add('goryeo','wanggeon','왕건 청동상',52,'후삼국과 고려 건국',(.025,.66,.43,.999))
add('goryeo','mirror','배가 그려진 고려 시대의 청동 거울',56,'다양한 나라와 교류',(.69,.50,.945,.72))
add('goryeo','lacquer','나전 칠기',56,'수출품과 수입품',(.825,.855,.955,.93))
add('goryeo','tomb-mural','밀양 박익 묘 벽화의 인물 모습',58,'양인과 천인',(.10,.51,.92,.87))
add('goryeo','inheritance','재산 상속 모습 — 교과서 그림',59,'가족 안의 권리와 의무',(.10,.26,.49,.47))
add('goryeo','panjeon','합천 해인사 장경판전',62,'팔만대장경',(.04,.53,.965,.93))
add('goryeo','dolmen','고인돌 — 이전 시대 복습 자료',67,'단원 마무리: 이전 시대의 무덤',(.10,.235,.355,.385))
add('joseon','samjeondo','서울 삼전도비',78,'병자호란',(.79,.205,.965,.48))
add('joseon','hyanggyo','강릉향교 명륜당',81,'교육과 과거 시험',(.55,.455,.915,.605))
add('joseon','sungkyunkwan','성균관 명륜당',81,'교육과 과거 시험',(.17,.58,.49,.755))
add('joseon','board','승경도판',87,'양반집 어린이의 승경도놀이',(.50,.10,.77,.305))
add('joseon','yunmok','윤목',87,'양반집 어린이의 승경도놀이',(.65,.32,.75,.385))
# g-rite is already extracted, but was not linked to the mindmap.
extra=dict(chapter='goryeo',key='rite',label='제사를 모시는 모습 — 교과서 그림',page='59',concept='가족 안의 권리와 의무',source='고려/KakaoTalk_20261104_222001800_08.jpg',image='photos/goryeo/g-rite.jpg')
for row in rows:
 im=ImageOps.exif_transpose(Image.open(base/row['source'])).convert('RGB')
 crop=im.crop(tuple(round(v*(im.width if i%2==0 else im.height)) for i,v in enumerate(row['crop'])))
 crop.thumbnail((1500,1500))
 out=repo/'dist'/row['image'];out.parent.mkdir(parents=True,exist_ok=True);crop.save(out,quality=92)
output=rows+[extra]
(repo/'dist/mindmap-photo-additions.js').write_text('/* Supplied textbook photo crops, with page and concept provenance. */\nconst MINDMAP_PHOTO_ADDITIONS='+json.dumps(output,ensure_ascii=False,indent=1)+';\nif(typeof module!=="undefined")module.exports=MINDMAP_PHOTO_ADDITIONS;\n',encoding='utf-8')
for start in range(0,len(rows),16):
 sheet=Image.new('RGB',(1400,4*285),'white');d=ImageDraw.Draw(sheet)
 for i,row in enumerate(rows[start:start+16]):
  im=Image.open(repo/'dist'/row['image']);im.thumbnail((335,245));x=i%4*350;y=i//4*285;sheet.paste(im,(x,y+30));d.text((x,y),row['key']+' p'+row['page'],fill='black')
 sheet.save(base/f'mindmap-added-crops-{start//16}.jpg',quality=92)
print('New crops:',len(rows),'new mindmap links:',len(output))
