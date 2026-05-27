-- CAS LMS Seed Data
-- Run AFTER schema.sql
-- Uses INSERT IGNORE so it's safe to re-run without duplicates

USE cas_lms;

-- Ensure employee_id column exists (safe to run on existing DB)
ALTER TABLE users ADD COLUMN IF NOT EXISTS employee_id VARCHAR(50) DEFAULT NULL AFTER student_id;

-- Clear existing data using DELETE (phpMyAdmin-safe, respects FK order)
DELETE FROM assessment_submissions;
DELETE FROM assessments;
DELETE FROM grades;
DELETE FROM messages;
DELETE FROM notifications;
DELETE FROM announcements;
DELETE FROM events;
DELETE FROM attendance;
DELETE FROM grade_weights;
DELETE FROM enrollments;
DELETE FROM lessons;
DELETE FROM courses;
DELETE FROM users;

-- Reset auto-increment counters
ALTER TABLE assessment_submissions AUTO_INCREMENT = 1;
ALTER TABLE assessments AUTO_INCREMENT = 1;
ALTER TABLE grades AUTO_INCREMENT = 1;
ALTER TABLE messages AUTO_INCREMENT = 1;
ALTER TABLE notifications AUTO_INCREMENT = 1;
ALTER TABLE announcements AUTO_INCREMENT = 1;
ALTER TABLE events AUTO_INCREMENT = 1;
ALTER TABLE attendance AUTO_INCREMENT = 1;
ALTER TABLE grade_weights AUTO_INCREMENT = 1;
ALTER TABLE enrollments AUTO_INCREMENT = 1;
ALTER TABLE lessons AUTO_INCREMENT = 1;
ALTER TABLE courses AUTO_INCREMENT = 1;
ALTER TABLE users AUTO_INCREMENT = 1;

-- Users (no dependencies)
-- Admins: ADM-xxx | Teachers: TCH-xxx | Students: STU-xxx
INSERT INTO users (id, name, email, password, role, avatar, student_id, employee_id, department, grade_level, strand, enrolled_at, flagged, flag_reason, tags, created_at) VALUES
-- Admins
(1,  'Mark Joshua',       'admin@cas.edu',        'admin123',   'admin',   '', NULL,      'ADM-001', 'Administration',         NULL,                  NULL,   NULL,         0, '', '[]', '2025-06-01 00:00:00'),
(2,  'Liza Mendoza',      'liza@cas.edu',          'admin123',   'admin',   '', NULL,      'ADM-002', 'Administration',         NULL,                  NULL,   NULL,         0, '', '[]', '2025-06-15 00:00:00'),

-- Teachers
(3,  'Dr. Sarah Chen',    'teacher@cas.edu',       'teacher123', 'teacher', '', NULL,      'TCH-001', 'Computer Science',       'Senior High School',  'STEM', NULL,         0, '', '[]', '2025-07-15 00:00:00'),
(4,  'Prof. James Lee',   'james@cas.edu',          'teacher123', 'teacher', '', NULL,      'TCH-002', 'Data Science',           'Junior High School',  '',     NULL,         0, '', '[]', '2025-08-01 00:00:00'),
(5,  'Carlos Garcia',     'carlos@cas.edu',         'teacher123', 'teacher', '', NULL,      'TCH-003', 'Mobile Development',     'Senior High School',  'STEM', NULL,         0, '', '[]', '2025-09-01 00:00:00'),
(6,  'Ana Reyes',         'ana@cas.edu',            'teacher123', 'teacher', '', NULL,      'TCH-004', 'Marketing',              'Senior High School',  'ABM',  NULL,         0, '', '[]', '2025-10-01 00:00:00'),
(7,  'Teacher Rose',      'rose@cas.edu',           'teacher123', 'teacher', '', NULL,      'TCH-005', 'Elementary',             'Elementary',          '',     NULL,         0, '', '[]', '2025-11-01 00:00:00'),
(8,  'Mark Pastoral',     'pastoral@gmail.com',     'pastoral',   'teacher', '', NULL,      'TCH-006', 'Information Technology', NULL,                  NULL,   NULL,         0, '', '[]', '2026-05-13 00:00:00'),
(9,  'Dr. Ramon Cruz',    'ramon@cas.edu',          'teacher123', 'teacher', '', NULL,      'TCH-007', 'Mathematics',            'Senior High School',  'GAS',  NULL,         0, '', '[]', '2025-07-20 00:00:00'),
(10, 'Ms. Carla Bautista','carla@cas.edu',          'teacher123', 'teacher', '', NULL,      'TCH-008', 'Filipino',               'Junior High School',  '',     NULL,         0, '', '[]', '2025-08-10 00:00:00'),

