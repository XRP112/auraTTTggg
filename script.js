/* ==========================================================================
   AURA ROLEPLAY - STAFF, 4-ROLES & VOICE INTERVIEW SYSTEM
   Owner Discord ID: 1351942910316118148
   Bot Client ID: 1530622412507320401

   Global Real-Time Cloud Sync API (Built-in Server Database Engine)
   Syncs Users, Admin Acceptance Logs & Custom Questions Globally!

   The 4 Roles:
   1. owner  : مدير الموقع (ID: 1351942910316118148) -> كل الصلاحيات + تعيين رولات + تعديل الأسئلة + شات مفتوح
   2. head   : مسئول التقديمات (مثل مدير الموقع) -> تعيين رولات + تعديل الأسئلة + شات مفتوح
   3. admin  : أدمن / الإدارة -> شات مفتوح فقط (لا تعيين رولات ولا تعديل أسئلة ولا يرى تبويب الرولات)
   4. member : عضو عادي -> شات مغلق ❌ + لا تعديل أسئلة + لا يرى تبويب الرولات
   ========================================================================== */

const DISCORD_CLIENT_ID = "1530622412507320401";
const SITE_OWNER_ID = "1351942910316118148";

// DEFAULT VOICE INTERVIEW QUESTIONS DATASET
const INITIAL_QUESTIONS = [
    // 1. TERMS
    {
        id: 1,
        cat: 'terms',
        catLabel: 'مصطلحات الرول بلاي',
        question: 'ما هو تعريف مصطلح RDM (Random Death Match)؟ واعطِ مثالاً عليه.',
        idealAnswer: 'هو قتل أي لاعب أو إطلاق النار عليه بدون وجود سيناريو رول بلاي مسبق أو سبب مبرر واقعياً. مثال: أن تسير بالشارع وياتي شخص ويطلق عليك النار فوراً بدون أي حديث أو عداوة مسبقة.',
        redFlags: 'إذا قال المتقدم: "عادي أقتله إذا شتم بالديسكورد" (يعتبر Metagaming و RDM).'
    },
    {
        id: 2,
        cat: 'terms',
        catLabel: 'مصطلحات الرول بلاي',
        question: 'ما هو تعريف VDM (Vehicle Death Match)؟ ومتى يمنع استخدام المركبة؟',
        idealAnswer: 'استخدام المركبة كأداة لدهس اللاعبين وقتلهم أو إلحاق الضرر بهم عمداً. يمنع استخدام السيارة كبديل للسلاح أو لدهس التجمعات.',
        redFlags: 'إذا اعتقد أن دهس الشرطة بالسيارة أثناء الملاحقة مسموح دائماً.'
    },
    {
        id: 3,
        cat: 'terms',
        catLabel: 'مصطلحات الرول بلاي',
        question: 'ما هو Metagaming (الميتا جيمنج)؟ وكيف تتجنبه في الديسكورد والبثوث؟',
        idealAnswer: 'استغلال معلومات حصلت عليها من خارج اللعبة (OOC) مثل الديسكورد، البثوث، أو الشات، وتطبيقها داخل اللعبة (IC). يتجنب ذلك بعدم استخدام أي معلومة لم تكتشفها شخصيتك داخل المدينة.',
        redFlags: 'إذا قال إنه يستطيع مساعدة صديقه إذا ناداه بالديسكورد بالصوت.'
    },
    {
        id: 4,
        cat: 'terms',
        catLabel: 'مصطلحات الرول بلاي',
        question: 'ما هو Powergaming (الباور جيمنج)؟ واذكر مثالاً على عمل غير واقعي.',
        idealAnswer: 'القيام بأفعال مستحيلة في الواقع أو إجبار لاعب آخر على سيناريو بدون منحه فرصة للتفاعل والمقاومة. مثال: القفز بمركبة رياضية من قمة جبل والكمال القيادة كأن شيئاً لم يكن.',
        redFlags: 'عدم معرفة أن الإجبار بدون تفاعل يعتبر Powergaming.'
    },
    {
        id: 5,
        cat: 'terms',
        catLabel: 'مصطلحات الرول بلاي',
        question: 'ما هو قانون NLR (New Life Rule) وكيف تطبقه عند الموت التام؟',
        idealAnswer: 'عند موتك التام وتفليشك من قبل الإسعاف، تبدأ حياتك الجديدة وتنسى كافة التفاصيل والسيناريو الذي أدى لموتك والـ الأشخاص الذين قتلوك.',
        redFlags: 'إذا قال: "أرجع لموقع موتي فوراً لأخذ انتقامي" (مخالفة جسيمة).'
    },
    {
        id: 6,
        cat: 'terms',
        catLabel: 'مصطلحات الرول بلاي',
        question: 'ما هو الفرق بين مصطلح IC (In Character) ومصطلح OOC (Out Of Character)؟',
        idealAnswer: 'IC يعني كل ما يخص شخصيتك داخل عالم اللعبة وتفاعلك مع المدينة. OOC يعني حياتك الحقيقية خارج اللعبة والديسكورد، ويمنع خلطهما إطلاقاً داخل اللعبة.',
        redFlags: 'التحدث بكلمات مثل "بينج، سيرفر، ديسكورد" داخل صوت اللعبة (IC).'
    },
    {
        id: 7,
        cat: 'terms',
        catLabel: 'مصطلحات الرول بلاي',
        question: 'ما هو قانون Fear RP (تقدير الحياة للخطر) وكيف تطبقه؟',
        idealAnswer: 'هو وجوب إظهار الخوف التام على حياة شخصيتك عند تهديدك بالسلاح المباشر والامتثال الكامل للأوامر دون افتعال البطولة غير الواقعية.',
        redFlags: 'سحب السلاح والقتال وأنت تحت التهديد المباشر بالسلاح.'
    },
    {
        id: 8,
        cat: 'terms',
        catLabel: 'مصطلحات الرول بلاي',
        question: 'ما هو مصطلح Combat Logging (C-Log) ومتى يعتبر مخالفة؟',
        idealAnswer: 'الخروج المفاجئ من اللعبة أثناء سيناريو قاطن أو ملاحقة أو مواجهة أمنية لتجنب الخسارة أو الاعتقال، ويعتبر مخالفة جسيمة تؤدي للباند.',
        redFlags: 'الاعتقاد بأن الخروج من اللعبة مسموح إذا تعرض للسرقة.'
    },

    // 2. SCENARIOS
    {
        id: 9,
        cat: 'scenarios',
        catLabel: 'سيناريوهات تفاعلية',
        question: 'سيناريو التفاوض في البنك: أنت قائد سرقة ومحاصر من الشرطة وبحوزتك رهينة، كيف تبدأ التفاوض؟',
        idealAnswer: 'أتواصل مع ضابط التفاوض بهدوء، أطلب تأمين خروج آمن لمركبة الهروب وعدم استخدام المسامير، مقابل الحفاظ على سلامة الرهينة وتحديد وقت محدد للبدء.',
        redFlags: 'إطلاق النار فوراً على شرطي التفاوض أو قتل الرهينة بدون سبب أثناء التفاوض.'
    },
    {
        id: 10,
        cat: 'scenarios',
        catLabel: 'سيناريوهات تفاعلية',
        question: 'سيناريو حادث السير والإسعاف: صدمت سيارتك وانقلبت ووصل المسعف، كيف تستخدم /me و /do؟',
        idealAnswer: 'أكتب /me يشعر بدوار شديد ونزيف في الكتف، وأرد في /do لإفادة المسعف بحالة نبض شخصيتي وإصاباتها الواقعية دون افتعال الكمال الصحي.',
        redFlags: 'النهوض والركض فوراً والقول للمسعف "أنا بخير ما فيني شيء".'
    },
    {
        id: 11,
        cat: 'scenarios',
        catLabel: 'سيناريوهات تفاعلية',
        question: 'سيناريو Fear RP: شخصان وجهها السلاح لنصف رأسك في مكان نائٍ وطلبا أموالك، ماذا تفعل؟',
        idealAnswer: 'أمتثل فوراً لطلباتهما، أرفع يدي، وأسلم المحفظة مع تقدير حياتي الخوف التام، وأنتظر مغادرتهم قبل الاتصال بالشرطة.',
        redFlags: 'سحب السلاح ومحاولة القتال وأنت تحت التهديد المباشر بالسلاح.'
    },
    {
        id: 12,
        cat: 'scenarios',
        catLabel: 'سيناريوهات تفاعلية',
        question: 'سيناريو الملاحقة الأمنية: الشرطة تلاحقك واستخدموا الـ Pit Maneuver وصدموك بالحيط، كيف تتصرف؟',
        idealAnswer: 'أتوقف عن القيادة مؤقتاً للتفاعل مع ألم الاصطدام الواقعي، ولا أكمل القيادة فوراً بسعرعة 200 كم/س وكأن شيئاً لم يحدث.',
        redFlags: 'الاستمرار بالهروب فوراً بعد حادث تصادم عنيف جداً.'
    },
    {
        id: 13,
        cat: 'scenarios',
        catLabel: 'سيناريوهات تفاعلية',
        question: 'سيناريو توقيف الشرطة المروري: استوقفك دورية شرطة لقطع الإشارة الحزام، كيف تتفاعل مع الضابط؟',
        idealAnswer: 'أخفض نافذة السيارة، أضع يدي على المقود، أتحدث بلباقة واسلم رخصة القيادة عند الطلب وأتقبل التفتيش أو المخالفة بأسلوب واقعي.',
        redFlags: 'الهروب فوراً وإطلاق النار لمجرد إعطائك مخالفة مرور.'
    },

    // 3. CRIMES
    {
        id: 14,
        cat: 'crimes',
        catLabel: 'الجرائم وقوانين المدينة',
        question: 'ما هو الحد الأقصى المسموح به لأفراد العصابة المشاركين في عملية سرقة كبرى؟',
        idealAnswer: 'الحد المسموح به وفق قوانين سيرفر AURA هو 4 إلى 6 أفراد كحد أقصى داخل الموقعة (حسب لائحة السرقات المعلنة).',
        redFlags: 'الاستعانة بـ 10 أفراد في سرقة متجر صغير أو بنك.'
    },
    {
        id: 15,
        cat: 'crimes',
        catLabel: 'الجرائم وقوانين المدينة',
        question: 'ما هي قوانين المنطقة الآمنة Green Zone؟ واذكر 2 من الأماكن الآمنة بالمدينة.',
        idealAnswer: 'أماكن يمنع فيها منعاً باتاً ممارسة أي نشاط إجرامي أو خطف أو إطلاق نار مثل: المستشفى المركزي ومركز الشرطة الرئيسي.',
        redFlags: 'خطف شخص من داخل المستشفى أو مركز الشرطة.'
    },
    {
        id: 16,
        cat: 'crimes',
        catLabel: 'الجرائم وقوانين المدينة',
        question: 'متى يحق لك إطلاق النار على رجال الشرطة (LSPD)؟',
        idealAnswer: 'في حالة التهديد الصريح بالحياة، أو الدفاع عن النفس أثناء عملية إجرامية كبرى، بعد تقديم تحذير واضح ومهلة كافية لهم.',
        redFlags: 'إطلاق النار لمجرد أن الشرطة أعطتك مخالفة مرورية أو طلب رخصتك.'
    },

    // 4. FAIL RP
    {
        id: 17,
        cat: 'failrp',
        catLabel: 'أسئلة كشف Fail RP',
        question: 'سؤال ذكاء: إذا صدمك لاعب بالسيارة وقال لك بالمايك الصوتي "معليش البينج عندي عالي والماوس علّق"، كيف ترد عليه بطريقة IC؟',
        idealAnswer: 'أرد عليه بطريقة واقعية داخل اللعبة مثل: "يا أخي انتبه لدوارة رأسك أو ركبتك شكلها تعبانة!" ولا أذكر كلمة بينج أو ماوس بالصوت.',
        redFlags: 'إذا قال: "أقوله عادي رستر الراوتر أو طفي اللعبة" (عتبر Fail RP خلط بين OOC و IC).'
    },
    {
        id: 18,
        cat: 'failrp',
        catLabel: 'أسئلة كشف Fail RP',
        question: 'سؤال كشف الميتا: إذا خطفك شخص وقالك "تعال روم الديسكورد نحل المشكلة"، ما تصرفك؟',
        idealAnswer: 'أرفض التحدث خارج اللعبة، وأكمل السيناريو كاملاً داخل اللعبة (IC)، وإذا كان هناك مخالفة أقدم بلاغاً للإدارة (Ticket) بعد انتهاء السيناريو.',
        redFlags: 'الذهاب للديسكورد والتوقف عن الرول بلاي في منتصف الموقف.'
    }
];

