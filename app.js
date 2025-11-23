// حالة التطبيق
let currentStep = 0;
let questions = [];
let symptoms = [];
let answers = {
    age: null,
    gender: null,
    selectedSymptoms: []
};

// تحميل البيانات عند بدء الصفحة
async function loadData() {
    try {
        const [questionsRes, symptomsRes] = await Promise.all([
            axios.get('/api/questions'),
            axios.get('/api/symptoms')
        ]);
        
        questions = questionsRes.data.questions || [];
        symptoms = symptomsRes.data.symptoms || [];
        
        console.log('Loaded questions:', questions.length);
        console.log('Loaded symptoms:', symptoms.length);
    } catch (error) {
        console.error('Error loading data:', error);
        showError('حدث خطأ في تحميل البيانات');
    }
}

// بدء التشخيص
async function startDiagnosis() {
    await loadData();
    
    document.getElementById('welcomeScreen').classList.add('hidden');
    document.getElementById('diagnosisForm').classList.remove('hidden');
    document.getElementById('progressBar').classList.remove('hidden');
    
    currentStep = 0;
    showCurrentStep();
}

// عرض الخطوة الحالية
function showCurrentStep() {
    const container = document.getElementById('questionContainer');
    container.innerHTML = '';
    
    // تحديث شريط التقدم
    updateProgressBar();
    
    if (currentStep === 0) {
        // المعلومات الأساسية
        showBasicInfo();
    } else if (currentStep === 1) {
        // اختيار الأعراض
        showSymptomsSelection();
    } else if (currentStep === 2) {
        // عرض النتائج
        performDiagnosis();
    }
}

// عرض المعلومات الأساسية
function showBasicInfo() {
    const container = document.getElementById('questionContainer');
    container.innerHTML = `
        <div class="fade-in">
            <h3 class="text-2xl font-bold text-gray-800 mb-6">
                <i class="fas fa-user-circle text-purple-600 ml-2"></i>المعلومات الأساسية
            </h3>
            
            <div class="grid md:grid-cols-2 gap-6">
                <!-- العمر -->
                <div>
                    <label class="block text-gray-700 font-bold mb-3 text-lg">العمر</label>
                    <input type="number" id="ageInput" 
                           class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none text-lg"
                           placeholder="أدخل عمرك"
                           value="${answers.age || ''}"
                           min="1" max="120">
                </div>
                
                <!-- الجنس -->
                <div>
                    <label class="block text-gray-700 font-bold mb-3 text-lg">الجنس</label>
                    <div class="grid grid-cols-2 gap-4">
                        <div class="option-card ${answers.gender === 'male' ? 'selected' : ''} bg-white border-2 border-gray-300 rounded-lg p-4 text-center"
                             onclick="selectGender('male')">
                            <i class="fas fa-male text-4xl mb-2"></i>
                            <p class="font-bold">ذكر</p>
                        </div>
                        <div class="option-card ${answers.gender === 'female' ? 'selected' : ''} bg-white border-2 border-gray-300 rounded-lg p-4 text-center"
                             onclick="selectGender('female')">
                            <i class="fas fa-female text-4xl mb-2"></i>
                            <p class="font-bold">أنثى</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('prevBtn').classList.add('hidden');
}

// عرض اختيار الأعراض
function showSymptomsSelection() {
    const container = document.getElementById('questionContainer');
    
    // تجميع الأعراض حسب الفئة
    const groupedSymptoms = {};
    symptoms.forEach(symptom => {
        if (!groupedSymptoms[symptom.category]) {
            groupedSymptoms[symptom.category] = [];
        }
        groupedSymptoms[symptom.category].push(symptom);
    });
    
    const categoryNames = {
        'urinary': 'أعراض المسالك البولية',
        'kidney': 'أعراض الكلى',
        'prostate': 'أعراض البروستاتا',
        'sexual': 'أعراض الأعضاء التناسلية',
        'general': 'أعراض عامة'
    };
    
    let html = `
        <div class="fade-in">
            <h3 class="text-2xl font-bold text-gray-800 mb-4">
                <i class="fas fa-clipboard-list text-purple-600 ml-2"></i>اختر الأعراض التي تعاني منها
            </h3>
            <p class="text-gray-600 mb-6">يمكنك اختيار أكثر من عرض</p>
            
            <div class="space-y-6">
    `;
    
    Object.keys(groupedSymptoms).forEach(category => {
        html += `
            <div class="bg-gray-50 rounded-lg p-4">
                <h4 class="text-xl font-bold text-purple-700 mb-4">${categoryNames[category] || category}</h4>
                <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        `;
        
        groupedSymptoms[category].forEach(symptom => {
            const isSelected = answers.selectedSymptoms.includes(symptom.id);
            const severityColor = symptom.severity === 3 ? 'text-red-500' : symptom.severity === 2 ? 'text-orange-500' : 'text-yellow-500';
            
            html += `
                <div class="option-card ${isSelected ? 'selected' : ''} bg-white border-2 border-gray-300 rounded-lg p-4 cursor-pointer"
                     onclick="toggleSymptom(${symptom.id})">
                    <div class="flex items-start">
                        <i class="fas fa-circle ${severityColor} text-xs mt-1 ml-2"></i>
                        <div class="flex-1">
                            <p class="font-bold text-gray-800">${symptom.name_ar}</p>
                        </div>
                        ${isSelected ? '<i class="fas fa-check-circle text-white text-xl"></i>' : ''}
                    </div>
                </div>
            `;
        });
        
        html += `
                </div>
            </div>
        `;
    });
    
    html += `
            </div>
            
            <div class="bg-yellow-50 border-r-4 border-yellow-500 p-4 mt-6 text-right">
                <p class="text-yellow-800">
                    <i class="fas fa-exclamation-triangle ml-2"></i>
                    عدد الأعراض المختارة: <strong id="symptomCount">${answers.selectedSymptoms.length}</strong>
                </p>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    document.getElementById('prevBtn').classList.remove('hidden');
}

