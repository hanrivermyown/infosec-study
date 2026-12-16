/* 컨셉 레지스트리 (메타 정보만). 화면·조작·학습 콘텐츠 표현은 concepts/<id>.js 가 전부 직접 만든다.
   format = 그 컨셉만의 학습 방식. ready:false 는 선택창에 '준비중'으로 표시. */
window.CONCEPTS = [
  { id:'cyber',    ready:true,  color:'#b3261e', name:'사이버수사대 사건파일',  tagline:'침해사고 5건을 해결하는 신입 수사관',        format:'코르크 보드 + 서류철 · 증거물 풀이' },
  { id:'bbs',      ready:true,  color:'#1c1cff', name:'90년대 PC통신 BBS',      tagline:'14400bps 모뎀으로 접속하는 보안 동호회',     format:'터미널 · 번호/명령어 직접 입력' },
  { id:'worksheet',ready:true,  color:'#e8b100', name:'90년대 학습지',          tagline:'빨간 펜 채점과 칭찬 도장으로 공부',         format:'인쇄 시험지 한 장 · 일괄 채점' },
  { id:'office',   ready:true,  color:'#3b82f6', name:'보안회사 신입사원',      tagline:'사내 메신저로 업무 지시를 받으며 승진',      format:'사내 메신저 · 답장 골라 보내기' },
  { id:'hackerrpg',ready:true , color:'#16a34a', name:'해커 길드 RPG',          tagline:'의뢰를 받고 보상을 챙기는 길드원',           format:'NPC 대화창 · 퀘스트 수락/보상' },
  { id:'dungeon',  ready:true,  color:'#7c3aed', name:'던전 크롤러',            tagline:'층마다 보스(과목)를 쓰러뜨리는 탐험',        format:'층 지도 이동 · 턴제 전투' },
  { id:'station',  ready:true,  color:'#0ea5e9', name:'우주정거장 보안관제',    tagline:'경보음 속에서 이상 신호를 분석하는 관제사',  format:'관제 콘솔 · 계기판과 경보' },
  { id:'detective',ready:true,  color:'#78716c', name:'탐정사무소 추리',        tagline:'단서를 모아 범인을 추리하는 탐정',           format:'단서 연결 추리판 · 정답이 단서 해금' },
  { id:'zombie',   ready:true,  color:'#65a30d', name:'좀비 아포칼립스',        tagline:'방어선을 세워 마지막 거점을 지키는 생존자',  format:'거점 방어 · 명령어 빈칸 채우기' },
  { id:'magic',    ready:true , color:'#a855f7', name:'마법학교 주문서',        tagline:'암호 주문과 방어 마법을 배우는 신입생',      format:'두루마리 주문서 · 책장 넘김' },
  { id:'cvs',      ready:true,  color:'#f97316', name:'편의점 야간 알바',       tagline:'수상한 손님과 POS를 지키는 야간 근무',       format:'POS 손님 응대 · 모의고사' },
  { id:'heist',    ready:true , color:'#eab308', name:'금고털이 케이퍼',        tagline:'은행 보안을 거꾸로 읽는 설계팀',             format:'작전 설계도 · 팀원 배치' },
  { id:'spy',      ready:true,  color:'#334155', name:'스파이 첩보기관',        tagline:'암호 전문과 요원 인증을 다루는 정보요원',    format:'전문 해독 · 계산 문제' },
  { id:'monster',  ready:true,  color:'#ef4444', name:'몬스터 도감 수집',       tagline:'공격 기법을 도감처럼 수집하고 진화시키기',   format:'도감 포획 · 쌍둥이 개념 구별' },
  { id:'arcade',   ready:true,  color:'#ec4899', name:'레트로 오락실',          tagline:'동전 넣고 스테이지를 깨는 아케이드',         format:'제한시간·목숨 · 스테이지 클리어' },
  { id:'er',       ready:true,  color:'#14b8a6', name:'병원 응급실',            tagline:'침해사고 환자를 분류하는 응급의',            format:'환자 차트 진단 · 단계별 사고 대응' },
  { id:'cooking',  ready:true,  color:'#d97706', name:'요리 경연 레시피',       tagline:'보안 재료를 조합해 코스를 완성하는 셰프',    format:'레시피 카드 · 조리 순서 맞추기' },
  { id:'pirate',   ready:true , color:'#0369a1', name:'해적선 항해일지',        tagline:'바다 위 위협을 피해 보물섬(합격)으로',       format:'항해 지도 · 항해일지 기록' },
  { id:'escape',   ready:true,  color:'#9333ea', name:'방탈출 카페',            tagline:'문제를 풀어야 다음 방 문이 열리는 탈출',     format:'자물쇠 퍼즐 · CCTV OX 판별' },
  { id:'club',     ready:true , color:'#f43f5e', name:'학교 보안 동아리',       tagline:'알림장과 쪽지시험으로 공부하는 동아리',     format:'시간표·알림장 · 쪽지시험' }
];