let questionsData = [];

document.addEventListener('DOMContentLoaded', () => {
    loadQuestionsData();
    initParticleEngine();
    initSoundEngine();
    initTabNavigation();
    checkDiscordOAuthReturn();
    renderAcceptanceChatFeed();
    updatePermissionsUI();

    // Initial Server DB Fetch & Auto-Sync every 3 seconds
    fetchCloudUsers();
    fetchCloudLogs();
    fetchCloudQuestions();
    setInterval(autoSyncCloud, 3000);
});

/* --------------------------------------------------------------------------
   GLOBAL SERVER DATABASE SYNC ENGINE (USERS, LOGS & QUESTIONS)
   -------------------------------------------------------------------------- */
function getApiEndpoint(path) {
    if (window.location.protocol.startsWith('http')) {
        return window.location.origin + path;
    }
    return 'http://localhost:5500' + path;
}

// 1. SYNC USERS
async function syncUsersToCloud(users) {
    try {
        const endpoint = getApiEndpoint('/api/users');
        await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(users)
        });
    } catch (e) {
        console.log('Users sync:', e);
    }
}

async function fetchCloudUsers() {
    try {
        const endpoint = getApiEndpoint('/api/users');
        const res = await fetch(endpoint);
        if (res.ok) {
            const cloudUsers = await res.json();
            if (Array.isArray(cloudUsers) && cloudUsers.length > 0) {
                let localUsers = JSON.parse(localStorage.getItem('aura_registered_users') || '[]');
                
                cloudUsers.forEach(cu => {
                    const idx = localUsers.findIndex(lu => lu.id === cu.id);
                    if (idx !== -1) {
                        localUsers[idx] = cu;
                    } else {
                        localUsers.push(cu);
                    }
                });

                localStorage.setItem('aura_registered_users', JSON.stringify(localUsers));
                updatePermissionsUI();
            }
        }
    } catch (e) {
        // Silently handle offline mode
    }
}