-- Students
(11, 'Ava Mitchell',      'student@cas.edu',        'student123', 'student', '', 'STU-001', NULL,      NULL,                     'Grade 11',            'STEM', '2026-01-30', 0, '', '["PASSED"]',        '2026-01-30 00:00:00'),
(12, 'Maria Santos',      'maria@cas.edu',           'pass123',    'student', '', 'STU-002', NULL,      NULL,                     'Grade 11',            'ABM',  '2026-02-05', 1, 'Missed 3 consecutive exams', '["NO EXAM","INC"]', '2026-02-05 00:00:00'),
(13, 'Juan Dela Cruz',    'juan@cas.edu',            'pass123',    'student', '', 'STU-003', NULL,      NULL,                     'Grade 10',            '',     '2026-02-10', 0, '', '["NOT PAID"]',      '2026-02-10 00:00:00'),
(14, 'Sofia Lim',         'sofia@cas.edu',           'pass123',    'student', '', 'STU-004', NULL,      NULL,                     'Grade 12',            'HUMSS','2026-01-15', 0, '', '["PASSED"]',        '2026-01-15 00:00:00'),
(15, 'Paolo Ramos',       'paolo@cas.edu',           'pass123',    'student', '', 'STU-005', NULL,      NULL,                     'Grade 11',            'STEM', '2026-02-01', 0, '', '[]',                '2026-02-01 00:00:00'),
(16, 'Bianca Torres',     'bianca@cas.edu',          'pass123',    'student', '', 'STU-006', NULL,      NULL,                     'Grade 12',            'ABM',  '2026-01-20', 0, '', '["PASSED"]',        '2026-01-20 00:00:00'),
(17, 'Miguel Aquino',     'miguel@cas.edu',          'pass123',    'student', '', 'STU-007', NULL,      NULL,                     'Grade 10',            '',     '2026-02-12', 0, '', '[]',                '2026-02-12 00:00:00'),
(18, 'Trisha Villanueva', 'trisha@cas.edu',          'pass123',    'student', '', 'STU-008', NULL,      NULL,                     'Grade 11',            'HUMSS','2026-02-18', 0, '', '[]',                '2026-02-18 00:00:00'),
(19, 'Kevin Ong',         'kevin@cas.edu',           'pass123',    'student', '', 'STU-009', NULL,      NULL,                     'Grade 12',            'STEM', '2026-01-25', 1, 'Late submissions', '["INC"]', '2026-01-25 00:00:00'),
(20, 'Jasmine Flores',    'jasmine@cas.edu',         'pass123',    'student', '', 'STU-010', NULL,      NULL,                     'Grade 9',             '',     '2026-03-01', 0, '', '[]',                '2026-03-01 00:00:00');

