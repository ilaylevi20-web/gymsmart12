// --- 1. הגדרות Firebase מעודכנות ---
const firebaseConfig = {
  apiKey: "AIzaSyB9828WAtk1LESCr0vAL64gR1c7GmFHBXg",
  authDomain: "smart-gym-80755.firebaseapp.com",
  databaseURL: "https://smart-gym-80755-default-rtdb.firebaseio.com",
  projectId: "smart-gym-80755",
  storageBucket: "smart-gym-80755.firebasestorage.app",
  messagingSenderId: "883040693948",
  appId: "1:883040693948:web:a1a316f9674dd6ab036ab9"
};

// משתנים גלובליים
var auth = null;
var database = null;
var firebaseReady = false;

// אתחול Firebase מאובטח עם הגנות
function initializeFirebase() {
  console.log("🚀 מתחיל אתחול Firebase");
  
  // בדיקה ש-Firebase SDK נטען
  if (typeof firebase === 'undefined') {
    console.error("❌ Firebase SDK לא נטען");
    return false;
  }

  try {
    console.log("🔧 מאתחל Firebase...");

    // אתחול רק אם עוד לא אותחל
    if (!firebase.apps.length) {
      try {
        firebase.initializeApp(firebaseConfig);
        console.log("✅ Firebase אותחל בהצלחה");
      } catch (initError) {
        console.error("❌ שגיאת אתחול Firebase:", initError);
        if (initError.message && initError.message.includes("api-key-not-valid")) {
          console.log("🚫 חסימת הצגת שגיאת API key למשתמש");
          throw new Error("API_KEY_BLOCKED");
        }
        throw initError;
      }
    } else {
      console.log("✅ Firebase כבר מאותחל");
    }
    
    // הגדרת שירותים
    try {
      auth = firebase.auth();
      database = firebase.database();
    } catch (serviceError) {
      console.error("❌ שגיאה בהגדרת שירותים:", serviceError);
      throw new Error("SERVICES_BLOCKED");
    }
    
    // בדיקת תקינות
    if (!auth || !database) {
      throw new Error("שירותי Firebase לא זמינים");
    }
    
    console.log("✅ כל שירותי Firebase פועלים");
    firebaseReady = true;
    
    // בדיקה מיידית של סטטוס המשתמש הנוכחי
    setTimeout(() => {
      const currentUser = auth.currentUser;
      console.log("👤 משתמש נוכחי בטעינה:", currentUser?.email || "אין");
    }, 500);
    
    return true;
    
  } catch (error) {
    console.error("❌ שגיאה באתחול Firebase:", error);
    
    // איפוס משתנים במקרה של שגיאה
    auth = null;
    database = null;
    firebaseReady = false;
    
    // הצגת הודעה ידידותית למשתמש
    setTimeout(() => {
      if (typeof showMessage === 'function') {
        if (error.message === "API_KEY_BLOCKED" || error.message === "SERVICES_BLOCKED") {
          showMessage("בעיה בהגדרות המערכת. אנא צור קשר עם התמיכה", false);
        } else {
          showMessage("שגיאה באתחול המערכת. אנא רענן את הדף", false);
        }
      }
    }, 500);
    
    return false;
  }
}

// קריאה לאתחול עם הגנות
console.log("🎬 מתחיל תהליך האתחול...");
try {
  initializeFirebase();
} catch (globalError) {
  console.error("❌ שגיאה גלובלית באתחול:", globalError);
  
  setTimeout(() => {
    const errorMsg = globalError.message && globalError.message.includes("api-key") 
      ? "בעיה בהגדרות המערכת. צור קשר עם התמיכה טכנית"
      : "שגיאה קריטית במערכת. אנא רענן את הדף";
    
    if (typeof showMessage === 'function') {
      showMessage(errorMsg, false);
    } else {
      alert(errorMsg);
    }
  }, 500);
}

