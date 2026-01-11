# Tauri Note App Boilerplate

Tauri v2와 React 19를 기반으로 한 실무용 데스크톱 노트 앱 스타터 킷입니다. 단순 설정을 넘어 Notion 스타일 에디터와 로컬 이미지 최적화 로직이 포함된 완성된 앱 환경을 제공합니다.

> **[🇺🇸 English README](./README.md)**

![Preview](https://aibdezgmtmcjqvamepre.supabase.co/storage/v1/object/public/note-images/19214dd2-4b23-4800-a767-b8710b922eb1/53da92ac-abd5-4e73-8d3e-72f481be87c7.png)
*에디터, 미리보기, 슬래시 커맨드가 통합된 실시간 분할 뷰*

## 대상 사용자

- 로컬 우선(Local-first) 데스크톱 애플리케이션을 개발하려는 경우.
- Rust의 고성능과 React의 빠른 UI 개발 속도를 동시에 활용하려는 팀.
- 보안이 중요하며 오프라인 파일 관리가 필수적인 프로젝트.

## 핵심 기능

- **고급 에디터**: CodeMirror 6 기반 엔진, 텍스트와 실시간 동기화되는 체크박스 위젯, 정밀 스크롤 동기화, 슬래시 메뉴(/).
- **시각화**: Mermaid 다이어그램(Flowchart, Sequence, Mindmap) 네이티브 지원.
- **이미지 처리**: 외부 서비스 의존성 없는 Rust 기반 로컬 WebP 최적화 및 저장.
- **네이티브 연동**: 시스템 트레이 지원, 커스텀 윈도우 종료 흐름, 보안이 강화된 파일 입출력.
- **현대적 UI**: Shadcn/UI 및 Tailwind CSS v4를 사용한 간결하고 전문적인 디자인.

## 시작하기

### 필수 조건
- Node.js (v18 이상)
- Rust (최신 안정 버전)
- C++ 빌드 도구 (Windows 사용자 전용)

### 설치
```bash
git clone https://github.com/qetqet910/tauri-note-app-boilerplate.git
cd tauri-note-app-boilerplate
npm install
```

### 실행
```bash
npm run tauri:dev
```
*참고: `npm run dev`는 웹 UI 레이아웃 확인용이며, Tauri API는 데스크톱 환경에서만 작동합니다.*

## 프로젝트 구조

```bash
src/
├── components/
│   ├── editor/      # 에디터 코어, 플러그인, 마크다운 로직
│   └── ui/          # 기본 Shadcn UI 컴포넌트
├── hooks/           # 이미지 업로드 및 스크롤 동기화 로직
├── lib/                     # 핵심 유틸리티 및 Tauri 환경 헬퍼
├── test/            # 테스트 코드 및 설정
└── App.tsx          # 메인 앱 (레이아웃, 상태 관리, 사이드바)

src-tauri/
├── src/lib.rs       # Rust 백엔드 로직
└── tauri.conf.json  # Tauri 설정 파일
```

## 스크립트 명령어

| 명령어 | 설명 |
| :--- | :--- |
| `npm run tauri:dev` | 개발 모드 앱 실행 |
| `npm run dev` | Vite 서버 실행 (UI 확인용) |
| `npm run build` | 프론트엔드 에셋 빌드 |
| `npm run tauri:build` | 배포용 설치 파일 빌드 |
| `npm test` | 유닛 테스트 실행 |

## 기술 스택

- Tauri v2, React 19, TypeScript
- Tailwind CSS v4, Shadcn/UI
- CodeMirror 6, Mermaid.js, Lucide React

## 참고 사항
- **확장성**: 멀티 노트 시스템 및 전체 검색 기능으로 쉽게 확장할 수 있도록 설계되었습니다.
- **모바일**: Tauri v2는 모바일을 지원하지만, 본 보일러플레이트는 현재 데스크톱 환경에 최적화되어 있습니다.

## 라이선스
MIT License.