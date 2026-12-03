# ADK 대시보드 Mobile

별도 서버 빌드 없이 배포할 수 있는 학교 대시보드입니다. 배포 파일인 `index.html`, `manifest.json`, `service-worker.js`, `assets/`를 같은 상대 경로로 유지하세요. GitHub Pages의 저장소 하위 경로에서도 동작합니다.

## PWA

- HTTPS 또는 localhost에서 앱 설치와 서비스 워커를 지원합니다.
- 설정의 **앱 설치 및 오프라인**에서 설치하거나 업데이트를 확인할 수 있습니다. iPhone/iPad는 Safari의 공유 메뉴 → **홈 화면에 추가**를 이용합니다.
- 처음 온라인으로 접속해 오프라인 준비가 완료되면 앱 화면, Pretendard 폰트, QR/바코드 라이브러리를 기기에 저장합니다.
- 사용자가 저장한 일정·설정과 기존 유효 기간 안에 조회한 급식·시간표·학사 일정은 오프라인에서 사용할 수 있습니다. 학교 검색과 최신 날씨 등 새로운 서버 정보에는 인터넷 연결이 필요합니다.
- 새 버전은 백그라운드에서 완전히 내려받은 다음 안내합니다. 사용자가 **업데이트**를 눌렀을 때 활성화하고 새로고침합니다.
- 배포 파일을 수정할 때마다 `service-worker.js`의 `VERSION`도 변경하세요. HTML과 정적 파일을 함께 캐싱해 실행 중인 버전이 섞이지 않도록 합니다. 다른 앱의 캐시는 지우지 않습니다.

## 디자인

Pretendard Variable을 로컬에서 제공하며, 시간표 이미지 내보내기에도 같은 폰트를 사용합니다. 초기 설정의 입력창·선택창·검색 버튼은 pill 형태입니다.

리퀴드 글래스는 내비게이션·선택 슬라이더·주요 실행 버튼에 제한합니다. 평소에는 읽기 쉬운 CSS 유리 표면을 사용하고, 누르거나 이동하는 동안만 WebGL 굴절과 반사를 표시합니다. 슬라이더의 트랙은 그대로 유지하며 손잡이만 유리 렌즈로 바뀝니다. 시간표 과목, 목록과 검색 결과는 단순한 표면을 사용합니다. 장식용 윤곽선은 없으며 키보드 포커스 표시는 유지합니다.

다크 모드 내비게이션은 회색 캡슐 바·어두운 선택 영역·흰색 아이콘과 라벨을 유지합니다. 라이트 모드에서는 밝은 반투명 바와 회색 기본 라벨, 진한 회색 선택 영역과 흰색 선택 라벨을 사용합니다. 바 전체에는 WebGL을 적용하지 않고, 선택 표시자가 실제로 이동하는 동안에만 굴절을 표시합니다. 리퀴드 글래스가 적용된 버튼·슬라이더는 아이콘과 텍스트를 별도 전경 텍스처로 그려 렌즈에 맞춰 굴절시킵니다. 렌즈 아래의 원본 글리프만 마스킹해 이중 표시를 방지하며, 효과가 끝나면 원본을 복원합니다. 효과 레이어는 포인터 입력을 가로채지 않습니다.

홈 편집과 과목 편집 버튼은 클릭하지 않아도 리퀴드 글래스를 표시하는 예외입니다. 홈 화면의 편집 버튼은 자동으로 숨겨지지 않고 항상 표시됩니다.

WebGL2를 지원하지 않거나 동작 줄이기·대비 증가 설정을 사용하는 환경에서는 CSS로 표시합니다. 애니메이션이 끝나면 공통 렌더러도 멈춥니다.

참고 자료:

- [Apple Liquid Glass 소개와 공식 이미지](https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/) — Apple Music의 떠 있는 탭 바, 부드러운 선택 표시자, 밝고 어두운 반투명 표면의 비율을 참고했습니다. Apple 이미지는 앱에 포함하지 않습니다.
- [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) — 공통 WebGL 엔진과 DOM 스냅샷을 사용하며, 기존 HTML 컨트롤에 맞춘 어댑터를 제공합니다.

## 성능과 재질 일관성

CSS와 WebGL은 같은 `--glass-material` 값을 사용합니다. 페이드 중의 투명한 배경색을 저장하지 않으므로 테마를 바꾸거나 빠르게 누를 때도 재질 색상이 뒤집히지 않습니다.

캘린더는 날짜 노드와 일정 결과를 캐시하고 변경된 날짜만 갱신합니다. 편집 취소·닫기는 전체 캘린더를 다시 만들지 않습니다. 색상 우선순위는 유지하면서 범위 검색과 날짜별 조회 비용을 줄였습니다. 홈 편집은 스케줄 편집과 같은 확장·축소 시간으로 전환하며, 상시 편집 버튼을 위한 예전 마우스 추적·숨김 타이머는 제거했습니다.

유리 표면은 움직이는 동안 주변 캡처를 재사용하고, 글리프 마스크도 실제 변화가 있을 때만 갱신합니다. 화면 밖의 캡처 메모리는 해제하며 멈춘 렌더러는 프레임을 계속 요청하지 않습니다.

## 개발 및 빌드

Node.js와 pnpm 환경에서 실행합니다.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
```

`styles/tailwind.css`와 `tailwind.config.cjs`에서 정적 CSS를 생성하고, `src/liquid-glass/adapter.ts`를 `assets/glass.js`로 번들링합니다. 생성된 `assets/tailwind.css`와 `assets/glass.js`도 배포에 포함해야 합니다. 이미 생성된 파일은 저장소에 포함되어 있어 GitHub Pages 배포 시 추가 빌드가 필요하지 않습니다.

## 외부 코드와 라이선스

- Liquid Glass의 `engine.ts`, `dom-snapshot.ts`: MIT, Copyright © 2026 Bilal Abdullah Gürşen. 2026-12-03 공식 Button 레지스트리의 소스를 `src/liquid-glass/vendor/`에 포함했습니다. 엔진에는 전경 글리프 굴절 옵션을 추가했습니다. 라이선스는 같은 폴더의 `LICENSE`입니다.
- Pretendard 1.3.9: SIL Open Font License 1.1. `assets/fonts/OFL.txt`.
- html5-qrcode 2.3.8: Apache License 2.0. `assets/vendor/html5-qrcode-LICENSE`.
- JsBarcode 3.11.0: MIT. `assets/vendor/JsBarcode-MIT-LICENSE.txt`.