-- Courses (depends on users)
-- instructor_id references: 3=Dr.Sarah Chen, 4=Prof.James Lee, 5=Carlos Garcia, 6=Ana Reyes, 9=Dr.Ramon Cruz
INSERT INTO courses (id, name, category, level, strand, grade_level, instructor_id, duration, students, status, description, join_code, created_at) VALUES
(1, 'Web Development Bootcamp',  'Technology', 'Senior High School', 'STEM', 'Grade 11', 3, '12 weeks', 245, 'Active', 'Learn full-stack web development.',    'WEB-2026A', '2025-08-01 00:00:00'),
(2, 'Data Science Fundamentals', 'Data',       'Junior High School', '',     'Grade 10', 4, '10 weeks', 198, 'Active', 'Master data science fundamentals.',    'DATA-10B',  '2025-09-01 00:00:00'),
(3, 'UI/UX Design Masterclass',  'Design',     'Senior High School', 'STEM', 'Grade 12', 3, '8 weeks',  176, 'Active', 'Advanced design principles.',          'UIUX-12C',  '2025-10-01 00:00:00'),
(4, 'Mobile App Development',    'Technology', 'Senior High School', 'STEM', 'Grade 11', 5, '14 weeks', 154, 'Active', 'Build cross-platform mobile apps.',    'MOB-11D',   '2025-11-01 00:00:00'),
(5, 'Digital Marketing',         'Marketing',  'Senior High School', 'ABM',  'Grade 12', 6, '6 weeks',  132, 'Active', 'Learn SEO and social media marketing.','MKTG-12E',  '2025-12-01 00:00:00'),
(6, 'Business Communication',    'Business',   'Senior High School', 'ABM',  'Grade 11', 3, '8 weeks',  89,  'Active', 'Effective communication skills.',      'BCOM-11F',  '2026-01-01 00:00:00'),
(7, 'Filipino Literature',       'Language',   'Junior High School', '',     'Grade 9',  4, '10 weeks', 67,  'Active', 'Philippine literary works.',           'FIL-9G',    '2026-01-15 00:00:00'),
(8, 'General Mathematics',       'Mathematics','Senior High School', 'GAS',  'Grade 11', 9, '10 weeks', 54,  'Active', 'Core math for senior high.',           'MATH-11H',  '2026-02-01 00:00:00'),
(9, 'Enterprise Network',        'Technology', 'Senior High School', 'STEM', 'Grade 12', 3, '15 hours', 0,   'Active', 'Cisco ENSA',                           'ENTE-CYK',  '2026-05-13 00:00:00');

-- Enrollments (depends on users, courses)
-- student IDs: 11=Ava, 12=Maria, 13=Juan, 14=Sofia, 15=Paolo, 16=Bianca, 17=Miguel, 18=Trisha, 19=Kevin, 20=Jasmine
INSERT INTO enrollments (id, student_id, course_id, enrolled_at, progress, status, score) VALUES
(1,  11, 1, '2026-01-30', 60,  'Active',    78),
(2,  11, 6, '2026-01-30', 50,  'Active',    72),
(3,  11, 3, '2026-02-01', 100, 'Completed', 90),
(4,  11, 4, '2026-02-15', 35,  'Active',    64),
(5,  12, 1, '2026-02-05', 45,  'Active',    70),
(6,  13, 2, '2026-02-10', 30,  'Active',    65),
(7,  14, 3, '2026-01-15', 100, 'Completed', 92),
(8,  14, 5, '2026-01-20', 75,  'Active',    85),
(9,  12, 5, '2026-03-01', 20,  'Active',    55),
(10, 13, 1, '2026-02-15', 15,  'Dropped',   30),
(11, 11, 9, '2026-05-13', 0,   'Active',    0),
(12, 15, 1, '2026-02-01', 70,  'Active',    82),
(13, 15, 4, '2026-02-01', 55,  'Active',    75),
(14, 16, 5, '2026-01-20', 90,  'Active',    88),
(15, 16, 6, '2026-01-20', 80,  'Active',    84),
(16, 17, 2, '2026-02-12', 40,  'Active',    68),
(17, 17, 7, '2026-02-12', 60,  'Active',    74),
(18, 18, 6, '2026-02-18', 25,  'Active',    60),
(19, 19, 1, '2026-01-25', 50,  'Active',    71),
(20, 19, 9, '2026-01-25', 10,  'Active',    45),
(21, 20, 7, '2026-03-01', 20,  'Active',    58);