// 2. SYNC LOGS
async function syncLogsToCloud(logs) {
    try {
        const endpoint = getApiEndpoint('/api/logs');
        await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(logs)
        });
    } catch (e) {
        console.log('Logs sync:', e);
    }
}

async function fetchCloudLogs() {
    try {
        const endpoint = getApiEndpoint('/api/logs');
        const res = await fetch(endpoint);
        if (res.ok) {
            const cloudLogs = await res.json();
            if (Array.isArray(cloudLogs) && cloudLogs.length > 0) {
                localStorage.setItem('aura_acceptance_logs', JSON.stringify(cloudLogs));
                renderAcceptanceChatFeed();
            }
        }
    } catch (e) {
        // Silently handle offline mode
    }
}

// 3. SYNC QUESTIONS (ADD / EDIT / DELETE GLOBALLY)
async function syncQuestionsToCloud(questions) {
    try {
        const endpoint = getApiEndpoint('/api/questions');
        await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(questions)
        });
    } catch (e) {
        console.log('Questions sync:', e);
    }
}

async function fetchCloudQuestions() {
    try {
        const endpoint = getApiEndpoint('/api/questions');
        const res = await fetch(endpoint);
        if (res.ok) {
            const cloudQuestions = await res.json();
            if (Array.isArray(cloudQuestions) && cloudQuestions.length > 0) {
                questionsData = cloudQuestions;
                localStorage.setItem('aura_custom_questions', JSON.stringify(questionsData));
                
                const stat = document.getElementById('questionsCountStat');
                if (stat) stat.textContent = `${questionsData.length} سؤالاً`;
                
                renderQuestionBank(currentCategoryFilter);
                renderQuestionsEditorList();
            }
        }
    } catch (e) {
        // Silently handle offline mode
    }
}

function autoSyncCloud() {
    fetchCloudUsers();
    fetchCloudLogs();
    fetchCloudQuestions();
}

/* --------------------------------------------------------------------------
   1. QUESTIONS DATA STORAGE ENGINE
   -------------------------------------------------------------------------- */
function loadQuestionsData() {
    const saved = localStorage.getItem('aura_custom_questions');
    if (saved) {
        questionsData = JSON.parse(saved);
    } else {
        questionsData = INITIAL_QUESTIONS;
        localStorage.setItem('aura_custom_questions', JSON.stringify(questionsData));
    }
    const stat = document.getElementById('questionsCountStat');
    if (stat) stat.textContent = `${questionsData.length} سؤالاً`;
}

function saveQuestionsData() {
    localStorage.setItem('aura_custom_questions', JSON.stringify(questionsData));
    loadQuestionsData();
    syncQuestionsToCloud(questionsData); // GLOBAL REALTIME CLOUD SYNC FOR ALL FRIENDS
    updatePermissionsUI();
}

/* --------------------------------------------------------------------------
   2. DISCORD OAUTH2 & 4 ROLES ENGINE
   -------------------------------------------------------------------------- */
function getRedirectUri() {
    let cleanUrl = window.location.href.split('#')[0].split('?')[0];
    if (cleanUrl.endsWith('/')) {
        cleanUrl = cleanUrl.slice(0, -1);
    }
    if (window.location.protocol === 'file:') {
        return 'http://localhost:5500/index.html';
    }
    return cleanUrl;
}

function loginWithDiscord() {
    if (window.location.protocol === 'file:') {
        alert('⚠️ تنبيه هام:\nأنت تفتح الملف محلياً (file:///),\nيرجى فتح الموقع عبر Live Server أو رفع الموقع ليكون الرابط بموقع http:// ليقبل ديسكورد تسجيل الدخول.');
    }
    const redirectUri = getRedirectUri();
    const authUrl = `https://discord.com/api/oauth2/authorize?client_id=${DISCORD_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=identify`;
    window.location.href = authUrl;
}

