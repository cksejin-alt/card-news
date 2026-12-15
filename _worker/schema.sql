-- 스영툴 회원 (D1: sytool-users)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,            -- 사번 9자리 = 로그인 아이디
  pin_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  name TEXT NOT NULL,
  bonbu TEXT NOT NULL,            -- 본부명
  phone TEXT NOT NULL,
  carrier TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending', -- pending 승인대기 / approved 사용 / rejected 거절 / reset 다시 가입
  fails INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  approved_at INTEGER,
  last_login INTEGER,
  consent_at INTEGER NOT NULL     -- 개인정보 수집 동의 시각
);
CREATE INDEX IF NOT EXISTS users_status ON users(status);

-- 사용 기록: 로그인한 설계사가 화면을 열 때마다 한 줄 (관리자 '사용 현황')
CREATE TABLE IF NOT EXISTS visits (
  ts INTEGER NOT NULL,            -- 연 시각 (밀리초)
  user_id TEXT NOT NULL,          -- 사번
  tool TEXT NOT NULL,             -- 도구 이름 (rules.js toolName)
  path TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS visits_ts ON visits(ts);
CREATE INDEX IF NOT EXISTS visits_user ON visits(user_id, ts);

-- 보상 지식 AI 질문 기록 (하루 한도·질문 모아 보기)
CREATE TABLE IF NOT EXISTS asks (ts INTEGER NOT NULL, user_id TEXT NOT NULL, q TEXT NOT NULL, ok INTEGER NOT NULL DEFAULT 1);
CREATE INDEX IF NOT EXISTS asks_user_ts ON asks (user_id, ts);
