# Web portfolio

[포트폴리오 보기](https://nolgazz12.github.io/web-portfolio/) · [NELORA V3](https://nolgazz12.github.io/web-portfolio/nelora-v3/) · [NELORA V2](https://nolgazz12.github.io/web-portfolio/nelora/)

V3는 V2의 `nelora/` 폴더에 있는 기본 스타일, 서체, 제품 이미지를 함께 사용합니다. 로컬 미리보기는 저장소 루트에서 `python -m http.server 8000 --bind 127.0.0.1`로 실행하세요. NELORA는 가상 브랜드로 만든 시연용 프로젝트이며 문의와 소식 변경 사항은 현재 브라우저에만 저장됩니다.

## 프로젝트

- [HG Works](studio/) · 제작 사례와 문의 문안 작성. 외부 전송은 하지 않습니다.
- [Yeobaek](yeobaek/) · 공간 갤러리, 가상 예산 계산, 계획서 출력. 사진 출처는 해당 폴더의 CREDITS.md를 참고하세요.
- [Orderly](orderly/) · 예시 주문·재고·출고 관리, 필터별 CSV 저장. 현재 브라우저의 로컬 저장소만 사용합니다.
- 전체 사이트에서 `nelora/Pretendard.woff2` 서체를 공용으로 사용합니다.

## 새 작품 등록

1. 루트에 영문 소문자 폴더를 만들고 `index.html`과 공개 가능한 자산만 넣습니다. 링크와 자산은 상대 경로를 사용합니다.
2. 루트 `index.html`에 작품 소개와 링크를 추가합니다. 영상이 있다면 해당 작품 폴더의 MP4를 연결합니다.
3. 배포 전 모바일과 데스크톱 화면을 확인합니다. 실제 고객 데이터·인증 정보·비공개 파일은 등록하지 않습니다.

공용 서체: Pretendard Variable ([OFL](nelora/OFL.txt)).
