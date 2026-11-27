# from manito to song ji won 🎅🦌

ASCII 산타·루돌프가 빙글빙글 도는 마니또 응원 메시지 사이트입니다.

- 메시지 보내기 → 반짝이가 루돌프 빨간 코로 날아가서 "팡!" 터지고, 메시지가 튀어나와 주위를 떠다녀요
- 드래그: 돌려보기 · 휠/핀치: 확대 · 더블클릭: 원위치 · 꾹 누르기: 눈사람 만들기
- 내가 쓴 메시지는 수정/삭제 가능 (이 브라우저에서만)
- 관리자: `사이트주소/#admin=설정한키` 로 한 번 열면 모든 메시지 삭제 가능

## 파일 구성
- index.html — 화면 전체
- assets/enter.svg — 전송 버튼 아이콘
- netlify/functions/notes.mjs — 메시지 저장 서버 (/api/notes)
- package.json, netlify.toml — Netlify 설정

## 배포
GitHub 저장소에 이 폴더 내용을 올리고 → Netlify에서 "Import from Git"으로 연결하세요.
(드래그앤드롭 배포는 서버 함수가 안 올라가서 메시지가 저장되지 않아요.)
환경변수 ADMIN_KEY 를 넣으면 관리자 삭제 기능이 켜집니다.
