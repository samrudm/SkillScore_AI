-- SkillScore AI - Seed Demonstration Data
-- P.E.S. College of Engineering, Mandya
-- Course: P22CS501 Software Engineering and Management

-- 1. Insert Course
INSERT INTO courses (id, course_code, course_name, institution, department, semester, credits, teaching_hours, cie_marks, see_marks)
VALUES (
  'course-p22cs501',
  'P22CS501',
  'Software Engineering and Management',
  'P.E.S. College of Engineering, Mandya',
  'Computer Science and Engineering',
  'V',
  3,
  40,
  50,
  50
) ON CONFLICT (id) DO NOTHING;

-- 2. Insert Course Outcomes
INSERT INTO course_outcomes (id, course_id, co_code, description, bloom_level, level_indicator)
VALUES
  ('CO1', 'course-p22cs501', 'CO1', 'Show the given project in various phases of a lifecycle.', 'Understand', 'L2'),
  ('CO2', 'course-p22cs501', 'CO2', 'Build appropriate process model depending on the user requirements.', 'Apply', 'L3'),
  ('CO3', 'course-p22cs501', 'CO3', 'Make use of various life cycle activities like Analysis, Design, Implementation, Testing and Maintenance.', 'Apply', 'L3'),
  ('CO4', 'course-p22cs501', 'CO4', 'Analyze Software project management conflict.', 'Analyze', 'L4'),
  ('CO5', 'course-p22cs501', 'CO5', 'Apply the knowledge, techniques, and skills to solve various Earned Value Management techniques.', 'Apply', 'L3')
ON CONFLICT (id) DO NOTHING;

-- 3. Insert Syllabus Units
INSERT INTO syllabus_units (id, course_id, unit_number, title, hours, self_study_topics)
VALUES
  ('unit-1', 'course-p22cs501', 1, 'Overview & Software Processes', 8, ARRAY['Software Engineering Ethics']),
  ('unit-2', 'course-p22cs501', 2, 'Agile and Lean Software Development', 8, ARRAY['EVO function specification using planguage']),
  ('unit-3', 'course-p22cs501', 3, 'Design, Implementation and Software Testing', 8, ARRAY['Control styles in design']),
  ('unit-4', 'course-p22cs501', 4, 'Software Project & Configuration Management', 8, ARRAY['Software measurements and Metrics']),
  ('unit-5', 'course-p22cs501', 5, 'Earned Value Management (EVM)', 8, ARRAY['Different Earned Value formulas'])
ON CONFLICT (id) DO NOTHING;

