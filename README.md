# 삼성선물 KIT

외환영업팀용 Keep In Touch 프로토타입. 현재 배포본의 화이트 대시보드, 캘린더, 공시 데이터, 영업 일지, 뉴스와 행사 탭과 수정된 SVG 로고를 포함합니다. `dist/`가 편집 가능한 정적 웹 소스입니다. 서버, 패키지 설치, 빌드, API 키 없이 화면을 열 수 있습니다.

## Windows에서 열기

1. ZIP을 우클릭하고 **압축 풀기**를 선택합니다. ZIP 미리보기 안에서 바로 실행하면 CSS와 JS가 로드되지 않을 수 있습니다.
2. 압축을 푼 `ssf-kit/dist/index.html`을 Edge 또는 Chrome으로 엽니다.
3. 일정과 일지 저장까지 확인하려면 Python이 설치된 Windows의 PowerShell을 `ssf-kit` 폴더에서 열고 다음을 실행하세요.

```powershell
py -m http.server 8000 --bind 127.0.0.1 --directory dist
```

브라우저에서 http://127.0.0.1:8000/ 을 엽니다. 종료는 PowerShell에서 Ctrl+C입니다. `py`가 없고 `python` 명령은 있는 경우 첫 단어만 `python`으로 바꾸면 됩니다. 직접 `file://`로 열었을 때 브라우저 정책에 따라 저장이 제한될 수 있으므로, 저장 검증은 로컬 서버를 권장합니다.

## Codex Cloud에서 실행하기

저장소 루트에서 Python 3으로 정적 파일 서버를 실행합니다.

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

1. 클라우드 환경 안의 브라우저에서 http://127.0.0.1:8000/ 을 열고 대시보드가 표시되는지 확인합니다.
2. **캘린더**에서 **+ 일정 등록**을 누르고 테스트 일정을 저장합니다.
3. **영업 일지**에서 **+ 일지 작성**을 누르고 테스트 기록을 저장합니다.
4. 같은 브라우저에서 페이지를 새로고침한 뒤 각 탭에서 저장한 내용을 확인합니다.

서버를 종료하려면 터미널에서 `Ctrl+C`를 누릅니다.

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

## 데이터 범위

- 일정과 일지는 브라우저에만 저장합니다. 현재 호스팅 주소, 로컬 주소, Vercel 주소 간에 저장 내용이 이전되지 않습니다. ZIP은 코드만 담습니다.
- 가상 기업의 외화 수급은 샘플입니다. 삼성전기 데이터는 연결 감사보고서 수치를 반영한 스냅샷입니다. OpenDART 자동 조회는 연동 전입니다.
- 뉴스와 행사는 포함된 스냅샷을 사용합니다. `tools/refresh_public_feed.py`는 선택적인 갱신 도구이고 로컬 실행이나 Vercel 배포에는 필요 없습니다.
- Pretendard 라이선스는 `dist/assets/pretendard-LICENSE.txt`에 있습니다.
