-- بيانات الأعراض
INSERT OR IGNORE INTO symptoms (name_ar, name_en, category, severity) VALUES
-- أعراض المسالك البولية العامة
('ألم أثناء التبول', 'Pain during urination', 'urinary', 2),
('حرقان في البول', 'Burning sensation', 'urinary', 2),
('كثرة التبول', 'Frequent urination', 'urinary', 1),
('صعوبة في بدء التبول', 'Difficulty starting urination', 'urinary', 2),
('تدفق بول ضعيف', 'Weak urine stream', 'urinary', 2),
('دم في البول', 'Blood in urine', 'urinary', 3),
('رائحة بول كريهة', 'Foul-smelling urine', 'urinary', 1),
('بول عكر أو داكن', 'Cloudy or dark urine', 'urinary', 2),
('عدم القدرة على التبول', 'Inability to urinate', 'urinary', 3),
('سلس بولي', 'Urinary incontinence', 'urinary', 2),

-- أعراض الكلى والحصوات
('ألم في الخاصرة', 'Flank pain', 'kidney', 3),
('ألم شديد في الظهر', 'Severe back pain', 'kidney', 3),
('غثيان وقيء', 'Nausea and vomiting', 'general', 2),
('حمى وقشعريرة', 'Fever and chills', 'general', 3),
('ألم ينتشر للبطن', 'Pain radiating to abdomen', 'kidney', 2),

-- أعراض البروستاتا
('ألم في منطقة الحوض', 'Pelvic pain', 'prostate', 2),
('ألم أثناء القذف', 'Pain during ejaculation', 'sexual', 2),
('ضعف الانتصاب', 'Erectile dysfunction', 'sexual', 2),
('ألم في أسفل الظهر', 'Lower back pain', 'prostate', 1),
('تبول ليلي متكرر', 'Frequent nighttime urination', 'urinary', 2),

-- أعراض الأمراض المنقولة جنسياً
('إفرازات غير طبيعية', 'Abnormal discharge', 'sexual', 2),
('قروح أو بثور', 'Sores or blisters', 'sexual', 3),
('حكة في الأعضاء التناسلية', 'Genital itching', 'sexual', 2),
('تورم في الخصيتين', 'Testicular swelling', 'sexual', 3),
('ألم في الخصيتين', 'Testicular pain', 'sexual', 3),

-- أعراض عامة
('إرهاق عام', 'General fatigue', 'general', 1),
('فقدان الوزن', 'Weight loss', 'general', 2),
('فقدان الشهية', 'Loss of appetite', 'general', 2),
('تعرق ليلي', 'Night sweats', 'general', 2);

-- بيانات الأمراض والتشخيصات
INSERT OR IGNORE INTO diagnoses (name_ar, name_en, description_ar, category, severity, recommendations_ar) VALUES
('التهاب المسالك البولية', 'Urinary Tract Infection (UTI)', 
'عدوى بكتيرية تصيب أي جزء من الجهاز البولي', 'infection', 2,
'• شرب كميات كبيرة من الماء\n• تناول المضادات الحيوية الموصوفة\n• تجنب المشروبات الكحولية والكافيين\n• مراجعة الطبيب للفحص'),

('حصوات الكلى', 'Kidney Stones', 
'تكون بلورات صلبة في الكلى من المعادن والأملاح', 'stones', 3,
'• شرب الماء بكثرة (2-3 لتر يومياً)\n• مسكنات للألم\n• قد تحتاج لتفتيت بالموجات أو منظار\n• مراجعة فورية للطوارئ إذا كان الألم شديداً'),

('تضخم البروستاتا الحميد', 'Benign Prostatic Hyperplasia (BPH)', 
'تضخم غير سرطاني في غدة البروستاتا يؤثر على التبول', 'prostate', 2,
'• أدوية لتحسين تدفق البول\n• تجنب المشروبات قبل النوم\n• تفريغ المثانة بالكامل\n• متابعة دورية مع الطبيب'),

('التهاب البروستاتا', 'Prostatitis', 
'التهاب في غدة البروستاتا يسبب ألم وصعوبة في التبول', 'prostate', 2,
'• مضادات حيوية للعدوى البكتيرية\n• مسكنات للألم\n• حمامات دافئة\n• تجنب الجلوس لفترات طويلة'),

('احتباس البول الحاد', 'Acute Urinary Retention', 
'عدم القدرة المفاجئة على التبول رغم امتلاء المثانة', 'emergency', 3,
'• حالة طارئة تحتاج تدخل فوري\n• قسطرة بولية\n• مراجعة الطوارئ فوراً\n• فحص شامل لمعرفة السبب'),