// תפיסה גלובלית לשגיאות JavaScript לא מטופלות
window.addEventListener('error', (event) => {
  console.error('❌ שגיאה JavaScript לא מטופלת:', event.error);
  
  if (event.error && event.error.message && 
      (event.error.message.includes('api-key-not-valid') || 
       event.error.message.includes('invalid-api-key'))) {
    
    event.preventDefault();
    
    setTimeout(() => {
      if (typeof showMessage === 'function') {
        showMessage("בעיה בהגדרות המערכת. המערכת אינה זמינה כרגע", false);
      } else {
        alert("בעיה בהגדרות המערכת. המערכת אינה זמינה כרגע");
      }
    }, 100);
  }
});

// תפיסה גלובלית ל-Promise שנדחו
window.addEventListener('unhandledrejection', (event) => {
  console.error('❌ Promise נדחה:', event.reason);
  
  if (event.reason && event.reason.message && 
      (event.reason.message.includes('api-key-not-valid') || 
       event.reason.message.includes('invalid-api-key'))) {
    
    event.preventDefault();
    
    setTimeout(() => {
      if (typeof showMessage === 'function') {
        showMessage("בעיה בהגדרות המערכת. צור קשר עם המנהל", false);
      } else {
        alert("בעיה בהגדרות המערכת. צור קשר עם המנהל");
      }
    }, 100);
  }
});

// --- 2. פונקציות עזר מעודכנות ---
function showMessage(message, isSuccess) {
  // בדיקה ברמה האחרונה - האם מישהו מנסה להציג שגיאה טכנית?
  if (message && typeof message === 'string' && 
      (message.includes('api-key-not-valid') || 
       message.includes('invalid-api-key') || 
       message.includes('api-key') || 
       message.includes('Firebase: Error (auth/'))) {
    console.warn("🚫 חסימת הצגת שגיאה טכנית:", message);
    message = "בעיה בהגדרות המערכת. צור קשר עם המנהל";
    isSuccess = false;
  }
  
  console.log(isSuccess ? "✅" : "❌", message);
  
  var messageDiv = document.getElementById("feedback-message");
  if (!messageDiv) {
    // אם אין דיב הודעות, נציג alert
    alert(message);
    return;
  }
  
  // ניקוי הודעות קודמות
  messageDiv.classList.remove("success-msg", "error-msg");
  messageDiv.innerHTML = `<div class="alert ${isSuccess ? 'alert-success' : 'alert-danger'} mb-3">${message}</div>`;
  messageDiv.style.display = "block";
  
  // הסתרה אוטומטית אחרי 4 שניות
  setTimeout(() => {
    if (messageDiv) {
      messageDiv.style.display = "none";
      messageDiv.innerHTML = "";
    }
  }, 4000);
}

// בדיקת תקינות אימייל
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// בדיקה שכל השדות מלאים
function validateFields(fields) {
  for (let fieldId of fields) {
    const field = document.getElementById(fieldId);
    if (!field || !field.value.trim()) {
      return false;
    }
  }
  return true;
}

// --- 3. מערכת התחברות והרשמה מחודשת ---

// פונקציית התחברות משופרת
async function loginUser() {
  console.log("🔐 מתחיל תהליך התחברות");
  
  // בדיקה שFirebase מוכן
  if (!auth || !firebaseReady) {
    showMessage("המערכת עדיין נטענת... נסה שוב בעוד רגע", false);
    return;
  }
  
  // קבלת נתונים מהטופס
  const email = document.getElementById("loginEmail")?.value?.trim();
  const password = document.getElementById("loginPass")?.value?.trim();
  
  // בדיקות וולידציה
  if (!validateFields(["loginEmail", "loginPass"])) {
    showMessage("אנא מלא את כל השדות", false);
    return;
  }
  
  if (!isValidEmail(email)) {
    showMessage("כתובת אימייל לא תקינה", false);
    return;
  }
  
  // התחלת תהליך ההתחברות
  showMessage("מתחבר למערכת...", true);
  
  try {
    const userCredential = await auth.signInWithEmailAndPassword(email, password);
    const user = userCredential.user;
    
    console.log("✅ התחברות הצליחה:", user.uid);
    showMessage("התחברת בהצלחה! מעבר לעמוד הראשי...", true);
    
    // ניקוי שדות
    document.getElementById("loginEmail").value = "";
    document.getElementById("loginPass").value = "";
    
    // מעבר לעמוד השירות
    setTimeout(() => {
      window.location.href = "service.html";
    }, 1500);
    
  } catch (error) {
    console.error("❌ שגיאת התחברות:", error);
    
    // טיפול מיוחד בשגיאת API key
    if (error.code === 'auth/invalid-api-key' || 
        error.code === 'auth/api-key-not-valid' ||
        (error.message && error.message.includes('api-key'))) {
      console.log("🚫 חסימת שגיאת API key");
      showMessage("בעיה בהגדרות המערכת. צור קשר עם המנהל", false);
    } else {
      handleAuthError(error, "התחברות");
    }
  }
}

