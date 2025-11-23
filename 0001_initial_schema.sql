-- جدول الأعراض الرئيسية
CREATE TABLE IF NOT EXISTS symptoms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  category TEXT NOT NULL,
  severity INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- جدول الأمراض والتشخيصات
CREATE TABLE IF NOT EXISTS diagnoses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_ar TEXT,
  description_en TEXT,
  category TEXT NOT NULL,
  severity INTEGER DEFAULT 1,
  recommendations_ar TEXT,
  recommendations_en TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- جدول العلاقة بين الأعراض والتشخيصات
CREATE TABLE IF NOT EXISTS symptom_diagnosis (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  symptom_id INTEGER NOT NULL,
  diagnosis_id INTEGER NOT NULL,
  weight REAL DEFAULT 1.0,
  FOREIGN KEY (symptom_id) REFERENCES symptoms(id),
  FOREIGN KEY (diagnosis_id) REFERENCES diagnoses(id)
);

-- جدول الأسئلة التشخيصية
CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_ar TEXT NOT NULL,
  question_en TEXT NOT NULL,
  question_type TEXT NOT NULL, -- single, multiple, yes_no, text
  category TEXT NOT NULL,
  order_num INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- جدول خيارات الأسئلة
CREATE TABLE IF NOT EXISTS question_options (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_id INTEGER NOT NULL,
  option_ar TEXT NOT NULL,
  option_en TEXT NOT NULL,
  symptom_id INTEGER,
  weight REAL DEFAULT 1.0,
  FOREIGN KEY (question_id) REFERENCES questions(id),
  FOREIGN KEY (symptom_id) REFERENCES symptoms(id)
);

-- جدول جلسات المرضى
CREATE TABLE IF NOT EXISTS patient_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT UNIQUE NOT NULL,
  age INTEGER,
  gender TEXT,
  symptoms_data TEXT, -- JSON
  diagnosis_result TEXT, -- JSON
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- الفهارس
CREATE INDEX IF NOT EXISTS idx_symptoms_category ON symptoms(category);
CREATE INDEX IF NOT EXISTS idx_diagnoses_category ON diagnoses(category);
CREATE INDEX IF NOT EXISTS idx_questions_category ON questions(category);
CREATE INDEX IF NOT EXISTS idx_patient_sessions_session_id ON patient_sessions(session_id);
