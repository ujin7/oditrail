# Git 사용법 빠른 참고

## 상태 확인

```bash
git status                  # 변경된 파일 목록
git log                     # 커밋 히스토리
git log --oneline           # 한 줄 요약
git log --oneline --graph   # 브랜치 분기 시각화
git diff                    # 스테이지 전 변경사항
git diff --staged           # 스테이지된 변경사항
```

## 커밋

```bash
git add 파일명              # 특정 파일 스테이지
git add .                   # 전체 스테이지
git commit -m "메시지"
git commit --amend          # 직전 커밋 수정 (push 전에만)
```

## 브랜치

```bash
git branch                  # 브랜치 목록
git branch 브랜치명         # 브랜치 생성
git switch 브랜치명         # 브랜치 이동
git switch -c 브랜치명      # 생성 + 이동 동시에
git branch -d 브랜치명      # 브랜치 삭제 (병합된 것만)
git branch -D 브랜치명      # 강제 삭제
```

## 병합

```bash
git merge 브랜치명          # 현재 브랜치에 병합
git rebase 브랜치명         # 커밋을 다른 브랜치 위에 재배치
git cherry-pick 커밋해시    # 특정 커밋 하나만 가져오기
```

## 원격 저장소

```bash
git remote -v               # 연결된 원격 목록
git fetch                   # 원격 변경사항 가져오기 (병합 X)
git pull                    # fetch + merge
git push
git push -u origin 브랜치명 # 첫 push + 추적 설정
git push --force-with-lease # 강제 push (안전한 버전)
```

## 되돌리기

```bash
git restore 파일명          # 워킹 디렉토리 변경 취소
git restore --staged 파일명 # 스테이지 취소
git revert 커밋해시         # 커밋을 되돌리는 새 커밋 생성 (히스토리 보존)
git reset --soft HEAD~1     # 직전 커밋 취소, 변경사항은 스테이지에 유지
git reset --mixed HEAD~1    # 직전 커밋 취소, 변경사항은 워킹 디렉토리에 유지
git reset --hard HEAD~1     # 직전 커밋 취소 + 변경사항도 삭제 (위험)
```

## 임시 저장

```bash
git stash                   # 작업 중인 변경사항 임시 저장
git stash pop               # 가장 최근 stash 복원
git stash list              # stash 목록
git stash drop              # stash 삭제
```

## 태그

```bash
git tag v1.0.0              # 태그 생성
git tag                     # 태그 목록
git push origin v1.0.0      # 태그 push
```

## 검색

```bash
git log --grep="키워드"     # 커밋 메시지 검색
git log -S "코드내용"       # 특정 코드가 추가/삭제된 커밋 검색
git blame 파일명            # 각 줄을 누가 언제 작성했는지
```

## 핵심 흐름 요약

```
작업 → git add → git commit → git push
문제 발생 → git revert (히스토리 보존) 또는 git reset (로컬에서만)
기능 개발 → git switch -c feature/xxx → 작업 → git push → PR
```