function checkDiscordOAuthReturn() {
    const hash = window.location.hash;
    if (hash && hash.includes('access_token=')) {
        const params = new URLSearchParams(hash.substring(1));
        const accessToken = params.get('access_token');
        if (accessToken) {
            fetchDiscordUserProfile(accessToken);
            window.history.replaceState(null, null, window.location.pathname);
        }
    } else {
        updateUserSessionState();
    }
}

async function fetchDiscordUserProfile(token) {
    try {
        const res = await fetch('https://discord.com/api/users/@me', {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
            const userData = await res.json();
            registerUserSession(userData);
            playSuccessChime();
        }
    } catch (e) {
        console.error('Error fetching Discord user:', e);
    }
}

function registerUserSession(discordUser) {
    let users = JSON.parse(localStorage.getItem('aura_registered_users') || '[]');
    let existing = users.find(u => u.id === discordUser.id);

    let assignedRole = 'member';
    if (discordUser.id === SITE_OWNER_ID) {
        assignedRole = 'owner'; // Force Owner for 1351942910316118148
    } else if (existing) {
        assignedRole = existing.role || 'member';
    }

    const updatedUser = {
        id: discordUser.id,
        username: discordUser.username,
        avatar: discordUser.avatar,
        role: assignedRole,
        lastLogin: new Date().toLocaleString('ar-EG')
    };

    if (existing) {
        Object.assign(existing, updatedUser);
    } else {
        users.push(updatedUser);
    }

    localStorage.setItem('aura_registered_users', JSON.stringify(users));
    localStorage.setItem('aura_current_user', JSON.stringify(updatedUser));
    
    syncUsersToCloud(users);
    updateUserSessionState();
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem('aura_current_user') || 'null');
}

function getUserRole() {
    const user = getCurrentUser();
    if (!user) return 'member';
    if (user.id === SITE_OWNER_ID) return 'owner';

    const users = JSON.parse(localStorage.getItem('aura_registered_users') || '[]');
    const match = users.find(u => u.id === user.id);
    return match ? match.role : user.role || 'member';
}

function updateUserSessionState() {
    const currentUser = getCurrentUser();
    const userArea = document.getElementById('discordUserArea');

    if (currentUser && userArea) {
        const role = getUserRole();
        const avatarUrl = currentUser.avatar 
            ? `https://cdn.discordapp.com/avatars/${currentUser.id}/${currentUser.avatar}.png`
            : `https://cdn.discordapp.com/embed/avatars/0.png`;

        let roleLabel = 'عضو عادي';
        let roleClass = 'text-muted';
        if (role === 'owner') { roleLabel = '👑 مدير الموقع'; roleClass = 'text-yellow'; }
        else if (role === 'head') { roleLabel = '⭐ مسئول التقديمات'; roleClass = 'text-yellow'; }
        else if (role === 'admin') { roleLabel = '🛡️ أدمن الإدارة'; roleClass = 'text-green'; }

        userArea.innerHTML = `
            <div class="discord-user-badge">
                <img src="${avatarUrl}" alt="Avatar" class="user-avatar">
                <div class="user-info-text">
                    <span class="user-name-txt">${escapeHtml(currentUser.username)}</span>
                    <span class="user-role-txt ${roleClass}">${roleLabel}</span>
                </div>
                <button class="btn btn-sm btn-outline" onclick="logoutDiscord()" title="تسجيل الخروج" style="padding: 2px 8px;">
                    <i class="fa-solid fa-right-from-bracket"></i>
                </button>
            </div>
        `;

        const accAdminInput = document.getElementById('accAdminName');
        if (accAdminInput && !accAdminInput.value) {
            accAdminInput.value = currentUser.username;
        }
    }

    updatePermissionsUI();
}

function logoutDiscord() {
    localStorage.removeItem('aura_current_user');
    location.reload();
}

/* --------------------------------------------------------------------------
   3. INSTANT REAL-TIME PERMISSIONS ENFORCEMENT FOR THE 4 ROLES
   -------------------------------------------------------------------------- */
function updatePermissionsUI() {
    const role = getUserRole();

    // 1. Update Hero Badge Stat
    const roleBadge = document.getElementById('userCurrentRoleBadge');
    if (roleBadge) {
        if (role === 'owner') roleBadge.textContent = '👑 مدير الموقع (مالك)';
        else if (role === 'head') roleBadge.textContent = '⭐ مسئول التقديمات والمقابلات';
        else if (role === 'admin') roleBadge.textContent = '🛡️ أدمن الإدارة';
        else roleBadge.textContent = '👤 عضو عادي';
    }

    // 2. Total Registered Users Stat
    const users = JSON.parse(localStorage.getItem('aura_registered_users') || '[]');
    const regStat = document.getElementById('registeredUsersStat');
    if (regStat) regStat.textContent = `${users.length} عضواً`;

    // 3. Admin Chat Lock/Unlock:
    const lockNotice = document.getElementById('chatLockedNotice');
    const unlockedLayout = document.getElementById('chatUnlockedLayout');
    const lockIcon = document.getElementById('chatLockIcon');

    if (role === 'member') {
        if (lockNotice) lockNotice.style.display = 'block';
        if (unlockedLayout) unlockedLayout.style.display = 'none';
        if (lockIcon) lockIcon.innerHTML = `<i class="fa-solid fa-circle-xmark text-red"></i> ❌`;
    } else { // admin, head, owner
        if (lockNotice) lockNotice.style.display = 'none';
        if (unlockedLayout) unlockedLayout.style.display = 'block';
        if (lockIcon) lockIcon.innerHTML = `<i class="fa-solid fa-circle-check text-green"></i> ✅`;
    }

    // 4. Roles Management Tab & Questions Editing:
    const isManager = (role === 'owner' || role === 'head');

    const rolesTabBtn = document.getElementById('rolesTabBtn');
    const addQBtn = document.getElementById('addNewQuestionBtn');

    if (isManager) {
        if (rolesTabBtn) rolesTabBtn.style.display = 'inline-flex';
        if (addQBtn) addQBtn.style.display = 'inline-flex';
        renderUsersRolesTable();
        renderQuestionsEditorList();
    } else {
        if (rolesTabBtn) rolesTabBtn.style.display = 'none';
        if (addQBtn) addQBtn.style.display = 'none';
    }

    renderQuestionBank(currentCategoryFilter);
}