// اختيار الجنس
function selectGender(gender) {
    answers.gender = gender;
    showBasicInfo();
}

// اختيار/إلغاء اختيار عرض
function toggleSymptom(symptomId) {
    const index = answers.selectedSymptoms.indexOf(symptomId);
    if (index > -1) {
        answers.selectedSymptoms.splice(index, 1);
    } else {
        answers.selectedSymptoms.push(symptomId);
    }
    showSymptomsSelection();
}

// الانتقال للسؤال التالي
function nextQuestion() {
    // التحقق من صحة البيانات
    if (currentStep === 0) {
        const age = document.getElementById('ageInput').value;
        if (!age || age < 1 || age > 120) {
            showError('الرجاء إدخال العمر بشكل صحيح');
            return;
        }
        if (!answers.gender) {
            showError('الرجاء اختيار الجنس');
            return;
        }
        answers.age = parseInt(age);
    } else if (currentStep === 1) {
        if (answers.selectedSymptoms.length === 0) {
            showError('الرجاء اختيار عرض واحد على الأقل');
            return;
        }
    }
    
    currentStep++;
    showCurrentStep();
}

// العودة للسؤال السابق
function previousQuestion() {
    if (currentStep > 0) {
        currentStep--;
        showCurrentStep();
    }
}

// تحديث شريط التقدم
function updateProgressBar() {
    const steps = document.querySelectorAll('.progress-step');
    steps.forEach((step, index) => {
        if (index <= currentStep) {
            step.classList.add('active');
        } else {
            step.classList.remove('active');
        }
    });
}

// إجراء التشخيص
async function performDiagnosis() {
    // إخفاء النموذج وإظهار شاشة التحميل
    document.getElementById('diagnosisForm').classList.add('hidden');
    document.getElementById('loadingScreen').classList.remove('hidden');
    
    try {
        const response = await axios.post('/api/diagnose', {
            age: answers.age,
            gender: answers.gender,
            symptoms: answers.selectedSymptoms
        });
        
        // الانتظار قليلاً لإعطاء انطباع بالتحليل
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // إخفاء شاشة التحميل وإظهار النتائج
        document.getElementById('loadingScreen').classList.add('hidden');
        document.getElementById('resultsScreen').classList.remove('hidden');
        document.getElementById('progressBar').classList.add('hidden');
        
        displayResults(response.data.diagnoses);
    } catch (error) {
        console.error('Diagnosis error:', error);
        document.getElementById('loadingScreen').classList.add('hidden');
        document.getElementById('diagnosisForm').classList.remove('hidden');
        showError('حدث خطأ في التشخيص. الرجاء المحاولة مرة أخرى.');
    }
}

