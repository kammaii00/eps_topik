"""교재 어휘(tb1/tb2_vocab.json) + 크메르어·이모지(km_*.tsv) + 과 정보(units.tsv)를 합쳐
단어앱 데이터(words/src/data/words.json, topics.json)를 만든다.

실행: python3 pipeline/vocab/build_words.py   (저장소 루트에서)
"""
import glob
import hashlib
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
TB = os.path.join(ROOT, 'pipeline', 'data', 'textbook')
OUT = os.path.join(ROOT, 'words', 'src', 'data')

# OCR 오류·합쳐진 항목 수정: (과, 원래 단어) → [(단어, 영어 뜻), ...] (빈 목록이면 버림)
FIXES = {
    (20, '한복'): [('한복', 'hanbok (traditional Korean clothing)'), ('회원 가입', 'sign up (an account)')],
    (20, '애플리케이션'): [('애플리케이션(앱)', 'phone application (app)')],
    (20, '에스엔에스'): [('에스엔에스(SNS)', 'social media (SNS)')],
    (22, '된장찌개'): [('된장찌개', 'doenjang-jjigae (soybean paste stew)'), ('마스크', 'mask')],
    (23, '국제 특급 우편'): [('국제 특급 우편(EMS)', 'Express Mail Service (EMS)')],
    (23, '받는 사람/'): [('받는 사람', 'recipient')],
    (23, '보내는 사람/'): [('보내는 사람', 'sender')],
    (24, '현금인출기'): [('현금인출기(ATM)', 'automated teller machine (ATM)')],
    (25, '외국인근로자'): [('외국인근로자지원센터', 'Foreign Workers Support Center')],
    (31, 'ㅣ 작업(하다)'): [('작업(하다)', 'work, to work')],
    (33, 'Stc}=(StChp)'): [('말다툼(하다)', 'argument, to argue')],
    (36, '-별'): [],
    (38, 'OIA} LetO|H]'): [('일자 드라이버', 'flat-head screwdriver')],
    (41, '하얄다'): [('하얗다', 'to be white')],
    (43, '_ | 양'): [],
    (45, 'HHO]'): [('곡괭이', 'pickaxe')],
    (45, '씨우다'): [('씌우다', 'to cover')],
    (47, '닷'): [('닻', 'anchor')],
    (48, '° 에어리스'): [('에어리스 스프레이건', 'airless spray gun')],
    (48, '스프레이 펌프'): [('에어리스 스프레이 펌프', 'airless spray pump')],
    (50, 'o ㅣ 밑동'): [('밑동', 'base (of a tree)')],
    (51, '0440 카드'): [('DND 카드', 'do not disturb card')],
    (52, '깜기(필러)'): [('필러', 'peeler')],
    (52, 'tO] LEC}'): [('싹이 나다', 'to sprout')],
    (55, '내ㅁ 램프'): [('LED 램프', 'LED lamp')],
    (55, '절연 장갑'): [('절연 장갑', 'insulating gloves')],
    (55, '절연 장화'): [('절연 장화', 'insulating boots')],
    (57, '(고용허가제)'): [('한국어능력시험', 'Test of Proficiency in Korean')],
    (57, '작성(하다)'): [('작성(하다)', 'writing, to fill out')],
    (59, '확인서'): [],
    (59, '지방'): [('지방고용노동청', 'regional employment and labor office')],
    (59, '출입국ㆍ외국인'): [('출입국·외국인청', 'immigration office')],
    (59, '귀국(하다)'): [('귀국(하다)', 'returning home, to return home')],
    (60, '외국인 근로자'): [('외국인 근로자 전용 보험', 'insurance for foreign workers')],
}

# 소리 내어 읽을 글자(TTS)를 따로 정해야 하는 단어
SAY = {'K-댄스': '케이 댄스', 'K-드라마': '케이 드라마', 'K-뷰티': '케이 뷰티', 'K-예능': '케이 예능',
       'K-웹툰': '케이 웹툰', 'K-팝': '케이팝', 'K-푸드': '케이 푸드', 'LED 램프': '엘이디 램프',
       'DND 카드': '디엔디 카드', '저/나': '저, 나', '에게/한테': '에게, 한테'}


def say_text(ko: str) -> str:
    # 화면 표기에서 읽을 글자를 만든다: '공부(하다)'→'공부하다', '(EMS)' 같은 괄호는 뺀다
    if ko in SAY:
        return SAY[ko]
    s = re.sub(r'\((하다|되다)\)', r'\1', ko)
    s = re.sub(r'\(물을\)\s*', '물을 ', s)
    s = re.sub(r'\([^)]*\)', '', s).strip()
    if '/' in s:
        s = s.split('/')[0].strip()
    return s