('التهاب المثانة', 'Cystitis', 
'التهاب في المثانة غالباً بسبب عدوى بكتيرية', 'infection', 2,
'• مضادات حيوية\n• شرب الماء بكثرة\n• مسكنات للألم والحرقان\n• تجنب المهيجات كالكافيين'),

('سرطان البروستاتا', 'Prostate Cancer', 
'نمو خلايا غير طبيعية في غدة البروستاتا', 'cancer', 3,
'• فحص PSA ومتابعة دورية\n• خيارات العلاج تشمل الجراحة أو الإشعاع\n• المتابعة المنتظمة ضرورية\n• استشارة طبيب مختص في الأورام'),

('حصوات الحالب', 'Ureteral Stones', 
'حصوات تنتقل من الكلى إلى الحالب مسببة ألم شديد', 'stones', 3,
'• شرب الماء بكثرة\n• مسكنات قوية للألم\n• قد تحتاج منظار لإزالة الحصوة\n• مراجعة فورية إذا كان هناك حمى'),

('التهاب الخصية', 'Orchitis', 
'التهاب في إحدى الخصيتين أو كليهما', 'infection', 3,
'• مضادات حيوية\n• رفع الخصية ووضع كمادات باردة\n• مسكنات للألم\n• راحة تامة'),

('دوالي الخصية', 'Varicocele', 
'تضخم أوردة الخصية مما قد يؤثر على الخصوبة', 'vascular', 2,
'• معظم الحالات لا تحتاج علاج\n• قد تحتاج جراحة إذا كان هناك ألم أو مشاكل خصوبة\n• متابعة مع طبيب المسالك\n• دعم الخصية بملابس مناسبة');

-- العلاقة بين الأعراض والتشخيصات
INSERT OR IGNORE INTO symptom_diagnosis (symptom_id, diagnosis_id, weight) VALUES
-- التهاب المسالك البولية
(1, 1, 0.9), (2, 1, 0.9), (3, 1, 0.7), (7, 1, 0.8), (8, 1, 0.8), (14, 1, 0.6),
-- حصوات الكلى
(11, 2, 0.95), (12, 2, 0.9), (6, 2, 0.8), (13, 2, 0.7), (15, 2, 0.6),
-- تضخم البروستاتا
(4, 3, 0.9), (5, 3, 0.9), (3, 3, 0.8), (20, 3, 0.85), (9, 3, 0.7),
-- التهاب البروستاتا
(16, 4, 0.9), (1, 4, 0.8), (17, 4, 0.7), (19, 4, 0.7), (14, 4, 0.6),
-- احتباس البول
(9, 5, 1.0), (4, 5, 0.8), (16, 5, 0.7),
-- التهاب المثانة
(1, 6, 0.9), (2, 6, 0.9), (3, 6, 0.8), (16, 6, 0.7),
-- سرطان البروستاتا
(6, 7, 0.7), (5, 7, 0.8), (3, 7, 0.7), (27, 7, 0.6), (28, 7, 0.6),
-- حصوات الحالب
(11, 8, 0.95), (6, 8, 0.85), (13, 8, 0.8), (1, 8, 0.7),
-- التهاب الخصية
(24, 9, 0.95), (25, 9, 0.9), (14, 9, 0.8), (13, 9, 0.7),
-- دوالي الخصية
(24, 10, 0.7), (25, 10, 0.8);

