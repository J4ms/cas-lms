-- Run this in phpMyAdmin on database `cas_lms` if quizzes/exams show "0 questions"
-- Safe to run multiple times (updates by assessment id)

USE cas_lms;

UPDATE assessments SET questions = JSON_ARRAY(
  JSON_OBJECT('id','q1','type','multiple_choice','question','What does HTML stand for?','options',JSON_ARRAY('Hyper Text Markup Language','High Tech Modern Language','Hyper Transfer Markup Language','Home Tool Markup Language'),'correctAnswer','Hyper Text Markup Language','points',10),
  JSON_OBJECT('id','q2','type','identification','question','What CSS property changes text color?','correctAnswer','color','points',10),
  JSON_OBJECT('id','q3','type','multiple_choice','question','Which tag is the largest heading?','options',JSON_ARRAY('<h6>','<h1>','<heading>','<head>'),'correctAnswer','<h1>','points',10),
  JSON_OBJECT('id','q4','type','select_multiple','question','Which are valid CSS display values? (Select all)','options',JSON_ARRAY('block','inline','flex','grid','circle'),'correctAnswers',JSON_ARRAY('block','inline','flex','grid'),'points',10),
  JSON_OBJECT('id','q5','type','identification','question','Image alternate text attribute?','correctAnswer','alt','points',10)
) WHERE id = 1;

UPDATE assessments SET questions = JSON_ARRAY(
  JSON_OBJECT('id','q1','type','multiple_choice','question','Keyword for a constant in JavaScript?','options',JSON_ARRAY('var','let','const','define'),'correctAnswer','const','points',20),
  JSON_OBJECT('id','q2','type','identification','question','Method to parse a string to integer?','correctAnswer','parseInt','points',20),
  JSON_OBJECT('id','q3','type','multiple_choice','question','typeof null returns?','options',JSON_ARRAY('null','undefined','object','number'),'correctAnswer','object','points',20),
  JSON_OBJECT('id','q4','type','select_multiple','question','JavaScript data types?','options',JSON_ARRAY('string','number','boolean','integer','float'),'correctAnswers',JSON_ARRAY('string','number','boolean'),'points',20),
  JSON_OBJECT('id','q5','type','identification','question','Strict equality operator?','correctAnswer','===','points',20)
) WHERE id = 2;

UPDATE assessments SET questions = JSON_ARRAY(
  JSON_OBJECT('id','q1','type','multiple_choice','question','React Native uses which language?','options',JSON_ARRAY('Java','JavaScript','Python','C#'),'correctAnswer','JavaScript','points',25),
  JSON_OBJECT('id','q2','type','identification','question','CLI tool for React Native projects?','correctAnswer','expo','points',25)
) WHERE id = 5;

UPDATE assessments SET questions = JSON_ARRAY(
  JSON_OBJECT('id','q1','type','multiple_choice','question','OSI layer for routing?','options',JSON_ARRAY('Layer 2','Layer 3','Layer 4','Layer 7'),'correctAnswer','Layer 3','points',50),
  JSON_OBJECT('id','q2','type','identification','question','Default subnet mask for Class C?','correctAnswer','255.255.255.0','points',50)
) WHERE id = 6;