def load_vocab():
    # 교재 1·2권 어휘를 읽어 수정 규칙을 적용한 (과, 단어, 영어) 목록을 만든다
    raw = json.load(open(os.path.join(TB, 'tb1_vocab.json'))) + json.load(open(os.path.join(TB, 'tb2_vocab.json')))
    out, seen = [], set()
    for w in raw:
        unit, ko, en = w['unit'], w['word'].strip(), w['en'].strip()
        if ko == '부록':  # 색인 쪽 번호와 섞인 항목: '어휘 색인 371 계절 seasons'
            m = re.match(r'어휘 색인 \d+ (\S+) (.+)', en)
            if not m:
                continue
            ko, en = m.group(1), m.group(2)
        for k, e in FIXES.get((unit, ko), [(ko, en)]):
            key = (unit, k, e)
            if key in seen:
                continue
            seen.add(key)
            out.append((unit, k, e))
    return out


def load_km():
    # km_*.tsv 를 과별 {단어: [(이모지, 크메르어), ...]} 로 읽는다 (같은 과의 동음이의어는 순서대로)
    table, unit = {}, None
    for path in sorted(glob.glob(os.path.join(HERE, 'km_*.tsv'))):
        for line in open(path, encoding='utf-8'):
            line = line.rstrip('\n')
            if not line or line.startswith('# '):
                continue
            if re.fullmatch(r'#\d+', line):
                unit = int(line[1:])
                continue
            ko, emoji, km = line.split('\t')
            table.setdefault(unit, {}).setdefault(ko, []).append((None if emoji == '-' else emoji, km))
    return table


def build_topics(words, curriculum):
    # units.tsv 와 교재 구성표로 주제(과) 목록을 만든다 (단어가 있는 과만)
    topics = []
    for line in open(os.path.join(HERE, 'units.tsv'), encoding='utf-8'):
        if line.startswith('#') or not line.strip():
            continue
        unit, emoji, kmt, ent = line.rstrip('\n').split('\t')
        c = curriculum[int(unit)]
        if any(w['unit'] == int(unit) for w in words):
            topics.append({'id': f'u{unit}', 'unit': int(unit), 'theme': c['theme'], 'book': c['book'],
                           'emoji': emoji, 'ko': c['title'], 'km': kmt, 'en': ent})
    return topics


def main():
    vocab = load_vocab()
    km = load_km()
    curriculum = {u['unit']: u for u in json.load(open(os.path.join(TB, 'curriculum.json')))['units']}
    words, missing, ids = [], [], set()
    for unit, ko, en in vocab:
        rows = km.get(unit, {}).get(ko)
        if not rows:
            missing.append(f'{unit}\t{ko}\t{en}')
            continue
        emoji, kmtext = rows.pop(0)
        wid, n = f'u{unit}-{ko}', 2
        while wid in ids:
            wid, n = f'u{unit}-{ko}~{n}', n + 1
        ids.add(wid)
        say = say_text(ko)
        words.append({'id': wid, 'topic': f'u{unit}', 'unit': unit, 'ko': ko, 'say': say, 'emoji': emoji,
                      'km': kmtext, 'en': en, 'audio': hashlib.sha1(say.encode('utf-8')).hexdigest()[:16]})
    leftover = [f'{u}\t{k}' for u, d in km.items() for k, rows in d.items() for _ in rows]
    topics = build_topics(words, curriculum)

    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, 'words.json'), 'w', encoding='utf-8') as f:
        json.dump(words, f, ensure_ascii=False, separators=(',', ':'))
    with open(os.path.join(OUT, 'topics.json'), 'w', encoding='utf-8') as f:
        json.dump(topics, f, ensure_ascii=False, indent=1)
    print(f'단어 {len(words)}개 (이모지 {sum(1 for w in words if w["emoji"])}개), 주제 {len(topics)}개, '
          f'오디오 {len({w["audio"] for w in words})}개')
    if missing:
        print(f'⚠️ 크메르어 뜻 없음 {len(missing)}개:\n  ' + '\n  '.join(missing))
    if leftover:
        print(f'⚠️ 교재에 없는 tsv 행 {len(leftover)}개:\n  ' + '\n  '.join(leftover))
    return 1 if missing else 0


if __name__ == '__main__':
    sys.exit(main())