// פונקציית הרשמה משופרת
async function registerUser() {
  console.log("📝 מתחיל תהליך הרשמה");
  
  // בדיקה שFirebase מוכן
  if (!auth || !firebaseReady) {
    showMessage("המערכת עדיין נטענת... נסה שוב בעוד רגע", false);
    return;
  }
  
  // קבלת נתונים מהטופס
  const email = document.getElementById("regEmail")?.value?.trim();
  const password = document.getElementById("regPass")?.value?.trim();
  const name = document.getElementById("regName")?.value?.trim();
  
  // בדיקות וולידציה
  if (!validateFields(["regEmail", "regPass", "regName"])) {
    showMessage("אנא מלא את כל השדות", false);
    return;
  }
  
  if (!isValidEmail(email)) {
    showMessage("כתובת אימייל לא תקינה", false);
    return;
  }
  
  if (password.length < 6) {
    showMessage("הסיסמה חייבת להכיל לפחות 6 תווים", false);
    return;
  }
  
  // התחלת תהליך ההרשמה
  showMessage("יוצר חשבון חדש...", true);
  
  try {
    // יצירת החשבון
    const userCredential = await auth.createUserWithEmailAndPassword(email, password);
    const user = userCredential.user;
    
    // עדכון הפרופיל עם השם
    await user.updateProfile({
      displayName: name
    });
    
    console.log("✅ הרשמה הצליחה:", user.uid);
    showMessage("נרשמת בהצלחה! מעבר לעמוד הראשי...", true);
    
    // ניקוי שדות
    document.getElementById("regEmail").value = "";
    document.getElementById("regPass").value = "";
    document.getElementById("regName").value = "";
    
    // מעבר לעמוד השירות
    setTimeout(() => {
      window.location.href = "service.html";
    }, 1500);
    
  } catch (error) {
    console.error("❌ שגיאת הרשמה:", error);
    
    // טיפול מיוחד בשגיאת API key
    if (error.code === 'auth/invalid-api-key' || 
        error.code === 'auth/api-key-not-valid' ||
        (error.message && error.message.includes('api-key'))) {
      console.log("🚫 חסימת שגיאת API key");
      showMessage("בעיה בהגדרות המערכת. צור קשר עם המנהל", false);
    } else {
      handleAuthError(error, "הרשמה");
    }
  }
}

// טיפול מרכזי בשגיאות אימות  
function handleAuthError(error, action) {
  let message = `שגיאה ב${action}`;
  
  console.error(`❌ שגיאת ${action}:`, error.code, error.message);
  
  // בדיקה מוקדמת לשגיאת API key - לא להציג אותה
  if (error.code === 'auth/api-key-not-valid' || 
      error.code === 'auth/invalid-api-key' ||
      (error.message && error.message.includes('api-key'))) {
    console.log("🚫 מונע הצגת שגיאת API key למשתמש");
    message = "בעיה בהגדרות המערכת. צור קשר עם המנהל";
  } else {
    switch(error.code) {
      // שגיאות התחברות
      case 'auth/user-not-found':
        message = "משתמש לא נמצא. אולי צריך להירשם תחילה?";
        break;
      case 'auth/wrong-password':
        message = "סיסמה שגויה. נסה שוב";
        break;
      case 'auth/invalid-email':
        message = "כתובת אימייל לא תקינה";
        break;
        
      // שגיאות הרשמה
      case 'auth/email-already-in-use':
        message = "כתובת האימייל כבר קיימת במערכת";
        break;
      case 'auth/weak-password':
        message = "הסיסמה חלשה מדי. נסה סיסמה חזקה יותר";
        break;
        
      // שגיאות מערכת
      case 'auth/network-request-failed':
        message = "בעיית חיבור לרשת. בדוק את החיבור ונסה שוב";
        break;
      case 'auth/too-many-requests':
        message = "יותר מדי ניסיונות. נסה שוב בעוד כמה דקות";
        break;
      case 'auth/user-disabled':
        message = "החשבון מושבת. צור קשר עם המנהל";
        break;
        
      default:
        // שגיאה לא מוכרת - נציג הודעה כללית
        console.warn("⚠️ שגיאה לא מוכרת:", error);
        message = "שגיאה במערכת. נסה שוב מאוחר יותר";
    }
  }
  
  showMessage(message, false);
}