-- Lessons (depends on users, courses)
INSERT INTO lessons (id, course_id, title, content, instructor_id, file_type, file_name, created_at) VALUES
(1, 1, 'HTML & CSS Basics',       'Introduction to HTML structure and CSS styling.',         3, 'pdf', 'html-css-basics.pdf',     '2025-08-05 00:00:00'),
(2, 1, 'JavaScript Fundamentals', 'Variables, functions, and DOM manipulation.',             3, 'pdf', 'js-fundamentals.pdf',     '2025-08-12 00:00:00'),
(3, 1, 'React Introduction',      'Components, props, and state management in React.',       3, 'pdf', 'react-intro.pdf',         '2025-08-19 00:00:00'),
(4, 2, 'Python for Data Science', 'NumPy, Pandas, and data wrangling basics.',               4, 'pdf', 'python-ds.pdf',           '2025-09-05 00:00:00'),
(5, 2, 'Data Visualization',      'Matplotlib and Seaborn for visual analysis.',             4, 'pdf', 'data-viz.pdf',            '2025-09-12 00:00:00'),
(6, 3, 'Design Principles',       'Color theory, typography, and layout fundamentals.',      3, 'pdf', 'design-principles.pdf',   '2025-10-05 00:00:00'),
(7, 4, 'React Native Setup',      'Setting up Expo and building your first mobile app.',     5, 'pdf', 'rn-setup.pdf',            '2025-11-05 00:00:00'),
(8, 5, 'SEO Fundamentals',        'On-page and off-page SEO strategies.',                    6, 'pdf', 'seo-fundamentals.pdf',    '2025-12-05 00:00:00'),
(9, 9, 'Network Fundamentals',    'OSI model, IP addressing, and subnetting.',               3, 'pdf', 'network-fundamentals.pdf','2026-05-14 00:00:00');

-- Assessments (depends on users, courses)
INSERT INTO assessments (id, course_id, title, description, instructor_id, type, max_score, due_date, time_limit, open_time, close_time, guide_file, questions, created_at) VALUES
(1, 1, 'HTML Quiz',          'Test your knowledge of HTML tags and structure.',    3, 'quiz',     50,  '2026-05-20', 30,  '08:00 AM', '11:59 PM', '', '[{"id":"q1","type":"multiple_choice","question":"What does HTML stand for?","options":["Hyper Text Markup Language","High Tech Modern Language","Hyper Transfer Markup Language","Home Tool Markup Language"],"correctAnswer":"Hyper Text Markup Language","points":10},{"id":"q2","type":"identification","question":"What CSS property changes text color?","correctAnswer":"color","points":10},{"id":"q3","type":"multiple_choice","question":"Which tag is the largest heading?","options":["<h6>","<h1>","<heading>","<head>"],"correctAnswer":"<h1>","points":10},{"id":"q4","type":"select_multiple","question":"Which are valid CSS display values? (Select all)","options":["block","inline","flex","grid","circle"],"correctAnswers":["block","inline","flex","grid"],"points":10},{"id":"q5","type":"identification","question":"Image alternate text attribute?","correctAnswer":"alt","points":10}]', '2026-05-01 00:00:00'),
(2, 1, 'JS Midterm Exam',    'Covers variables, loops, functions, and the DOM.',   3, 'exam',     100, '2026-05-22', 60,  '09:00 AM', '11:00 AM', '', '[{"id":"q1","type":"multiple_choice","question":"Keyword for a constant in JavaScript?","options":["var","let","const","define"],"correctAnswer":"const","points":20},{"id":"q2","type":"identification","question":"Method to parse a string to integer?","correctAnswer":"parseInt","points":20},{"id":"q3","type":"multiple_choice","question":"typeof null returns?","options":["null","undefined","object","number"],"correctAnswer":"object","points":20},{"id":"q4","type":"select_multiple","question":"JavaScript data types?","options":["string","number","boolean","integer","float"],"correctAnswers":["string","number","boolean"],"points":20},{"id":"q5","type":"identification","question":"Strict equality operator?","correctAnswer":"===","points":20}]', '2026-05-05 00:00:00'),
(3, 2, 'Python Activity 1',  'Data wrangling exercise using Pandas.',              4, 'activity', 100, '2026-05-18', NULL, '',        '',         '', NULL, '2026-05-03 00:00:00'),
(4, 3, 'UI/UX Final Project','Design a complete mobile app prototype.',            3, 'activity', 100, '2026-05-25', NULL, '',        '',         '', NULL, '2026-05-08 00:00:00'),
(5, 4, 'React Native Quiz',  'Quiz on components, navigation, and state.',         5, 'quiz',     50,  '2026-05-21', 30,  '10:00 AM', '11:59 PM', '', '[{"id":"q1","type":"multiple_choice","question":"React Native uses which language?","options":["Java","JavaScript","Python","C#"],"correctAnswer":"JavaScript","points":25},{"id":"q2","type":"identification","question":"CLI tool for React Native projects?","correctAnswer":"expo","points":25}]', '2026-05-10 00:00:00'),
(6, 9, 'ENSA Module 1 Exam', 'Enterprise networking concepts and configuration.',  3, 'exam',     100, '2026-06-01', 90,  '09:00 AM', '12:00 PM', '', '[{"id":"q1","type":"multiple_choice","question":"OSI layer for routing?","options":["Layer 2","Layer 3","Layer 4","Layer 7"],"correctAnswer":"Layer 3","points":50},{"id":"q2","type":"identification","question":"Default subnet mask for Class C?","correctAnswer":"255.255.255.0","points":50}]', '2026-05-14 00:00:00');

