import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'

type Bindings = {
  DB: D1Database;
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS
app.use('/api/*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// API Routes
app.get('/api/questions', async (c) => {
  const { env } = c;
  try {
    const result = await env.DB.prepare(`
      SELECT * FROM questions ORDER BY order_num ASC
    `).all();
    return c.json({ questions: result.results || [] });
  } catch (error) {
    return c.json({ error: 'Failed to fetch questions', questions: [] }, 500);
  }
})

app.get('/api/question/:id/options', async (c) => {
  const { env } = c;
  const questionId = c.req.param('id');
  try {
    const result = await env.DB.prepare(`
      SELECT * FROM question_options WHERE question_id = ?
    `).bind(questionId).all();
    return c.json({ options: result.results || [] });
  } catch (error) {
    return c.json({ error: 'Failed to fetch options', options: [] }, 500);
  }
})

app.post('/api/diagnose', async (c) => {
  const { env } = c;
  try {
    const data = await c.req.json();
    const { symptoms, age, gender } = data;

    // حساب التشخيصات المحتملة بناءً على الأعراض
    const symptomIds = symptoms.join(',');
    
    const result = await env.DB.prepare(`
      SELECT 
        d.id,
        d.name_ar,
        d.name_en,
        d.description_ar,
        d.severity,
        d.recommendations_ar,
        SUM(sd.weight) as match_score,
        COUNT(sd.symptom_id) as matched_symptoms
      FROM diagnoses d
      JOIN symptom_diagnosis sd ON d.id = sd.diagnosis_id
      WHERE sd.symptom_id IN (${symptomIds})
      GROUP BY d.id
      ORDER BY match_score DESC, matched_symptoms DESC
      LIMIT 5
    `).all();

    // حفظ الجلسة
    const sessionId = crypto.randomUUID();
    await env.DB.prepare(`
      INSERT INTO patient_sessions (session_id, age, gender, symptoms_data, diagnosis_result)
      VALUES (?, ?, ?, ?, ?)
    `).bind(
      sessionId,
      age,
      gender,
      JSON.stringify(symptoms),
      JSON.stringify(result.results)
    ).run();

    return c.json({ 
      diagnoses: result.results || [],
      session_id: sessionId 
    });
  } catch (error) {
    console.error('Diagnosis error:', error);
    return c.json({ error: 'Failed to diagnose', diagnoses: [] }, 500);
  }
})

app.get('/api/symptoms', async (c) => {
  const { env } = c;
  try {
    const result = await env.DB.prepare(`
      SELECT * FROM symptoms ORDER BY category, name_ar
    `).all();
    return c.json({ symptoms: result.results || [] });
  } catch (error) {
    return c.json({ error: 'Failed to fetch symptoms', symptoms: [] }, 500);
  }
})

// Main page
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>د. محمد عماد الفقي - التشخيص الذكي للمسالك البولية</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <style>
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            }
            .gradient-bg {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            }
            .card-shadow {
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            }
            .option-card {
                transition: all 0.3s ease;
                cursor: pointer;
            }
            .option-card:hover {
                transform: translateY(-2px);
                box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
            }
            .option-card.selected {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border-color: #667eea;
            }
            .progress-step {
                transition: all 0.3s ease;
            }
            .progress-step.active {
                background: #667eea;
                color: white;
            }
            .loading-spinner {
                border: 4px solid #f3f3f3;
                border-top: 4px solid #667eea;
                border-radius: 50%;
                width: 50px;
                height: 50px;
                animation: spin 1s linear infinite;
            }
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
            .fade-in {
                animation: fadeIn 0.5s ease-in;
            }
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
        </style>
    </head>
    <body class="bg-gradient-to-br from-purple-50 to-blue-50 min-h-screen">
        <!-- Header -->
        <header class="gradient-bg text-white py-8 shadow-lg">
            <div class="container mx-auto px-4">
                <div class="text-center">
                    <i class="fas fa-stethoscope text-5xl mb-4"></i>
                    <h1 class="text-4xl font-bold mb-2">ابدأ رحلتك التشخيصية مع د. محمد عماد الفقي ✨</h1>
                    <p class="text-xl">🩺 استشاري جراحة ومناظير المسالك البولية وأمراض الذكورة – معهد ناصر بالقاهرة</p>
                </div>
            </div>
        </header>

        <!-- Main Content -->
        <main class="container mx-auto px-4 py-8">
            <!-- Progress Bar -->
            <div id="progressBar" class="mb-8 hidden">
                <div class="flex justify-between items-center max-w-4xl mx-auto">
                    <div class="progress-step active rounded-full w-12 h-12 flex items-center justify-center bg-gray-300 font-bold">1</div>
                    <div class="flex-1 h-1 bg-gray-300 mx-2"></div>
                    <div class="progress-step rounded-full w-12 h-12 flex items-center justify-center bg-gray-300 font-bold">2</div>
                    <div class="flex-1 h-1 bg-gray-300 mx-2"></div>
                    <div class="progress-step rounded-full w-12 h-12 flex items-center justify-center bg-gray-300 font-bold">3</div>
                </div>
                <div class="flex justify-between items-center max-w-4xl mx-auto mt-2 text-sm text-gray-600">
                    <span>المعلومات الأساسية</span>
                    <span>الأعراض</span>
                    <span>التشخيص</span>
                </div>
            </div>

            <!-- Welcome Screen -->
            <div id="welcomeScreen" class="max-w-4xl mx-auto bg-white rounded-2xl card-shadow p-8 fade-in">
                <div class="text-center mb-8">
                    <i class="fas fa-hospital-user text-6xl text-purple-600 mb-4"></i>
                    <h2 class="text-3xl font-bold text-gray-800 mb-4">مرحباً بك في نظام التشخيص الذكي</h2>
                    <p class="text-gray-600 text-lg mb-6">سنقوم بطرح بعض الأسئلة لفهم حالتك الصحية وتقديم تشخيص أولي دقيق</p>
                    <div class="bg-blue-50 border-r-4 border-blue-500 p-4 mb-6 text-right">
                        <p class="text-blue-800"><i class="fas fa-info-circle ml-2"></i>هذا التشخيص للاستشارة الأولية فقط ولا يغني عن زيارة الطبيب</p>
                    </div>
                </div>
                <div class="flex justify-center">
                    <button onclick="startDiagnosis()" class="gradient-bg text-white px-12 py-4 rounded-full text-xl font-bold hover:shadow-xl transition transform hover:scale-105">
                        <i class="fas fa-play-circle ml-2"></i>ابدأ التشخيص الآن
                    </button>
                </div>
            </div>

            <!-- Diagnosis Form -->
            <div id="diagnosisForm" class="max-w-6xl mx-auto bg-white rounded-2xl card-shadow p-8 hidden">
                <div id="questionContainer" class="space-y-6"></div>
                
                <div class="flex justify-between mt-8">
                    <button id="prevBtn" onclick="previousQuestion()" class="bg-gray-300 hover:bg-gray-400 text-gray-800 px-8 py-3 rounded-full font-bold transition hidden">
                        <i class="fas fa-arrow-right ml-2"></i>السابق
                    </button>
                    <button id="nextBtn" onclick="nextQuestion()" class="gradient-bg text-white px-8 py-3 rounded-full font-bold hover:shadow-lg transition">
                        التالي<i class="fas fa-arrow-left mr-2"></i>
                    </button>
                </div>
            </div>

            <!-- Loading Screen -->
            <div id="loadingScreen" class="max-w-4xl mx-auto bg-white rounded-2xl card-shadow p-12 text-center hidden">
                <div class="loading-spinner mx-auto mb-6"></div>
                <h3 class="text-2xl font-bold text-gray-800 mb-4">جاري تحليل الأعراض...</h3>
                <p class="text-gray-600">يرجى الانتظار بينما نقوم بتحليل المعلومات</p>
            </div>

            <!-- Results Screen -->
            <div id="resultsScreen" class="max-w-6xl mx-auto hidden">
                <div class="bg-white rounded-2xl card-shadow p-8 mb-6">
                    <h2 class="text-3xl font-bold text-gray-800 mb-6 text-center">
                        <i class="fas fa-file-medical text-purple-600 ml-2"></i>نتائج التشخيص الأولي
                    </h2>
                    <div id="diagnosisResults" class="space-y-6"></div>
                </div>

                <div class="text-center">
                    <button onclick="restartDiagnosis()" class="gradient-bg text-white px-8 py-3 rounded-full font-bold hover:shadow-lg transition">
                        <i class="fas fa-redo ml-2"></i>تشخيص جديد
                    </button>
                </div>
            </div>
        </main>

        <!-- Footer -->
        <footer class="bg-gray-800 text-white py-12 mt-16">
            <div class="container mx-auto px-4">
                <div class="max-w-6xl mx-auto">
                    <div class="grid md:grid-cols-2 gap-8">
                        <!-- معلومات العيادة -->
                        <div>
                            <h3 class="text-2xl font-bold mb-4 text-purple-400">
                                <i class="fas fa-map-marker-alt ml-2"></i>عيادة بورسعيد
                            </h3>
                            <p class="text-gray-300 mb-4 text-lg leading-relaxed">
                                شارع التلاتيني أمام سينما مصر<br>
                                برج قناة السويس - الدور الأول<br>
                                بجوار معمل فاميلي لاب
                            </p>
                            <a href="tel:01010072875" class="inline-block bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-full font-bold transition mb-4">
                                <i class="fas fa-phone ml-2"></i>اتصل الآن: 01010072875
                            </a>
                            <br>
                            <a href="https://maps.app.goo.gl/qWvP2z4PKzFsecmP7" target="_blank" class="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full font-bold transition">
                                <i class="fas fa-map ml-2"></i>عرض على الخريطة
                            </a>
                        </div>

                        <!-- معلومات الطبيب -->
                        <div>
                            <h3 class="text-2xl font-bold mb-4 text-purple-400">
                                <i class="fas fa-user-md ml-2"></i>د. محمد عماد الفقي
                            </h3>
                            <p class="text-gray-300 text-lg mb-4">
                                استشاري جراحة ومناظير المسالك البولية وأمراض الذكورة
                            </p>
                            <ul class="text-gray-300 space-y-2">
                                <li><i class="fas fa-check-circle text-green-400 ml-2"></i>جراحة المسالك البولية بالمناظير</li>
                                <li><i class="fas fa-check-circle text-green-400 ml-2"></i>علاج حصوات الكلى والحالب</li>
                                <li><i class="fas fa-check-circle text-green-400 ml-2"></i>أمراض البروستاتا والذكورة</li>
                                <li><i class="fas fa-check-circle text-green-400 ml-2"></i>علاج العقم عند الرجال</li>
                            </ul>
                        </div>
                    </div>

                    <div class="border-t border-gray-700 mt-8 pt-6 text-center">
                        <p class="text-gray-400">© 2024 د. محمد عماد الفقي - جميع الحقوق محفوظة</p>
                    </div>
                </div>
            </div>
        </footer>

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/app.js"></script>
    </body>
    </html>
  `)
})

export default app