// פונקציית יציאה
async function logoutUser() {
  console.log("🚪 מתנתק מהמערכת");
  
  if (!auth || !firebaseReady) {
    showMessage("שגיאה במערכת", false);
    return;
  }
  
  showMessage("מתנתק...", true);
  
  try {
    await auth.signOut();
    console.log("✅ יציאה הצליחה");
    showMessage("התנתקת בהצלחה", true);
    
    // מעבר לעמוד הבית עם עיכוב קצר
    setTimeout(() => {
      window.location.href = "index.html";
    }, 1000);
    
  } catch (error) {
    console.error("❌ שגיאה ביציאה:", error);
    showMessage("שגיאה ביציאה מהמערכת", false);
    
    // גם אם נכשל - מעבר לדף הבית (לשמירה על חוויית משתמש)
    setTimeout(() => {
      window.location.href = "index.html";
    }, 2000);
  }
}

// --- 4. מעקב סטטוס משתמש ---
function setupAuthStateListener() {
  if (!auth || !firebaseReady) {
    console.log("⚠️ Firebase לא מוכן עדיין למעקב סטטוס");
    return;
  }
  
  console.log("👂 מגדיר מאזין לשינויי סטטוס משתמש");
  
  auth.onAuthStateChanged((user) => {
    console.log(user ? "👤 משתמש מחובר:" : "👤 אין משתמש מחובר", user?.email || user?.uid);
    
    const loginLink = document.getElementById("loginLinkWrapper");
    const userInfo = document.getElementById("userInfo");
    const logoutWrap = document.getElementById("logoutWrapper");
    const userName = document.getElementById("userNameDisplay");
    
    if (!loginLink) {
      console.log("📄 אין אלמנטי ניווט בדף זה");
      return; // אם אין אלמנטי ניווט, לא נעשה כלום
    }
    
    if (user) {
      // משתמש מחובר - מעדכן UI
      console.log("🔄 מעדכן UI למשתמש מחובר");
      loginLink.classList.add("d-none");
      userInfo?.classList.remove("d-none");
      logoutWrap?.classList.remove("d-none");
      
      if (userName) {
        const displayName = user.displayName || user.email?.split('@')[0] || "משתמש";
        userName.textContent = `שלום, ${displayName}`;
        console.log("✅ שם משתמש עודכן:", displayName);
      }
      
    } else {
      // משתמש לא מחובר - מעדכן UI
      console.log("🔄 מעדכן UI למשתמש לא מחובר");
      loginLink.classList.remove("d-none");
      userInfo?.classList.add("d-none");
      logoutWrap?.classList.add("d-none");
      
      if (userName) {
        userName.textContent = "";
      }
    }
  });
}

// --- 4. לוגיקת החיישנים והמכשירים ---

