# 보안 정책

## 지원 버전

가장 최신 minor 버전만 보안 패치를 받습니다.

## 취약점 제보

공개 이슈로 올리지 말고 GitHub의 **Security → Report a vulnerability**(비공개 제보)를 이용해 주세요.
7일 안에 답하고, 확인된 취약점은 패치 버전으로 배포한 뒤 GitHub Security Advisory로 공개합니다.

## 공급망

- 런타임 의존성이 없습니다.
- 배포는 GitHub Actions에서 npm provenance 서명과 함께 하도록 준비 중입니다(첫 배포 전).
- 개발 의존성과 GitHub Actions는 Dependabot이 점검합니다.