-- Grades (depends on users, courses)
INSERT INTO grades (id, student_id, course_id, level, semester, quarter, term, score, remarks, instructor_id, created_at) VALUES
(1,  11, 1, 'Senior High School', '1st Semester', '',            'Prelim',  85, 'Good performance', 3, '2026-03-15 00:00:00'),
(2,  11, 1, 'Senior High School', '1st Semester', '',            'Midterm', 88, 'Improved',         3, '2026-04-15 00:00:00'),
(3,  11, 6, 'Senior High School', '1st Semester', '',            'Prelim',  78, '',                 3, '2026-03-15 00:00:00'),
(4,  12, 1, 'Senior High School', '1st Semester', '',            'Prelim',  72, 'Needs improvement',3, '2026-03-15 00:00:00'),
(5,  13, 2, 'Junior High School', '',             '1st Quarter', '',        80, '',                 4, '2026-03-15 00:00:00'),
(6,  13, 2, 'Junior High School', '',             '2nd Quarter', '',        75, 'Slight decline',   4, '2026-04-15 00:00:00'),
(7,  14, 3, 'Senior High School', '1st Semester', '',            'Finals',  92, 'Excellent',        3, '2026-05-10 00:00:00'),
(8,  14, 5, 'Senior High School', '1st Semester', '',            'Midterm', 85, '',                 6, '2026-04-15 00:00:00'),
(9,  15, 1, 'Senior High School', '1st Semester', '',            'Prelim',  82, 'Good',             3, '2026-03-15 00:00:00'),
(10, 16, 5, 'Senior High School', '1st Semester', '',            'Midterm', 88, 'Excellent',        6, '2026-04-15 00:00:00'),
(11, 17, 2, 'Junior High School', '',             '1st Quarter', '',        68, 'Needs improvement',4, '2026-03-15 00:00:00'),
(12, 19, 1, 'Senior High School', '1st Semester', '',            'Prelim',  71, '',                 3, '2026-03-15 00:00:00');

-- Messages (depends on users)
INSERT INTO messages (id, sender_id, receiver_id, content, timestamp, is_read) VALUES
(1,  3,  11, 'The assignment deadline has been extended to next Friday.', '2026-05-13 08:30:00', 0),
(2,  12, 3,  'Thank you for the feedback on my project!',                 '2026-05-13 08:15:00', 1),
(3,  13, 3,  'Can I schedule a meeting to discuss my grades?',            '2026-05-13 07:00:00', 0),
(4,  14, 3,  'I submitted my final paper yesterday.',                     '2026-05-12 15:00:00', 1),
(5,  11, 4,  'When is the next exam?',                                    '2026-05-12 10:00:00', 1),
(6,  1,  11, 'Please check your enrollment status.',                      '2026-05-11 09:00:00', 1),
(7,  11, 12, 'Hey Maria, want to study together?',                        '2026-05-10 14:00:00', 1),
(8,  12, 11, 'Sure! Library tomorrow at 2pm.',                            '2026-05-10 14:30:00', 1),
(9,  3,  13, 'yes',                                                       '2026-05-13 23:29:47', 0),
(10, 1,  3,  'Please review the new course submissions.',                 '2026-05-14 09:00:00', 0),
(11, 15, 3,  'Sir, can I get an extension on the React project?',         '2026-05-14 10:00:00', 0),
(12, 3,  15, 'Approved. Submit by Sunday.',                               '2026-05-14 10:30:00', 0);