// בדיקה שאנחנו בעמוד המכשירים
function startSensorMonitoring() {
  console.log("מתחיל מעקב חיישנים...");
  
  if (!database) {
    console.error("שגיאה: Firebase database לא מחובר");
    return;
  }
  
  var currentPage = window.location.pathname;
  var isServicePage = currentPage.includes("service.html");
  var hasMachinesGrid = document.getElementById("machines-grid");
  var hasMachine1 = document.getElementById("machine-1");
  
  console.log("בדיקת עמוד:", currentPage, isServicePage, !!hasMachine1);
  
  if (isServicePage || hasMachinesGrid || hasMachine1) {
    console.log("מתחיל האזנה לנתיב: fromAltera...");
    
    // הגדרת הנתיב לחיישנים
    var sensorsRef = database.ref('fromAltera');
    
    // בדיקה חד-פעמית לפני האזנה
    sensorsRef.once('value')
      .then(function(snapshot) {
        var initialData = snapshot.val();
        console.log("בדיקה ראשונית:", initialData);
        
        if (initialData) {
          console.log("יש נתונים! מתחיל האזנה...");
        } else {
          console.warn("אין נתונים בנתיב fromAltera");
        }
      })
      .catch(function(error) {
        console.error("שגיאה בבדיקת הנתונים:", error);
      });
    
    // האזנה לשינויים בנתונים
    sensorsRef.on('value', function(snapshot) {
        var data = snapshot.val();
        console.log("עדכון מ-Firebase:", data);
        
        if (data) {
            console.log("נתונים התקבלו:", data);

            // המרת הנתונים למספרים
            var valA = Number(data.A); // חיישן מרחק
            var valB = Number(data.B); // ספירת אנשים  
            var valC = Number(data.C); // חיישן כוח

            // עדכון מונה אנשים בחדר הכושר
            var counterElement = document.getElementById("count_display");
            if (counterElement) {
                counterElement.innerText = valB;
            }

            // עדכון מצב מכשיר 1 - על פי חיישן A
            if (valA >= 10 && valA <= 100) {
                updateStatus("machine-1", true); // תפוס
            } else {
                updateStatus("machine-1", false); // פנוי
            }

            // עדכון מצב מכשירים 2 ו-3 - על פי חיישן C (ערכים 0-3)
            var valCInt = parseInt(valC); // המרה למספר שלם
            switch(valCInt) {
                case 0:
                    // שני המכונות פנויות
                    updateStatus("machine-2", false); // Machine 2 - פנוי (ירוק)
                    updateStatus("machine-3", false); // Machine 3 - פנוי (ירוק)
                    console.log("VAL_C = 0: שני המכונות (2,3) פנויות");
                    break;
                    
                case 1:
                    // Machine 2 תפוס, Machine 3 פנוי
                    updateStatus("machine-2", true);  // Machine 2 - תפוס (אדום)
                    updateStatus("machine-3", false); // Machine 3 - פנוי (ירוק)
                    console.log("VAL_C = 1: Machine 2 תפוס, Machine 3 פנוי");
                    break;
                    
                case 2:
                    // Machine 2 פנוי, Machine 3 תפוס
                    updateStatus("machine-2", false); // Machine 2 - פנוי (ירוק)
                    updateStatus("machine-3", true);  // Machine 3 - תפוס (אדום)
                    console.log("VAL_C = 2: Machine 2 פנוי, Machine 3 תפוס");
                    break;
                    
                case 3:
                    // שני המכונות תפוסות
                    updateStatus("machine-2", true);  // Machine 2 - תפוס (אדום)
                    updateStatus("machine-3", true);  // Machine 3 - תפוס (אדום)
                    console.log("VAL_C = 3: שני המכונות (2,3) תפוסות");
                    break;
                    
                default:
                    console.warn("VAL_C לא בטווח 0-3:", valCInt);
                    // במקרה של ערך לא תקין, נשאיר את המכונות פנויות
                    updateStatus("machine-2", false);
                    updateStatus("machine-3", false);
                    break;
            }
        }
    }, function(error) {
        console.error("שגיאה בקריאת נתונים:", error);
    });
    
    // האזנה נפרדת למוני אנשים בזמן אמת - fromAltera/B
    console.log("מתחיל האזנה נפרדת לנתיב: fromAltera/B למוני אנשים...");
    
    var peopleCountRef = database.ref('fromAltera/B');
    
    peopleCountRef.on('value', function(snapshot) {
        var peopleCount = snapshot.val();
        console.log("עדכון מונה אנשים מ-Firebase/B:", peopleCount);
        
        if (peopleCount !== null && peopleCount !== undefined) {
            // עדכון מונה אנשים בחדר הכושר
            var counterElement = document.getElementById("count_display");
            if (counterElement) {
                counterElement.innerText = peopleCount;
                console.log("מונה אנשים עודכן ל:", peopleCount);
            }
        } else {
            console.warn("VAL_B הוא null או undefined");
        }
    }, function(error) {
        console.error("שגיאה בקריאת נתונים מ-fromAltera/B:", error);
    });
  }
}

