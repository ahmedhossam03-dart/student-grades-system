"use strict";

/* ==========================================================
   1) دالة مساعدة للتحقق من الأرقام (درجة أو نسبة حضور)
   ترمي خطأً بالعربية إذا كانت القيمة فارغة أو غير رقمية
   أو أقل من 0 أو أكبر من 100.
   ========================================================== */
function validateScore(value, label) {
  if (value === null || value === undefined || String(value).trim() === "") {
    throw new Error(`حقل "${label}" فارغ؛ الرجاء إدخال قيمة.`);
  }

  const number = Number(value);

  if (Number.isNaN(number)) {
    throw new Error(`قيمة "${label}" غير صالحة؛ الرجاء إدخال رقم.`);
  }

  if (number < 0 || number > 100) {
    throw new Error(`"${label}" يجب أن تكون بين 0 و 100.`);
  }

  return number;
}

/* ==========================================================
   2) الكلاس Student — حقول خاصة (#) + setters للحماية
   ========================================================== */
class Student {
  #name;
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    // الإسناد هنا يمرّ عبر الـ setters، فيُتحقَّق من كل قيمة تلقائياً
    this.name = name;
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  // ----- الاسم -----
  get name() {
    return this.#name;
  }
  set name(value) {
    if (value === null || value === undefined || String(value).trim() === "") {
      throw new Error("اسم الطالب مطلوب؛ الرجاء إدخال الاسم.");
    }
    this.#name = String(value).trim();
  }

  // ----- درجات المواد الثلاث -----
  get grade1() {
    return this.#grade1;
  }
  set grade1(value) {
    this.#grade1 = validateScore(value, "درجة المادة الأولى");
  }

  get grade2() {
    return this.#grade2;
  }
  set grade2(value) {
    this.#grade2 = validateScore(value, "درجة المادة الثانية");
  }

  get grade3() {
    return this.#grade3;
  }
  set grade3(value) {
    this.#grade3 = validateScore(value, "درجة المادة الثالثة");
  }

  // ----- نسبة الحضور -----
  get attendance() {
    return this.#attendance;
  }
  set attendance(value) {
    this.#attendance = validateScore(value, "نسبة الحضور");
  }

  // ----- متوسط الدرجات -----
  calculateAverage() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

/* ==========================================================
   3) المتغيرات والعناصر
   ========================================================== */
const studentsList = [];

// ثوابت لجنة الرأفة (سهلة التعديل)
const MERCY_MIN_AVERAGE = 40;
const MERCY_MAX_AVERAGE = 49;
const MERCY_BONUS = 5;

const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");

const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const studentCount = document.getElementById("studentCount");
const reportBox = document.getElementById("reportBox");

/* ==========================================================
   4) دوال مساعدة للعرض
   ========================================================== */

// تحويل النص إلى HTML آمن (يمنع تنفيذ أي وسوم يكتبها المستخدم داخل الاسم)
function escapeHTML(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// إضافة صف طالب جديد إلى صندوق القائمة
function renderStudentRow(student) {
  const row = document.createElement("div");
  row.className = "student-row";

  const nameEl = document.createElement("span");
  nameEl.className = "student-name";
  nameEl.textContent = student.name;

  const metaEl = document.createElement("span");
  metaEl.className = "student-meta";
  metaEl.textContent =
    `المتوسط: ${student.calculateAverage().toFixed(2)} — الحضور: ${student.attendance}%`;

  row.append(nameEl, metaEl);
  studentsBox.appendChild(row);
  studentsBox.scrollTop = studentsBox.scrollHeight;
}

function clearInputs() {
  nameInput.value = "";
  grade1Input.value = "";
  grade2Input.value = "";
  grade3Input.value = "";
  attendanceInput.value = "";
  nameInput.focus();
}

/* ==========================================================
   5) زر "إضافة طالب" — try / catch
   ========================================================== */
function addStudent() {
  try {
    // أي قيمة غير صالحة سترمي Error من داخل الكلاس وتنتقل مباشرة إلى catch
    const student = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    studentsList.push(student);

    errorBox.textContent = ""; // مسح رسائل الخطأ السابقة
    renderStudentRow(student);
    studentCount.textContent = studentsList.length;
    clearInputs();
  } catch (error) {
    // عرض الخطأ على الشاشة (وليس في الكونسول)
    errorBox.textContent = error.message;
  }
}

/* ==========================================================
   6) زر "تفعيل لجنة الرأفة" — filter / map / reduce
   ========================================================== */
function activateMercyCommittee() {
  errorBox.textContent = "";

  if (studentsList.length === 0) {
    reportBox.innerHTML = `<p class="report-note">لا يوجد طلاب في القائمة؛ أضف طالباً واحداً على الأقل أولاً.</p>`;
    return;
  }

  // (أ) filter: الطلاب الذين متوسطهم بين 40 و 49 شاملاً
  const strugglingStudents = studentsList.filter((student) => {
    const average = student.calculateAverage();
    return average >= MERCY_MIN_AVERAGE && average <= MERCY_MAX_AVERAGE;
  });

  // منع القسمة على صفر: لا طلاب متعثرون => لا حاجة للحساب
  if (strugglingStudents.length === 0) {
    reportBox.innerHTML = `
      <h3 class="report-heading">لجنة الرأفة</h3>
      <p class="report-note">لا يوجد طلاب متعثرون (متوسط بين ${MERCY_MIN_AVERAGE} و ${MERCY_MAX_AVERAGE})؛ لا حاجة لتطبيق الرأفة.</p>`;
    return;
  }

  // (ب) map: إضافة درجات الرأفة لمتوسط كل طالب
  const adjustedResults = strugglingStudents.map((student) => {
    const original = student.calculateAverage();
    return {
      name: student.name,
      original: original,
      adjusted: original + MERCY_BONUS,
    };
  });

  // (ج) reduce: جمع المتوسطات الجديدة ثم القسمة على عددهم
  const totalAdjusted = adjustedResults.reduce(
    (sum, result) => sum + result.adjusted,
    0
  );
  const overallAverage = totalAdjusted / adjustedResults.length;

  // (د) Template Literals: بناء HTML التقرير
  const namesHTML = adjustedResults
    .map(
      (result) => `
        <li>
          <span class="student-name">${escapeHTML(result.name)}</span>
          <span class="student-meta">من ${result.original.toFixed(2)} إلى ${result.adjusted.toFixed(2)}</span>
        </li>`
    )
    .join("");

  reportBox.innerHTML = `
    <h3 class="report-heading">التقرير النهائي للجنة الرأفة</h3>

    <dl class="report-stats">
      <div>
        <dt>عدد الطلاب المتعثرين</dt>
        <dd>${adjustedResults.length}</dd>
      </div>
      <div>
        <dt>المتوسط العام بعد الرأفة</dt>
        <dd>${overallAverage.toFixed(2)}</dd>
      </div>
    </dl>

    <h4 class="report-subheading">أسماء الطلاب (بعد إضافة ${MERCY_BONUS} درجات رأفة)</h4>
    <ul class="report-list">${namesHTML}</ul>`;
}

/* ==========================================================
   7) ربط الأحداث
   ========================================================== */
addStudentBtn.addEventListener("click", addStudent);
mercyBtn.addEventListener("click", activateMercyCommittee);

// الضغط على Enter داخل أي حقل يُضيف الطالب
[nameInput, grade1Input, grade2Input, grade3Input, attendanceInput].forEach(
  (input) => {
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        addStudent();
      }
    });
  }
);