/* --------------------------------------------------------------------------
   4. ROLES MANAGEMENT TABLE LOGIC (FOR OWNER & HEAD OF APPLICATIONS)
   -------------------------------------------------------------------------- */
function renderUsersRolesTable() {
    const tableBody = document.getElementById('usersRolesTableBody');
    if (!tableBody) return;

    let users = JSON.parse(localStorage.getItem('aura_registered_users') || '[]');

    if (users.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="4" class="text-center text-muted">لا يوجد أعضاء مسجلين بالنظام حالياً. سجل دخولك بالديسكورد للتجربة.</td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = users.map(u => {
        const isOwner = u.id === SITE_OWNER_ID;
        const avatarUrl = u.avatar 
            ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png`
            : `https://cdn.discordapp.com/embed/avatars/0.png`;

        let currentRoleBadge = '<span class="badge-status">👤 عضو عادي</span>';
        if (isOwner) currentRoleBadge = '<span class="badge-status accepted">👑 مدير الموقع (مالك)</span>';
        else if (u.role === 'head') currentRoleBadge = '<span class="badge-status accepted">⭐ مسئول التقديمات</span>';
        else if (u.role === 'admin') currentRoleBadge = '<span class="badge-status pending">🛡️ أدمن الإدارة</span>';

        return `
            <tr>
                <td>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <img src="${avatarUrl}" class="user-avatar" alt="User">
                        <strong>${escapeHtml(u.username)}</strong>
                    </div>
                </td>
                <td><code class="code-inline">${u.id}</code></td>
                <td>${currentRoleBadge}</td>
                <td>
                    ${isOwner ? '<span class="text-muted">المالك لا يمكن تعديله</span>' : `
                        <select onchange="changeUserRole('${u.id}', this.value)">
                            <option value="member" ${u.role === 'member' ? 'selected' : ''}>1. عضو عادي (شات مغلق ❌)</option>
                            <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>2. أدمن الإدارة (شات مفتوح ✅ - لا تعيين رولات ولا أسئلة)</option>
                            <option value="head" ${u.role === 'head' ? 'selected' : ''}>3. مسئول التقديمات (شات مفتوح ✅ + تعيين رولات وأسئلة ⭐)</option>
                            <option value="owner" ${u.role === 'owner' ? 'selected' : ''}>4. مدير الموقع (👑 كافة الصلاحيات)</option>
                        </select>
                    `}
                </td>
            </tr>
        `;
    }).join('');
}

function changeUserRole(userId, newRole) {
    let users = JSON.parse(localStorage.getItem('aura_registered_users') || '[]');
    const targetUser = users.find(u => u.id === userId);

    if (targetUser) {
        targetUser.role = newRole;
        localStorage.setItem('aura_registered_users', JSON.stringify(users));

        const currentUser = getCurrentUser();
        if (currentUser && currentUser.id === userId) {
            currentUser.role = newRole;
            localStorage.setItem('aura_current_user', JSON.stringify(currentUser));
        }

        let roleNameAr = 'عضو عادي';
        if (newRole === 'admin') roleNameAr = 'أدمن الإدارة';
        if (newRole === 'head') roleNameAr = 'مسئول التقديمات';
        if (newRole === 'owner') roleNameAr = 'مدير الموقع';

        playTone(850, 'sine', 0.08);
        alert(`تم تغيير رتبة العضو (${targetUser.username}) إلى [ ${roleNameAr} ] في الوقت الحالي فوراً بدون ريفريش!`);
        
        syncUsersToCloud(users);
        updateUserSessionState();
    }
}

/* --------------------------------------------------------------------------
   5. QUESTIONS EDITOR LOGIC (WITH REAL-TIME GLOBAL CLOUD SYNC)
   -------------------------------------------------------------------------- */
function renderQuestionsEditorList() {
    const list = document.getElementById('questionsEditList');
    if (!list) return;

    list.innerHTML = questionsData.map(q => `
        <div class="q-edit-card">
            <div>
                <span class="q-cat-tag"><i class="fa-solid fa-tag"></i> ${q.catLabel}</span>
                <div class="q-edit-title">سـ ${q.id}: ${escapeHtml(q.question)}</div>
            </div>
            <div style="display: flex; gap: 8px;">
                <button class="btn btn-sm btn-secondary" onclick="openEditQuestionModal(${q.id})">
                    <i class="fa-solid fa-pen"></i> تعديل
                </button>
                <button class="btn btn-sm btn-danger-outline" onclick="deleteQuestion(${q.id})">
                    <i class="fa-solid fa-trash"></i> حذف
                </button>
            </div>
        </div>
    `).join('');
}

function openAddQuestionModal() {
    document.getElementById('modalQuestionTitle').innerHTML = `<i class="fa-solid fa-plus text-red"></i> إضافة سؤال جديد`;
    document.getElementById('editQId').value = '';
    document.getElementById('editQText').value = '';
    document.getElementById('editQIdeal').value = '';
    document.getElementById('editQRedFlags').value = '';
    document.getElementById('questionModal').classList.add('active');
}

function openEditQuestionModal(id) {
    const q = questionsData.find(item => item.id === id);
    if (!q) return;

    document.getElementById('modalQuestionTitle').innerHTML = `<i class="fa-solid fa-pen-to-square text-red"></i> تعديل سؤال رقم ${id}`;
    document.getElementById('editQId').value = q.id;
    document.getElementById('editQCategory').value = q.cat;
    document.getElementById('editQText').value = q.question;
    document.getElementById('editQIdeal').value = q.idealAnswer;
    document.getElementById('editQRedFlags').value = q.redFlags || '';
    document.getElementById('questionModal').classList.add('active');
}

function closeQuestionModal() {
    document.getElementById('questionModal').classList.remove('active');
}

function saveQuestionFromModal(e) {
    e.preventDefault();
    const id = document.getElementById('editQId').value;
    const cat = document.getElementById('editQCategory').value;
    const question = document.getElementById('editQText').value.trim();
    const idealAnswer = document.getElementById('editQIdeal').value.trim();
    const redFlags = document.getElementById('editQRedFlags').value.trim();

    let catLabel = 'مصطلحات الرول بلاي';
    if (cat === 'scenarios') catLabel = 'سيناريوهات تفاعلية';
    if (cat === 'crimes') catLabel = 'الجرائم وقوانين المدينة';
    if (cat === 'failrp') catLabel = 'أسئلة كشف Fail RP';

    if (id) {
        const match = questionsData.find(q => q.id === parseInt(id));
        if (match) {
            match.cat = cat;
            match.catLabel = catLabel;
            match.question = question;
            match.idealAnswer = idealAnswer;
            match.redFlags = redFlags;
        }
    } else {
        const newId = questionsData.length > 0 ? Math.max(...questionsData.map(q => q.id)) + 1 : 1;
        questionsData.push({
            id: newId,
            cat,
            catLabel,
            question,
            idealAnswer,
            redFlags
        });
    }

    saveQuestionsData();
    closeQuestionModal();
    playSuccessChime();
    alert('تم حفظ وتعديل السؤال وتحديث بنك الأسئلة فوراً عند كافة الأعضاء والأصدقاء!');
}

function deleteQuestion(id) {
    if (confirm(`هل أنت تأكد من حذف السؤال رقم ${id}؟`)) {
        questionsData = questionsData.filter(q => q.id !== id);
        saveQuestionsData();
        playTone(700, 'sine', 0.08);
    }
}

/* --------------------------------------------------------------------------
   6. ADMIN ACCEPTANCE CHAT & LOG ENGINE (WITH SERVER DB SYNC)
   -------------------------------------------------------------------------- */
function postAcceptanceLog(e) {
    if (e) e.preventDefault();

    const role = getUserRole();
    if (role === 'member') {
        alert('❌ عفواً، ليس لديك صلاحية لرصد النتائج في شات الإدارة.');
        return;
    }

    const discordUser = document.getElementById('accDiscordUser').value.trim();
    const charName = document.getElementById('accCharName').value.trim();
    const result = document.getElementById('accResult').value;
    const adminName = document.getElementById('accAdminName').value.trim();
    const notes = document.getElementById('accNotes').value.trim();

    if (!discordUser || !charName || !adminName) {
        alert('يرجى ملء كافة البيانات المطلوبة.');
        return;
    }

    const logEntry = {
        id: 'ACC-' + Date.now(),
        discordUser,
        charName,
        result,
        adminName,
        notes,
        date: new Date().toLocaleString('ar-EG')
    };

    let logs = JSON.parse(localStorage.getItem('aura_acceptance_logs') || '[]');
    logs.unshift(logEntry);
    localStorage.setItem('aura_acceptance_logs', JSON.stringify(logs));

    document.getElementById('accDiscordUser').value = '';
    document.getElementById('accCharName').value = '';
    document.getElementById('accNotes').value = '';
    
    renderAcceptanceChatFeed();
    syncLogsToCloud(logs);
    playSuccessChime();
    alert(`تم رصد النتيجة بنجاح (${result}) وإضافتها لسجل الإدارة!`);
}

function renderAcceptanceChatFeed() {
    const feed = document.getElementById('acceptanceChatFeed');
    const countDisplay = document.getElementById('acceptedCountDisplay');
    if (!feed) return;

    const logs = JSON.parse(localStorage.getItem('aura_acceptance_logs') || '[]');
    const acceptedOnly = logs.filter(l => l.result === 'مقبول');

    if (countDisplay) {
        countDisplay.textContent = acceptedOnly.length;
    }

    if (logs.length === 0) {
        feed.innerHTML = `
            <div class="glass-card text-center text-muted" style="padding: 30px;">
                <i class="fa-solid fa-comments icon-lg" style="font-size: 2rem; margin-bottom: 8px;"></i>
                <p>لا توجد نتائج مسجلة في شات الإدارة حتى الآن.</p>
            </div>
        `;
        return;
    }

    feed.innerHTML = logs.map((log) => `
        <div class="chat-msg-card ${log.result === 'مقبول' ? 'accepted' : 'rejected'}">
            <div class="chat-msg-top">
                <span class="chat-msg-user">
                    ${log.result === 'مقبول' ? '✅' : '❌'} ${escapeHtml(log.discordUser)} (${escapeHtml(log.charName)})
                </span>
                <span class="chat-msg-time">${log.date}</span>
            </div>
            <div class="chat-msg-body">
                ${escapeHtml(log.notes || 'تمت المقابلة بنجاح واستيفاء الشروط.')}
            </div>
            <div class="chat-msg-footer">
                <span>بواسطة الأدمن: <strong>${escapeHtml(log.adminName)}</strong></span>
                <button class="btn btn-sm btn-outline" onclick="copySingleLogMarkdown('${log.id}')" style="padding: 2px 6px;">
                    <i class="fa-solid fa-copy"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function clearAcceptanceLogs() {
    if (confirm('هل أنت تأكد من مسح سجل المقبولين المحفوظ؟')) {
        localStorage.removeItem('aura_acceptance_logs');
        syncLogsToCloud([]);
        renderAcceptanceChatFeed();
    }
}

function copyAcceptanceEmbedText() {
    const discordUser = document.getElementById('accDiscordUser').value.trim();
    const charName = document.getElementById('accCharName').value.trim();
    const result = document.getElementById('accResult').value;
    const adminName = document.getElementById('accAdminName').value.trim();
    const notes = document.getElementById('accNotes').value.trim();

    if (!discordUser || !charName) {
        alert('يرجى كتابة اسم المتقدم واسم الشخصية أولاً.');
        return;
    }

    const text = `
**[ إعلان نتيجة مقابلة AURA ROLEPLAY ]**
----------------------------------------
👤 **المتقدم:** ${discordUser}
🎮 **الشخصية:** ${charName}
📌 **النتيجة:** ${result}
👑 **الأدمن:** ${adminName}
📝 **الملاحظات:** ${notes || 'نتمنى لك التوفيق!'}
----------------------------------------
    `.trim();

    navigator.clipboard.writeText(text).then(() => {
        playTone(900, 'sine', 0.1);
        alert('تم نسخ الإعلان كـ Discord Text جاهز للطباعة!');
    });
}

function copySingleLogMarkdown(id) {
    const logs = JSON.parse(localStorage.getItem('aura_acceptance_logs') || '[]');
    const log = logs.find(l => l.id === id);
    if (!log) return;

    const text = `🎉 **[نتيجة مقابلة AURA]** المتقدم ${log.discordUser} - النتيجة: ${log.result} (بواسطة ${log.adminName})`;
    navigator.clipboard.writeText(text).then(() => {
        playTone(900, 'sine', 0.08);
        alert('تم نسخ النتيجة للكلبيورد!');
    });
}

/* --------------------------------------------------------------------------
   7. PARTICLE CANVAS ENGINE
   -------------------------------------------------------------------------- */
function initParticleEngine() {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    
    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    const particles = [];
    const particleCount = Math.min(Math.floor(width / 15), 65);

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * width;
            this.y = height + Math.random() * 50;
            this.size = Math.random() * 2.5 + 0.8;
            this.speedY = Math.random() * 1.2 + 0.3;
            this.speedX = (Math.random() - 0.5) * 0.6;
            this.opacity = Math.random() * 0.7 + 0.3;
            this.color = Math.random() > 0.3 ? '#ff1e38' : (Math.random() > 0.5 ? '#ff4d63' : '#ff8595');
        }
        update() {
            this.y -= this.speedY;
            this.x += this.speedX;
            if (this.y < -10) {
                this.reset();
            }
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }
    animate();
}

/* --------------------------------------------------------------------------
   8. WEB AUDIO SYNTHESIZER
   -------------------------------------------------------------------------- */
let isMuted = false;
let audioCtx = null;

function initSoundEngine() {
    const soundBtn = document.getElementById('soundToggleBtn');
    const soundIcon = document.getElementById('soundIcon');

    if (!soundBtn) return;

    soundBtn.addEventListener('click', () => {
        isMuted = !isMuted;
        if (isMuted) {
            soundIcon.className = 'fa-solid fa-volume-xmark';
            soundBtn.style.opacity = '0.5';
        } else {
            soundIcon.className = 'fa-solid fa-volume-high';
            soundBtn.style.opacity = '1';
            playTone(800, 'sine', 0.05);
        }
    });
}

function playTone(freq, type = 'sine', duration = 0.1) {
    if (isMuted) return;
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
        // Fallback
    }
}

function playSuccessChime() {
    if (isMuted) return;
    playTone(523.25, 'sine', 0.12);
    setTimeout(() => playTone(659.25, 'sine', 0.12), 120);
    setTimeout(() => playTone(783.99, 'sine', 0.25), 240);
}

/* --------------------------------------------------------------------------
   9. TAB NAVIGATION
   -------------------------------------------------------------------------- */
function initTabNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            
            playTone(600, 'sine', 0.05);

            navButtons.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            const activeTabContent = document.getElementById(targetTab);
            if (activeTabContent) {
                activeTabContent.classList.add('active');
            }
        });
    });
}

/* --------------------------------------------------------------------------
   10. QUESTION BANK ENGINE (INLINE UNDER-QUESTION ANSWER TOGGLE)
   -------------------------------------------------------------------------- */
let currentCategoryFilter = 'all';
let areAnswersVisible = false;

function renderQuestionBank(filterCat = 'all', searchQuery = '') {
    const grid = document.getElementById('questionsBankGrid');
    if (!grid) return;

    let filtered = questionsData;

    if (filterCat !== 'all') {
        filtered = filtered.filter(q => q.cat === filterCat);
    }

    if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        filtered = filtered.filter(q => 
            q.question.toLowerCase().includes(query) || 
            q.idealAnswer.toLowerCase().includes(query) ||
            q.catLabel.toLowerCase().includes(query)
        );
    }

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="glass-card text-center text-muted" style="padding: 40px;">
                <i class="fa-solid fa-circle-exclamation icon-lg text-red" style="font-size: 2.5rem; margin-bottom: 10px;"></i>
                <h3>لا توجد أسئلة تطابق البحث أو الفئة المحددة</h3>
                <p>جرب اختيار فئة أخرى أو تغيير كلمة البحث.</p>
            </div>
        `;
        return;
    }

    const role = getUserRole();
    const canEditQuestions = (role === 'owner' || role === 'head');

    grid.innerHTML = filtered.map(q => `
        <div class="question-bank-card" id="qcard-${q.id}">
            <div class="q-header">
                <div class="q-header-left">
                    <span class="q-cat-tag"><i class="fa-solid fa-tag"></i> ${q.catLabel}</span>
                    <h4 class="q-title">سـ ${q.id}: ${escapeHtml(q.question)}</h4>
                </div>

                <div class="q-actions">
                    ${canEditQuestions ? `
                        <button class="btn btn-sm btn-warning" onclick="openEditQuestionModal(${q.id})" title="تعديل السؤال">
                            <i class="fa-solid fa-pen"></i> تعديل
                        </button>
                    ` : ''}
                    <button class="btn btn-sm btn-secondary" onclick="copySingleQuestion(${q.id})" title="نسخ السؤال">
                        <i class="fa-solid fa-copy"></i> نسخ
                    </button>
                    <button class="btn btn-sm btn-outline" onclick="toggleSingleAnswer(${q.id})" id="ansBtn-${q.id}">
                        <i class="fa-solid fa-eye"></i> الإجابة النموذجية
                    </button>
                </div>
            </div>

            <!-- INLINE MODEL ANSWER BOX DIRECTLY UNDERNEATH THIS QUESTION -->
            <div class="model-answer-box" id="ansBox-${q.id}" style="display: ${areAnswersVisible ? 'block' : 'none'};">
                <h5><i class="fa-solid fa-circle-check"></i> الإجابة النموذجية المتوقعة من المتقدم:</h5>
                <p>${escapeHtml(q.idealAnswer)}</p>
                
                ${q.redFlags ? `
                    <div class="red-flags-box">
                        <h6><i class="fa-solid fa-triangle-exclamation"></i> علامات الرفض والمخالفات (Red Flags):</h6>
                        <p>${escapeHtml(q.redFlags)}</p>
                    </div>
                ` : ''}
            </div>
        </div>
    `).join('');
}

function selectCategory(cat) {
    currentCategoryFilter = cat;
    document.querySelectorAll('#categoryPills .pill-btn').forEach(btn => {
        if (btn.getAttribute('data-cat') === cat) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    playTone(700, 'sine', 0.05);
    filterQuestions();
}

function filterQuestions() {
    const searchInput = document.getElementById('questionSearchInput');
    const query = searchInput ? searchInput.value : '';
    renderQuestionBank(currentCategoryFilter, query);
}

function toggleSingleAnswer(id) {
    const box = document.getElementById(`ansBox-${id}`);
    const btn = document.getElementById(`ansBtn-${id}`);
    if (!box) return;

    if (box.style.display === 'none' || !box.style.display) {
        box.style.display = 'block';
        if (btn) btn.innerHTML = `<i class="fa-solid fa-eye-slash"></i> إخفاء الإجابة`;
        playTone(850, 'sine', 0.05);
    } else {
        box.style.display = 'none';
        if (btn) btn.innerHTML = `<i class="fa-solid fa-eye"></i> الإجابة النموذجية`;
        playTone(650, 'sine', 0.05);
    }
}

function toggleAllAnswers() {
    areAnswersVisible = !areAnswersVisible;
    const btnText = document.getElementById('toggleAnswersText');
    if (btnText) {
        btnText.textContent = areAnswersVisible ? 'إخفاء كافة الإجابات' : 'إظهار كافة الإجابات';
    }
    filterQuestions();
    playTone(800, 'sine', 0.08);
}

function copySingleQuestion(id) {
    const q = questionsData.find(item => item.id === id);
    if (!q) return;

    const formattedText = `**[ سؤال مقابلة AURA RP ]**\n❓ ${q.question}`;
    navigator.clipboard.writeText(formattedText).then(() => {
        playTone(900, 'sine', 0.08);
        alert(`تم نسخ السؤال رقم ${id} للكلبيورد بنجاح!`);
    });
}

/* --------------------------------------------------------------------------
   11. SPECIALIZED RANDOM GENERATORS (5 TERMS / 3 SCENARIOS / FULL TEST)
   -------------------------------------------------------------------------- */
let lastGeneratedRandomList = [];

function generateTerms5() {
    const termsQuestions = questionsData.filter(q => q.cat === 'terms');
    const shuffled = [...termsQuestions].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 5);
    
    renderGeneratedBox("🎲 5 أسئلة مصطلحات رول بلاي عشوائية", selected);
}

function generateScenarios3() {
    const scenarioQuestions = questionsData.filter(q => q.cat === 'scenarios');
    const shuffled = [...scenarioQuestions].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 3);
    
    renderGeneratedBox("🎭 3 أسئلة سيناريوهات تفاعلية عشوائية", selected);
}

function generateRandomInterview() {
    const categories = ['terms', 'scenarios', 'crimes', 'failrp'];
    let selected = [];

    categories.forEach(cat => {
        const catQuestions = questionsData.filter(q => q.cat === cat);
        if (catQuestions.length > 0) {
            const randomQ = catQuestions[Math.floor(Math.random() * catQuestions.length)];
            if (randomQ && !selected.includes(randomQ)) selected.push(randomQ);
        }
    });

    const remaining = questionsData.filter(q => !selected.includes(q));
    if (remaining.length > 0 && selected.length < 5) {
        const extra = remaining[Math.floor(Math.random() * remaining.length)];
        if (extra) selected.push(extra);
    }

    renderGeneratedBox("🎲 مقابلة شاملة عشوائية (5 أسئلة منوعة)", selected);
}

function renderGeneratedBox(titleText, selectedList) {
    const randomBox = document.getElementById('randomInterviewBox');
    const container = document.getElementById('randomQuestionsContainer');
    const titleHeader = document.getElementById('randomBoxHeaderTitle');

    if (!randomBox || !container) return;

    if (titleHeader) {
        titleHeader.innerHTML = `<i class="fa-solid fa-dice text-red"></i> ${titleText}`;
    }

    lastGeneratedRandomList = selectedList;

    container.innerHTML = selectedList.map((q, idx) => `
        <div class="random-q-item-card" style="background: rgba(20, 20, 30, 0.85); border-radius: 12px; padding: 16px; border: 1px solid rgba(255, 30, 56, 0.2); margin-bottom: 10px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 8px;">
                <div>
                    <strong class="text-red">[سـ ${idx + 1}] (${q.catLabel}):</strong> 
                    <span style="font-size: 1.05rem; font-weight: bold; color: #fff;">${escapeHtml(q.question)}</span>
                </div>
                <button class="btn btn-sm btn-outline" onclick="toggleSingleAnswer(${q.id})" id="ansBtn-${q.id}">
                    <i class="fa-solid fa-eye"></i> الإجابة النموذجية
                </button>
            </div>
            
            <div class="model-answer-box" id="ansBox-${q.id}" style="display: none; margin-top: 10px;">
                <h5><i class="fa-solid fa-circle-check"></i> الإجابة النموذجية المتوقعة من المتقدم:</h5>
                <p>${escapeHtml(q.idealAnswer)}</p>
                ${q.redFlags ? `
                    <div class="red-flags-box">
                        <h6><i class="fa-solid fa-triangle-exclamation"></i> علامات الرفض (Red Flags):</h6>
                        <p>${escapeHtml(q.redFlags)}</p>
                    </div>
                ` : ''}
            </div>
        </div>
    `).join('');

    randomBox.style.display = 'block';
    playSuccessChime();
    randomBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function closeRandomInterview() {
    const randomBox = document.getElementById('randomInterviewBox');
    if (randomBox) randomBox.style.display = 'none';
}

function copyRandomInterviewToClipboard() {
    if (lastGeneratedRandomList.length === 0) return;

    const text = `
**[ نموذج المقابلة الصوتية لسيرفر AURA ROLEPLAY ]**
--------------------------------------------------
${lastGeneratedRandomList.map((q, i) => `❓ **سـ ${i + 1} (${q.catLabel}):** ${q.question}`).join('\n\n')}
--------------------------------------------------
نتمنى لك التوفيق في المقابلة!
    `.trim();

    navigator.clipboard.writeText(text).then(() => {
        playTone(900, 'sine', 0.1);
        alert('تم نسخ نموذج المقابلة العشوائي كاملاً لإرساله بالديسكورد!');
    });
}

function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
