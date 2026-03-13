import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("lms.db");

// Migration: Ensure columns exist
function ensureColumnExists(table: string, column: string, type: string) {
  const info = db.prepare(`PRAGMA table_info(${table})`).all() as any[];
  const columnExists = info.some(col => col.name === column);
  if (!columnExists) {
    console.log(`Adding column ${column} to table ${table}`);
    db.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`).run();
  }
}

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS colleges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    college_id INTEGER,
    name TEXT NOT NULL,
    FOREIGN KEY(college_id) REFERENCES colleges(id)
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL, -- 'administrator', 'admin', 'trainer', 'student'
    name TEXT NOT NULL,
    college_id INTEGER,
    dept_id INTEGER,
    FOREIGN KEY(college_id) REFERENCES colleges(id),
    FOREIGN KEY(dept_id) REFERENCES departments(id)
  );

  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    trainer_id INTEGER,
    college_id INTEGER,
    FOREIGN KEY(trainer_id) REFERENCES users(id),
    FOREIGN KEY(college_id) REFERENCES colleges(id)
  );

  CREATE TABLE IF NOT EXISTS modules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER,
    name TEXT NOT NULL,
    FOREIGN KEY(course_id) REFERENCES courses(id)
  );

  CREATE TABLE IF NOT EXISTS topics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    module_id INTEGER,
    name TEXT NOT NULL,
    FOREIGN KEY(module_id) REFERENCES modules(id)
  );

  CREATE TABLE IF NOT EXISTS materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic_id INTEGER,
    type TEXT NOT NULL, -- 'video', 'ppt', 'text', 'image'
    title TEXT NOT NULL,
    content TEXT, -- URL or text content
    FOREIGN KEY(topic_id) REFERENCES topics(id)
  );

  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER,
    module_id INTEGER,
    topic_id INTEGER,
    type TEXT NOT NULL, -- 'mcq', 'coding', 'descriptive'
    content TEXT NOT NULL,
    options TEXT, -- JSON string for MCQ
    correct_answer TEXT,
    points INTEGER DEFAULT 1,
    FOREIGN KEY(course_id) REFERENCES courses(id),
    FOREIGN KEY(module_id) REFERENCES modules(id),
    FOREIGN KEY(topic_id) REFERENCES topics(id)
  );

  CREATE TABLE IF NOT EXISTS assessments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER,
    module_id INTEGER,
    topic_id INTEGER,
    title TEXT NOT NULL,
    description TEXT,
    time_limit INTEGER, -- in minutes
    created_by INTEGER,
    FOREIGN KEY(course_id) REFERENCES courses(id),
    FOREIGN KEY(module_id) REFERENCES modules(id),
    FOREIGN KEY(topic_id) REFERENCES topics(id),
    FOREIGN KEY(created_by) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS assessment_questions (
    assessment_id INTEGER,
    question_id INTEGER,
    PRIMARY KEY(assessment_id, question_id),
    FOREIGN KEY(assessment_id) REFERENCES assessments(id),
    FOREIGN KEY(question_id) REFERENCES questions(id)
  );

  CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    assessment_id INTEGER,
    score REAL,
    total_time INTEGER, -- in seconds
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(assessment_id) REFERENCES assessments(id)
  );

  CREATE TABLE IF NOT EXISTS answers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    submission_id INTEGER,
    question_id INTEGER,
    answer TEXT,
    time_taken INTEGER, -- in seconds
    is_correct INTEGER, -- 0 or 1
    FOREIGN KEY(submission_id) REFERENCES submissions(id),
    FOREIGN KEY(question_id) REFERENCES questions(id)
  );
`);

// Apply migrations
ensureColumnExists("questions", "course_id", "INTEGER");
ensureColumnExists("questions", "module_id", "INTEGER");
ensureColumnExists("questions", "topic_id", "INTEGER");
ensureColumnExists("assessments", "course_id", "INTEGER");
ensureColumnExists("assessments", "module_id", "INTEGER");
ensureColumnExists("assessments", "topic_id", "INTEGER");
ensureColumnExists("assessments", "created_by", "INTEGER");
ensureColumnExists("assessments", "description", "TEXT");

// Seed initial data if empty
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  db.prepare("INSERT INTO users (email, password, role, name) VALUES (?, ?, ?, ?)").run(
    "admin@eduflow.com",
    "admin123",
    "administrator",
    "Super Admin"
  );
  
  const collegeId = db.prepare("INSERT INTO colleges (name) VALUES (?)").run("Engineering College X").lastInsertRowid;
  const deptId = db.prepare("INSERT INTO departments (college_id, name) VALUES (?, ?)").run(collegeId, "Computer Science").lastInsertRowid;
  
  db.prepare("INSERT INTO users (email, password, role, name, college_id, dept_id) VALUES (?, ?, ?, ?, ?, ?)").run(
    "college_admin@eduflow.com",
    "admin123",
    "admin",
    "College Admin X",
    collegeId,
    deptId
  );

  db.prepare("INSERT INTO users (email, password, role, name, college_id, dept_id) VALUES (?, ?, ?, ?, ?, ?)").run(
    "trainer@eduflow.com",
    "trainer123",
    "trainer",
    "John Trainer",
    collegeId,
    deptId
  );

  db.prepare("INSERT INTO users (email, password, role, name, college_id, dept_id) VALUES (?, ?, ?, ?, ?, ?)").run(
    "student@eduflow.com",
    "student123",
    "student",
    "Alice Student",
    collegeId,
    deptId
  );

  // Add sample course
  const courseId = db.prepare("INSERT INTO courses (name, description, trainer_id, college_id) VALUES (?, ?, ?, ?)").run(
    "Full Stack Web Development",
    "Master modern web development from frontend to backend using React, Node.js, and SQL.",
    3, // John Trainer
    collegeId
  ).lastInsertRowid;

  const moduleId = db.prepare("INSERT INTO modules (course_id, name) VALUES (?, ?)").run(courseId, "Module 1: React Fundamentals").lastInsertRowid;
  const topicId = db.prepare("INSERT INTO topics (module_id, name) VALUES (?, ?)").run(moduleId, "Introduction to Hooks").lastInsertRowid;

  db.prepare("INSERT INTO materials (topic_id, type, title, content) VALUES (?, ?, ?, ?)").run(
    topicId, "video", "Understanding useState", "https://example.com/video1"
  );
  db.prepare("INSERT INTO materials (topic_id, type, title, content) VALUES (?, ?, ?, ?)").run(
    topicId, "text", "React Hooks Documentation", "React hooks are functions that let you hook into React state..."
  );

  const assessmentId = db.prepare("INSERT INTO assessments (topic_id, title, time_limit, created_by) VALUES (?, ?, ?, ?)").run(
    topicId, "React Basics Quiz", 15, 1
  ).lastInsertRowid;

  const q1 = db.prepare("INSERT INTO questions (course_id, module_id, topic_id, type, content, options, correct_answer, points) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(
    courseId, moduleId, topicId, "mcq", "Which hook is used for side effects?", JSON.stringify(["useState", "useEffect", "useContext", "useReducer"]), "useEffect", 2
  ).lastInsertRowid;
  
  const q2 = db.prepare("INSERT INTO questions (course_id, module_id, topic_id, type, content, options, correct_answer, points) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(
    courseId, moduleId, topicId, "coding", "Write a function that returns the sum of two numbers.", null, "function sum(a, b) { return a + b; }", 5
  ).lastInsertRowid;

  const q3 = db.prepare("INSERT INTO questions (course_id, module_id, topic_id, type, content, options, correct_answer, points) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(
    courseId, moduleId, topicId, "descriptive", "Explain the difference between props and state.", null, null, 3
  ).lastInsertRowid;

  const aqStmt = db.prepare("INSERT INTO assessment_questions (assessment_id, question_id) VALUES (?, ?)");
  aqStmt.run(assessmentId, q1);
  aqStmt.run(assessmentId, q2);
  aqStmt.run(assessmentId, q3);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Auth API
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ?").get(email, password) as any;
    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Colleges API
  app.get("/api/colleges", (req, res) => {
    const colleges = db.prepare("SELECT * FROM colleges").all();
    res.json(colleges);
  });

  app.post("/api/colleges", (req, res) => {
    const { name } = req.body;
    const result = db.prepare("INSERT INTO colleges (name) VALUES (?)").run(name);
    res.json({ id: result.lastInsertRowid });
  });

  // Departments API
  app.get("/api/departments", (req, res) => {
    const { college_id } = req.query;
    const depts = college_id 
      ? db.prepare("SELECT * FROM departments WHERE college_id = ?").all(college_id)
      : db.prepare("SELECT * FROM departments").all();
    res.json(depts);
  });

  app.post("/api/departments", (req, res) => {
    const { college_id, name } = req.body;
    const result = db.prepare("INSERT INTO departments (college_id, name) VALUES (?, ?)").run(college_id, name);
    res.json({ id: result.lastInsertRowid });
  });

  // Users API
  app.get("/api/users", (req, res) => {
    const { role, college_id } = req.query;
    let query = "SELECT * FROM users WHERE 1=1";
    const params = [];
    if (role) { query += " AND role = ?"; params.push(role); }
    if (college_id) { query += " AND college_id = ?"; params.push(college_id); }
    const users = db.prepare(query).all(...params);
    res.json(users);
  });

  app.post("/api/users", (req, res) => {
    const { email, password, role, name, college_id, dept_id } = req.body;
    try {
      const result = db.prepare("INSERT INTO users (email, password, role, name, college_id, dept_id) VALUES (?, ?, ?, ?, ?, ?)").run(
        email, password, role, name, college_id, dept_id
      );
      res.json({ id: result.lastInsertRowid });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  // Courses API
  app.get("/api/courses", (req, res) => {
    const { trainer_id, college_id, student_id } = req.query;
    let query = "SELECT c.*, u.name as trainer_name FROM courses c JOIN users u ON c.trainer_id = u.id WHERE 1=1";
    const params = [];
    if (trainer_id) { query += " AND c.trainer_id = ?"; params.push(trainer_id); }
    if (college_id) { query += " AND c.college_id = ?"; params.push(college_id); }
    // In a real app, we'd have a course_enrollments table, but for this demo, let's assume students see all courses in their college
    if (student_id) {
      const student = db.prepare("SELECT college_id FROM users WHERE id = ?").get(student_id) as any;
      query += " AND c.college_id = ?";
      params.push(student.college_id);
    }
    const courses = db.prepare(query).all(...params);
    res.json(courses);
  });

  app.post("/api/courses", (req, res) => {
    const { name, description, trainer_id, college_id } = req.body;
    const result = db.prepare("INSERT INTO courses (name, description, trainer_id, college_id) VALUES (?, ?, ?, ?)").run(
      name, description, trainer_id, college_id
    );
    res.json({ id: result.lastInsertRowid });
  });

  // Modules API
  app.get("/api/courses/:courseId/modules", (req, res) => {
    const modules = db.prepare("SELECT * FROM modules WHERE course_id = ?").all(req.params.courseId);
    res.json(modules);
  });

  app.post("/api/modules", (req, res) => {
    const { course_id, name } = req.body;
    const result = db.prepare("INSERT INTO modules (course_id, name) VALUES (?, ?)").run(course_id, name);
    res.json({ id: result.lastInsertRowid });
  });

  // Topics API
  app.get("/api/courses/:id/topics", (req, res) => {
    const topics = db.prepare(`
      SELECT t.* FROM topics t
      JOIN modules m ON t.module_id = m.id
      WHERE m.course_id = ?
    `).all(req.params.id);
    res.json(topics);
  });

  app.get("/api/modules/:moduleId/topics", (req, res) => {
    const topics = db.prepare("SELECT * FROM topics WHERE module_id = ?").all(req.params.moduleId);
    res.json(topics);
  });

  app.post("/api/topics", (req, res) => {
    const { module_id, name } = req.body;
    const result = db.prepare("INSERT INTO topics (module_id, name) VALUES (?, ?)").run(module_id, name);
    res.json({ id: result.lastInsertRowid });
  });

  // Materials API
  app.get("/api/topics/:topicId/materials", (req, res) => {
    const materials = db.prepare("SELECT * FROM materials WHERE topic_id = ?").all(req.params.topicId);
    res.json(materials);
  });

  app.post("/api/materials", (req, res) => {
    const { topic_id, type, title, content } = req.body;
    const result = db.prepare("INSERT INTO materials (topic_id, type, title, content) VALUES (?, ?, ?, ?)").run(
      topic_id, type, title, content
    );
    res.json({ id: result.lastInsertRowid });
  });

  // Assessments API
  app.get("/api/assessments", (req, res) => {
    const { topic_id, module_id, course_id } = req.query;
    let query = "SELECT * FROM assessments WHERE 1=1";
    const params = [];
    if (topic_id) { query += " AND topic_id = ?"; params.push(topic_id); }
    if (module_id) { query += " AND module_id = ?"; params.push(module_id); }
    if (course_id) { query += " AND course_id = ?"; params.push(course_id); }
    const assessments = db.prepare(query).all(...params);
    res.json(assessments);
  });

  app.get("/api/assessments/:id", (req, res) => {
    const assessment = db.prepare("SELECT * FROM assessments WHERE id = ?").get(req.params.id);
    const questions = db.prepare(`
      SELECT q.* FROM questions q 
      JOIN assessment_questions aq ON q.id = aq.question_id 
      WHERE aq.assessment_id = ?
    `).all(req.params.id);
    res.json({ ...assessment as any, questions });
  });

  app.post("/api/assessments", (req, res) => {
    const { topic_id, module_id, course_id, title, description, time_limit, created_by, question_ids } = req.body;
    const result = db.prepare("INSERT INTO assessments (topic_id, module_id, course_id, title, description, time_limit, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
      topic_id || null, module_id || null, course_id || null, title, description || null, time_limit, created_by
    );
    const assessmentId = result.lastInsertRowid;

    if (question_ids && Array.isArray(question_ids)) {
      const stmt = db.prepare("INSERT INTO assessment_questions (assessment_id, question_id) VALUES (?, ?)");
      for (const qid of question_ids) {
        stmt.run(assessmentId, qid);
      }
    }
    res.json({ id: assessmentId });
  });

  // Question Bank API
  app.get("/api/questions", (req, res) => {
    const { course_id, module_id, topic_id, type } = req.query;
    let query = "SELECT * FROM questions WHERE 1=1";
    const params = [];
    if (course_id) { query += " AND course_id = ?"; params.push(course_id); }
    if (module_id) { query += " AND module_id = ?"; params.push(module_id); }
    if (topic_id) { query += " AND topic_id = ?"; params.push(topic_id); }
    if (type) { query += " AND type = ?"; params.push(type); }
    const questions = db.prepare(query).all(...params);
    res.json(questions);
  });

  app.post("/api/seed-demo", (req, res) => {
    try {
      // 1. Get a trainer user
      const trainer = db.prepare("SELECT id, college_id FROM users WHERE role = 'trainer' LIMIT 1").get() as any;
      const trainerId = trainer ? trainer.id : 1;
      const collegeId = trainer ? trainer.college_id : null;

      // 2. Create Course
      const courseResult = db.prepare("INSERT INTO courses (name, description, trainer_id, college_id) VALUES (?, ?, ?, ?)").run(
        "React Mastery", "A comprehensive guide to modern React development.", trainerId, collegeId
      );
      const courseId = courseResult.lastInsertRowid;

      // 3. Create Module
      const moduleResult = db.prepare("INSERT INTO modules (course_id, name) VALUES (?, ?)").run(
        courseId, "Foundations"
      );
      const moduleId = moduleResult.lastInsertRowid;

      // 4. Create Topic
      const topicResult = db.prepare("INSERT INTO topics (module_id, name) VALUES (?, ?)").run(
        moduleId, "Introduction to Hooks"
      );
      const topicId = topicResult.lastInsertRowid;

      // 5. Create Questions
      const questionsData = [
        { type: 'mcq', content: 'What is the primary purpose of useState?', options: JSON.stringify(['To manage side effects', 'To store component state', 'To fetch data', 'To style components']), correct_answer: 'To store component state', points: 2 },
        { type: 'mcq', content: 'Which hook is used for side effects?', options: JSON.stringify(['useState', 'useContext', 'useEffect', 'useReducer']), correct_answer: 'useEffect', points: 2 },
        { type: 'mcq', content: 'What does the dependency array in useEffect do?', options: JSON.stringify(['Defines when the effect runs', 'Stores the effect result', 'Is mandatory for all hooks', 'None of the above']), correct_answer: 'Defines when the effect runs', points: 2 },
        { type: 'coding', content: 'Write a simple functional component named "Greeting" that returns <h1>Hello</h1>.', correct_answer: 'function Greeting() { return <h1>Hello</h1>; }', points: 5 },
        { type: 'mcq', content: 'Can hooks be called inside loops?', options: JSON.stringify(['Yes', 'No', 'Only in useEffect', 'Only in custom hooks']), correct_answer: 'No', points: 3 }
      ];

      const qStmt = db.prepare("INSERT INTO questions (course_id, module_id, topic_id, type, content, options, correct_answer, points) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
      const questionIds = [];
      for (const q of questionsData) {
        const resQ = qStmt.run(courseId, moduleId, topicId, q.type, q.content, q.options || null, q.correct_answer, q.points);
        questionIds.push(resQ.lastInsertRowid);
      }

      // 6. Create Assessment
      const assResult = db.prepare("INSERT INTO assessments (course_id, module_id, topic_id, title, time_limit, created_by) VALUES (?, ?, ?, ?, ?, ?)").run(
        courseId, moduleId, topicId, "Hooks Basics Quiz", 15, trainerId
      );
      const assessmentId = assResult.lastInsertRowid;

      // 7. Link Questions to Assessment
      const aqStmt = db.prepare("INSERT INTO assessment_questions (assessment_id, question_id) VALUES (?, ?)");
      for (const qid of questionIds) {
        aqStmt.run(assessmentId, qid);
      }

      res.json({ status: 'ok', assessmentId });
    } catch (error: any) {
      console.error("Seed Demo Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/questions", (req, res) => {
    const { course_id, module_id, topic_id, type, content, options, correct_answer, points } = req.body;
    const result = db.prepare("INSERT INTO questions (course_id, module_id, topic_id, type, content, options, correct_answer, points) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(
      course_id, module_id, topic_id, type, content, options, correct_answer, points
    );
    res.json({ id: result.lastInsertRowid });
  });

  // Student Custom Assessment Generation
  app.post("/api/assessments/generate", (req, res) => {
    const { user_id, topic_id, topic_ids, module_id, module_ids, course_id, type_filter, limit = 10, time_limit = 20 } = req.body;
    
    let qQuery = "SELECT id FROM questions WHERE 1=1";
    const qParams = [];
    
    const tIds = topic_ids || (topic_id ? [topic_id] : []);
    const mIds = module_ids || (module_id ? [module_id] : []);

    if (tIds.length > 0) { 
      qQuery += ` AND topic_id IN (${tIds.map(() => '?').join(',')})`; 
      qParams.push(...tIds); 
    }
    if (mIds.length > 0) { 
      qQuery += ` AND module_id IN (${mIds.map(() => '?').join(',')})`; 
      qParams.push(...mIds); 
    }
    if (course_id) { qQuery += " AND course_id = ?"; qParams.push(course_id); }
    if (type_filter) { qQuery += " AND type = ?"; qParams.push(type_filter); }
    
    qQuery += " ORDER BY RANDOM() LIMIT ?";
    qParams.push(limit);
    
    const questions = db.prepare(qQuery).all(...qParams) as any[];
    
    if (questions.length === 0) {
      return res.status(400).json({ error: "No questions found for these filters" });
    }

    const title = `Practice: ${type_filter || 'Mixed'} Test`;
    const description = `Auto-generated practice test for ${limit} questions.`;
    const result = db.prepare("INSERT INTO assessments (topic_id, module_id, course_id, title, description, time_limit, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
      topic_id || null, module_id || null, course_id || null, title, description, time_limit, user_id
    );
    const assessmentId = result.lastInsertRowid;

    const stmt = db.prepare("INSERT INTO assessment_questions (assessment_id, question_id) VALUES (?, ?)");
    for (const q of questions) {
      stmt.run(assessmentId, q.id);
    }

    res.json({ id: assessmentId });
  });

  // Submissions API
  app.post("/api/submissions", (req, res) => {
    const { user_id, assessment_id, score, total_time, answers } = req.body;
    const result = db.prepare("INSERT INTO submissions (user_id, assessment_id, score, total_time) VALUES (?, ?, ?, ?)").run(
      user_id, assessment_id, score, total_time
    );
    const submissionId = result.lastInsertRowid;

    const stmt = db.prepare("INSERT INTO answers (submission_id, question_id, answer, time_taken, is_correct) VALUES (?, ?, ?, ?, ?)");
    for (const ans of answers) {
      stmt.run(submissionId, ans.question_id, ans.answer, ans.time_taken, ans.is_correct ? 1 : 0);
    }

    res.json({ id: submissionId });
  });

  app.get("/api/submissions/:id", (req, res) => {
    const submission = db.prepare(`
      SELECT s.*, a.title as assessment_title, a.description as assessment_description
      FROM submissions s
      JOIN assessments a ON s.assessment_id = a.id
      WHERE s.id = ?
    `).get(req.params.id) as any;

    if (!submission) return res.status(404).json({ error: "Submission not found" });

    const answers = db.prepare(`
      SELECT ans.*, q.content as question_content, q.options as question_options, q.correct_answer as question_correct_answer, q.type as question_type, q.points as question_points
      FROM answers ans
      JOIN questions q ON ans.question_id = q.id
      WHERE ans.submission_id = ?
    `).all(req.params.id);

    res.json({ ...submission, answers });
  });

  app.get("/api/reports/assessment/:id", (req, res) => {
    const reports = db.prepare(`
      SELECT s.*, u.name as student_name, u.email as student_email 
      FROM submissions s 
      JOIN users u ON s.user_id = u.id 
      WHERE s.assessment_id = ?
    `).all(req.params.id);
    res.json(reports);
  });

  app.get("/api/reports/student/:id", (req, res) => {
    const reports = db.prepare(`
      SELECT s.*, a.title as assessment_title 
      FROM submissions s 
      JOIN assessments a ON s.assessment_id = a.id 
      WHERE s.user_id = ?
    `).all(req.params.id);
    res.json(reports);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