-- الأسئلة التشخيصية
INSERT OR IGNORE INTO questions (question_ar, question_en, question_type, category, order_num) VALUES
('ما هو عمرك؟', 'What is your age?', 'text', 'demographic', 1),
('ما هو جنسك؟', 'What is your gender?', 'single', 'demographic', 2),
('هل تعاني من ألم أو حرقان أثناء التبول؟', 'Do you experience pain or burning during urination?', 'yes_no', 'urinary', 3),
('كم مرة تتبول في اليوم؟', 'How many times do you urinate per day?', 'single', 'urinary', 4),
('هل لاحظت دماً في البول؟', 'Have you noticed blood in your urine?', 'yes_no', 'urinary', 5),
('هل تعاني من صعوبة في بدء التبول أو تدفق ضعيف؟', 'Do you have difficulty starting urination or weak stream?', 'yes_no', 'urinary', 6),
('هل تشعر بألم في منطقة الظهر أو الخاصرة؟', 'Do you feel pain in your back or flank area?', 'yes_no', 'pain', 7),
('هل لديك حمى أو قشعريرة؟', 'Do you have fever or chills?', 'yes_no', 'general', 8),
('هل تستيقظ كثيراً ليلاً للتبول؟', 'Do you wake up frequently at night to urinate?', 'yes_no', 'urinary', 9),
('هل تعاني من ألم في منطقة الحوض أو أسفل البطن؟', 'Do you have pain in the pelvic or lower abdominal area?', 'yes_no', 'pain', 10),
('هل البول له رائحة كريهة أو يبدو عكراً؟', 'Does your urine have a foul smell or appear cloudy?', 'yes_no', 'urinary', 11),
('هل تعاني من غثيان أو قيء؟', 'Do you experience nausea or vomiting?', 'yes_no', 'general', 12),
('متى بدأت هذه الأعراض؟', 'When did these symptoms start?', 'single', 'timeline', 13),
('هل الأعراض تزداد سوءاً بمرور الوقت؟', 'Are the symptoms getting worse over time?', 'yes_no', 'timeline', 14),
('هل سبق وأن عانيت من مشاكل في المسالك البولية؟', 'Have you had urinary problems before?', 'yes_no', 'history', 15),
('هل تعاني من أمراض مزمنة؟', 'Do you have any chronic diseases?', 'multiple', 'history', 16),
('هل تتناول أي أدوية حالياً؟', 'Are you currently taking any medications?', 'yes_no', 'history', 17),
('هل تعاني من ألم في الخصيتين أو تورم؟', 'Do you have testicular pain or swelling?', 'yes_no', 'sexual', 18),
('هل تشعر بعدم إفراغ المثانة بالكامل بعد التبول؟', 'Do you feel incomplete bladder emptying after urination?', 'yes_no', 'urinary', 19),
('هل تعاني من سلس بولي أو تسرب؟', 'Do you experience urinary incontinence or leakage?', 'yes_no', 'urinary', 20);

-- خيارات الأسئلة
INSERT OR IGNORE INTO question_options (question_id, option_ar, option_en, symptom_id, weight) VALUES
-- السؤال 2: الجنس
(2, 'ذكر', 'Male', NULL, 1.0),
(2, 'أنثى', 'Female', NULL, 1.0),

-- السؤال 3: ألم أو حرقان
(3, 'نعم، ألم شديد', 'Yes, severe pain', 1, 1.0),
(3, 'نعم، حرقان', 'Yes, burning', 2, 1.0),
(3, 'لا', 'No', NULL, 0),

-- السؤال 4: عدد مرات التبول
(4, 'طبيعي (4-7 مرات)', 'Normal (4-7 times)', NULL, 0),
(4, 'أكثر من المعتاد (8-12 مرة)', 'More than usual (8-12 times)', 3, 0.7),
(4, 'كثير جداً (أكثر من 12 مرة)', 'Very frequent (>12 times)', 3, 1.0),

-- السؤال 5: دم في البول
(5, 'نعم، دم واضح', 'Yes, visible blood', 6, 1.0),
(5, 'بول وردي أو أحمر قليلاً', 'Slightly pink or red', 6, 0.7),
(5, 'لا', 'No', NULL, 0),

-- السؤال 6: صعوبة التبول
(6, 'نعم، صعوبة في البدء', 'Yes, difficulty starting', 4, 1.0),
(6, 'نعم، تدفق ضعيف', 'Yes, weak stream', 5, 1.0),
(6, 'كلاهما', 'Both', 4, 1.0),
(6, 'لا', 'No', NULL, 0),

-- السؤال 7: ألم الظهر
(7, 'نعم، ألم شديد', 'Yes, severe pain', 11, 1.0),
(7, 'نعم، ألم متوسط', 'Yes, moderate pain', 11, 0.7),
(7, 'لا', 'No', NULL, 0),

-- السؤال 13: متى بدأت الأعراض
(13, 'اليوم أو أمس', 'Today or yesterday', NULL, 1.0),
(13, 'خلال الأسبوع الماضي', 'In the past week', NULL, 0.8),
(13, 'منذ أسبوعين أو أكثر', 'Two weeks or more', NULL, 0.6),
(13, 'منذ شهور', 'For months', NULL, 0.4),

-- السؤال 16: أمراض مزمنة
(16, 'السكري', 'Diabetes', NULL, 1.2),
(16, 'ضغط الدم', 'Hypertension', NULL, 1.1),
(16, 'أمراض القلب', 'Heart disease', NULL, 1.1),
(16, 'لا يوجد', 'None', NULL, 1.0);