// פונקציה לעדכון מצב מכשיר (תפוס/פנוי)
function updateStatus(elementId, isOccupied) {
    var element = document.getElementById(elementId);
    if (!element) {
        return;
    }

    var statusText = element.querySelector(".status-text");

    if (isOccupied) {
        // המכשיר תפוס - צביעה באדום
        element.classList.remove("available", "status-free");
        element.classList.add("occupied", "status-occupied");
        if (statusText) {
            statusText.innerText = "🔴 תפוס";
        } 
    } else {
        // המכשיר פנוי - צביעה בירוק
        element.classList.remove("occupied", "status-occupied");
        element.classList.add("available", "status-free");
        if (statusText) {
            statusText.innerText = "🟢 פנוי";
        }
    }
}

// --- 5. אתחול המערכת ---

// אירועי מקלדת להתחברות מהירה
function setupKeyboardEvents() {
  const loginEmail = document.getElementById("loginEmail");
  const loginPass = document.getElementById("loginPass");
  const regEmail = document.getElementById("regEmail");
  const regPass = document.getElementById("regPass");
  const regName = document.getElementById("regName");
  
  // Enter בשדות התחברות
  [loginEmail, loginPass].forEach(field => {
    if (field) {
      field.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          loginUser();
        }
      });
    }
  });
  
  // Enter בשדות הרשמה
  [regEmail, regPass, regName].forEach(field => {
    if (field) {
      field.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          registerUser();
        }
      });
    }
  });
}

// חיבור כפתורי אירועים
function setupButtonEvents() {
  console.log("🔘 מגדיר אירועי כפתורים");
  
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    // הסרת מאזינים קיימים למניעת כפילות
    logoutBtn.replaceWith(logoutBtn.cloneNode(true));
    const newLogoutBtn = document.getElementById("logoutBtn");
    
    newLogoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      console.log("🚪 לחיצה על כפתור יציאה");
      logoutUser();
    });
    
    console.log("✅ כפתור יציאה חובר");
  } else {
    console.log("ℹ️ כפתור יציאה לא נמצא (נורמלי בדפי התחברות)");
  }
}

// הפיכת פונקציות לגלובליות לשימוש ב-HTML
window.loginUser = loginUser;
window.registerUser = registerUser;
window.logoutUser = logoutUser;

// אתחול כשהדף נטען
document.addEventListener("DOMContentLoaded", () => {
  console.log("🚀 הדף נטען, מאתחל מערכת...");
  
  // מתן זמן ל-Firebase להתאתחל
  setTimeout(() => {
    if (!firebaseReady) {
      console.log("⏳ Firebase עדיין נטען, מחכה...");
      setTimeout(() => {
        if (!firebaseReady) {
          showMessage("בעיה באתחול המערכת. אנא רענן את הדף", false);
        }
      }, 3000);
    } else {
      console.log("✅ Firebase מוכן ופועל");
    }
    
    // הגדרת מאזינים (תמיד)
    setupButtonEvents();
    
    // ניסיון הגדרת מאזין סטטוס עם retry
    const setupAuthWithRetry = () => {
      if (auth && firebaseReady) {
        setupAuthStateListener();
        console.log("✅ מאזין סטטוס הוגדר בהצלחה");
      } else {
        console.log("⚠️ מחכה ל-Firebase לפני הגדרת מאזין סטטוס...");
        setTimeout(setupAuthWithRetry, 1000);
      }
    };
    setupAuthWithRetry();
    
    // אם אנחנו בעמוד התחברות
    if (window.location.pathname.includes("login.html")) {
      console.log("📝 בעמוד התחברות - מגדיר אירועי מקלדת");
      setupKeyboardEvents();
    } else {
      // התחלת מעקב חיישנים בעמודים אחרים
      console.log("📡 מתחיל מעקב חיישנים");
      setTimeout(() => {
        if (firebaseReady && database) {
          startSensorMonitoring();
        }
      }, 1000);
    }
    
  }, 500);
  
  console.log("🎉 תהליך האתחול החל");
});