-- Notifications (depends on users)
INSERT INTO notifications (id, user_id, title, message, type, is_read, created_at) VALUES
(1,  1,  'New Student Enrolled',  'Maria Santos enrolled in Web Development',     'enrollment', 0, '2026-05-13 09:00:00'),
(2,  1,  'Flagged Student Alert', 'Maria Santos flagged for missing exams',        'flag',       0, '2026-05-12 14:00:00'),
(3,  1,  'Course Completed',      'Sofia Lim completed UI/UX Design with 92%',    'completion', 1, '2026-05-11 16:00:00'),
(4,  3,  'New Message',           'New message from Juan Dela Cruz',               'message',    1, '2026-05-13 07:00:00'),
(5,  11, 'Assignment Due',        'Portfolio Page assignment due tomorrow',        'deadline',   0, '2026-05-13 08:00:00'),
(6,  1,  'New Teacher Added',     'Ana Reyes added as instructor',                 'system',     1, '2026-05-10 10:00:00'),
(7,  1,  'New Instructor Added',  'Mark Pastoral has been added as an instructor', 'system',     0, '2026-05-13 23:27:49'),
(8,  11, 'Course Joined',         'You joined Enterprise Network',                 'enrollment', 0, '2026-05-13 23:46:34'),
(9,  1,  'Flagged Student Alert', 'Kevin Ong flagged for late submissions',        'flag',       0, '2026-05-14 08:00:00'),
(10, 3,  'New Enrollment',        'Paolo Ramos enrolled in Web Development',       'enrollment', 0, '2026-05-14 09:00:00'),
(11, 14, 'Grade Posted',          'Your UI/UX Design final grade has been posted', 'grade',      0, '2026-05-10 16:00:00'),
(12, 15, 'Message Received',      'Dr. Sarah Chen replied to your message',        'message',    0, '2026-05-14 10:30:00');

-- Announcements (depends on users)
INSERT INTO announcements (id, title, content, author_id, priority, created_at) VALUES
(1, 'Midterm Exams Schedule Released', 'Check your respective course pages for the schedule.',  1, 'high',   '2026-05-10 00:00:00'),
(2, 'New Course: AI & ML',             'Starting next month for STEM strand students.',         1, 'medium', '2026-05-08 00:00:00'),
(3, 'Library Hours Extended',          'Digital library now accessible 24/7.',                  1, 'low',    '2026-05-05 00:00:00'),
(4, 'Enrollment Deadline Reminder',    'Last day to enroll for 2nd semester is May 30.',        2, 'high',   '2026-05-14 00:00:00'),
(5, 'System Maintenance Notice',       'The portal will be down on May 25 from 12am to 4am.',  2, 'medium', '2026-05-13 00:00:00');

-- Events (depends on courses)
INSERT INTO events (id, title, date, time, course_id, type) VALUES
(1, 'Web Dev Lecture',     '2026-05-13', '9:00 AM',  1,    'lecture'),
(2, 'Data Science Lab',    '2026-05-13', '11:00 AM', 2,    'lab'),
(3, 'UI/UX Workshop',      '2026-05-13', '2:00 PM',  3,    'workshop'),
(4, 'Faculty Meeting',     '2026-05-14', '4:00 PM',  NULL, 'meeting'),
(5, 'Midterm Exam',        '2026-05-20', '9:00 AM',  1,    'exam'),
(6, 'Project Submission',  '2026-05-22', '11:59 PM', 4,    'deadline'),
(7, 'Marketing Seminar',   '2026-05-23', '1:00 PM',  5,    'seminar'),
(8, 'Math Quiz Bee',       '2026-05-27', '10:00 AM', 8,    'exam'),
(9, 'Graduation Rehearsal','2026-06-05', '8:00 AM',  NULL, 'event');

