# 협업 가이드

처음 협업하는 분을 위한 브랜치 사용법과 작업 흐름 정리입니다.

---

## 브랜치 구조

```
main
 └─ develop
      ├─ feature/기능명    (기능·화면 개발)
      ├─ content/작업명    (DB 콘텐츠·TTS 대본 입력)
      └─ fix/버그명        (버그 수정)
```

- **main**: 실제 서비스가 배포되는 브랜치. 직접 수정하지 않습니다.
- **develop**: 작업물이 모이는 브랜치. 여기서 브랜치를 따고, 여기로 PR을 올립니다.
- **feature/**, **content/**, **fix/**: 작업할 때만 만들었다가 PR이 merge되면 삭제합니다.

---

## 작업 흐름 (처음부터 끝까지)

### 1단계 — 작업 시작 전 develop 최신화

```bash
git checkout develop
git pull origin develop
```

항상 develop 최신 상태에서 시작해야 나중에 충돌이 줄어듭니다.

### 2단계 — 브랜치 만들기

작업 내용에 맞게 브랜치를 만듭니다.

```bash
# 기능 개발
git checkout -b feature/공유기능

# 콘텐츠 입력
git checkout -b content/경주콘텐츠-1차

# 버그 수정
git checkout -b fix/오디오재생오류
```

이 브랜치는 내 로컬에만 있는 상태입니다.

### 3단계 — 작업 후 커밋

```bash
git add 파일명          # 변경한 파일만 추가
git commit -m "커밋 메시지"
```

커밋 메시지 예시:
```
feat: 카카오톡 공유 기능 추가
fix: 오디오 재생 버튼 클릭 안 되는 문제 수정
content: 경주 불국사 체험 콘텐츠 입력
```

### 4단계 — GitHub에 브랜치 올리기

```bash
git push origin feature/공유기능
```

### 5단계 — PR(Pull Request) 만들기

GitHub에서 `develop ← feature/공유기능` 방향으로 PR을 만듭니다.

1. GitHub 접속 → 상단에 뜨는 **"Compare & pull request"** 버튼 클릭
2. base: `develop`, compare: `feature/공유기능` 확인
3. 작업 내용 간단히 작성 후 PR 생성

### 6단계 — 리뷰 후 merge

팀원이 확인하면 develop에 merge합니다. merge 후 브랜치는 삭제합니다.

---

## 자주 쓰는 명령어 요약

```bash
# 현재 브랜치 확인
git branch

# develop으로 이동
git checkout develop

# 최신 상태로 업데이트
git pull origin develop

# 새 브랜치 만들기
git checkout -b feature/기능명

# 변경 파일 확인
git status

# 커밋
git add 파일명
git commit -m "메시지"

# 원격에 올리기
git push origin feature/기능명
```

---

## 주의사항

- `main`에 직접 push하지 않습니다.
- 작업 시작 전 반드시 `git pull origin develop`으로 최신화합니다.
- PR은 항상 `develop`을 대상으로 만듭니다.
- 한 브랜치에는 하나의 작업만 담는 게 좋습니다.

---

Git 명령어가 헷갈리면 **[Git 사용법 빠른 참고](.github/GIT_GUIDE.md)** 를 확인하세요.