// عرض النتائج
function displayResults(diagnoses) {
    const container = document.getElementById('diagnosisResults');
    
    if (!diagnoses || diagnoses.length === 0) {
        container.innerHTML = `
            <div class="bg-gray-50 rounded-lg p-8 text-center">
                <i class="fas fa-search text-6xl text-gray-400 mb-4"></i>
                <h3 class="text-2xl font-bold text-gray-700 mb-4">لم يتم العثور على تشخيص مطابق</h3>
                <p class="text-gray-600 mb-4">ننصحك بمراجعة الطبيب لفحص شامل</p>
            </div>
        `;
        return;
    }
    
    let html = `
        <div class="bg-blue-50 border-r-4 border-blue-500 p-4 mb-6 text-right">
            <p class="text-blue-800">
                <i class="fas fa-info-circle ml-2"></i>
                <strong>ملاحظة هامة:</strong> هذه النتائج تشخيص أولي فقط. يجب مراجعة الطبيب للتأكد من التشخيص وتحديد العلاج المناسب.
            </p>
        </div>
    `;
    
    diagnoses.forEach((diagnosis, index) => {
        const severityColor = diagnosis.severity === 3 ? 'bg-red-50 border-red-500' : 
                             diagnosis.severity === 2 ? 'bg-orange-50 border-orange-500' : 
                             'bg-yellow-50 border-yellow-500';
        const severityText = diagnosis.severity === 3 ? 'عاجل' : 
                            diagnosis.severity === 2 ? 'متوسط' : 
                            'خفيف';
        const severityIcon = diagnosis.severity === 3 ? 'fa-exclamation-circle' : 
                            diagnosis.severity === 2 ? 'fa-exclamation-triangle' : 
                            'fa-info-circle';
        
        const matchPercentage = Math.min(100, Math.round((diagnosis.match_score / answers.selectedSymptoms.length) * 100));
        
        html += `
            <div class="border-r-4 ${severityColor} rounded-lg p-6 fade-in" style="animation-delay: ${index * 0.1}s">
                <div class="flex justify-between items-start mb-4">
                    <div class="flex-1">
                        <h3 class="text-2xl font-bold text-gray-800 mb-2">
                            ${index + 1}. ${diagnosis.name_ar}
                        </h3>
                        <p class="text-gray-600">${diagnosis.name_en}</p>
                    </div>
                    <div class="text-center mr-4">
                        <div class="bg-purple-600 text-white rounded-full w-16 h-16 flex items-center justify-center font-bold text-xl">
                            ${matchPercentage}%
                        </div>
                        <p class="text-xs text-gray-600 mt-1">نسبة التطابق</p>
                    </div>
                </div>
                
                <div class="mb-4">
                    <span class="inline-block px-3 py-1 rounded-full text-sm font-bold ${
                        diagnosis.severity === 3 ? 'bg-red-200 text-red-800' : 
                        diagnosis.severity === 2 ? 'bg-orange-200 text-orange-800' : 
                        'bg-yellow-200 text-yellow-800'
                    }">
                        <i class="fas ${severityIcon} ml-1"></i>${severityText}
                    </span>
                    <span class="inline-block px-3 py-1 rounded-full text-sm font-bold bg-blue-200 text-blue-800 mr-2">
                        <i class="fas fa-check-double ml-1"></i>${diagnosis.matched_symptoms} أعراض مطابقة
                    </span>
                </div>
                
                <div class="bg-white rounded-lg p-4 mb-4">
                    <h4 class="font-bold text-gray-800 mb-2">
                        <i class="fas fa-file-medical-alt text-purple-600 ml-2"></i>الوصف:
                    </h4>
                    <p class="text-gray-700">${diagnosis.description_ar || 'لا يوجد وصف متاح'}</p>
                </div>
                
                ${diagnosis.recommendations_ar ? `
                <div class="bg-white rounded-lg p-4">
                    <h4 class="font-bold text-gray-800 mb-2">
                        <i class="fas fa-lightbulb text-yellow-500 ml-2"></i>التوصيات:
                    </h4>
                    <div class="text-gray-700 whitespace-pre-line">${diagnosis.recommendations_ar}</div>
                </div>
                ` : ''}
            </div>
        `;
    });
    
    // إضافة رسالة للحجز
    html += `
        <div class="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg p-6 mt-6 text-center">
            <h3 class="text-2xl font-bold mb-4">
                <i class="fas fa-calendar-check ml-2"></i>احجز موعدك الآن
            </h3>
            <p class="mb-6 text-lg">للحصول على تشخيص دقيق وعلاج متخصص</p>
            <a href="tel:01010072875" class="inline-block bg-white text-purple-600 px-8 py-3 rounded-full font-bold hover:shadow-xl transition">
                <i class="fas fa-phone ml-2"></i>اتصل الآن: 01010072875
            </a>
        </div>
    `;
    
    container.innerHTML = html;
}

// إعادة بدء التشخيص
function restartDiagnosis() {
    currentStep = 0;
    answers = {
        age: null,
        gender: null,
        selectedSymptoms: []
    };
    
    document.getElementById('resultsScreen').classList.add('hidden');
    document.getElementById('welcomeScreen').classList.remove('hidden');
    document.getElementById('progressBar').classList.add('hidden');
}

// عرض رسالة خطأ
function showError(message) {
    alert(message);
}

// تحميل البيانات عند بدء الصفحة
document.addEventListener('DOMContentLoaded', () => {
    console.log('Application loaded');
});