-- Attendance
INSERT INTO attendance (id, name, role, date, time, status) VALUES
(1, 'Ava Mitchell',   'student', '2026-05-13', '08:53 AM', 'present'),
(2, 'Maria Santos',   'student', '2026-05-13', '09:12 AM', 'excused'),
(3, 'Juan Dela Cruz', 'student', '2026-05-13', '09:00 AM', 'absent'),
(4, 'Dr. Sarah Chen', 'teacher', '2026-05-13', '08:40 AM', 'present'),
(5, 'Prof. James Lee','teacher', '2026-05-13', '08:46 AM', 'decision'),
(6, 'Sofia Lim',      'student', '2026-05-14', '08:58 AM', 'present'),
(7, 'Carlos Garcia',  'teacher', '2026-05-14', '09:07 AM', 'absent');

-- Grade Weights (editable percentages)
-- Grades 1-10: quarters
INSERT INTO grade_weights (level_type, grade_level, period_key, weight) VALUES
('basic', 1,  'q1', 25), ('basic', 1,  'q2', 25), ('basic', 1,  'q3', 25), ('basic', 1,  'q4', 25),
('basic', 2,  'q1', 25), ('basic', 2,  'q2', 25), ('basic', 2,  'q3', 25), ('basic', 2,  'q4', 25),
('basic', 3,  'q1', 25), ('basic', 3,  'q2', 25), ('basic', 3,  'q3', 25), ('basic', 3,  'q4', 25),
('basic', 4,  'q1', 25), ('basic', 4,  'q2', 25), ('basic', 4,  'q3', 25), ('basic', 4,  'q4', 25),
('basic', 5,  'q1', 25), ('basic', 5,  'q2', 25), ('basic', 5,  'q3', 25), ('basic', 5,  'q4', 25),
('basic', 6,  'q1', 25), ('basic', 6,  'q2', 25), ('basic', 6,  'q3', 25), ('basic', 6,  'q4', 25),
('basic', 7,  'q1', 25), ('basic', 7,  'q2', 25), ('basic', 7,  'q3', 25), ('basic', 7,  'q4', 25),
('basic', 8,  'q1', 25), ('basic', 8,  'q2', 25), ('basic', 8,  'q3', 25), ('basic', 8,  'q4', 25),
('basic', 9,  'q1', 25), ('basic', 9,  'q2', 25), ('basic', 9,  'q3', 25), ('basic', 9,  'q4', 25),
('basic', 10, 'q1', 25), ('basic', 10, 'q2', 25), ('basic', 10, 'q3', 25), ('basic', 10, 'q4', 25);

-- Grades 11-12: terms (same default weights)
INSERT INTO grade_weights (level_type, grade_level, period_key, weight) VALUES
('shs', 11, 'prelim', 25), ('shs', 11, 'midterm', 25), ('shs', 11, 'semis', 25), ('shs', 11, 'finals', 25),
('shs', 12, 'prelim', 25), ('shs', 12, 'midterm', 25), ('shs', 12, 'semis', 25), ('shs', 12, 'finals', 25);

-- Assessment Submissions (depends on assessments, users — must be last)
INSERT INTO assessment_submissions (id, assessment_id, student_id, answers, score, submitted_at, graded_at, auto_graded) VALUES
(1,  1, 11, NULL, 45, '2026-05-19 10:30:00', '2026-05-19 11:00:00', 1),
(2,  2, 11, NULL, 88, '2026-05-22 10:55:00', '2026-05-22 11:30:00', 0),
(3,  3, 13, NULL, 80, '2026-05-17 14:00:00', '2026-05-18 09:00:00', 0),
(4,  4, 14, NULL, 92, '2026-05-24 23:50:00', '2026-05-25 10:00:00', 0),
(5,  1, 12, NULL, 38, '2026-05-19 10:45:00', '2026-05-19 11:00:00', 1),
(6,  1, 15, NULL, 47, '2026-05-19 10:50:00', '2026-05-19 11:00:00', 1),
(7,  2, 15, NULL, 85, '2026-05-22 10:40:00', '2026-05-22 11:30:00', 0),
(8,  5, 15, NULL, 42, '2026-05-20 11:00:00', '2026-05-20 11:30:00', 1),
(9,  3, 17, NULL, 68, '2026-05-17 15:00:00', '2026-05-18 09:00:00', 0),
(10, 1, 19, NULL, 40, '2026-05-19 10:55:00', '2026-05-19 11:00:00', 1);
