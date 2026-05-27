-- CAS LMS Database Schema
-- Run this in phpMyAdmin or MySQL CLI: source schema.sql

CREATE DATABASE IF NOT EXISTS cas_lms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cas_lms;

-- ─── TABLES ──────────────────────────────────────────────────────────────────

-- Users
CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  email       VARCHAR(150)  NOT NULL UNIQUE,
  password    VARCHAR(255)  NOT NULL,
  role        ENUM('admin','teacher','student') NOT NULL DEFAULT 'student',
  avatar      TEXT          DEFAULT '',
  student_id  VARCHAR(50)   DEFAULT NULL,
  employee_id VARCHAR(50)   DEFAULT NULL,
  department  VARCHAR(100)  DEFAULT NULL,
  grade_level VARCHAR(50)   DEFAULT NULL,
  strand      VARCHAR(50)   DEFAULT NULL,
  enrolled_at DATE          DEFAULT NULL,
  flagged     TINYINT(1)    DEFAULT 0,
  flag_reason TEXT          DEFAULT '',
  tags        JSON          DEFAULT NULL,
  created_at  DATETIME      DEFAULT CURRENT_TIMESTAMP
);

-- Courses
CREATE TABLE IF NOT EXISTS courses (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(200) NOT NULL,
  category      VARCHAR(100) DEFAULT '',
  level         VARCHAR(100) DEFAULT '',
  strand        VARCHAR(100) DEFAULT '',
  grade_level   VARCHAR(100) DEFAULT '',
  instructor_id INT          DEFAULT NULL,
  duration      VARCHAR(100) DEFAULT '',
  students      INT          DEFAULT 0,
  status        VARCHAR(50)  DEFAULT 'Active',
  description   TEXT         DEFAULT '',
  join_code     VARCHAR(50)  DEFAULT '',
  created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (instructor_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Enrollments
CREATE TABLE IF NOT EXISTS enrollments (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  student_id  INT          NOT NULL,
  course_id   INT          NOT NULL,
  enrolled_at DATE         DEFAULT NULL,
  progress    INT          DEFAULT 0,
  status      VARCHAR(50)  DEFAULT 'Active',
  score       DECIMAL(5,2) DEFAULT 0,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id)  REFERENCES courses(id) ON DELETE CASCADE
);

-- Lessons
CREATE TABLE IF NOT EXISTS lessons (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  course_id     INT          NOT NULL,
  title         VARCHAR(200) NOT NULL,
  content       TEXT         DEFAULT '',
  instructor_id INT          DEFAULT NULL,
  file_type     VARCHAR(20)  DEFAULT '',
  file_name     VARCHAR(255) DEFAULT '',
  created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id)     REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (instructor_id) REFERENCES users(id)   ON DELETE SET NULL
);

-- Assessments
CREATE TABLE IF NOT EXISTS assessments (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  course_id     INT          NOT NULL,
  title         VARCHAR(200) NOT NULL,
  description   TEXT         DEFAULT '',
  instructor_id INT          DEFAULT NULL,
  type          ENUM('quiz','exam','activity') DEFAULT 'quiz',
  max_score     INT          DEFAULT 100,
  due_date      DATE         DEFAULT NULL,
  time_limit    INT          DEFAULT NULL,
  open_time     VARCHAR(50)  DEFAULT '',
  close_time    VARCHAR(50)  DEFAULT '',
  guide_file    VARCHAR(255) DEFAULT '',
  questions     JSON         DEFAULT NULL,
  created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id)     REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (instructor_id) REFERENCES users(id)   ON DELETE SET NULL
);

-- Assessment Submissions
CREATE TABLE IF NOT EXISTS assessment_submissions (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  assessment_id INT          NOT NULL,
  student_id    INT          NOT NULL,
  answers       JSON         DEFAULT NULL,
  score         DECIMAL(5,2) DEFAULT 0,
  submitted_at  DATETIME     DEFAULT CURRENT_TIMESTAMP,
  graded_at     DATETIME     DEFAULT NULL,
  auto_graded   TINYINT(1)   DEFAULT 0,
  FOREIGN KEY (assessment_id) REFERENCES assessments(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id)    REFERENCES users(id)       ON DELETE CASCADE
);

-- Grades
CREATE TABLE IF NOT EXISTS grades (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  student_id    INT          NOT NULL,
  course_id     INT          NOT NULL,
  level         VARCHAR(100) DEFAULT '',
  semester      VARCHAR(100) DEFAULT '',
  quarter       VARCHAR(100) DEFAULT '',
  term          VARCHAR(100) DEFAULT '',
  score         DECIMAL(5,2) DEFAULT 0,
  remarks       TEXT         DEFAULT '',
  instructor_id INT          DEFAULT NULL,
  created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id)    REFERENCES users(id)   ON DELETE CASCADE,
  FOREIGN KEY (course_id)     REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (instructor_id) REFERENCES users(id)   ON DELETE SET NULL
);

-- Messages
CREATE TABLE IF NOT EXISTS messages (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  sender_id   INT      NOT NULL,
  receiver_id INT      NOT NULL,
  content     TEXT     NOT NULL,
  timestamp   DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_read     TINYINT(1) DEFAULT 0,
  FOREIGN KEY (sender_id)   REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT          NOT NULL,
  title      VARCHAR(200) NOT NULL,
  message    TEXT         NOT NULL,
  type       VARCHAR(50)  DEFAULT 'system',
  is_read    TINYINT(1)   DEFAULT 0,
  created_at DATETIME     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Announcements
CREATE TABLE IF NOT EXISTS announcements (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  title      VARCHAR(200) NOT NULL,
  content    TEXT         DEFAULT '',
  author_id  INT          DEFAULT NULL,
  priority   ENUM('low','medium','high') DEFAULT 'medium',
  created_at DATETIME     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Events
CREATE TABLE IF NOT EXISTS events (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  title     VARCHAR(200) NOT NULL,
  date      DATE         NOT NULL,
  time      VARCHAR(50)  DEFAULT '',
  course_id INT          DEFAULT NULL,
  type      VARCHAR(50)  DEFAULT 'event',
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE SET NULL
);

-- Attendance
CREATE TABLE IF NOT EXISTS attendance (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  name   VARCHAR(150) NOT NULL,
  role   ENUM('student','teacher') NOT NULL,
  date   DATE NOT NULL,
  time   VARCHAR(50) DEFAULT '',
  status ENUM('present','absent','excused','decision') NOT NULL DEFAULT 'present'
);

-- Grade Weights (editable grading percentages)
CREATE TABLE IF NOT EXISTS grade_weights (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  level_type ENUM('basic','shs') NOT NULL,
  grade_level INT NOT NULL,
  period_key VARCHAR(20) NOT NULL,
  weight     DECIMAL(6,2) NOT NULL DEFAULT 0,
  UNIQUE KEY uniq_grade_weight (level_type, grade_level, period_key)
);

-- ─── MIGRATIONS (safe to re-run on existing databases) ───────────────────────

-- Add employee_id if upgrading from a schema that didn't have it
SET @col_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = 'cas_lms'
    AND TABLE_NAME   = 'users'
    AND COLUMN_NAME  = 'employee_id'
);
SET @sql = IF(@col_exists = 0,
  'ALTER TABLE users ADD COLUMN employee_id VARCHAR(50) DEFAULT NULL AFTER student_id',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
