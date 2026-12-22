# 삼성선물 KIT

외환영업팀용 Keep In Touch 프로토타입. 현재 배포본의 환율 대시보드, 캘린더, 공시 데이터, 기업 관리, 뉴스와 행사 탭과 수정된 SVG 로고를 포함합니다. `dist/`가 편집 가능한 정적 웹 소스입니다. 서버, 패키지 설치, 빌드, API 키 없이 화면을 열 수 있습니다.

## Windows에서 열기

1. ZIP을 우클릭하고 **압축 풀기**를 선택합니다. ZIP 미리보기 안에서 바로 실행하면 CSS와 JS가 로드되지 않을 수 있습니다.
2. 압축을 푼 `ssf-kit/dist/index.html`을 Edge 또는 Chrome으로 엽니다.
3. 일정과 기업별 기록 저장까지 확인하려면 Python이 설치된 Windows의 PowerShell을 `ssf-kit` 폴더에서 열고 다음을 실행하세요.

```powershell
py -m http.server 8000 --bind 127.0.0.1 --directory dist
```

브라우저에서 http://127.0.0.1:8000/ 을 엽니다. 종료는 PowerShell에서 Ctrl+C입니다. `py`가 없고 `python` 명령은 있는 경우 첫 단어만 `python`으로 바꾸면 됩니다. 직접 `file://`로 열었을 때 브라우저 정책에 따라 저장이 제한될 수 있으므로, 저장 검증은 로컬 서버를 권장합니다.

## GitHub 첫 푸시

GitHub에 **Private** 저장소를 새로 만들고 README, .gitignore, 라이선스 자동 생성은 선택하지 않습니다. ZIP에서 나온 `ssf-kit` 폴더 안에서 PowerShell을 엽니다. 아래 URL의 OWNER와 REPO를 만든 저장소의 주소로 바꾸세요.

```powershell
git init -b main
git add .
git commit -m "Initial KIT prototype"
git remote add origin https://github.com/OWNER/REPO.git
git push -u origin main
```

Git이 처음이면 커밋 전에 `git config user.name`과 `git config user.email`을 설정하라는 안내가 나올 수 있습니다. 푸시 때는 Git의 브라우저 로그인 안내를 따르세요. 이미 Git으로 관리 중인 폴더에 풀었다면 새로 초기화하기 전에 `git status`와 `git remote -v`를 확인하세요.

[GitHub 공식 가이드](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github?platform=windows)

## Vercel 배포

GitHub 푸시 후 Vercel에서 **Add New → Project → Import Git Repository**로 가져옵니다. Root Directory는 저장소 루트로 둡니다. 포함된 `vercel.json`이 Other 프리셋, 빌드 없음, 출력 디렉터리 `dist`를 지정합니다. 화면에서 수동으로 지정한다면 같은 값을 사용하세요.

**GitHub 저장소가 Private이어도 배포 URL은 자동으로 비공개가 되지 않습니다.** 외부 호스팅 전에 사내 승인과 접근 제한을 확인하고, 실제 고객 정보나 비공개 자료는 넣지 마세요. 이 앱 자체에는 사용자 인증이 없습니다.

[Vercel 빌드 설정 공식 문서](https://vercel.com/docs/builds/configure-a-build) / [배포 접근 제한](https://vercel.com/docs/deployment-protection)

## 기업별 업무 흐름

- 캘린더에서 날짜를 선택하고 일정 목록의 기업명을 누르면 해당 기업 프로필이 열립니다. 일정 제목은 편집 화면을 엽니다.
- 기업 관리 상단의 회사명을 누르면 현재 탭을 유지하면서 다른 회사로 전환합니다.
- 대시보드 하단 뉴스는 Vercel의 `api/wire.js`에서 연합인포맥스 채권·외환, 증권, 정책·금융 공개 RSS를 받아 1분마다 확인합니다. 발행처에 따라 지연될 수 있습니다. 파일 열기와 Python 정적 서버에서는 이 API가 실행되지 않습니다.
- 기업 관리에서 일정, 메모, 접촉 기록, 공시와 관련 자료를 확인합니다. 기존 영업 일지의 내부 메모는 기업 메모에, 나머지는 접촉 이력에 표시합니다.
- 각 프로필의 뉴스와 행사에서 쉼표로 구분한 관심 키워드를 저장하면 기존 공개자료의 제목, 요약, 태그 중 하나라도 일치하는 자료를 기본 후보에 추가합니다.
- 대시보드의 환율은 고정된 예시 값입니다. 고객 행사에는 공개자료와 등록 일정 외에 매주 반복되는 예시가 포함됩니다. 뉴스와 행사에서 가상 행사 포함을 해제하면 숨겨집니다.
- 뉴스와 행사에서 고객을 선택하고 추천 설정을 열면 전체 기본값 또는 기업별 가중치와 관심 지역을 저장합니다. 기업별 설정이 우선이며 이 브라우저에만 저장됩니다. 기업별 일치 가중치 비율을 10점 만점으로 환산해 5.0 이상인 예정 행사와 지표는 주목 행사에 표시됩니다. 점수는 확률이 아닙니다.

## 데이터 범위

- 일정과 기업별 기록는 브라우저에만 저장합니다. 현재 호스팅 주소, 로컬 주소, Vercel 주소 간에 저장 내용이 이전되지 않습니다. ZIP은 코드만 담습니다.
- 가상 기업의 외화 수급은 샘플입니다. 삼성전기 데이터는 연결 감사보고서 수치를 반영한 스냅샷입니다. OpenDART 자동 조회는 연동 전입니다.
- 뉴스와 행사는 포함된 스냅샷을 사용합니다. `tools/refresh_public_feed.py`는 선택적인 갱신 도구이고 로컬 실행이나 Vercel 배포에는 필요 없습니다.
- Pretendard 라이선스는 `dist/assets/pretendard-LICENSE.txt`에 있습니다.

## 상담일 참고환율과 추천 설정

접촉 기록과 메모는 날짜를 기준으로 Vercel의 `/api/reference`에서 ECB 일별 참고환율을 조회합니다. USD와 100 JPY는 EUR 기준 교차환율입니다. 미발표일에는 최대 7일 전까지의 최근 공표일을 표시합니다. 거래 시점 체결가와 다를 수 있습니다. 과거 기록은 편집 후 저장 시 추가됩니다. 정적 서버나 조회 실패 시 환율 없이 기록을 저장합니다.

추천 가중치는 0부터 3까지 0.1씩 조절하며 브라우저에 자동 저장됩니다. 기업별 설정은 전체 기본값에 우선합니다. 공시 잔액 시나리오는 헤지와 세금을 제외하며 수급의 상쇄 비율은 같은 날 결제하는 경우의 최대치입니다.
