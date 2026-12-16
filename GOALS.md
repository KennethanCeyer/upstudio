# Cross-Project `/goal` Queue Roadmap for UpStudio

Building the full `up` standard IDE ecosystem spans multiple repositories. Queue the following `/goal` prompts in each related Milo project session so every dependency upgrades cleanly in lockstep with `upstudio`:

## 1. `repos/up` (Compiler, LSP, Debugger & Profiler)

```text
/goal upstudio IDE 연동을 위해 up lsp에 textDocument/documentSymbol, textDocument/formatting, textDocument/rename, semanticTokens/full, 그리고 workspace/symbol 지원을 추가하고 CRLF(\r\n\r\n) 프레이밍 일관성을 보장해줘. 또한 up debug(udb)에 DAP(Debug Adapter Protocol) JSON-RPC 모드(--dap)를 추가해서 브레이크포인트/스텝/워치/로컬 변수 실시간 스트리밍이 가능하도록 구현하고, up test --coverage 95% 이상, 0 에러, 0 워닝으로 검증 후 커밋/푸시해줘.
```

## 2. `repos/upkit` (Native macOS AppKit / Linux GTK3 / Win32 IDE Canvas)

```text
/goal upstudio가 JetBrains 수준의 신리스 네이티브 IDE로 동작할 수 있도록 upkit의 macos_gui.up, linux_gui.up, win32_gui.up에 다중 도킹 패널(좌측 프로젝트 트리, 중앙 분할 코드 에디터 + 브레이크포인트 거터 + 21개 언어 구문 강조, 하단 디버거/프로파일러/터미널 도크, 우측 에이전트 도크, 커맨드 팔레트)과 네이티브 이미지/JSON/CSV 뷰어 렌더 프리미티브를 확장해줘. design-style(평면 모노크롬 #000000/#FFFFFF, 0 그림자, 0 이모지, Gilroy+Pretendard+Roboto Mono, Remix Icons)을 엄격히 준수하고 95% 커버리지 및 macOS arm64 네이티브 캡처 테스트까지 검증해줘.
```

## 3. `repos/upterm` (Embedded Terminal Module Integration)

```text
/goal upterm의 임베디드 PTY 및 VT100 터미널 엔진을 upstudio의 ModuleBus 모듈(builtin.upterm-pane)로 직접 마운트할 수 있도록 모듈 어댑터 API를 노출하고, upstudio 하단 도크에서 다중 셸 탭 및 인라인 미디어 프리뷰가 제로 오버헤드로 동작하도록 연동 테스트와 문서를 추가해줘.
```

## 4. `repos/upx` (Logo Consistency & Sandboxed Extension VM)

```text
/goal upx의 모든 브랜드 로고(docs/assets, website, favicon)를 repos/up/docs/logo.svg의 원본 up 엠블럼 패스와 100% 동일하게 복원하고, upstudio 익스텐션 샌드박스 훅(onOpen/onSave/onCommand/onBuild)을 upx 바이트코드 VM에서 메모리/시간 제한 하에 실행할 수 있는 호스트 브릿지를 추가하고 95% 커버리지로 검증해줘.
```

## 5. `repos/upstudio` (Native macOS Execution, Live Gemini API & Retina Captures)

```text
/goal 실제 macOS Apple Silicon 호스트에서 upstudio를 네이티브 빌드(-O3, 0 워닝 0 에러) 및 AppKit 데스크톱 윈도우로 직접 실행/조작(파일 열기, 코드 편집, 브레이크포인트 디버깅, 프로파일링, 모듈 호출, 에이전트 하네스 Gemini API 실시간 테스트)을 수행하고, 실제 맥 Retina 스크린샷과 애니메이션 WebP 데모를 캡처해 docs/assets 및 website/public/assets에 반영한 뒤 전체 95%+ 커버리지 및 웹사이트 검증 후 배포해줘.
```
