// Auto-extracted from admin.html
// Do not edit admin.html JS directly — edit this file instead

// ═══════════════════════════════════════════════════════════════════
const pawDb = supabaseAdmin; // alias — same project, no duplicate client

// ── Classroom Sorting Helper ──────────────────────────────
// เรียง: อนุบาล → ประถม → มัธยม แล้วตาม grade, name
const _LEVEL_ORDER = { 'อนุบาล': 0, 'ประถม': 1, 'มัธยม': 2 };
function sortClassrooms(arr) {
  return (arr || []).sort((a, b) => {
    const la = _LEVEL_ORDER[a.level] ?? 9;
    const lb = _LEVEL_ORDER[b.level] ?? 9;
    if (la !== lb) return la - lb;
    if ((a.grade || 0) !== (b.grade || 0)) return (a.grade || 0) - (b.grade || 0);
    return (a.name || '').localeCompare(b.name || '', 'th');
  });
}

function setActivePawMenu(id) {
  ['menu-teachers', 'menu-classrooms', 'menu-students', 'menu-p5basic', 'menu-advisors', 'menu-settings-main', 'menu-timetable'].forEach(m => {
    const el = document.getElementById(m);
    if (el) el.classList.remove('active');
  });
  const t = document.getElementById(id);
  if (t) t.classList.add('active');
}

// ═══════════════════════════════════════════════════════════
// ตั้งค่าระบบวิชาการ — รวม school_settings + semester flow
// ═══════════════════════════════════════════════════════════
async function loadSettingsSection() {
  setActivePawMenu('menu-settings-main');
  document.getElementById('breadcrumb-text').textContent = 'ระบบ ปพ. › ตั้งค่าระบบวิชาการ';

  const main = document.getElementById('main-area');
  main.innerHTML = `<div class="h-full flex items-center justify-center">
          <i class="fa-solid fa-spinner fa-spin text-2xl text-violet-400"></i></div>`;

  const { data: s } = await supabaseAdmin
    .from('school_settings').select('*').eq('id', 1).single();
  if (!s) { main.innerHTML = '<p class="text-red-500 text-center p-8">โหลด school_settings ไม่ได้</p>'; return; }

  const sem1Closed = s.sem1_closed ?? false;
  const sem2Closed = s.sem2_closed ?? false;
  const canPromote = sem1Closed && sem2Closed;
  const curSem = s.current_semester;
  const curYear = s.current_year;

  const closedBadge = (closed) => closed
    ? `<span class="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700"><i class="fa-solid fa-check text-[10px]"></i> ปิดแล้ว</span>`
    : `<span class="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700"><i class="fa-solid fa-clock text-[10px]"></i> เปิดอยู่</span>`;

  // เทอม 2: ถ้ายังอยู่เทอม 1 → แสดง "ยังไม่เปิด" แทน "เปิดอยู่"
  const sem2Badge = sem2Closed
    ? `<span class="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700"><i class="fa-solid fa-check text-[10px]"></i> ปิดแล้ว</span>`
    : curSem < 2
      ? `<span class="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500"><i class="fa-solid fa-lock text-[10px]"></i> ยังไม่เปิด</span>`
      : `<span class="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700"><i class="fa-solid fa-clock text-[10px]"></i> เปิดอยู่</span>`;

  main.innerHTML = `
<div class="max-w-5xl mx-auto px-2 py-4">
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">

<!-- ════ คอลัมน์ซ้าย: สถานะปี + โครงคะแนน ════ -->
<div class="space-y-4">

  <!-- การ์ดสถานะปีการศึกษา -->
  <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
    <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-xl bg-violet-50 flex items-center justify-center">
          <i class="fa-solid fa-calendar-days text-violet-500 text-sm"></i>
        </div>
        <p class="font-semibold text-slate-800 text-sm">สถานะปีการศึกษา</p>
      </div>
      <div class="flex items-center gap-2">
        <div class="text-right">
          <p class="text-xl font-bold text-violet-700">${curYear}</p>
          <p class="text-xs text-slate-400">ภาคเรียนที่ ${curSem}</p>
        </div>
        <button onclick="document.getElementById('set-year-panel').classList.toggle('hidden')"
          class="w-8 h-8 rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-500 flex items-center justify-center transition" title="ตั้งค่าปี">
          <i class="fa-solid fa-pen text-xs"></i>
        </button>
      </div>
    </div>

    <!-- แผงตั้งค่าปี (ซ่อนเริ่มต้น) -->
    <div id="set-year-panel" class="hidden px-5 py-4 bg-violet-50/60 border-b border-violet-100">
      <p class="text-xs font-semibold text-violet-700 mb-1 flex items-center gap-1.5">
        <i class="fa-solid fa-calendar-plus text-violet-400"></i> ตั้งค่าปีการศึกษา
      </p>
      <p class="text-[11px] text-slate-500 mb-3">ใช้สำหรับตั้งค่าครั้งแรก หรือเก็บข้อมูลย้อนหลัง — จะ reset เป็นเทอม 1</p>
      <div class="flex gap-2">
        <input id="set-year-input" type="number" min="2500" max="2600" value="${curYear}"
          class="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-violet-300 bg-white" placeholder="เช่น 2568">
        <button onclick="saveSetYear()"
          class="flex items-center gap-1.5 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-semibold transition">
          <i class="fa-solid fa-check"></i> บันทึก
        </button>
      </div>
    </div>

    <div class="px-5 py-3 grid grid-cols-2 gap-2">
      <div class="flex items-center justify-between bg-slate-50 rounded-xl px-3 py-2.5">
        <div>
          <p class="text-xs font-semibold text-slate-600">ภาคเรียนที่ 1</p>
          <p class="text-[10px] text-slate-400 mt-0.5">ปี ${curYear}</p>
        </div>
        ${closedBadge(sem1Closed)}
      </div>
      <div class="flex items-center justify-between bg-slate-50 rounded-xl px-3 py-2.5">
        <div>
          <p class="text-xs font-semibold text-slate-600">ภาคเรียนที่ 2</p>
          <p class="text-[10px] text-slate-400 mt-0.5">ปี ${curYear}</p>
        </div>
        ${sem2Badge}
      </div>
    </div>
  </div>

  <!-- การ์ดโครงคะแนน -->
  <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
    <div class="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
      <div class="w-8 h-8 rounded-xl bg-violet-50 flex items-center justify-center">
        <i class="fa-solid fa-sliders text-violet-500 text-sm"></i>
      </div>
      <div>
        <p class="font-semibold text-slate-800 text-sm">โครงคะแนน (ต่อภาคเรียน)</p>
        <p class="text-[11px] text-slate-400">ประถม: รวม 2 ภาค = 100 · มัธยม: แต่ละภาค = 100</p>
      </div>
    </div>
    <div class="px-5 py-4 space-y-4">
      <!-- ประถม -->
      <div>
        <p class="text-xs font-bold text-sky-600 uppercase tracking-wider flex items-center gap-1.5 mb-2">
          <i class="fa-solid fa-child"></i> ประถม
          <span class="text-slate-400 font-normal normal-case">รวม <span id="pri-total-badge">${+s.pri_score_assignment + +s.pri_score_midterm + +s.pri_score_final}</span> ต่อภาค</span>
        </p>
        ${scoreInputRow('pri_score_assignment', 'คะแนนเก็บ', s.pri_score_assignment, 'green')}
        ${scoreInputRow('pri_score_midterm', 'กลางภาค', s.pri_score_midterm, 'blue')}
        ${scoreInputRow('pri_score_final', 'ปลายภาค', s.pri_score_final, 'amber')}
        <div class="flex justify-between items-center pt-1 border-t border-slate-100">
          <span class="text-xs text-slate-400">รวมต่อภาค</span>
          <span id="pri-total" class="text-sm font-bold text-indigo-700">${+s.pri_score_assignment + +s.pri_score_midterm + +s.pri_score_final}</span>
        </div>
      </div>
      <!-- มัธยม -->
      <div>
        <p class="text-xs font-bold text-violet-600 uppercase tracking-wider flex items-center gap-1.5 mb-2">
          <i class="fa-solid fa-user-graduate"></i> มัธยม
          <span class="text-slate-400 font-normal normal-case">รวม <span id="sec-total-badge">${+s.sec_score_assignment + +s.sec_score_midterm + +s.sec_score_final}</span> ต่อภาค</span>
        </p>
        ${scoreInputRow('sec_score_assignment', 'คะแนนเก็บ', s.sec_score_assignment, 'green')}
        ${scoreInputRow('sec_score_midterm', 'กลางภาค', s.sec_score_midterm, 'blue')}
        ${scoreInputRow('sec_score_final', 'ปลายภาค', s.sec_score_final, 'amber')}
        <div class="flex justify-between items-center pt-1 border-t border-slate-100">
          <span class="text-xs text-slate-400">รวมต่อภาค</span>
          <span id="sec-total" class="text-sm font-bold text-indigo-700">${+s.sec_score_assignment + +s.sec_score_midterm + +s.sec_score_final}</span>
        </div>
      </div>
    </div>
    <div class="px-5 pb-4">
      <button onclick="saveScoreStructure()"
        class="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-violet-600 hover:bg-violet-700 text-white transition shadow-sm">
        <i class="fa-solid fa-floppy-disk"></i> บันทึกโครงคะแนน
      </button>
    </div>
  </div>

</div><!-- /col-left -->

<!-- ════ คอลัมน์ขวา: ปิดภาคเรียน + เลื่อนชั้น + ย้อนปี ════ -->
<div class="space-y-4">

  <!-- การ์ดปิดภาคเรียน -->
  <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
    <div class="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
      <div class="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center">
        <i class="fa-solid fa-flag-checkered text-indigo-500 text-sm"></i>
      </div>
      <div>
        <p class="font-semibold text-slate-800 text-sm">ปิดภาคเรียน</p>
        <p class="text-[11px] text-slate-400">ต้องปิดทั้ง 2 เทอมก่อนจึงเลื่อนชั้นได้</p>
      </div>
    </div>
    <div class="px-5 py-4 space-y-2.5">
      ${!sem1Closed ? `
      <button onclick="closeSemester(1)"
        class="w-full flex items-center justify-between px-4 py-3 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 rounded-xl text-sm font-semibold transition">
        <span class="flex items-center gap-2"><i class="fa-solid fa-flag text-amber-500 text-xs"></i> ปิดภาคเรียนที่ 1 / ${curYear}</span>
        <i class="fa-solid fa-chevron-right text-xs opacity-50"></i>
      </button>` : `
      <div class="flex items-center justify-between px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl">
        <span class="text-sm font-semibold text-emerald-700 flex items-center gap-2">
          <i class="fa-solid fa-circle-check text-emerald-500 text-xs"></i> ภาคเรียนที่ 1 / ${curYear} — ปิดแล้ว
        </span>
        <button onclick="reopenSemester(1)" class="text-[11px] text-slate-400 hover:text-red-500 transition px-2 py-1 rounded hover:bg-red-50">เปิดใหม่</button>
      </div>`}

      ${!sem2Closed ? `
      <button onclick="closeSemester(2)" ${!sem1Closed ? 'disabled' : ''}
        class="w-full flex items-center justify-between px-4 py-3 border rounded-xl text-sm font-semibold transition
          ${!sem1Closed ? 'opacity-40 cursor-not-allowed bg-slate-50 border-slate-200 text-slate-400'
        : 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800'}">
        <span class="flex items-center gap-2"><i class="fa-solid fa-flag text-amber-500 text-xs"></i> ปิดภาคเรียนที่ 2 / ${curYear}</span>
        <i class="fa-solid fa-chevron-right text-xs opacity-50"></i>
      </button>` : `
      <div class="flex items-center justify-between px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl">
        <span class="text-sm font-semibold text-emerald-700 flex items-center gap-2">
          <i class="fa-solid fa-circle-check text-emerald-500 text-xs"></i> ภาคเรียนที่ 2 / ${curYear} — ปิดแล้ว
        </span>
        <button onclick="reopenSemester(2)" class="text-[11px] text-slate-400 hover:text-red-500 transition px-2 py-1 rounded hover:bg-red-50">เปิดใหม่</button>
      </div>`}

      ${!sem1Closed || !sem2Closed ? `
      <p class="text-[11px] text-slate-400 flex items-center gap-1.5 px-1 pt-1">
        <i class="fa-solid fa-circle-info text-slate-300"></i>
        ต้องปิดทั้ง 2 ภาคเรียนก่อนจึงจะเลื่อนชั้นได้
      </p>` : ''}
    </div>
  </div>

  <!-- การ์ดเลื่อนชั้น -->
  <div class="bg-white rounded-2xl border ${canPromote ? 'border-violet-300' : 'border-slate-100'} shadow-sm overflow-hidden
    ${canPromote ? 'ring-2 ring-violet-200' : 'opacity-60'}">
    <div class="px-5 py-4 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-xl ${canPromote ? 'bg-violet-600' : 'bg-slate-100'} flex items-center justify-center">
          <i class="fa-solid fa-graduation-cap ${canPromote ? 'text-white' : 'text-slate-400'} text-sm"></i>
        </div>
        <div>
          <p class="font-semibold text-slate-800 text-sm">เลื่อนชั้น / ขึ้นปีใหม่</p>
          <p class="text-[11px] ${canPromote ? 'text-violet-600 font-medium' : 'text-slate-400'}">
            ${canPromote ? '✓ พร้อมแล้ว — กดได้เลย' : 'รอปิดภาคเรียนให้ครบก่อน'}
          </p>
        </div>
      </div>
      <button onclick="${canPromote ? 'openPromoteModal()' : ''}" ${canPromote ? '' : 'disabled'}
        class="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold shadow transition
          ${canPromote ? 'bg-violet-600 hover:bg-violet-700 text-white cursor-pointer'
      : 'bg-slate-100 text-slate-400 cursor-not-allowed'}">
        <i class="fa-solid fa-graduation-cap"></i>
        เลื่อนชั้น ${curYear}→${parseInt(curYear) + 1}
      </button>
    </div>
  </div>

  <!-- การ์ดย้อนปี -->
  <div class="bg-white rounded-2xl border border-red-100 shadow-sm overflow-hidden">
    <div class="px-5 py-4 border-b border-red-50 flex items-center gap-2">
      <div class="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center">
        <i class="fa-solid fa-rotate-left text-red-500 text-sm"></i>
      </div>
      <div>
        <p class="font-semibold text-slate-800 text-sm">ย้อนปีการศึกษา</p>
        <p class="text-[11px] text-red-400">ใช้เฉพาะกรณีเลื่อนปีผิดพลาด</p>
      </div>
    </div>
    <div class="px-5 py-4 space-y-2.5">
      <select id="rollback-year" class="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-300">
        <option value="">— กำลังโหลด —</option>
      </select>
      <button onclick="createRollbackPlan()"
        class="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold shadow transition">
        <i class="fa-solid fa-rotate-left"></i> สร้างแผนย้อนปี
      </button>
  </div>
  </div>

</div><!-- /col-right -->
  </div><!-- /grid -->
</div>

<!-- Rollback Modal -->
<div id="rollback-modal" class="fixed inset-0 bg-slate-900/70 hidden z-50 flex items-center justify-center backdrop-blur-sm p-4">
  <div class="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden">
<div class="flex justify-between items-center px-6 py-4 border-b bg-red-50">
  <div>
    <h3 class="font-bold text-red-800 flex items-center gap-2 text-base">
      <i class="fa-solid fa-rotate-left text-red-500"></i> แผนย้อนปีการศึกษา
    </h3>
    <div class="flex items-center gap-2 mt-2">
      <span id="rb-dot-1" class="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-600 text-white">1 สร้างแผน</span>
      <span class="text-slate-300 text-xs">›</span>
      <span id="rb-dot-2" class="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-500">2 ตรวจสอบ</span>
      <span class="text-slate-300 text-xs">›</span>
      <span id="rb-dot-3" class="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-500">3 ยืนยัน</span>
    </div>
  </div>
  <button onclick="closeRollbackModal()" class="w-8 h-8 rounded-lg bg-white hover:bg-red-50 text-slate-400 hover:text-red-500 flex items-center justify-center transition">
    <i class="fa-solid fa-times text-sm"></i>
  </button>
</div>
<div id="rb-step-1" class="px-6 py-5 space-y-4">
  <div class="flex gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
    <i class="fa-solid fa-triangle-exclamation text-red-500 mt-0.5 shrink-0"></i>
    <p class="text-sm text-red-800">ระบบจะอ่านประวัติการเลื่อนชั้นและสร้างแผนย้อนกลับให้ตรวจสอบก่อน <strong>ไม่มีอะไรเปลี่ยนแปลงจนกว่าจะกด Execute</strong></p>
  </div>
  <div id="rb-year-summary" class="bg-slate-50 rounded-xl border border-slate-200 p-4 text-sm text-slate-600"></div>
  <div class="flex justify-end">
    <button id="rb-create-btn" onclick="doCreateRollbackPlan()"
      class="flex items-center gap-2 px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold shadow transition">
      <i class="fa-solid fa-wand-magic-sparkles"></i> สร้างแผนย้อนปี
    </button>
  </div>
</div>
<div id="rb-step-2" class="hidden px-6 py-5 space-y-4">
  <div class="flex gap-3 bg-amber-50 border border-amber-200 rounded-xl p-3">
    <i class="fa-solid fa-eye text-amber-500 shrink-0 mt-0.5"></i>
    <p class="text-sm text-amber-800">ตรวจสอบว่านักเรียนแต่ละห้องจะย้ายกลับถูกต้องหรือไม่</p>
  </div>
  <div class="overflow-auto max-h-72 rounded-xl border border-slate-200">
    <table class="w-full text-sm">
      <thead class="bg-red-50 border-b border-red-100 sticky top-0">
        <tr>
          <th class="px-3 py-2 text-left text-xs font-bold text-red-700">ห้องปัจจุบัน</th>
          <th class="px-3 py-2 text-center text-xs font-bold text-slate-400">จำนวน</th>
          <th class="px-3 py-2 text-left text-xs font-bold text-red-700">ย้อนกลับไป</th>
        </tr>
      </thead>
      <tbody id="rb-rooms-body" class="divide-y divide-slate-50"></tbody>
    </table>
  </div>
  <div class="flex justify-between pt-2">
    <button onclick="rbGoStep(1)" class="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl transition">
      <i class="fa-solid fa-arrow-left mr-1"></i> ย้อนกลับ
    </button>
    <button onclick="rbGoStep3()" class="flex items-center gap-2 px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold shadow transition">
      ถัดไป <i class="fa-solid fa-arrow-right"></i>
    </button>
  </div>
</div>
<div id="rb-step-3" class="hidden px-6 py-5 space-y-4">
  <div class="flex gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
    <i class="fa-solid fa-triangle-exclamation text-red-500 mt-0.5 shrink-0"></i>
    <div class="text-sm text-red-800">
      <p class="font-semibold mb-1">ขั้นตอนสุดท้าย</p>
      <p>นักเรียนจะย้ายกลับห้องเดิม และรายวิชาครูจะย้อนปีกลับพร้อมกัน</p>
    </div>
  </div>
  <div id="rb-summary" class="bg-slate-50 rounded-xl border border-slate-200 p-4 text-sm text-slate-600 space-y-1"></div>
  <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
    <label class="block text-xs font-semibold text-slate-600">
      <i class="fa-solid fa-lock mr-1 text-slate-400"></i> ยืนยันด้วยรหัสผ่าน Admin
    </label>
    <input id="rb-admin-pass" type="password" placeholder="ใส่รหัสผ่าน admin"
      class="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-red-300">
    <p id="rb-pass-err" class="text-xs text-red-500 hidden"></p>
  </div>
  <div class="flex justify-between pt-2">
    <button onclick="rbGoStep(2)" class="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl transition">
      <i class="fa-solid fa-arrow-left mr-1"></i> ย้อนกลับ
    </button>
    <button id="rb-execute-btn" onclick="executeRollbackPlan()"
      class="flex items-center gap-2 px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold shadow transition">
      <i class="fa-solid fa-rotate-left"></i> Execute ย้อนปี
    </button>
  </div>
</div>
  </div>
</div>`;

  // โหลด rollback dropdown
  try {
    const { data: spYears } = await supabaseAdmin.from('student_promotions').select('academic_year');
    const uniqueYears = [...new Set((spYears || []).map(r => r.academic_year).filter(Boolean))].sort((a, b) => b.localeCompare(a));
    const rbSel = document.getElementById('rollback-year');
    if (uniqueYears.length) {
      rbSel.innerHTML = uniqueYears.map(y => {
        const prev = (parseInt(y) + 1).toString();
        return `<option value="${prev}">${prev} → ย้อนกลับ ${y}</option>`;
      }).join('');
    } else {
      rbSel.innerHTML = '<option value="">ยังไม่มีข้อมูลการเลื่อนชั้น</option>';
    }
  } catch (e) { console.warn('loadSettingsSection:', e.message); }

  // live total โครงคะแนน
  ['pri', 'sec'].forEach(level => {
    ['assignment', 'midterm', 'final'].forEach(k => {
      document.getElementById(`${level}_score_${k}`)?.addEventListener('input', () => updateScoreTotal(level));
    });
  });


}

// ── ตั้งค่าปีการศึกษาใหม่ ────────────────────────────────
async function saveSetYear() {
  const input = document.getElementById('set-year-input');
  const newYear = input?.value?.trim();
  if (!newYear || isNaN(newYear) || parseInt(newYear) < 2500 || parseInt(newYear) > 2600) {
    Swal.fire({ icon: 'warning', title: 'กรุณาใส่ปีที่ถูกต้อง', text: 'ปี พ.ศ. ต้องอยู่ในช่วง 2500–2600', timer: 2500, showConfirmButton: false });
    return;
  }
  const { isConfirmed } = await Swal.fire({
    icon: 'question', title: `ตั้งค่าปีการศึกษา ${newYear}?`,
    html: `<div class="text-sm text-left space-y-1 text-slate-600">
                <p>ระบบจะเปลี่ยนเป็นปีการศึกษา <strong>${newYear}</strong> ภาคเรียนที่ <strong>1</strong></p>
                <p>เปิดทั้ง 2 ภาคเรียนใหม่ · เปิดการกรอกเกรด</p>
                <p class="text-amber-600 text-xs mt-2"><i class="fa-solid fa-triangle-exclamation mr-1"></i>ข้อมูลคะแนนเดิมจะไม่ถูกลบ</p>
            </div>`,
    showCancelButton: true, confirmButtonText: 'ยืนยันตั้งค่า', cancelButtonText: 'ยกเลิก', confirmButtonColor: '#7c3aed',
  });
  if (!isConfirmed) return;
  const { error } = await supabaseAdmin.from('school_settings').update({
    current_year: newYear, current_semester: 1,
    is_grading_open: true, sem1_closed: false, sem2_closed: false,
  }).eq('id', 1);
  if (error) { Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message }); return; }
  Swal.fire({ icon: 'success', title: 'ตั้งค่าสำเร็จ!', html: `ระบบตั้งค่าเป็น <strong>ปีการศึกษา ${newYear} ภาคเรียนที่ 1</strong> แล้ว`, timer: 2000, showConfirmButton: false });
  refreshYearBadge();
  await loadSettingsSection();
}

// ── ปิด / เปิดใหม่ ภาคเรียน ─────────────────────────────
async function closeSemester(sem) {
  // เช็คครูกรอกคะแนนครบไหม (เตือนเฉพาะ ไม่บังคับ)
  const { data: ss } = await supabaseAdmin
    .from('school_settings').select('current_year').eq('id', 1).single();
  const yr = ss?.current_year;

  const { count } = await supabaseAdmin
    .from('p5_grades')
    .select('*', { count: 'exact', head: true })
    .eq('semester', sem)
    .eq('academic_year', yr);

  let proceed = true;
  if (!count || count === 0) {
    const { isConfirmed } = await Swal.fire({
      icon: 'warning',
      title: `ยังไม่มีคะแนนภาคเรียน ${sem}`,
      text: 'ยังไม่มีครูกรอกคะแนนภาคเรียนนี้เลย ต้องการปิดภาคเรียนต่อไหม?',
      showCancelButton: true,
      confirmButtonText: 'ปิดเลย',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#f59e0b',
    });
    proceed = isConfirmed;
  }
  if (!proceed) return;

  const field = sem === 1 ? 'sem1_closed' : 'sem2_closed';
  const updatePayload = { [field]: true };
  if (sem === 1) {
    // ปิดเทอม 1 → เปลี่ยนเป็นเทอม 2 + เปิดกรอกเกรดเทอม 2 ทันที
    updatePayload.current_semester = 2;
    updatePayload.is_grading_open = true;
  } else {
    // ปิดเทอม 2 → ปิดกรอกเกรด รอเลื่อนชั้น
    updatePayload.is_grading_open = false;
  }

  const { error } = await supabaseAdmin
    .from('school_settings').update(updatePayload).eq('id', 1);
  if (error) { Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message }); return; }

  Swal.fire({
    icon: 'success', title: `ปิดภาคเรียนที่ ${sem} แล้ว`,
    text: sem === 1 ? 'ระบบเปลี่ยนเป็นภาคเรียนที่ 2 อัตโนมัติ' : 'ปลดล็อคปุ่มเลื่อนชั้นแล้ว',
    timer: 2000, showConfirmButton: false
  });
  refreshYearBadge();
  await loadSettingsSection();
}

async function reopenSemester(sem) {
  const { isConfirmed } = await Swal.fire({
    icon: 'question',
    title: `เปิดภาคเรียนที่ ${sem} ใหม่?`,
    text: sem === 1
      ? 'ระบบจะเปลี่ยนกลับเป็นภาคเรียนที่ 1 และเปิดให้แก้ไขคะแนนได้'
      : 'ครูจะสามารถแก้ไขคะแนนได้อีกครั้ง',
    showCancelButton: true,
    confirmButtonText: 'เปิดใหม่',
    cancelButtonText: 'ยกเลิก',
  });
  if (!isConfirmed) return;

  const field = sem === 1 ? 'sem1_closed' : 'sem2_closed';
  const updatePayload = { [field]: false, is_grading_open: true };
  // ถ้าเปิดเทอม 1 ใหม่ → ย้อน current_semester กลับเป็น 1 และเปิด sem2 ด้วย
  if (sem === 1) {
    updatePayload.current_semester = 1;
    updatePayload.sem2_closed = false;
  }
  const { error } = await supabaseAdmin
    .from('school_settings')
    .update(updatePayload)
    .eq('id', 1);
  if (error) { Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message }); return; }
  Swal.fire({ icon: 'success', title: 'เปิดภาคเรียนใหม่แล้ว', timer: 1500, showConfirmButton: false });
  refreshYearBadge();
  await loadSettingsSection();
}

// ══════════════════════════════════════════════════════════
// Rollback Plan — 3 ขั้นตอน
// ══════════════════════════════════════════════════════════

let currentRollbackPlanId = null;
let currentRollbackFromYear = null;

async function createRollbackPlan() {
  const yr = document.getElementById('rollback-year')?.value;
  if (!yr) { Swal.fire({ icon: 'warning', title: 'กรุณาเลือกปีที่ต้องการย้อนกลับ', timer: 2000, showConfirmButton: false }); return; }
  currentRollbackFromYear = yr;
  const prevYr = (parseInt(yr) - 1).toString();
  document.getElementById('rb-year-summary').innerHTML =
    `<p>ย้อนจากปี <strong class="text-red-700">${yr}</strong> กลับไปปี <strong class="text-slate-700">${prevYr}</strong></p>
             <p class="text-xs text-slate-400 mt-1">ระบบจะอ่านจากประวัติการเลื่อนชั้นปี ${prevYr} เพื่อสร้างแผน</p>`;
  rbGoStep(1);
  document.getElementById('rollback-modal').classList.remove('hidden');
}

function closeRollbackModal() {
  document.getElementById('rollback-modal').classList.add('hidden');
  currentRollbackPlanId = null;
}

function rbGoStep(n) {
  [1, 2, 3].forEach(i => {
    document.getElementById(`rb-step-${i}`).classList.toggle('hidden', i !== n);
    const dot = document.getElementById(`rb-dot-${i}`);
    if (i < n) dot.className = 'text-xs font-semibold px-2 py-0.5 rounded-full bg-red-200 text-red-700';
    else if (i === n) dot.className = 'text-xs font-semibold px-2 py-0.5 rounded-full bg-red-600 text-white';
    else dot.className = 'text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-500';
  });
}

async function doCreateRollbackPlan() {
  const btn = document.getElementById('rb-create-btn');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1"></i> กำลังสร้าง...';
  btn.disabled = true;
  try {
    const { data, error } = await pawDb.rpc('create_rollback_plan', {
      p_from_year: currentRollbackFromYear,
      p_teacher_id: null
    });
    if (error) throw error;
    if (!data?.success) throw new Error(data?.message);

    currentRollbackPlanId = data.plan_id;

    const { data: items } = await pawDb
      .from('promotion_plan_items')
      .select('from_classroom:from_classroom_id(id,name), to_classroom:to_classroom_id(id,name), student_id')
      .eq('plan_id', data.plan_id);

    const roomMap = {};
    (items || []).forEach(item => {
      const fid = item.from_classroom?.id;
      if (!roomMap[fid]) roomMap[fid] = { from: item.from_classroom, to: item.to_classroom, count: 0 };
      roomMap[fid].count++;
    });

    document.getElementById('rb-rooms-body').innerHTML = Object.values(roomMap)
      .sort((a, b) => (a.from?.name || '').localeCompare(b.from?.name || ''))
      .map(r => `
                <tr class="hover:bg-slate-50 transition border-b border-slate-50">
                    <td class="px-3 py-2.5 font-semibold text-slate-700">${r.from?.name || '—'}</td>
                    <td class="px-3 py-2.5 text-center">
                        <span class="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-semibold">${r.count} คน</span>
                    </td>
                    <td class="px-3 py-2.5 text-slate-600">${r.to?.name || '—'}</td>
                </tr>`).join('');

    if (data.reused) Swal.fire({ icon: 'info', title: 'ใช้แผนที่มีอยู่แล้ว', timer: 2000, showConfirmButton: false });
    rbGoStep(2);
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: e.message });
  } finally {
    btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles mr-1"></i> สร้างแผนย้อนปี';
    btn.disabled = false;
  }
}

function rbGoStep3() {
  const rows = document.querySelectorAll('#rb-rooms-body tr');
  let total = 0;
  let html = `<p class="font-semibold text-slate-700 mb-2">สรุปแผนย้อนปี ${currentRollbackFromYear} → ${parseInt(currentRollbackFromYear) - 1}</p>`;
  rows.forEach(row => {
    const cells = row.querySelectorAll('td');
    const from = cells[0]?.textContent?.trim() || '';
    const count = parseInt(cells[1]?.textContent) || 0;
    const to = cells[2]?.textContent?.trim() || '';
    total += count;
    html += `<div class="flex items-center gap-2 text-xs py-0.5">
                <span class="text-slate-500 w-20 font-medium shrink-0">${from}</span>
                <span class="text-red-400">←</span>
                <span class="text-slate-700 flex-1">${to}</span>
                <span class="text-red-600 font-semibold shrink-0">${count} คน</span>
            </div>`;
  });
  html += `<div class="border-t border-slate-200 pt-2 mt-2 flex justify-between font-semibold text-sm">
            <span>รวมทั้งหมด</span><span class="text-red-700">${total} คน</span>
        </div>`;
  document.getElementById('rb-summary').innerHTML = html;
  document.getElementById('rb-admin-pass').value = '';
  document.getElementById('rb-pass-err').classList.add('hidden');
  rbGoStep(3);
}

async function executeRollbackPlan() {
  const pass = document.getElementById('rb-admin-pass').value;
  const passErr = document.getElementById('rb-pass-err');
  if (!pass) { passErr.textContent = 'กรุณาใส่รหัสผ่าน Admin'; passErr.classList.remove('hidden'); return; }

  const { data: { user } } = await supabaseAdmin.auth.getUser();
  if (!user) { passErr.textContent = 'session หมดอายุ'; passErr.classList.remove('hidden'); return; }
  const { error: signInErr } = await supabaseAdmin.auth.signInWithPassword({ email: user.email, password: pass });
  if (signInErr) { passErr.textContent = 'รหัสผ่านไม่ถูกต้อง'; passErr.classList.remove('hidden'); return; }
  passErr.classList.add('hidden');

  const conf = await Swal.fire({
    icon: 'warning', title: 'ยืนยัน Execute ย้อนปี',
    html: `<p>ย้อนจาก <strong>${currentRollbackFromYear}</strong> → <strong>${parseInt(currentRollbackFromYear) - 1}</strong></p>`,
    showCancelButton: true, confirmButtonColor: '#dc2626',
    confirmButtonText: 'ยืนยัน Execute', cancelButtonText: 'ยกเลิก'
  });
  if (!conf.isConfirmed) return;

  const btn = document.getElementById('rb-execute-btn');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1"></i> กำลังดำเนินการ...';
  btn.disabled = true;
  try {
    const { data, error } = await pawDb.rpc('execute_rollback_plan', {
      p_plan_id: currentRollbackPlanId,
      p_teacher_id: null
    });
    if (error) throw error;
    if (!data?.success) throw new Error(data?.message);

    closeRollbackModal();
    await Swal.fire({
      icon: 'success', title: 'ย้อนปีสำเร็จ!',
      html: `<div class="text-sm space-y-2 text-left">
                    <p>ย้อนจาก ${data.from_year} → ${data.to_year} เรียบร้อย</p>
                    <p>นักเรียน <strong>${data.students_rolledback} คน</strong> กลับสู่ห้องเดิม</p>
                    <p class="text-amber-700 bg-amber-50 rounded-lg px-3 py-2">
                        <i class="fa-solid fa-circle-exclamation mr-1"></i>
                        กรุณาตรวจสอบและมอบหมายรายวิชาครูสำหรับปี <strong>${data.to_year}</strong> ใน <em>กำหนดวิชาที่สอน</em>
                    </p>
                </div>`,
      confirmButtonColor: '#dc2626'
    });
    await loadSettingsSection();
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'Execute ไม่สำเร็จ', text: e.message });
  } finally {
    btn.innerHTML = '<i class="fa-solid fa-rotate-left mr-1"></i> Execute ย้อนปี';
    btn.disabled = false;
  }
}

// ── ข้อมูลพื้นฐาน ปพ. ────────────────────────────────────────────
async function loadP5BasicSection() {
  setActivePawMenu('menu-p5basic');
  document.getElementById('breadcrumb-text').textContent = 'ระบบ ปพ. › ข้อมูลพื้นฐาน ปพ.';
  const main = document.getElementById('main-area');
  main.innerHTML = `
<div class="max-w-2xl mx-auto">
  <div class="mb-6">
    <h1 class="text-2xl font-bold text-slate-800">ข้อมูลพื้นฐาน ปพ.</h1>
    <p class="text-slate-500 text-sm mt-1">ข้อมูลที่แสดงบนปกและหัวกระดาษ ปพ.5 ทุกฉบับ</p>
  </div>

  <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-5">
    <h2 class="text-sm font-bold text-slate-600 mb-4 flex items-center gap-2">
      <i class="fa-solid fa-school text-cyan-500"></i> ข้อมูลโรงเรียน
    </h2>
    <div class="space-y-4">
      <div>
        <label class="block text-xs font-semibold text-slate-500 mb-1">ชื่อโรงเรียน</label>
        <input id="p5b-school-name" type="text" class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-300">
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">อำเภอ/เขต</label>
          <input id="p5b-district" type="text" class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-300">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">จังหวัด</label>
          <input id="p5b-province" type="text" class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-300">
        </div>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-500 mb-1">สังกัด (ชื่อเต็ม)</label>
        <input id="p5b-affiliation" type="text" class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-300">
      </div>
    </div>
  </div>

  <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-5">
    <h2 class="text-sm font-bold text-slate-600 mb-1 flex items-center gap-2">
      <i class="fa-solid fa-signature text-cyan-500"></i> ผู้ลงนามในปก ปพ.5
    </h2>
    <p class="text-xs text-slate-400 mb-4">ชื่อ-นามสกุล ที่จะแสดงในช่องลงชื่อบนปก ปพ.5</p>
    <div class="space-y-4">
      <div>
        <label class="block text-xs font-semibold text-slate-500 mb-1">ฝ่ายวิชาการ</label>
        <input id="p5b-vice-principal" type="text" placeholder="นาย/นาง/นางสาว ..."
          class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-300">
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-500 mb-1">ผู้อำนวยการโรงเรียน</label>
        <input id="p5b-principal" type="text" placeholder="นาย/นาง/นางสาว ..."
          class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-300">
      </div>
    </div>
  </div>

  <button id="p5b-save-btn" onclick="p5BasicSave()"
    class="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold shadow transition">
    <i class="fa-solid fa-floppy-disk"></i> บันทึกข้อมูล
  </button>
</div>`;

  // โหลดข้อมูลปัจจุบัน
  try {
    const { data } = await supabaseAdmin.from('school_info')
      .select('school_name,district,province,affiliation,vice_principal,principal')
      .limit(1).single();
    if (data) {
      document.getElementById('p5b-school-name').value = data.school_name || '';
      document.getElementById('p5b-district').value = data.district || '';
      document.getElementById('p5b-province').value = data.province || '';
      document.getElementById('p5b-affiliation').value = data.affiliation || '';
      document.getElementById('p5b-vice-principal').value = data.vice_principal || '';
      document.getElementById('p5b-principal').value = data.principal || '';
    }
  } catch (e) { console.warn('p5BasicLoad:', e.message); }
}

window.p5BasicSave = async function () {
  const btn = document.getElementById('p5b-save-btn');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>'; btn.disabled = true;
  try {
    const { data: cur } = await supabaseAdmin.from('school_info').select('id').limit(1).single();
    const payload = {
      school_name: document.getElementById('p5b-school-name').value.trim(),
      district: document.getElementById('p5b-district').value.trim(),
      province: document.getElementById('p5b-province').value.trim(),
      affiliation: document.getElementById('p5b-affiliation').value.trim(),
      vice_principal: document.getElementById('p5b-vice-principal').value.trim(),
      principal: document.getElementById('p5b-principal').value.trim(),
    };
    if (cur?.id) {
      const { error } = await supabaseAdmin.from('school_info').update(payload).eq('id', cur.id);
      if (error) throw error;
    } else {
      const { error } = await supabaseAdmin.from('school_info').insert([payload]);
      if (error) throw error;
    }
    Swal.fire({ icon: 'success', title: 'บันทึกสำเร็จ!', timer: 2000, showConfirmButton: false });
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: e.message });
  } finally {
    btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> บันทึกข้อมูล'; btn.disabled = false;
  }
};

// ── ครูประจำชั้น ──────────────────────────────────────────────────
async function loadAdvisorSection() {
  setActivePawMenu('menu-advisors');
  document.getElementById('breadcrumb-text').textContent = 'ระบบ ปพ. › ครูประจำชั้น';
  const main = document.getElementById('main-area');
  main.innerHTML = `
<div class="max-w-3xl mx-auto">
  <div class="mb-6">
    <h1 class="text-2xl font-bold text-slate-800">ครูประจำชั้น</h1>
    <p class="text-slate-500 text-sm mt-1">กำหนดครูประจำชั้นให้แต่ละห้องเรียน รองรับหลายคนต่อห้อง</p>
  </div>

  <!-- Filter -->
  <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 mb-5">
    <div class="grid grid-cols-2 gap-4">
      <div>
        <label class="block text-xs font-semibold text-slate-500 mb-1">ห้องเรียน</label>
        <select id="adv-sel-class" class="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-300">
          <option value="">— กำลังโหลด —</option>
        </select>
      </div>
      <div class="flex items-end">
        <button onclick="advLoadAdvisors()"
          class="w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition">
          <i class="fa-solid fa-magnifying-glass"></i> โหลด
        </button>
      </div>
    </div>
  </div>

  <!-- รายชื่อครูประจำชั้น -->
  <div id="adv-result" class="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 hidden">
    <div class="flex items-center justify-between mb-4">
      <h2 id="adv-class-title" class="text-sm font-bold text-slate-700"></h2>
    </div>
    <div id="adv-list" class="space-y-2 mb-5"></div>

    <!-- เพิ่มครูใหม่ -->
    <div class="border-t border-slate-100 pt-4">
      <p class="text-xs font-semibold text-slate-500 mb-3">เพิ่มครูประจำชั้น</p>
      <div class="flex gap-3 flex-wrap">
        <select id="adv-new-teacher" class="flex-1 min-w-[160px] border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-300">
          <option value="">— เลือกครู —</option>
        </select>
        <select id="adv-new-role" class="border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-300">
          <option value="ครูที่ปรึกษา">ครูที่ปรึกษา</option>
          <option value="ครูที่ปรึกษารอง">ครูที่ปรึกษารอง</option>
        </select>
        <button onclick="advAddAdvisor()"
          class="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition">
          <i class="fa-solid fa-plus"></i> เพิ่ม
        </button>
      </div>
    </div>
  </div>

  <div id="adv-empty" class="text-center py-16 text-slate-400">
    <i class="fa-solid fa-chalkboard-user text-5xl mb-3 opacity-20"></i>
    <p>เลือกห้องเรียนเพื่อดูและจัดการครูประจำชั้น</p>
  </div>
</div>`;

  await advLoadClasses();
  await advLoadTeachers();
}

let _advTeachers = [];
let _advCurrentClassId = null;
let _advCurrentClassName = '';

window.advLoadClasses = async function () {
  try {
    const { data } = await supabaseAdmin.from('classrooms')
      .select('id,name,grade,level');
    const sorted = sortClassrooms(data);
    const sel = document.getElementById('adv-sel-class');
    if (!sel) return;
    sel.innerHTML = '<option value="">— เลือกห้อง —</option>';
    sorted.forEach(c => {
      const o = document.createElement('option');
      o.value = c.id; o.textContent = c.name;
      sel.appendChild(o);
    });
  } catch (e) { console.warn('advLoadClasses:', e.message); }
};

async function advLoadTeachers() {
  try {
    const { data } = await supabaseAdmin.from('teachers')
      .select('id,name').eq('is_active', true).order('name');
    _advTeachers = data || [];
    const sel = document.getElementById('adv-new-teacher');
    if (!sel) return;
    sel.innerHTML = '<option value="">— เลือกครู —</option>';
    _advTeachers.forEach(t => {
      const o = document.createElement('option');
      o.value = t.id; o.textContent = t.name;
      sel.appendChild(o);
    });
  } catch (e) { }
}

window.advLoadAdvisors = async function () {
  const sel = document.getElementById('adv-sel-class');
  const cid = sel?.value;
  const cname = sel?.selectedOptions[0]?.textContent || '';
  if (!cid) {
    Swal.fire({ icon: 'warning', title: 'กรุณาเลือกห้องเรียน', timer: 2000, showConfirmButton: false });
    return;
  }
  _advCurrentClassId = cid;
  _advCurrentClassName = cname;
  try {
    const { data } = await supabaseAdmin.from('classroom_advisors')
      .select('id,role,sort_order,teachers(id,name)')
      .eq('classroom_id', cid).order('sort_order');
    const list = document.getElementById('adv-list');
    const title = document.getElementById('adv-class-title');
    title.textContent = cname;
    list.innerHTML = '';
    if (!data?.length) {
      list.innerHTML = '<p class="text-center text-slate-400 text-sm py-4">ยังไม่มีครูประจำชั้น</p>';
    } else {
      data.forEach(a => {
        const div = document.createElement('div');
        div.style.cssText = 'display:flex;align-items:center;gap:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px 14px;';
        div.innerHTML = `
                <i class="fa-solid fa-user-tie" style="color:#06b6d4;font-size:15px;flex-shrink:0;"></i>
                <span style="flex:1;font-weight:600;font-size:13px;color:#1e293b;">${a.teachers?.name || ''}</span>
                <span style="font-size:11px;background:#e0f2fe;color:#0369a1;padding:3px 10px;border-radius:20px;font-weight:600;">${a.role}</span>
                <button onclick="advRemove(${a.id},this)" style="border:none;background:none;cursor:pointer;color:#ef4444;padding:4px 6px;border-radius:6px;" title="ลบ">
                    <i class="fa-solid fa-trash" style="font-size:13px;"></i>
                </button>`;
        list.appendChild(div);
      });
    }
    document.getElementById('adv-empty').classList.add('hidden');
    document.getElementById('adv-result').classList.remove('hidden');
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: e.message });
  }
};

window.advRemove = async function (id, btn) {
  const { isConfirmed: _cadv } = await Swal.fire({ icon: 'warning', title: 'ลบครูประจำชั้น?', showCancelButton: true, confirmButtonColor: '#dc2626', confirmButtonText: 'ลบ', cancelButtonText: 'ยกเลิก' }); if (!_cadv) return;
  try {
    const { error } = await supabaseAdmin.from('classroom_advisors').delete().eq('id', id);
    if (error) throw error;
    btn.closest('div').remove();
  } catch (e) { Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: e.message }); }
};

window.advAddAdvisor = async function () {
  const teachId = document.getElementById('adv-new-teacher')?.value;
  const role = document.getElementById('adv-new-role')?.value;
  if (!_advCurrentClassId || !teachId) {
    Swal.fire({ icon: 'warning', title: 'กรุณาเลือกครู', timer: 2000, showConfirmButton: false });
    return;
  }
  try {
    const { error } = await supabaseAdmin.from('classroom_advisors')
      .upsert({ classroom_id: parseInt(_advCurrentClassId), teacher_id: parseInt(teachId), role },
        { onConflict: 'classroom_id,teacher_id' });
    if (error) throw error;
    await advLoadAdvisors();
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: e.message });
  }
};


// ============================================================
// มอบหมายวิชาสอน — Subject Assignment (ระบบ ปพ.)
// ============================================================
// ─── Assign Section state ───
let _assignAllSubjects = [];
let _assignAllClassrooms = [];
let _assignCurYear = '';
let _assignCurSem = 1;

async function loadAssignSection() {
  setActivePawMenu('menu-teachers');
  document.getElementById('breadcrumb-text').textContent = 'ระบบ ปพ. › มอบหมายวิชาสอน';
  const main = document.getElementById('main-area');
  main.innerHTML = `<div class="h-full flex items-center justify-center">
    <i class="fa-solid fa-spinner fa-spin text-2xl text-indigo-400"></i></div>`;

  const [{ data: teachers }, { data: ss }, { data: subjects }, { data: classrooms }] = await Promise.all([
    supabaseAdmin.from('teachers').select('id,name,position,image').eq('is_active', true)
      .order('sort_order', { ascending: true, nullsFirst: false }).order('name'),
    supabaseAdmin.from('school_settings').select('current_year,current_semester').eq('id', 1).single(),
    supabaseAdmin.from('subjects').select('id,code,name,semester,group_name,level,grade').order('group_name').order('code'),
    supabaseAdmin.from('classrooms').select('id,name,grade,level'),
  ]);

  _assignCurYear = ss?.current_year || '';
  _assignCurSem  = ss?.current_semester || 1;
  _assignAllSubjects   = subjects || [];
  _assignAllClassrooms = sortClassrooms(classrooms);

  main.innerHTML = `
<div class="max-w-5xl mx-auto px-2 py-2 animate-fade-in-up">

  <!-- ══ Tab bar ══ -->
  <div class="flex gap-1 bg-slate-100 rounded-xl p-1 mb-4 w-fit">
    <button id="assign-tab-tt" onclick="switchAssignTab('tt')"
      class="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-sky-600 text-white shadow-sm transition">
      <i class="fa-solid fa-table-cells text-xs"></i> ตารางเรียน
    </button>
    <button id="assign-tab-assign" onclick="switchAssignTab('assign')"
      class="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-slate-500 hover:text-slate-700 transition">
      <i class="fa-solid fa-book-open-reader text-xs"></i> มอบหมายวิชา
    </button>
  </div>

  <!-- ══ แท็บ 1: ตั้งค่าตารางเรียน ══ -->
  <div id="assign-panel-tt">
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div class="lg:col-span-1 space-y-4">
        <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div class="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <div class="w-8 h-8 rounded-xl bg-sky-50 flex items-center justify-center"><i class="fa-solid fa-sliders text-sky-500 text-sm"></i></div>
            <p class="font-semibold text-slate-800 text-sm">การตั้งค่าพื้นฐาน</p>
          </div>
          <div class="p-4 space-y-3">
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1">เวลาเริ่มโรงเรียน</label>
              <input id="tt-start" type="time" value="07:30" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-sky-300 outline-none">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1">นาทีต่อคาบ (คาบปกติ)</label>
              <input id="tt-duration" type="number" min="20" max="120" value="50" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-sky-300 outline-none">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1">จำนวนคาบปกติต่อวัน</label>
              <input id="tt-periods" type="number" min="1" max="16" value="8" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-sky-300 outline-none">
            </div>
            <button onclick="ttAutoGenerate()" class="w-full mt-1 flex items-center justify-center gap-2 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-lg py-2 text-sm font-semibold transition">
              <i class="fa-solid fa-wand-magic-sparkles text-xs"></i> สร้างตารางอัตโนมัติ
            </button>
            <p class="text-[11px] text-slate-400 text-center">สร้างคาบตามการตั้งค่าด้านบน (จะล้างตารางเดิม)</p>
          </div>
        </div>
        <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div class="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <div class="w-8 h-8 rounded-xl bg-violet-50 flex items-center justify-center"><i class="fa-solid fa-eye text-violet-500 text-sm"></i></div>
            <p class="font-semibold text-slate-800 text-sm">ตัวอย่างหัวตาราง</p>
          </div>
          <div class="p-4"><div id="tt-preview"><p class="text-xs text-slate-400 text-center py-4">จะแสดงหลังโหลดข้อมูล</p></div></div>
        </div>
      </div>
      <div class="lg:col-span-2">
        <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center"><i class="fa-solid fa-list-ol text-indigo-500 text-sm"></i></div>
              <div>
                <p class="font-semibold text-slate-800 text-sm">รายการช่องเวลา</p>
                <p class="text-[11px] text-slate-400">ลากเพื่อเรียงลำดับ · คลิกเพื่อแก้ไข</p>
              </div>
            </div>
            <div class="flex gap-2">
              <button onclick="ttOpenAddPeriod()" class="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition shadow-sm">
                <i class="fa-solid fa-plus text-[10px]"></i> เพิ่มช่วงเวลา
              </button>
              <button onclick="ttSaveAll()" class="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition shadow-sm">
                <i class="fa-solid fa-floppy-disk text-[10px]"></i> บันทึกทั้งหมด
              </button>
            </div>
          </div>
          <div class="px-5 pt-3 flex flex-wrap gap-3">
            <span class="flex items-center gap-1.5 text-[11px] text-slate-500"><span class="w-3 h-3 rounded-sm bg-white border-2 border-slate-200 inline-block"></span> คาบเรียนปกติ</span>
            <span class="flex items-center gap-1.5 text-[11px] text-slate-500"><span class="w-3 h-3 rounded-sm bg-amber-100 border-2 border-amber-300 inline-block"></span> กิจกรรมพิเศษ / พัก</span>
            <span class="flex items-center gap-1.5 text-[11px] text-slate-400"><i class="fa-solid fa-grip-lines"></i> ลากเพื่อเรียงลำดับ</span>
          </div>
          <div id="tt-periods-list" class="p-4 space-y-2 min-h-[200px]">
            <p class="text-center py-8 text-slate-400 text-sm"><i class="fa-solid fa-spinner fa-spin mr-2"></i>กำลังโหลด...</p>
          </div>
        </div>
      </div>
    </div>
    <!-- ปุ่มข้ามไปแท็บมอบหมาย -->
    <div class="mt-4 flex justify-end">
      <button onclick="switchAssignTab('assign')"
        class="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow transition">
        ถัดไป: มอบหมายวิชา <i class="fa-solid fa-arrow-right text-xs"></i>
      </button>
    </div>
  </div>

  <!-- ══ แท็บ 2: มอบหมายวิชา ══ -->
  <div id="assign-panel-assign" class="hidden">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">

    <!-- ════ คอลัมน์ซ้าย: เลือกครู ════ -->
    <div class="space-y-4">
      <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <div class="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center">
            <i class="fa-solid fa-chalkboard-user text-indigo-500 text-sm"></i>
          </div>
          <div>
            <p class="font-semibold text-slate-800 text-sm">เลือกครูที่ต้องการมอบหมาย</p>
            <p class="text-[11px] text-slate-400">คลิกที่การ์ดครูเพื่อดูและแก้ไขวิชาที่สอน</p>
          </div>
        </div>
        <div class="p-4 grid grid-cols-1 gap-2" id="assign-teacher-grid">
          ${(teachers || []).map(t => `
          <button onclick="selectAssignTeacher(${t.id},'${(t.name || '').replace(/'/g, "\\'")}',this)"
            class="assign-teacher-btn flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition text-left w-full">
            <div class="w-9 h-9 rounded-full bg-indigo-100 overflow-hidden flex items-center justify-center flex-shrink-0">
              ${t.image
                ? `<img src="${t.image}" class="w-full h-full object-cover" onerror="this.style.display='none'">`
                : `<i class="fa-solid fa-user text-indigo-400 text-sm"></i>`}
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-slate-700 text-sm truncate">${t.name}</p>
              <p class="text-xs text-slate-400">${t.position || 'ครู'}</p>
            </div>
            <i class="fa-solid fa-chevron-right text-xs text-slate-300 flex-shrink-0"></i>
          </button>`).join('')}
        </div>
      </div>
    </div><!-- /col-left -->

    <!-- ════ คอลัมน์ขวา: แผงมอบหมาย ════ -->
    <div class="space-y-4" id="assign-right-col">

      <!-- สถานะเริ่มต้น: รอเลือกครู -->
      <div id="assign-empty-state" class="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div class="flex flex-col items-center justify-center py-16 text-slate-300">
          <i class="fa-solid fa-chalkboard-user text-4xl mb-3 opacity-30"></i>
          <p class="text-sm font-medium text-slate-400">เลือกครูจากรายการทางซ้าย</p>
          <p class="text-xs text-slate-300 mt-1">เพื่อดูและแก้ไขตารางสอน</p>
        </div>
      </div>

      <!-- แผงมอบหมาย (ซ่อนจนกว่าจะเลือกครู) -->
      <div id="assign-panel" class="hidden space-y-4">

        <!-- ชื่อครู + ตัวกรอง -->
        <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div class="px-5 py-4 border-b border-slate-100">
            <p class="font-bold text-slate-800" id="assign-teacher-name">—</p>
            <div class="flex gap-2 mt-3">
              <select id="assign-year" onchange="loadAssignList()"
                class="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white focus:ring-2 focus:ring-indigo-200 outline-none">
                ${[_assignCurYear, String(parseInt(_assignCurYear||'2568')-1)].filter(Boolean)
                  .map(y => `<option value="${y}" ${y === _assignCurYear ? 'selected' : ''}>${y}</option>`).join('')}
              </select>
              <select id="assign-sem" onchange="loadAssignList()"
                class="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white focus:ring-2 focus:ring-indigo-200 outline-none">
                <option value="1" ${_assignCurSem == 1 ? 'selected' : ''}>ภาค 1</option>
                <option value="2" ${_assignCurSem == 2 ? 'selected' : ''}>ภาค 2</option>
              </select>
            </div>
          </div>
        </div>

        <!-- ตารางสอน -->
        <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div class="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <div class="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center">
              <i class="fa-solid fa-calendar-week text-indigo-500 text-sm"></i>
            </div>
            <p class="font-semibold text-slate-800 text-sm">ตารางสอน</p>
          </div>
          <div class="p-4">
            <div class="bg-white rounded-2xl border border-slate-100 shadow-sm">
              <div class="overflow-x-auto p-4 rounded-2xl">
                <div id="timetable-container" class="min-w-[800px]">
                  <p class="text-sm text-slate-400 text-center py-8">เลือกครูเพื่อแสดงตาราง</p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div><!-- /assign-panel -->

    </div><!-- /col-right -->
    </div><!-- /grid -->
  </div><!-- /assign-panel-assign -->

</div>`;

  // sync _ttYear จาก _assignCurYear ก่อนโหลด timetable_periods
  _ttYear = _assignCurYear;
  await ttLoadPeriods();
}

// ── สลับแท็บ ────────────────────────────────────────────────────────
function switchAssignTab(tab) {
  const isTt = tab === 'tt';
  document.getElementById('assign-tab-tt').className     = isTt
    ? 'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-sky-600 text-white shadow-sm transition'
    : 'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-slate-500 hover:text-slate-700 transition';
  document.getElementById('assign-tab-assign').className = !isTt
    ? 'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white shadow-sm transition'
    : 'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-slate-500 hover:text-slate-700 transition';
  document.getElementById('assign-panel-tt').classList.toggle('hidden', !isTt);
  document.getElementById('assign-panel-assign').classList.toggle('hidden', isTt);
  // อัปเดต breadcrumb
  document.getElementById('breadcrumb-text').textContent = isTt
    ? 'ระบบ ปพ. › มอบหมายวิชาสอน › ตารางเรียน'
    : 'ระบบ ปพ. › มอบหมายวิชาสอน';
}

let assignTeacherId = null;

function selectAssignTeacher(id, name, btn) {
  assignTeacherId = id;
  document.querySelectorAll('.assign-teacher-btn').forEach(b => {
    b.classList.remove('border-indigo-500', 'bg-indigo-50', 'shadow-md');
    b.querySelector('i.fa-chevron-right')?.classList.remove('text-indigo-400');
  });
  btn.classList.add('border-indigo-500', 'bg-indigo-50', 'shadow-md');
  btn.querySelector('i.fa-chevron-right')?.classList.add('text-indigo-400');
  document.getElementById('assign-teacher-name').textContent = name;
  document.getElementById('assign-empty-state').classList.add('hidden');
  document.getElementById('assign-panel').classList.remove('hidden');
  loadAssignList();
}

// โหลดตารางสอนลง Grid — พร้อม timetable_periods
async function loadAssignList() {
  clearTimetableGrid();
  const year = document.getElementById('assign-year')?.value || _assignCurYear;
  const sem  = parseInt(document.getElementById('assign-sem')?.value || _assignCurSem);
  if (!assignTeacherId) return;

  // โหลดพร้อมกัน: ตารางสอนของครู + periods ที่ตั้งค่าไว้
  const [{ data: schedules, error }, { data: periods }] = await Promise.all([
    supabaseAdmin
      .from('teacher_schedules')
      .select('id, day_of_week, period, is_integrated, subject2_id, co_teacher_id, subjects!subject_id(id, code, name), classrooms!classroom_id(id, name), subject2:subjects!subject2_id(id, code, name), co_teacher:teachers!co_teacher_id(id, name)')
      .eq('teacher_id', assignTeacherId)
      .eq('academic_year', year)
      .eq('semester', sem),
    supabaseAdmin
      .from('timetable_periods')
      .select('slot_number, start_time, end_time, label, is_break, color, days_of_week')
      .eq('academic_year', year)
      .order('sort_order'),
  ]);

  if (error) {
    document.getElementById('timetable-container').innerHTML =
      `<p class="text-red-500 text-sm py-8 text-center">${error.message}</p>`;
    return;
  }

  renderTimetableGrid(schedules || [], periods || []);
}

function clearTimetableGrid() {
  const c = document.getElementById('timetable-container');
  if (c) c.innerHTML = '<p class="text-sm text-slate-400 text-center py-8"><i class="fa-solid fa-spinner fa-spin mr-2"></i>กำลังโหลดตารางสอน...</p>';
}

function renderTimetableGrid(schedules, periods) {
  const container = document.getElementById('timetable-container');
  if (!container) return;

  // ── Fallback 10 คาบถ้าไม่มี periods ──────────────────────────
  const usePeriods = periods && periods.length > 0;
  const rawCols = usePeriods ? periods : Array.from({ length: 10 }, (_, i) => ({
    slot_number: i + 1, label: null, is_break: false,
    color: null, start_time: null, end_time: null, days_of_week: [],
  }));

  // ── GROUP columns ตาม start_time ─────────────────────────────
  // กิจกรรมที่เวลาเดียวกัน (เช่น ชุมนุมวันพุธ / ลูกเสือวันพฤหัส) → แสดงเป็น 1 column
  const colGroups = [];   // [{ base, variants[] }]
  const timeIndex = {};   // start_time → index ใน colGroups
  rawCols.forEach(col => {
    const key = col.start_time || `slot_${col.slot_number}`;
    if (timeIndex[key] === undefined) {
      timeIndex[key] = colGroups.length;
      colGroups.push({ base: col, variants: [col] });
    } else {
      colGroups[timeIndex[key]].variants.push(col);
    }
  });

  const days = [
    { d: 1, name: 'จันทร์',   color: 'bg-yellow-50',  border: 'border-yellow-200'  },
    { d: 2, name: 'อังคาร',   color: 'bg-pink-50',    border: 'border-pink-200'    },
    { d: 3, name: 'พุธ',       color: 'bg-emerald-50', border: 'border-emerald-200' },
    { d: 4, name: 'พฤหัสบดี', color: 'bg-orange-50',  border: 'border-orange-200'  },
    { d: 5, name: 'ศุกร์',     color: 'bg-blue-50',    border: 'border-blue-200'    },
  ];

  let periodCounter = 0;

  // ── Header ───────────────────────────────────────────────────
  let html = `<div class="grid gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden text-sm w-full"
    style="grid-template-columns: 56px repeat(${colGroups.length}, minmax(0,1fr))">`;

  html += `<div class="bg-slate-100 text-slate-500 font-semibold p-2 flex items-center justify-center text-[10px]">วัน / คาบ</div>`;

  colGroups.forEach(({ base, variants }) => {
    const isBreak = base.is_break;
    if (!isBreak) periodCounter++;

    // ถ้ามีหลาย variant (เช่น ชุมนุม+ลูกเสือ) → ใช้สีและ label รวม
    const hasMultiBreak = variants.length > 1 && variants.every(v => v.is_break);
    const dotColor = base.color || (isBreak ? '#f59e0b' : '#6366f1');
    const bgHeader = isBreak ? 'bg-amber-50' : 'bg-slate-100';
    const label = hasMultiBreak
      ? variants.map(v => v.label || 'พัก').join('/')   // เช่น "ชุมนุม/ลูกเสือ"
      : (isBreak ? (base.label || 'พัก') : `${periodCounter}`);
    const timeStr = base.start_time ? base.start_time.slice(0, 5) : '';

    html += `<div class="p-1.5 flex flex-col items-center justify-center text-center ${bgHeader}"
      data-slot="${base.slot_number}"
      data-label="${isBreak ? label : ''}"
      data-time="${timeStr}"
      ${isBreak ? `style="border-top:2px solid ${dotColor}"` : ''}>
      <span class="font-bold text-[11px] leading-tight text-center" style="color:${dotColor}">${label}</span>
      ${timeStr ? `<span class="text-[9px] text-slate-400 mt-0.5">${timeStr}</span>` : ''}
    </div>`;
  });

  // ── Rows ─────────────────────────────────────────────────────
  // sMap: slot_number → schedule entry (รองรับ slot_numbers ทุกตัวในกลุ่ม)
  const sMap = {};
  schedules.forEach(s => { sMap[`${s.day_of_week}_${s.period}`] = s; });

  for (const day of days) {
    html += `<div class="p-2 font-bold text-[11px] flex items-center justify-center ${day.color} text-slate-700 ${day.border}">${day.name}</div>`;

    colGroups.forEach(({ base, variants }) => {
      // หา break variant ที่ตรงกับวันนี้ (ถ้ามี)
      const breakVariant = variants.find(v => {
        if (!v.is_break) return false;
        const dow = v.days_of_week;
        return !dow || dow.length === 0 || dow.includes(day.d);
      });

      // หา slot_number ที่ใช้ใน sMap (ใช้ slot_number ของ base หรือ non-break variant)
      const nonBreakSlot = variants.find(v => !v.is_break)?.slot_number ?? base.slot_number;
      const s = sMap[`${day.d}_${nonBreakSlot}`]
             || sMap[`${day.d}_${base.slot_number}`];

      const dotColor = breakVariant?.color || base.color || '#f59e0b';

      if (breakVariant) {
        // ── Break slot ล็อก ──────────────────────────────────
        html += `<div class="flex flex-col items-center justify-center p-1 min-h-[56px] text-center" style="background:${dotColor}14;border-top:2px solid ${dotColor}40">
          <span class="text-[9px] font-semibold leading-tight" style="color:${dotColor}cc">${breakVariant.label || 'พัก'}</span>
        </div>`;
      } else if (s) {
        // ── มีวิชา ────────────────────────────────────────────
        const isInt   = s.is_integrated && s.subject2;
        const code1   = s.subjects?.code  || '';
        const code2   = isInt ? (s.subject2?.code || '') : '';
        const coName  = isInt && s.co_teacher ? s.co_teacher.name.split(' ')[0] : '';
        html += `<button type="button"
            class="bg-white p-1 flex flex-col items-center justify-center text-center hover:bg-indigo-50/60 relative group w-full min-h-[56px] ${isInt ? 'ring-1 ring-violet-300 ring-inset' : ''}"
            onclick="openScheduleModal(${day.d}, ${nonBreakSlot}, '${s.id}', '${s.subjects?.id}', '${s.classrooms?.id}', ${!!s.is_integrated}, '${s.subject2_id || ''}', '${s.co_teacher_id || ''}')">
          ${isInt
            ? `<p class="font-bold text-[10px] text-violet-700 leading-tight">${code1}<span class="text-slate-300">+</span>${code2}</p>
               ${coName ? `<p class="text-[9px] text-violet-400">${coName}</p>` : ''}`
            : `<p class="font-bold text-[11px] text-indigo-700 leading-tight">${code1}</p>`
          }
          <p class="text-[10px] text-slate-500 mt-0.5">${s.classrooms?.name || ''}</p>
          <div class="absolute inset-0 ${isInt ? 'bg-violet-600/5' : 'bg-indigo-600/5'} flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <i class="fa-solid fa-pen ${isInt ? 'text-violet-500' : 'text-indigo-500'} text-[10px]"></i>
          </div>
        </button>`;
      } else {
        // ── ว่าง ──────────────────────────────────────────────
        html += `<button type="button"
            class="bg-white hover:bg-indigo-50/40 transition flex items-center justify-center p-2 min-h-[56px] group w-full"
            onclick="openScheduleModal(${day.d}, ${nonBreakSlot}, null)">
          <i class="fa-solid fa-plus text-slate-200 group-hover:text-indigo-400 group-hover:scale-125 transition-transform text-[10px]"></i>
        </button>`;
      }
    });
  }
  html += `</div>`;

  // ── สรุปชั่วโมงสอน ────────────────────────────────────────
  const subCount = {};
  schedules.forEach(s => {
    if (!s.subjects) return;
    const key = `${s.subjects.code} (${s.classrooms?.name || ''})`;
    subCount[key] = (subCount[key] || 0) + 1;
  });
  if (Object.keys(subCount).length > 0) {
    html += `<div class="mt-4 pt-4 border-t border-slate-100">
      <p class="text-[12px] font-semibold text-slate-600 mb-2">สรุปชั่วโมงสอน:</p>
      <div class="flex flex-wrap gap-2">
        ${Object.entries(subCount).map(([k, v]) =>
          `<span class="bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-1 rounded-md text-[11px] font-medium">${k} <b class="ml-1">${v} คาบ</b></span>`
        ).join('')}
      </div>
    </div>`;
  }

  if (!usePeriods) {
    html += `<div class="mt-3 flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 rounded-xl px-4 py-2.5 text-xs">
      <i class="fa-solid fa-triangle-exclamation flex-shrink-0"></i>
      ยังไม่ได้ตั้งค่าตารางเรียนสำหรับปีนี้ — แสดงผล 10 คาบ (ค่าเริ่มต้น)
      <button onclick="switchAssignTab('tt')" class="ml-auto underline font-semibold">ตั้งค่าเลย →</button>
    </div>`;
  }

  container.innerHTML = html;
}


function openScheduleModal(day, period, scheduleId = null, subjId = null, clsId = null) {
  const modal = document.getElementById('schedule-modal');
  const content = document.getElementById('schedule-modal-content');
  if (!modal || !content) return;
  // ยกเลิก pending close timeout (กันกรณีเปิดซ้ำขณะกำลังปิด)
  if (window._scheduleModalCloseTimer) {
    clearTimeout(window._scheduleModalCloseTimer);
    window._scheduleModalCloseTimer = null;
  }
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  modal.style.pointerEvents = '';
  // ต้อง requestAnimationFrame ก่อน remove scale/opacity เพื่อให้ transition ทำงาน
  requestAnimationFrame(() => {
    content.classList.remove('scale-95', 'opacity-0');
  });

  const dayNames = ['—', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์'];
  document.getElementById('modal-day-name').textContent = 'วัน' + dayNames[day];

  // แสดง label คาบที่ถูกต้อง จาก timetable_periods ถ้ามี
  const periodEl = document.getElementById('modal-period');
  const ttGrid   = document.querySelector('#timetable-container [data-slot="' + period + '"]');
  const periodLabel = (() => {
    // หา periods จาก DOM ที่ render ไว้แล้ว (data-slot + data-label)
    const headerCell = document.querySelector(`#timetable-container [data-slot="${period}"]`);
    if (headerCell) {
      const lbl   = headerCell.dataset.label || '';
      const time  = headerCell.dataset.time  || '';
      return lbl ? `${lbl}${time ? ' · ' + time : ''}` : (time || String(period));
    }
    return String(period);
  })();
  periodEl.textContent = periodLabel;
  document.getElementById('modal-day-val').value = day;
  document.getElementById('modal-period-val').value = period;
  document.getElementById('modal-schedule-id').value = scheduleId || '';

  // reset fields
  document.getElementById('modal-level').value = '';
  document.getElementById('modal-group').innerHTML = '<option value="">— เลือกชั้นก่อน —</option>';
  document.getElementById('modal-group').disabled = true;
  document.getElementById('modal-subj').innerHTML = '<option value="">— เลือกระดับชั้นก่อน —</option>';
  document.getElementById('modal-subj').disabled = true;
  document.getElementById('modal-class').innerHTML = '<option value="">— เลือกวิชาก่อน —</option>';
  document.getElementById('modal-class').disabled = true;
  // reset integrated
  document.getElementById('modal-integrated').checked = false;
  document.getElementById('modal-subj2-row').classList.add('hidden');
  document.getElementById('modal-coteacher-row').classList.add('hidden');
  document.getElementById('modal-subj2').innerHTML = '<option value="">— เลือกวิชาหลักก่อน —</option>';
  document.getElementById('modal-subj2').disabled = true;
  document.getElementById('modal-subj-label').textContent = 'รายวิชา';
  // โหลด co-teacher list เผื่อไว้
  _loadCoTeacherDropdown(assignTeacherId);

  if (scheduleId) {
    document.getElementById('btn-modal-delete').classList.remove('hidden');
    // Pre-fill subject1
    const s = _assignAllSubjects.find(x => String(x.id) === String(subjId));
    if (s) {
      const gradeVal = (s.level && s.grade) ? `${s.level}_${s.grade}` : '';
      document.getElementById('modal-level').value = gradeVal;
      onModalFilterChange(subjId, clsId);
    }
    // Pre-fill integrated data ถ้ามี (ส่งผ่าน arguments เพิ่มเติม)
    if (arguments[5]) { // isIntegrated
      document.getElementById('modal-integrated').checked = true;
      onModalIntegratedChange();
      if (arguments[6]) setTimeout(() => { document.getElementById('modal-subj2').value = arguments[6]; }, 100); // subj2Id
      if (arguments[7]) setTimeout(() => { document.getElementById('modal-coteacher').value = arguments[7]; }, 100); // coTeacherId
    }
  } else {
    document.getElementById('btn-modal-delete').classList.add('hidden');
  }
}

function closeScheduleModal() {
  const modal = document.getElementById('schedule-modal');
  const content = document.getElementById('schedule-modal-content');
  if (!modal || !content) return;
  content.classList.add('scale-95', 'opacity-0');
  // ปิด pointer-events ทันทีเพื่อไม่ให้ backdrop บล็อก click ระหว่าง animation 200ms
  modal.style.pointerEvents = 'none';
  window._scheduleModalCloseTimer = setTimeout(() => {
    modal.classList.remove('flex');
    modal.classList.add('hidden');
    modal.style.pointerEvents = '';
    window._scheduleModalCloseTimer = null;
  }, 200);
}

// Helper: parse "ประถม_1" → { level:"ประถม", grade:1 }  or null
function _parseGradeVal(val) {
  if (!val) return null;
  const parts = val.split('_');
  if (parts.length < 2) return null;
  return { level: parts[0], grade: parseInt(parts[1]) };
}

window.onModalFilterChange = function (preSelectSubj = null, preSelectCls = null) {
  const lvlVal = document.getElementById('modal-level').value;
  const parsed = _parseGradeVal(lvlVal);
  const subjSel = document.getElementById('modal-subj');
  const clsSel  = document.getElementById('modal-class');
  const grpSel  = document.getElementById('modal-group');

  // Reset downstream
  subjSel.disabled = true;
  clsSel.disabled  = true;
  subjSel.innerHTML = '<option value="">— เลือกระดับชั้นก่อน —</option>';
  clsSel.innerHTML  = '<option value="">— เลือกวิชาก่อน —</option>';

  if (!parsed) {
    grpSel.disabled = true;
    grpSel.innerHTML = '<option value="">— เลือกชั้นก่อน —</option>';
    return;
  }

  const { level, grade } = parsed;
  const term = document.getElementById('assign-sem')?.value || _assignCurSem;

  // Filter subjects for this exact level+grade
  const filtered = _assignAllSubjects.filter(s => {
    const isMatchLvl   = s.level === level && parseInt(s.grade) === grade;
    const isMatchSem   = s.semester === null || String(s.semester) === String(term);
    return isMatchLvl && isMatchSem;
  });

  // Populate กลุ่มสาระ dropdown
  const groups = [...new Set(filtered.map(s => s.group_name).filter(Boolean))].sort();
  grpSel.innerHTML = '<option value="">— ทุกกลุ่มสาระ —</option>';
  groups.forEach(g => {
    const opt = document.createElement('option');
    opt.value = g;
    opt.textContent = g;
    grpSel.appendChild(opt);
  });
  grpSel.disabled = groups.length === 0;

  // Populate subject dropdown (all groups initially)
  _populateSubjectDropdown(filtered, null, preSelectSubj);

  if (preSelectSubj && typeof preSelectSubj !== 'object') {
    subjSel.value = preSelectSubj;
    onModalSubjChange(preSelectCls);
  } else {
    clsSel.disabled = true;
    clsSel.innerHTML = '<option value="">— เลือกวิชาก่อน —</option>';
  }
}

// ── Fill subject dropdown from filtered list (optional group filter) ─────────
function _populateSubjectDropdown(subjects, filterGroup, preSelectSubj) {
  const subjSel = document.getElementById('modal-subj');
  subjSel.innerHTML = '<option value="">— เลือกวิชา —</option>';
  const list = filterGroup ? subjects.filter(s => s.group_name === filterGroup) : subjects;
  if (list.length === 0) {
    subjSel.disabled = true;
    return;
  }
  subjSel.disabled = false;
  // Group by group_name for optgroup
  const byGroup = {};
  list.forEach(s => {
    const g = s.group_name || 'อื่นๆ';
    if (!byGroup[g]) byGroup[g] = [];
    byGroup[g].push(s);
  });
  Object.entries(byGroup).sort((a, b) => a[0].localeCompare(b[0], 'th')).forEach(([grp, subs]) => {
    const og = document.createElement('optgroup');
    og.label = grp;
    subs.sort((a, b) => (a.code || '').localeCompare(b.code || '')).forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = `${s.code || ''} ${s.name || ''}`.trim();
      og.appendChild(opt);
    });
    subjSel.appendChild(og);
  });
}

// ── กลุ่มสาระ change → re-filter subjects ────────────────────────────────────
window.onModalGroupChange = function () {
  const lvlVal = document.getElementById('modal-level').value;
  const parsed = _parseGradeVal(lvlVal);
  if (!parsed) return;
  const { level, grade } = parsed;
  const term = document.getElementById('assign-sem')?.value || _assignCurSem;
  const filterGroup = document.getElementById('modal-group').value || null;
  const filtered = _assignAllSubjects.filter(s =>
    s.level === level && parseInt(s.grade) === grade &&
    (s.semester === null || String(s.semester) === String(term))
  );
  _populateSubjectDropdown(filtered, filterGroup, null);
  // Reset ห้องเรียน
  const clsSel = document.getElementById('modal-class');
  clsSel.disabled = true;
  clsSel.innerHTML = '<option value="">— เลือกวิชาก่อน —</option>';
}

window.onModalSubjChange = function (preSelectCls = null) {
  const subjId = document.getElementById('modal-subj').value;
  const clsSel = document.getElementById('modal-class');

  // ถ้าเป็น integrated mode ให้ update subject2 dropdown ด้วย
  if (document.getElementById('modal-integrated')?.checked) {
    _populateSubject2Dropdown();
  }

  if (!subjId) {
    clsSel.disabled = true;
    clsSel.innerHTML = '<option value="">— เลือกวิชาก่อน —</option>';
    return;
  }

  // Parse exact level+grade from modal-level
  const parsed = _parseGradeVal(document.getElementById('modal-level').value);
  clsSel.disabled = false;
  clsSel.innerHTML = '<option value="">— เลือกห้อง —</option>';

  _assignAllClassrooms.forEach(c => {
    // Filter classrooms by exact level+grade
    // classrooms.grade is relative (1-6 for ประถม, 1-3 for มัธยม) matching subjects.grade
    const matchLevel = !parsed || c.level === parsed.level;
    const matchGrade = !parsed || parseInt(c.grade) === parsed.grade;
    if (matchLevel && matchGrade) {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.name;
      clsSel.appendChild(opt);
    }
  });

  // If no options found → try level-only fallback (in case grade encoding differs)
  if (clsSel.options.length <= 1 && parsed) {
    _assignAllClassrooms.forEach(c => {
      if (c.level === parsed.level) {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = c.name;
        clsSel.appendChild(opt);
      }
    });
  }

  if (preSelectCls && typeof preSelectCls !== 'object') {
    clsSel.value = preSelectCls;
  }
}

// ── Toggle บูรณาการ ──────────────────────────────────────────────
window.onModalIntegratedChange = function() {
  const isInt = document.getElementById('modal-integrated').checked;
  const subj2Row = document.getElementById('modal-subj2-row');
  const ctRow    = document.getElementById('modal-coteacher-row');
  const lblSubj  = document.getElementById('modal-subj-label');
  subj2Row.classList.toggle('hidden', !isInt);
  ctRow.classList.toggle('hidden', !isInt);
  lblSubj.textContent = isInt ? 'รายวิชาที่ 1 (หลัก)' : 'รายวิชา';
  if (!isInt) {
    document.getElementById('modal-subj2').innerHTML = '<option value="">— เลือกวิชาหลักก่อน —</option>';
    document.getElementById('modal-subj2').disabled = true;
    document.getElementById('modal-coteacher').value = '';
  } else {
    _populateSubject2Dropdown();
  }
}

// ── Populate subject2 dropdown (เอาทุกวิชาที่ level+grade ตรง ยกเว้น subject1) ──
function _populateSubject2Dropdown() {
  const subj1Id = document.getElementById('modal-subj').value;
  const lvlVal  = document.getElementById('modal-level').value;
  const parsed  = _parseGradeVal(lvlVal);
  const sel     = document.getElementById('modal-subj2');
  sel.innerHTML = '<option value="">— เลือกวิชาที่ 2 —</option>';
  if (!parsed) { sel.disabled = true; return; }
  const { level, grade } = parsed;
  const term = document.getElementById('assign-sem')?.value || _assignCurSem;
  const list = _assignAllSubjects.filter(s =>
    s.level === level && parseInt(s.grade) === grade &&
    (s.semester === null || String(s.semester) === String(term)) &&
    String(s.id) !== String(subj1Id)
  );
  list.sort((a,b) => (a.code||'').localeCompare(b.code||'')).forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `${s.code||''} ${s.name||''}`.trim();
    sel.appendChild(opt);
  });
  sel.disabled = list.length === 0;
}

// ── โหลด co-teacher dropdown ──────────────────────────────────
async function _loadCoTeacherDropdown(excludeTeacherId) {
  const sel = document.getElementById('modal-coteacher');
  sel.innerHTML = '<option value="">— ไม่มีครูร่วม —</option>';
  const { data: teachers } = await supabaseAdmin.from('teachers')
    .select('id,name').eq('is_active', true).order('name');
  (teachers || []).filter(t => String(t.id) !== String(excludeTeacherId)).forEach(t => {
    const opt = document.createElement('option');
    opt.value = t.id;
    opt.textContent = t.name;
    sel.appendChild(opt);
  });
}

async function saveScheduleCell() {
  const sid = document.getElementById('modal-subj').value;
  const cid = document.getElementById('modal-class').value;
  if (!sid || !cid) {
    Swal.fire({ toast: true, title: 'กรุณาเลือกวิชาและห้อง', icon: 'warning', position: 'top-end', showConfirmButton: false, timer: 3000 });
    return;
  }

  const modalBtn = document.querySelector('#schedule-modal button:last-child');
  modalBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
  modalBtn.disabled = true;

  const day = document.getElementById('modal-day-val').value;
  const period = document.getElementById('modal-period-val').value;
  const year = document.getElementById('assign-year').value;
  const sem = document.getElementById('assign-sem').value;
  const schedId = document.getElementById('modal-schedule-id').value;

  const isIntegrated = document.getElementById('modal-integrated').checked;
  const sid2     = isIntegrated ? (document.getElementById('modal-subj2').value || null) : null;
  const coTeach  = isIntegrated ? (document.getElementById('modal-coteacher').value || null) : null;

  if (isIntegrated && !sid2) {
    Swal.fire({ toast: true, title: 'กรุณาเลือกรายวิชาที่ 2', icon: 'warning', position: 'top-end', showConfirmButton: false, timer: 3000 });
    modalBtn.innerHTML = '<i class="fa-solid fa-check"></i> บันทึก';
    modalBtn.disabled = false;
    return;
  }

  try {
    const scheduleData = {
      subject_id:    parseInt(sid),
      classroom_id:  parseInt(cid),
      is_integrated: isIntegrated,
      subject2_id:   sid2   ? parseInt(sid2)   : null,
      co_teacher_id: coTeach ? parseInt(coTeach) : null,
    };
    if (schedId) {
      await supabaseAdmin.from('teacher_schedules').update(scheduleData).eq('id', schedId);
    } else {
      await supabaseAdmin.from('teacher_schedules').insert({
        teacher_id: assignTeacherId, academic_year: year, semester: parseInt(sem),
        day_of_week: parseInt(day), period: parseInt(period),
        ...scheduleData
      });
    }
    closeScheduleModal();
    await loadAssignList();

    // Sync
    await syncTeacherSubjects(assignTeacherId, year, parseInt(sem));
    Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'บันทึกคาบเรียนแล้ว', showConfirmButton: false, timer: 2000 });
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: e.message });
  } finally {
    modalBtn.innerHTML = '<i class="fa-solid fa-check"></i> บันทึก';
    modalBtn.disabled = false;
  }
}

async function clearScheduleCell() {
  const schedId = document.getElementById('modal-schedule-id').value;
  const year = document.getElementById('assign-year').value;
  const sem = document.getElementById('assign-sem').value;
  if (!schedId) return;

  const { isConfirmed } = await Swal.fire({ text: 'ต้องการระเบิดคาบเรียนนี้ทิ้งใช่หรือไม่?', icon: 'warning', showCancelButton: true, confirmButtonText: 'ลบเลย', cancelButtonText: 'ยกเลิก', confirmButtonColor: '#dc2626' });
  if (!isConfirmed) return;

  try {
    closeScheduleModal();
    await supabaseAdmin.from('teacher_schedules').delete().eq('id', schedId);
    await loadAssignList();

    await syncTeacherSubjects(assignTeacherId, year, parseInt(sem));
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: e.message });
  }
}

// ระบบป้องกันของเก่าและซิงค์ข้อมูล (The Magic Core)
async function syncTeacherSubjects(tid, year, sem) {
  if (!tid || !year || !sem) return;

  // 1. ดึงตารางคาบสอน
  const { data: schedules } = await supabaseAdmin
    .from('teacher_schedules')
    .select('subject_id, classroom_id')
    .eq('teacher_id', tid)
    .eq('academic_year', year)
    .eq('semester', sem);

  const pairKeys = new Set();
  const requiredPairs = [];
  if (schedules) {
    schedules.forEach(s => {
      if (!s.subject_id || !s.classroom_id) return;
      const key = `${s.subject_id}_${s.classroom_id}`;
      if (!pairKeys.has(key)) {
        pairKeys.add(key);
        requiredPairs.push(s);
      }
    });
  }

  // 2. ดึงสิทธิ์ทั้งหมดที่มีในปัจจุบันของครูคนนี้
  const { data: existingTS } = await supabaseAdmin
    .from('teacher_subjects')
    .select('*')
    .eq('teacher_id', tid)
    .eq('academic_year', year)
    .eq('semester', sem);

  const existingMap = {};
  if (existingTS) existingTS.forEach(ts => existingMap[`${ts.subject_id}_${ts.classroom_id}`] = ts);

  // 3. เพิ่ม / โอนย้าย (toInsert)
  for (const p of requiredPairs) {
    const key = `${p.subject_id}_${p.classroom_id}`;
    if (!existingMap[key]) {
      // เช็คการสับเปลี่ยนครูกลางเทอม
      const { data: otherTs } = await supabaseAdmin.from('teacher_subjects').select('id, teacher_id')
        .eq('academic_year', year).eq('semester', sem)
        .eq('subject_id', p.subject_id).eq('classroom_id', p.classroom_id);

      if (otherTs && otherTs.length > 0) {
        await supabaseAdmin.from('teacher_subjects').update({ teacher_id: tid }).eq('id', otherTs[0].id);
        Swal.fire({ toast: true, title: 'โอนย้ายข้อมูลคะแนนเก่ามาให้ครูใหม่แล้ว', icon: 'info', timer: 4000, showConfirmButton: false, position: 'top-end' });
      } else {
        await supabaseAdmin.from('teacher_subjects').insert({
          teacher_id: tid, academic_year: year, semester: sem, subject_id: p.subject_id, classroom_id: p.classroom_id
        });
      }
    }
  }

  // 4. ลบ (toDelete) อย่างปลอดภัย
  const toCheckDelete = existingTS ? existingTS.filter(ts => !pairKeys.has(`${ts.subject_id}_${ts.classroom_id}`)) : [];
  for (let ts of toCheckDelete) {
    const { data: grades } = await supabaseAdmin.from('p5_grades').select('id').eq('teacher_subject_id', ts.id).limit(1);
    if (grades && grades.length > 0) {
      Swal.fire({
        title: 'ป้องกันการสูญหายของคะแนน!', text: `คุณลบตารางสอนวิชานี้ออกหมดแล้ว แต่ระบบตรวจพบว่ามีการกรอกเกรด ปพ.5 ของวิชานี้ทิ้งไว้ ระบบจึงรักษาข้อมูลไว้ให้ครับ`,
        icon: 'warning', toast: true, position: 'top-end', showConfirmButton: false, timer: 6500
      });
      continue;
    }
    await supabaseAdmin.from('teacher_subjects').delete().eq('id', ts.id);
  }
}

// ============================================================
// SCHOOL SETTINGS — ตั้งค่าระบบวิชาการ
// ============================================================
async function renderSchoolSettings() {
  setActivePawMenu('menu-settings-main');
  document.getElementById('breadcrumb-text').textContent = 'ระบบ ปพ. › ตั้งค่าระบบวิชาการ';
  const main = document.getElementById('main-area');

  // โหลดข้อมูล: settings + teacher_subjects พร้อมกัน
  const [{ data: s }, { data: ts }] = await Promise.all([
    supabaseAdmin.from('school_settings').select('*').eq('id', 1).single(),
    supabaseAdmin.from('teacher_subjects')
      .select('id, semester, academic_year, special_unlock, unlocked_at, teachers!teacher_id(name), subjects(name, code), classrooms(name, grade)')
      .eq('academic_year', s?.current_year || '')
      .order('semester')
  ]);

  const lockColor = s.is_grading_open ? 'emerald' : 'red';
  const lockLabel = s.is_grading_open ? 'เปิดอยู่' : 'ปิดอยู่';
  const lockIcon = s.is_grading_open ? 'lock-open' : 'lock';
  const lockToggleLabel = s.is_grading_open ? 'ปิดการกรอกเกรด' : 'เปิดการกรอกเกรด';
  const lockToggleColor = s.is_grading_open ? 'red' : 'emerald';

  const tsRows = (ts || [])
    .sort((a, b) => parseInt(a.classrooms?.grade || 0) - parseInt(b.classrooms?.grade || 0))
    .map(t => {
      const unlocked = t.special_unlock;
      const unlockedAt = t.unlocked_at ? new Date(t.unlocked_at).toLocaleString('th-TH') : '—';
      return `
            <tr class="border-b border-slate-100 hover:bg-slate-50/50 transition">
                <td class="px-4 py-3 text-sm text-slate-700 font-medium">${t.teachers?.name || '—'}</td>
                <td class="px-4 py-3 text-sm text-slate-600">${t.subjects?.code || ''} ${t.subjects?.name || '—'}</td>
                <td class="px-4 py-3 text-sm text-slate-600">${t.classrooms?.name || '—'}</td>
                <td class="px-4 py-3 text-center text-xs font-semibold">${t.semester}</td>
                <td class="px-4 py-3 text-center">
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold
                        ${unlocked ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-slate-100 text-slate-500'}">
                        <i class="fa-solid fa-${unlocked ? 'unlock' : 'lock'} text-[10px]"></i>
                        ${unlocked ? 'ปลดล็อค' : 'ล็อค'}
                    </span>
                </td>
                <td class="px-4 py-3 text-center text-xs text-slate-400">${unlockedAt}</td>
                <td class="px-4 py-3 text-center">
                    <button onclick="toggleSpecialUnlock(${t.id}, ${!unlocked})"
                        class="px-3 py-1.5 rounded-lg text-xs font-semibold transition
                            ${unlocked
          ? 'bg-slate-100 hover:bg-slate-200 text-slate-600'
          : 'bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200'}">
                        <i class="fa-solid fa-${unlocked ? 'lock' : 'unlock'} mr-1"></i>
                        ${unlocked ? 'ล็อคคืน' : 'ปลดล็อค'}
                    </button>
                </td>
            </tr>`;
    }).join('');

  main.innerHTML = `
        <div class="max-w-4xl mx-auto px-6 py-6 space-y-6">

            <!-- ── การ์ด 1: สถานะระบบ ─────────────────────────── -->
            <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-xl bg-${lockColor}-50 flex items-center justify-center">
                            <i class="fa-solid fa-${lockIcon} text-${lockColor}-500"></i>
                        </div>
                        <div>
                            <p class="font-semibold text-slate-800 text-sm">สถานะการกรอกเกรด</p>
                            <p class="text-xs text-slate-400">ส่งผลต่อครูทุกคนในโรงเรียนทันที</p>
                        </div>
                    </div>
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold
                        bg-${lockColor}-50 text-${lockColor}-700 border border-${lockColor}-200">
                        <i class="fa-solid fa-${lockIcon} text-xs"></i> ${lockLabel}
                    </span>
                </div>
                <div class="px-6 py-4 flex items-center justify-between">
                    <p class="text-sm text-slate-500">
                        ${s.is_grading_open
      ? 'ครูสามารถกรอกและแก้ไขคะแนนได้ตามปกติ'
      : 'ครูทุกคนอยู่ในโหมดอ่านอย่างเดียว — ปลดล็อคเฉพาะวิชาได้ในตารางด้านล่าง'}
                    </p>
                    <button onclick="toggleGlobalLock(${s.is_grading_open})"
                        class="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition shadow-sm
                            bg-${lockToggleColor}-500 hover:bg-${lockToggleColor}-600 text-white">
                        <i class="fa-solid fa-${s.is_grading_open ? 'lock' : 'lock-open'}"></i>
                        ${lockToggleLabel}
                    </button>
                </div>
            </div>

            <!-- ── การ์ด 2: ปีการศึกษาและภาคเรียน ──────────────── -->
            <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div class="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                    <div class="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center">
                        <i class="fa-solid fa-calendar-days text-indigo-500"></i>
                    </div>
                    <div>
                        <p class="font-semibold text-slate-800 text-sm">ปีการศึกษาและภาคเรียนปัจจุบัน</p>
                        <p class="text-xs text-slate-400">ใช้เป็น default ในทุกหน้าของระบบ</p>
                    </div>
                </div>
                <div class="px-6 py-5 flex flex-wrap gap-4 items-end">
                    <div>
                        <label class="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">ปีการศึกษา</label>
                        <input id="ss-year" type="text" value="${s.current_year || ''}"
                            class="border border-slate-200 rounded-xl px-3 py-2 text-sm w-28 focus:ring-2 focus:ring-indigo-300 outline-none"
                            placeholder="เช่น 2568">
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">ภาคเรียน</label>
                        <select id="ss-semester"
                            class="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-300 outline-none">
                            <option value="1" ${s.current_semester === 1 ? 'selected' : ''}>ภาคเรียนที่ 1</option>
                            <option value="2" ${s.current_semester === 2 ? 'selected' : ''}>ภาคเรียนที่ 2</option>
                        </select>
                    </div>
                    <button onclick="saveYearSemester()"
                        class="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition shadow-sm">
                        <i class="fa-solid fa-floppy-disk"></i> บันทึก
                    </button>
                </div>
            </div>

            <!-- ── การ์ด 3: โครงคะแนน ──────────────────────────── -->
            <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div class="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                    <div class="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center">
                        <i class="fa-solid fa-sliders text-violet-500"></i>
                    </div>
                    <div>
                        <p class="font-semibold text-slate-800 text-sm">โครงคะแนน (ต่อภาคเรียน)</p>
                        <p class="text-xs text-slate-400">ประถม: รวม 2 ภาค = 100 ต่อปี · มัธยม: แต่ละภาค = 100</p>
                    </div>
                </div>
                <div class="px-6 py-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div class="space-y-3">
                        <p class="text-xs font-bold text-sky-600 uppercase tracking-wider flex items-center gap-1.5">
                            <i class="fa-solid fa-child"></i> ระดับประถม (รวม ${+s.pri_score_assignment + +s.pri_score_midterm + +s.pri_score_final} ต่อภาค)
                        </p>
                        ${scoreInputRow('pri_score_assignment', 'คะแนนเก็บ', s.pri_score_assignment, 'green')}
                        ${scoreInputRow('pri_score_midterm', 'คะแนนกลางภาค', s.pri_score_midterm, 'blue')}
                        ${scoreInputRow('pri_score_final', 'คะแนนปลายภาค', s.pri_score_final, 'amber')}
                        <div class="flex justify-between items-center pt-1 border-t border-slate-100">
                            <span class="text-xs text-slate-400">รวมต่อภาค</span>
                            <span id="pri-total" class="text-sm font-bold text-indigo-700">${+s.pri_score_assignment + +s.pri_score_midterm + +s.pri_score_final}</span>
                        </div>
                    </div>
                    <div class="space-y-3">
                        <p class="text-xs font-bold text-violet-600 uppercase tracking-wider flex items-center gap-1.5">
                            <i class="fa-solid fa-user-graduate"></i> ระดับมัธยม (รวม ${+s.sec_score_assignment + +s.sec_score_midterm + +s.sec_score_final} ต่อภาค)
                        </p>
                        ${scoreInputRow('sec_score_assignment', 'คะแนนเก็บ', s.sec_score_assignment, 'green')}
                        ${scoreInputRow('sec_score_midterm', 'คะแนนกลางภาค', s.sec_score_midterm, 'blue')}
                        ${scoreInputRow('sec_score_final', 'คะแนนปลายภาค', s.sec_score_final, 'amber')}
                        <div class="flex justify-between items-center pt-1 border-t border-slate-100">
                            <span class="text-xs text-slate-400">รวมต่อภาค</span>
                            <span id="sec-total" class="text-sm font-bold text-indigo-700">${+s.sec_score_assignment + +s.sec_score_midterm + +s.sec_score_final}</span>
                        </div>
                    </div>
                </div>
                <div class="px-6 pb-5 flex gap-3">
                    <button onclick="saveScoreStructure()"
                        class="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-violet-600 hover:bg-violet-700 text-white transition shadow-sm">
                        <i class="fa-solid fa-floppy-disk"></i> บันทึกโครงคะแนน
                    </button>
                    <p class="text-xs text-slate-400 self-center">
                        <i class="fa-solid fa-triangle-exclamation text-amber-400 mr-1"></i>
                        การเปลี่ยนแปลงมีผลกับทุกวิชาทันที
                    </p>
                </div>
            </div>

            <!-- ── การ์ด 4: ปลดล็อคเฉพาะวิชา ──────────────────── -->
            <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div class="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                    <div class="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
                        <i class="fa-solid fa-key text-amber-500"></i>
                    </div>
                    <div>
                        <p class="font-semibold text-slate-800 text-sm">ปลดล็อคเฉพาะวิชา (Special Unlock)</p>
                        <p class="text-xs text-slate-400">ใช้เมื่อปิดระบบแล้วแต่ต้องการให้ครูบางวิชาแก้ไขได้</p>
                    </div>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-sm">
                        <thead>
                            <tr class="border-b border-slate-100 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                <th class="px-4 py-3 text-left">ครู</th>
                                <th class="px-4 py-3 text-left">วิชา</th>
                                <th class="px-4 py-3 text-left">ห้อง</th>
                                <th class="px-4 py-3 text-center">เทอม</th>
                                <th class="px-4 py-3 text-center">สถานะ</th>
                                <th class="px-4 py-3 text-center">ปลดเมื่อ</th>
                                <th class="px-4 py-3 text-center">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${tsRows || `<tr><td colspan="7" class="px-4 py-8 text-center text-slate-400 text-sm">ไม่พบรายวิชาในปีการศึกษาปัจจุบัน</td></tr>`}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>`;

  // live total update
  ['pri', 'sec'].forEach(level => {
    ['assignment', 'midterm', 'final'].forEach(k => {
      document.getElementById(`${level}_score_${k}`)
        ?.addEventListener('input', () => updateScoreTotal(level));
    });
  });
}

function scoreInputRow(id, label, value, color) {
  return `
        <div class="flex items-center justify-between">
            <label class="text-xs text-slate-500 font-medium">${label}</label>
            <input id="${id}" type="number" value="${value}" min="0" max="100"
                class="w-20 text-center border border-slate-200 rounded-lg px-2 py-1.5 text-sm font-semibold
                    focus:ring-2 focus:ring-${color}-300 outline-none text-${color}-700 bg-${color}-50 border-${color}-200">
        </div>`;
}

function updateScoreTotal(level) {
  const a = +document.getElementById(`${level}_score_assignment`)?.value || 0;
  const m = +document.getElementById(`${level}_score_midterm`)?.value || 0;
  const f = +document.getElementById(`${level}_score_final`)?.value || 0;
  const total = a + m + f;
  const el = document.getElementById(`${level}-total`);
  if (el) {
    el.textContent = total;
    el.className = `text-sm font-bold ${total === 50 || total === 100 ? 'text-emerald-600' : 'text-red-500'}`;
  }
}



async function saveYearSemester() {
  const year = document.getElementById('ss-year').value.trim();
  const sem = parseInt(document.getElementById('ss-semester').value);
  if (!year) { Swal.fire({ icon: 'warning', title: 'กรุณากรอกปีการศึกษา' }); return; }

  // ดึงค่าปัจจุบันเพื่อเช็คว่าเปลี่ยนภาคเรียนย้อนกลับหรือไม่
  const { data: cur } = await supabaseAdmin.from('school_settings').select('current_year, current_semester, sem1_closed, sem2_closed').eq('id', 1).single();

  const updatePayload = { current_year: year, current_semester: sem };

  // ย้อนจากเทอม 2 กลับเทอม 1 (ปีเดียวกัน) → เปิด sem1 ใหม่ + reset sem2
  if (cur && year === cur.current_year && sem === 1 && cur.current_semester === 2) {
    const { isConfirmed } = await Swal.fire({
      icon: 'question',
      title: 'ย้อนกลับเป็นภาคเรียนที่ 1?',
      text: 'ระบบจะเปิดภาคเรียนที่ 1 ใหม่ และรีเซ็ตสถานะปิดภาคเรียนทั้งหมด',
      showCancelButton: true, confirmButtonText: 'ย้อนกลับ', cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#f59e0b',
    });
    if (!isConfirmed) return;
    updatePayload.sem1_closed = false;
    updatePayload.sem2_closed = false;
    updatePayload.is_grading_open = true;
  }

  const { error } = await supabaseAdmin
    .from('school_settings')
    .update(updatePayload)
    .eq('id', 1);

  if (error) {
    Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message });
  } else {
    Swal.fire({ icon: 'success', title: 'บันทึกแล้ว', timer: 1500, showConfirmButton: false });
    refreshYearBadge();
    await loadSettingsSection();
  }
}

async function saveScoreStructure() {
  const payload = {
    pri_score_assignment: +document.getElementById('pri_score_assignment').value || 0,
    pri_score_midterm: +document.getElementById('pri_score_midterm').value || 0,
    pri_score_final: +document.getElementById('pri_score_final').value || 0,
    sec_score_assignment: +document.getElementById('sec_score_assignment').value || 0,
    sec_score_midterm: +document.getElementById('sec_score_midterm').value || 0,
    sec_score_final: +document.getElementById('sec_score_final').value || 0,
  };
  const priTotal = payload.pri_score_assignment + payload.pri_score_midterm + payload.pri_score_final;
  const secTotal = payload.sec_score_assignment + payload.sec_score_midterm + payload.sec_score_final;

  if (priTotal !== 50) {
    Swal.fire({ icon: 'warning', title: 'โครงคะแนนประถมไม่ถูกต้อง', text: `ต้องรวม = 50 ต่อภาค (ตอนนี้ = ${priTotal})` });
    return;
  }
  if (secTotal !== 100) {
    Swal.fire({ icon: 'warning', title: 'โครงคะแนนมัธยมไม่ถูกต้อง', text: `ต้องรวม = 100 ต่อภาค (ตอนนี้ = ${secTotal})` });
    return;
  }

  const { error } = await supabaseAdmin.from('school_settings').update(payload).eq('id', 1);
  if (error) {
    Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message });
  } else {
    Swal.fire({ icon: 'success', title: 'บันทึกโครงคะแนนแล้ว', timer: 1500, showConfirmButton: false });
    await loadSettingsSection();
  }
}

// placeholder for future sections
async function loadClassroomSection() {
  setActivePawMenu('menu-classrooms');
  const { data: ss } = await supabaseAdmin.from('school_settings').select('current_year').eq('id', 1).single();
  const yr = ss?.current_year || '';
  document.getElementById('breadcrumb-text').textContent = `ห้องเรียน & วิชา${yr ? ' — ปี ' + yr : ''}`;
  const main = document.getElementById('main-area');
  main.innerHTML = `
<div class="animate-fade-in-up">
  <div class="mb-1">
    <h1 class="text-xl font-bold text-slate-800">ห้องเรียน & วิชา</h1>
    <p class="text-sm text-slate-400 mt-1">จัดการห้องเรียนและรายวิชาทั้งหมดในปีการศึกษา ${yr}</p>
  </div>

  <!-- Tabs -->
  <div class="flex gap-0 border-b border-slate-200 mt-4 mb-4">
    <button id="tab-cls" onclick="switchClsTab('cls')"
      class="px-5 py-3 text-sm font-semibold border-b-2 border-indigo-500 text-indigo-600 transition">
      <i class="fa-solid fa-school mr-1.5"></i> ห้องเรียน
    </button>
    <button id="tab-subj" onclick="switchClsTab('subj')"
      class="px-5 py-3 text-sm font-semibold border-b-2 border-transparent text-slate-400 hover:text-slate-600 transition">
      <i class="fa-solid fa-book mr-1.5"></i> รายวิชา
    </button>
  </div>

  <!-- Tab: ห้องเรียน -->
  <div id="panel-cls">
    <div class="flex items-center justify-between mb-4 gap-3">
      <div class="flex-1 relative">
        <i class="fa-solid fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 text-xs"></i>
        <input id="cls-search" type="text" placeholder="ค้นหาห้องเรียน..." oninput="filterClsList()"
          autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"
          class="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-300 bg-white">
      </div>
      <button onclick="openAddClassroom()" class="flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition flex-shrink-0 shadow-sm">
        <i class="fa-solid fa-plus text-xs"></i> เพิ่มห้อง
      </button>
    </div>
    <div id="cls-loading" class="text-center py-12 text-slate-400"><i class="fa-solid fa-spinner fa-spin"></i></div>
    <div id="cls-list" class="hidden"></div>
  </div>

  <!-- Tab: วิชา -->
  <div id="panel-subj" class="hidden">
    <div class="flex items-center justify-between mb-3 gap-3">
      <div class="flex-1 relative">
        <i class="fa-solid fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 text-xs"></i>
        <input id="subj-search" type="text" placeholder="ค้นหาวิชา (รหัส ชื่อ ระดับชั้น)..." oninput="filterSubjList()"
          class="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white">
      </div>
      <select id="subj-level-filter" onchange="filterSubjList()"
        class="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white">
        <option value="">ทุกระดับชั้น</option>
        <option value="ประถม-1">ป.1</option><option value="ประถม-2">ป.2</option><option value="ประถม-3">ป.3</option>
        <option value="ประถม-4">ป.4</option><option value="ประถม-5">ป.5</option><option value="ประถม-6">ป.6</option>
        <option value="มัธยม-1">ม.1</option><option value="มัธยม-2">ม.2</option><option value="มัธยม-3">ม.3</option>
      </select>
      <button onclick="openAddSubject()" class="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition flex-shrink-0">
        <i class="fa-solid fa-plus text-xs"></i> เพิ่มวิชา
      </button>
    </div>
    <div id="subj-loading" class="text-center py-12 text-slate-400"><i class="fa-solid fa-spinner fa-spin"></i></div>
    <div id="subj-list" class="hidden"></div>
  </div>

</div>

<!-- Modal วิชา -->
<div id="subj-modal" class="fixed inset-0 bg-slate-900/60 hidden z-50 flex items-center justify-center backdrop-blur-sm p-4">
  <div class="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
    <div class="flex justify-between items-center px-6 py-4 border-b bg-slate-50">
      <h3 id="subj-modal-title" class="font-bold text-slate-800 flex items-center gap-2">
        <i class="fa-solid fa-book text-violet-500"></i> เพิ่มวิชา
      </h3>
      <button onclick="document.getElementById('subj-modal').classList.add('hidden')" class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-500 flex items-center justify-center transition">
        <i class="fa-solid fa-times text-sm"></i>
      </button>
    </div>
    <div class="px-6 py-5 space-y-4">
      <input type="hidden" id="subj-id">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">รหัสวิชา *</label>
          <input id="subj-code" type="text" placeholder="ท15101" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">ชื่อวิชา *</label>
          <input id="subj-name" type="text" placeholder="ภาษาไทย 9" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
        </div>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">หน่วยกิต</label>
          <input id="subj-credits" type="number" step="0.5" min="0" placeholder="1.0" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">คาบ/สัปดาห์</label>
          <input id="subj-hours" type="number" min="0" placeholder="5" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
        </div>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">ระดับชั้น *</label>
          <select id="subj-level" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
            <option value="">— เลือกระดับชั้น —</option>
            <option value="ประถม-1">ประถมศึกษาปีที่ 1 (ป.1)</option>
            <option value="ประถม-2">ประถมศึกษาปีที่ 2 (ป.2)</option>
            <option value="ประถม-3">ประถมศึกษาปีที่ 3 (ป.3)</option>
            <option value="ประถม-4">ประถมศึกษาปีที่ 4 (ป.4)</option>
            <option value="ประถม-5">ประถมศึกษาปีที่ 5 (ป.5)</option>
            <option value="ประถม-6">ประถมศึกษาปีที่ 6 (ป.6)</option>
            <option value="มัธยม-1">มัธยมศึกษาปีที่ 1 (ม.1)</option>
            <option value="มัธยม-2">มัธยมศึกษาปีที่ 2 (ม.2)</option>
            <option value="มัธยม-3">มัธยมศึกษาปีที่ 3 (ม.3)</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">ประเภทรายวิชา</label>
          <select id="subj-type" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
            <option value="พื้นฐาน">พื้นฐาน</option>
            <option value="เพิ่มเติม">เพิ่มเติม</option>
          </select>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">กลุ่มสาระ</label>
          <select id="subj-group" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
            <option value="">— ไม่ระบุ —</option>
            <option value="ภาษาไทย">ภาษาไทย</option>
            <option value="คณิตศาสตร์">คณิตศาสตร์</option>
            <option value="วิทยาศาสตร์">วิทยาศาสตร์</option>
            <option value="สังคมศึกษา">สังคมศึกษา</option>
            <option value="สุขศึกษาและพลศึกษา">สุขศึกษาและพลศึกษา</option>
            <option value="ศิลปะ">ศิลปะ</option>
            <option value="การงานอาชีพ">การงานอาชีพ</option>
            <option value="ภาษาต่างประเทศ">ภาษาต่างประเทศ</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">ภาคเรียนที่สอน</label>
          <select id="subj-semester" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
            <option value="">ทั้งปีการศึกษา (ไม่ระบุ)</option>
            <option value="1">ภาคเรียนที่ 1 เท่านั้น</option>
            <option value="2">ภาคเรียนที่ 2 เท่านั้น</option>
          </select>
        </div>
      </div>
      <!-- toggle: ออก ปพ.5 หรือไม่ -->
      <label class="flex items-center gap-3 cursor-pointer select-none py-2.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition">
        <div class="relative flex-shrink-0">
          <input type="checkbox" id="subj-show-transcript" checked class="sr-only peer">
          <div class="w-10 h-5 bg-slate-200 peer-checked:bg-violet-500 rounded-full transition-colors"></div>
          <div class="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5"></div>
        </div>
        <div>
          <p class="text-sm font-semibold text-slate-700">แสดงในปพ.5 / ตัดเกรด</p>
          <p class="text-[11px] text-slate-400">ปิด = วิชาเสริม ไม่ออกปพ.5 ไม่ตัดเกรด</p>
        </div>
      </label>
    </div>
    <div class="px-6 py-4 border-t flex justify-between">
      <button id="subj-delete-btn" onclick="deleteSubject()" class="hidden text-red-500 hover:text-red-700 text-sm font-semibold px-4 py-2 hover:bg-red-50 rounded-lg transition">
        <i class="fa-solid fa-trash mr-1"></i> ลบ
      </button>
      <div class="flex gap-2 ml-auto">
        <button onclick="document.getElementById('subj-modal').classList.add('hidden')" class="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition">ยกเลิก</button>
        <button onclick="saveSubject()" class="px-5 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-semibold shadow transition">
          <i class="fa-solid fa-floppy-disk mr-1"></i> บันทึก
        </button>
      </div>
    </div>
  </div>
</div>`;
  await Promise.all([fetchClassrooms(), fetchSubjects()]);
}

// ── Tab switching ──
function switchClsTab(tab) {
  document.getElementById('panel-cls').classList.toggle('hidden', tab !== 'cls');
  document.getElementById('panel-subj').classList.toggle('hidden', tab !== 'subj');
  const tabCls = document.getElementById('tab-cls');
  const tabSubj = document.getElementById('tab-subj');
  if (tab === 'cls') {
    tabCls.className = 'px-5 py-3 text-sm font-semibold border-b-2 border-indigo-500 text-indigo-600 transition';
    tabSubj.className = 'px-5 py-3 text-sm font-semibold border-b-2 border-transparent text-slate-400 hover:text-slate-600 transition';
  } else {
    tabSubj.className = 'px-5 py-3 text-sm font-semibold border-b-2 border-indigo-500 text-indigo-600 transition';
    tabCls.className = 'px-5 py-3 text-sm font-semibold border-b-2 border-transparent text-slate-400 hover:text-slate-600 transition';
  }
}

function filterClsList() {
  const q = (document.getElementById('cls-search')?.value || '').toLowerCase();
  document.querySelectorAll('#cls-list .cls-group').forEach(grp => {
    let hasVisible = false;
    grp.querySelectorAll('.cls-item').forEach(btn => {
      const match = !q || btn.textContent.toLowerCase().includes(q);
      btn.style.display = match ? '' : 'none';
      if (match) hasVisible = true;
    });
    grp.style.display = hasVisible ? '' : 'none';
  });
}

let _allSubjData = [];
function filterSubjList() {
  const q = (document.getElementById('subj-search')?.value || '').toLowerCase();
  const lvlFilter = document.getElementById('subj-level-filter')?.value || '';
  document.querySelectorAll('#subj-list .subj-item').forEach(el => {
    const matchQ = !q || el.textContent.toLowerCase().includes(q);
    const matchLvl = !lvlFilter || el.dataset.level === lvlFilter;
    el.style.display = (matchQ && matchLvl) ? '' : 'none';
  });
  // Show/hide group headers based on visible items
  document.querySelectorAll('#subj-list .subj-group').forEach(grp => {
    const items = grp.querySelectorAll('.subj-item');
    const visible = [...items].some(el => el.style.display !== 'none');
    grp.style.display = visible ? '' : 'none';
  });
}

async function fetchClassrooms() {
  const { data: ss } = await supabaseAdmin.from('school_settings').select('current_year').eq('id', 1).single();
  const curYear = ss?.current_year || '';
  // classrooms เป็นข้อมูลถาวร ไม่ filter ตามปี
  const { data: rawData } = await pawDb.from('classrooms').select('*');
  const data = sortClassrooms(rawData);
  const el = document.getElementById('cls-list');
  document.getElementById('cls-loading').classList.add('hidden');
  el.classList.remove('hidden');

  if (!data?.length) {
    el.innerHTML = '<p class="text-center text-slate-400 py-10 text-sm">ยังไม่มีห้องเรียน — กด "+ เพิ่มห้อง" เพื่อเริ่มต้น</p>';
    return;
  }

  // จัดกลุ่มตาม level+grade
  const groups = {};
  data.forEach(c => {
    const key = `${c.level}_${c.grade}`;
    if (!groups[key]) groups[key] = { level: c.level, grade: c.grade, rooms: [] };
    groups[key].rooms.push(c);
  });

  const levelOrder = ['ประถม_1','ประถม_2','ประถม_3','ประถม_4','ประถม_5','ประถม_6',
                      'มัธยม_1','มัธยม_2','มัธยม_3','อนุบาล_1','อนุบาล_2','อนุบาล_3'];
  const sortedKeys = Object.keys(groups).sort((a, b) => {
    const ai = levelOrder.indexOf(a); const bi = levelOrder.indexOf(b);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  const levelLabel = (level, grade) => {
    if (level === 'ประถม') return `ประถมศึกษาปีที่ ${grade}`;
    if (level === 'มัธยม') return `มัธยมศึกษาปีที่ ${grade}`;
    if (level === 'อนุบาล') return `อนุบาลปีที่ ${grade}`;
    return `${level} ${grade}`;
  };

  const badgeStyle = (level) => {
    if (level === 'ประถม') return 'border-blue-200 bg-white text-blue-700 hover:bg-blue-50 hover:border-blue-400';
    if (level === 'มัธยม') return 'border-purple-200 bg-white text-purple-700 hover:bg-purple-50 hover:border-purple-400';
    if (level === 'อนุบาล') return 'border-yellow-200 bg-white text-yellow-700 hover:bg-yellow-50 hover:border-yellow-400';
    return 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
  };

  el.innerHTML = sortedKeys.map(key => {
    const { level, grade, rooms } = groups[key];
    return `
    <div class="cls-group mb-5">
      <p class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">${levelLabel(level, grade)}</p>
      <div class="flex flex-wrap gap-2">
        ${rooms.map(c => `
          <button type="button"
            onclick="openEditClassroom(${c.id},'${(c.name||'').replace(/'/g,"\\'")}','${c.level||''}',${c.grade||0},${c.room||0})"
            class="cls-item px-5 py-2 rounded-xl border-2 ${badgeStyle(level)} text-sm font-bold transition shadow-sm">
            ${c.name}
          </button>
        `).join('')}
      </div>
    </div>`;
  }).join('');
}

// ── Tab สลับระหว่าง ห้องเดียว / หลายห้องพร้อมกัน ──
function switchAddClsTab(tab) {
  const isSingle = tab === 'single';
  document.getElementById('cls-tab-single').className = isSingle
    ? 'py-2 px-4 rounded-lg text-sm font-semibold bg-teal-600 text-white transition'
    : 'py-2 px-4 rounded-lg text-sm font-semibold text-slate-500 hover:text-slate-700 transition';
  document.getElementById('cls-tab-bulk').className = !isSingle
    ? 'py-2 px-4 rounded-lg text-sm font-semibold bg-teal-600 text-white transition'
    : 'py-2 px-4 rounded-lg text-sm font-semibold text-slate-500 hover:text-slate-700 transition';
  document.getElementById('cls-field-room').classList.toggle('hidden', !isSingle);
  document.getElementById('cls-field-count').classList.toggle('hidden', isSingle);
}

async function openAddClassroom() {
  document.getElementById('cls-id').value = '';
  document.getElementById('cls-level-grade').value = '';
  document.getElementById('cls-room').value = '';
  document.getElementById('cls-count').value = '';
  document.getElementById('cls-delete-btn').classList.add('hidden');
  document.getElementById('cls-tabs').classList.remove('hidden');
  document.getElementById('cls-modal-title').innerHTML = '<i class="fa-solid fa-school text-teal-600 text-sm"></i> เพิ่มห้องเรียน';
  switchAddClsTab('single');
  const modal = document.getElementById('cls-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function openEditClassroom(id, name, level, grade, room) {
  document.getElementById('cls-id').value = id;
  // ตั้งค่า dropdown ชั้นเรียน
  const lgVal = (level && grade) ? `${level}_${grade}` : '';
  document.getElementById('cls-level-grade').value = lgVal;
  document.getElementById('cls-room').value = room || '';
  document.getElementById('cls-count').value = '';
  document.getElementById('cls-delete-btn').classList.remove('hidden');
  // ซ่อน tabs ตอน edit
  document.getElementById('cls-tabs').classList.add('hidden');
  document.getElementById('cls-field-room').classList.remove('hidden');
  document.getElementById('cls-field-count').classList.add('hidden');
  document.getElementById('cls-modal-title').innerHTML = `<i class="fa-solid fa-pen text-teal-600 text-sm"></i> แก้ไขห้องเรียน`;
  const modal = document.getElementById('cls-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

async function saveClassroom() {
  const id = document.getElementById('cls-id').value;
  const lgVal = document.getElementById('cls-level-grade').value;
  if (!lgVal) {
    Swal.fire({ icon: 'warning', title: 'กรุณาเลือกชั้นเรียน', timer: 2000, showConfirmButton: false });
    return;
  }
  const [level, gradeStr] = lgVal.split('_');
  const grade = parseInt(gradeStr);
  const prefix = level === 'อนุบาล' ? 'อ' : level === 'ประถม' ? 'ป' : 'ม';

  const closeModal = () => {
    const m = document.getElementById('cls-modal');
    m.classList.add('hidden'); m.classList.remove('flex');
  };

  if (id) {
    // แก้ไขห้องเดิม
    const room = parseInt(document.getElementById('cls-room').value) || null;
    if (!room) { Swal.fire({ icon: 'warning', title: 'กรุณากรอกห้องที่', timer: 2000, showConfirmButton: false }); return; }
    const name = `${prefix}.${grade}/${room}`;
    const { error } = await pawDb.from('classrooms').update({ name, level, grade, room }).eq('id', id);
    if (error) { Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message }); return; }
    closeModal();
    Swal.fire({ icon: 'success', title: 'บันทึกสำเร็จ', timer: 1500, showConfirmButton: false });
    await fetchClassrooms();
    return;
  }

  // ดูว่าอยู่ tab ไหน
  const isBulk = !document.getElementById('cls-field-count').classList.contains('hidden');

  if (isBulk) {
    const count = Math.min(parseInt(document.getElementById('cls-count').value) || 0, 10);
    if (count < 1) { Swal.fire({ icon: 'warning', title: 'กรุณากรอกจำนวนห้อง (1–10)', timer: 2000, showConfirmButton: false }); return; }
    const rows = Array.from({ length: count }, (_, i) => ({
      name: `${prefix}.${grade}/${i + 1}`, level, grade, room: i + 1
    }));
    const { error } = await pawDb.from('classrooms').insert(rows);
    if (error) { Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message }); return; }
    closeModal();
    Swal.fire({ icon: 'success', title: `สร้าง ${count} ห้องเรียนสำเร็จ`, timer: 1800, showConfirmButton: false });
  } else {
    const room = parseInt(document.getElementById('cls-room').value) || null;
    if (!room) { Swal.fire({ icon: 'warning', title: 'กรุณากรอกห้องที่', timer: 2000, showConfirmButton: false }); return; }
    const name = `${prefix}.${grade}/${room}`;
    const { error } = await pawDb.from('classrooms').insert({ name, level, grade, room });
    if (error) {
      Swal.fire({ icon: error.code === '23505' ? 'warning' : 'error',
        title: error.code === '23505' ? 'ห้องเรียนนี้มีอยู่แล้ว' : 'เกิดข้อผิดพลาด',
        text: error.code === '23505' ? '' : error.message, timer: 2000, showConfirmButton: false });
      return;
    }
    closeModal();
    Swal.fire({ icon: 'success', title: 'เพิ่มห้องเรียนสำเร็จ', timer: 1500, showConfirmButton: false });
  }
  await fetchClassrooms();
}

async function deleteClassroom() {
  const id = document.getElementById('cls-id').value;
  const { isConfirmed } = await Swal.fire({
    icon: 'warning', title: 'ลบห้องเรียนนี้?',
    text: 'ข้อมูลที่เกี่ยวข้องทั้งหมดจะถูกลบ',
    showCancelButton: true, confirmButtonColor: '#dc2626',
    confirmButtonText: 'ลบเลย', cancelButtonText: 'ยกเลิก'
  });
  if (!isConfirmed) return;
  const { error } = await pawDb.from('classrooms').delete().eq('id', id);
  if (error) { Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message }); return; }
  const m = document.getElementById('cls-modal');
  m.classList.add('hidden'); m.classList.remove('flex');
  Swal.fire({ icon: 'success', title: 'ลบสำเร็จ', timer: 1500, showConfirmButton: false });
  await fetchClassrooms();
}

async function fetchSubjects() {
  const { data } = await pawDb.from('subjects').select('*').order('level').order('grade').order('code');
  const el = document.getElementById('subj-list');
  document.getElementById('subj-loading').classList.add('hidden');
  el.classList.remove('hidden');
  if (!data?.length) { el.innerHTML = '<p class="text-center text-slate-400 py-6 text-sm">ยังไม่มีวิชา</p>'; return; }
  _allSubjData = data;

  // Group by level-grade
  const groups = {};
  data.forEach(s => {
    const key = (s.level && s.grade) ? `${s.level}-${s.grade}` : 'ไม่ระบุ';
    if (!groups[key]) groups[key] = [];
    groups[key].push(s);
  });

  const levelOrder = ['ประถม-1', 'ประถม-2', 'ประถม-3', 'ประถม-4', 'ประถม-5', 'ประถม-6', 'มัธยม-1', 'มัธยม-2', 'มัธยม-3', 'ไม่ระบุ'];
  const sortedKeys = Object.keys(groups).sort((a, b) => levelOrder.indexOf(a) - levelOrder.indexOf(b));

  el.innerHTML = sortedKeys.map(key => {
    const label = key === 'ไม่ระบุ' ? 'ยังไม่ระบุระดับชั้น' : (key.replace('ประถม-', 'ป.').replace('มัธยม-', 'ม.'));
    const items = groups[key];
    return `<div class="subj-group mb-4">
      <div class="flex items-center gap-2 mb-2">
        <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">${label}</span>
        <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-semibold">${items.length} วิชา</span>
        <div class="flex-1 h-px bg-slate-100"></div>
      </div>
      <div class="space-y-1">
      ${items.map(s => {
      const semBadge = s.semester === 1 ? '<span class="text-[10px] px-2 py-0.5 rounded-md font-semibold bg-sky-50 text-sky-600 border border-sky-100">เทอม 1</span>'
        : s.semester === 2 ? '<span class="text-[10px] px-2 py-0.5 rounded-md font-semibold bg-violet-50 text-violet-600 border border-violet-100">เทอม 2</span>'
          : '<span class="text-[10px] px-2 py-0.5 rounded-md font-semibold bg-slate-50 text-slate-500 border border-slate-100">ทั้งปี</span>';
      const lvlKey = (s.level && s.grade) ? s.level + '-' + s.grade : '';
      return `
      <div class="subj-item flex items-center gap-3 px-4 py-2.5 bg-white rounded-lg border border-slate-100 hover:border-slate-200 transition" data-level="${lvlKey}">
        <span class="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100 flex-shrink-0">${s.code}</span>
        <span class="text-sm font-medium text-slate-700 flex-1 min-w-0 truncate">${s.name}</span>
        <span class="text-[10px] px-2 py-0.5 rounded-md font-semibold ${s.subject_type === 'เพิ่มเติม' ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'} flex-shrink-0">${s.subject_type || 'พื้นฐาน'}</span>
        ${semBadge}
        <span class="text-[10px] text-slate-400 flex-shrink-0">${s.credits || 0} นก. ${s.hours_per_week || 0} คาบ</span>
        ${s.show_in_transcript === false ? '<span class="text-[10px] px-2 py-0.5 rounded-md font-semibold bg-slate-100 text-slate-500 border border-slate-200 flex-shrink-0">ไม่ออก ปพ.5</span>' : ''}
        <button onclick="openEditSubject(${s.id},'${(s.code || '').replace(/'/g, "\\'")}','${(s.name || '').replace(/'/g, "\\'")}',${s.credits || 0},${s.hours_per_week || 0},'${(s.group_name || '').replace(/'/g, "\\'")}','${s.subject_type || 'พื้นฐาน'}',${s.semester != null ? s.semester : 'null'},'${s.level || ''}',${s.grade || 'null'},${s.show_in_transcript !== false})"
          class="px-3 py-1.5 bg-slate-50 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded-md text-xs font-semibold transition border border-slate-200 flex-shrink-0">
          <i class="fa-solid fa-pen text-[10px]"></i> แก้ไข
        </button>
      </div>`;
    }).join('')}
      </div>
    </div>`;
  }).join('');
}

function openAddSubject() {
  ['subj-id', 'subj-code', 'subj-name', 'subj-credits', 'subj-hours'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  document.getElementById('subj-group').value = '';
  document.getElementById('subj-type').value = 'พื้นฐาน';
  document.getElementById('subj-semester').value = '';
  document.getElementById('subj-level').value = '';
  document.getElementById('subj-show-transcript').checked = true;
  document.getElementById('subj-delete-btn').classList.add('hidden');
  document.getElementById('subj-modal-title').innerHTML = '<i class="fa-solid fa-book text-violet-500"></i> เพิ่มวิชา';
  document.getElementById('subj-modal').classList.remove('hidden');
}
function openEditSubject(id, code, name, credits, hours, group, type, semester, level, grade, showTranscript) {
  document.getElementById('subj-id').value = id;
  document.getElementById('subj-code').value = code;
  document.getElementById('subj-name').value = name;
  document.getElementById('subj-credits').value = credits;
  document.getElementById('subj-hours').value = hours;
  document.getElementById('subj-group').value = group;
  document.getElementById('subj-type').value = type || 'พื้นฐาน';
  document.getElementById('subj-semester').value = semester != null ? String(semester) : '';
  document.getElementById('subj-level').value = (level && grade) ? level + '-' + grade : '';
  document.getElementById('subj-show-transcript').checked = showTranscript !== false;
  document.getElementById('subj-delete-btn').classList.remove('hidden');
  document.getElementById('subj-modal-title').innerHTML = '<i class="fa-solid fa-pen text-violet-500"></i> แก้ไขวิชา';
  document.getElementById('subj-modal').classList.remove('hidden');
}
async function saveSubject() {
  const id = document.getElementById('subj-id').value;
  const semVal = document.getElementById('subj-semester').value;
  const levelVal = document.getElementById('subj-level').value; // e.g. "ประถม-3"
  let subjLevel = null, subjGrade = null;
  if (levelVal) {
    const [lv, gr] = levelVal.split('-');
    subjLevel = lv;
    subjGrade = parseInt(gr);
  }
  const obj = {
    code: document.getElementById('subj-code').value.trim(),
    name: document.getElementById('subj-name').value.trim(),
    credits: parseFloat(document.getElementById('subj-credits').value) || null,
    hours_per_week: parseInt(document.getElementById('subj-hours').value) || null,
    group_name: document.getElementById('subj-group').value || null,
    subject_type: document.getElementById('subj-type').value || 'พื้นฐาน',
    semester: semVal !== '' ? parseInt(semVal) : null,
    level: subjLevel,
    grade: subjGrade,
    show_in_transcript: document.getElementById('subj-show-transcript').checked,
  };
  if (!obj.code || !obj.name) {
    Swal.fire({ icon: 'warning', title: 'กรุณากรอกรหัสและชื่อวิชา', timer: 2000, showConfirmButton: false });
    return;
  }
  if (!levelVal) {
    Swal.fire({ icon: 'warning', title: 'กรุณาเลือกระดับชั้น', timer: 2000, showConfirmButton: false });
    return;
  }
  const { error } = id ? await pawDb.from('subjects').update(obj).eq('id', id)
    : await pawDb.from('subjects').insert(obj);
  if (error) { Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message }); return; }
  document.getElementById('subj-modal').classList.add('hidden');
  Swal.fire({ icon: 'success', title: 'บันทึกสำเร็จ', timer: 1500, showConfirmButton: false });
  await fetchSubjects();
}
async function deleteSubject() {
  const id = document.getElementById('subj-id').value;
  const { isConfirmed } = await Swal.fire({
    icon: 'warning', title: 'ลบวิชานี้?',
    text: 'การมอบหมายวิชาที่เกี่ยวข้องจะถูกลบทั้งหมด',
    showCancelButton: true, confirmButtonColor: '#dc2626',
    confirmButtonText: 'ลบเลย', cancelButtonText: 'ยกเลิก'
  });
  if (!isConfirmed) return;
  const { error } = await pawDb.from('subjects').delete().eq('id', id);
  if (error) { Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message }); return; }
  document.getElementById('subj-modal').classList.add('hidden');
  Swal.fire({ icon: 'success', title: 'ลบสำเร็จ', timer: 1500, showConfirmButton: false });
  await fetchSubjects();
}
async function loadStudentSection() {
  setActivePawMenu('menu-students');
  document.getElementById('breadcrumb-text').textContent = 'ระบบ ปพ. › นักเรียน';
  const main = document.getElementById('main-area');
  main.innerHTML = `
<div class="max-w-5xl mx-auto">
  <!-- Filter + Actions -->
  <div class="flex flex-wrap items-end gap-3 mb-5">
    <div>
      <label class="block text-xs font-semibold text-slate-500 mb-1">ห้องเรียน</label>
      <select id="stu-sel-class" onchange="fetchStudents()" class="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white min-w-[180px]">
        <option value="">— เลือกห้องเรียน —</option>
      </select>
    </div>
    <div>
      <label class="block text-xs font-semibold text-slate-500 mb-1">ค้นหา</label>
      <input id="stu-search" type="text" placeholder="ชื่อ หรือ รหัส..." oninput="filterStudents()"
        class="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 w-48">
    </div>
    <div class="ml-auto flex gap-2">
      <button onclick="openImportStudents()" class="flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow transition">
        <i class="fa-solid fa-file-import"></i> นำเข้า Excel
      </button>
      <button onclick="openAddStudent()" class="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow transition">
        <i class="fa-solid fa-plus"></i> เพิ่มนักเรียน
      </button>
    </div>
  </div>

  <!-- Stats bar -->
  <div id="stu-stats" class="hidden flex gap-4 mb-4">
    <div class="bg-white rounded-xl border border-slate-100 px-4 py-3 flex items-center gap-3 shadow-sm">
      <i class="fa-solid fa-users text-emerald-500 text-lg"></i>
      <div><p class="text-xs text-slate-500">ทั้งหมด</p><p id="stu-count-all" class="text-lg font-bold text-slate-800">0</p></div>
    </div>
    <div class="bg-white rounded-xl border border-slate-100 px-4 py-3 flex items-center gap-3 shadow-sm">
      <i class="fa-solid fa-user-check text-blue-500 text-lg"></i>
      <div><p class="text-xs text-slate-500">ใช้งาน</p><p id="stu-count-active" class="text-lg font-bold text-slate-800">0</p></div>
    </div>
    <div class="bg-white rounded-xl border border-slate-100 px-4 py-3 flex items-center gap-3 shadow-sm">
      <i class="fa-solid fa-venus text-pink-500 text-lg"></i>
      <div><p class="text-xs text-slate-500">หญิง</p><p id="stu-count-f" class="text-lg font-bold text-slate-800">0</p></div>
    </div>
    <div class="bg-white rounded-xl border border-slate-100 px-4 py-3 flex items-center gap-3 shadow-sm">
      <i class="fa-solid fa-mars text-sky-500 text-lg"></i>
      <div><p class="text-xs text-slate-500">ชาย</p><p id="stu-count-m" class="text-lg font-bold text-slate-800">0</p></div>
    </div>
  </div>

  <!-- Table -->
  <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
    <div id="stu-loading" class="text-center py-12 text-slate-400"><i class="fa-solid fa-spinner fa-spin text-2xl mb-2"></i><br>เลือกห้องเรียนเพื่อโหลด</div>
    <table id="stu-table" class="hidden w-full text-sm">
      <thead>
        <tr class="bg-emerald-50 border-b border-emerald-100">
          <th class="px-4 py-3 text-left text-xs font-bold text-emerald-700 w-12">ที่</th>
          <th class="px-4 py-3 text-left text-xs font-bold text-emerald-700 w-24">รหัสนักเรียน</th>
          <th class="px-4 py-3 text-left text-xs font-bold text-emerald-700">ชื่อ-นามสกุล</th>
          <th class="px-4 py-3 text-center text-xs font-bold text-emerald-700 w-20">เพศ</th>
          <th class="px-4 py-3 text-center text-xs font-bold text-emerald-700 w-20">สถานะ</th>
          <th class="px-4 py-3 text-center text-xs font-bold text-emerald-700 w-24 no-print">จัดการ</th>
        </tr>
      </thead>
      <tbody id="stu-tbody"></tbody>
    </table>
  </div>
</div>

<!-- Modal เพิ่ม/แก้ไขนักเรียน -->
<div id="stu-modal" class="fixed inset-0 bg-slate-900/60 hidden z-50 flex items-center justify-center backdrop-blur-sm p-4">
  <div class="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
    <div class="flex justify-between items-center px-6 py-4 border-b bg-slate-50">
      <h3 id="stu-modal-title" class="font-bold text-slate-800 flex items-center gap-2">
        <i class="fa-solid fa-user-plus text-emerald-500"></i> เพิ่มนักเรียน
      </h3>
      <button onclick="document.getElementById('stu-modal').classList.add('hidden')" class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-500 flex items-center justify-center transition">
        <i class="fa-solid fa-times text-sm"></i>
      </button>
    </div>
    <div class="px-6 py-5 overflow-y-auto max-h-[70vh]">
      <input type="hidden" id="sm2-id">

      <p class="text-xs font-bold text-emerald-700 mb-2 uppercase tracking-wide">ข้อมูลพื้นฐาน</p>
      <div class="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">รหัสนักเรียน *</label>
          <input id="sm2-no" type="text" placeholder="6501" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">เลขที่นั่ง</label>
          <input id="sm2-seat" type="number" min="1" placeholder="1" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
        </div>
      </div>
      <div class="mb-3">
        <label class="block text-xs font-semibold text-slate-500 mb-1">ชื่อ-นามสกุล * (รวมคำนำหน้า)</label>
        <input id="sm2-name" type="text" placeholder="เด็กชายสมชาย ใจดี" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
      </div>
      <div class="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">เพศ</label>
          <select id="sm2-gender" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
            <option value="ชาย">ชาย</option>
            <option value="หญิง">หญิง</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">วันเกิด</label>
          <input id="sm2-birth" type="date" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
        </div>
      </div>
      <div class="mb-3">
        <label class="block text-xs font-semibold text-slate-500 mb-1">เลขบัตรประชาชน (13 หลัก)</label>
        <input id="sm2-natid" type="text" maxlength="13" placeholder="1234567890123" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
      </div>
      <div class="grid grid-cols-3 gap-3 mb-3">
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">สัญชาติ</label>
          <input id="sm2-nationality" type="text" value="ไทย" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">เชื้อชาติ</label>
          <input id="sm2-ethnicity" type="text" value="ไทย" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">ศาสนา</label>
          <input id="sm2-religion" type="text" value="พุทธ" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
        </div>
      </div>
      <div class="mb-4">
        <label class="block text-xs font-semibold text-slate-500 mb-1">ที่อยู่</label>
        <textarea id="sm2-address" rows="2" placeholder="บ้านเลขที่ / หมู่ / ตำบล / อำเภอ / จังหวัด" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 resize-none"></textarea>
      </div>

      <p class="text-xs font-bold text-emerald-700 mb-2 uppercase tracking-wide">ข้อมูลผู้ปกครอง</p>
      <div class="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">ชื่อบิดา</label>
          <input id="sm2-father" type="text" placeholder="นายสมชาย ใจดี" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">ชื่อมารดา</label>
          <input id="sm2-mother" type="text" placeholder="นางสมศรี ใจดี" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">ชื่อผู้ปกครอง</label>
          <input id="sm2-parent" type="text" placeholder="กรณีไม่ใช่พ่อหรือแม่" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">ความสัมพันธ์</label>
          <select id="sm2-relation" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
            <option value="บิดา">บิดา</option>
            <option value="มารดา">มารดา</option>
            <option value="ปู่/ย่า">ปู่/ย่า</option>
            <option value="ตา/ยาย">ตา/ยาย</option>
            <option value="ลุง/ป้า/น้า/อา">ลุง/ป้า/น้า/อา</option>
            <option value="อื่นๆ">อื่นๆ</option>
          </select>
        </div>
      </div>
      <div class="mb-4">
        <label class="block text-xs font-semibold text-slate-500 mb-1">เบอร์โทรผู้ปกครอง</label>
        <input id="sm2-phone" type="text" placeholder="0812345678" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
      </div>

      <p class="text-xs font-bold text-emerald-700 mb-2 uppercase tracking-wide">ข้อมูลระบบ</p>
      <div class="mb-3">
        <label class="block text-xs font-semibold text-slate-500 mb-1">ห้องเรียน *</label>
        <select id="sm2-class" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400">
          <option value="">— เลือกห้อง —</option>
        </select>
      </div>
      <div class="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
        <input type="checkbox" id="sm2-active" checked class="w-4 h-4 accent-emerald-600">
        <label for="sm2-active" class="text-sm text-slate-600">นักเรียนยังอยู่ในระบบ (is_active)</label>
      </div>
    </div>
    <div class="px-6 py-4 border-t flex justify-between">
      <button id="stu-delete-btn" onclick="deleteStudent()" class="hidden text-red-500 hover:text-red-700 text-sm font-semibold px-4 py-2 hover:bg-red-50 rounded-lg transition">
        <i class="fa-solid fa-trash mr-1"></i> ลบ
      </button>
      <div class="flex gap-2 ml-auto">
        <button onclick="document.getElementById('stu-modal').classList.add('hidden')" class="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition">ยกเลิก</button>
        <button onclick="saveStudent()" class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold shadow transition">
          <i class="fa-solid fa-floppy-disk mr-1"></i> บันทึก
        </button>
      </div>
    </div>
  </div>
</div>

</div>
`;

  // โหลดห้องเรียน dropdown (นักเรียน + เลื่อนชั้น)
  const { data: cls } = await pawDb.from('classrooms').select('id,name,grade,level');
  allClassrooms = sortClassrooms(cls);  // cache ไว้ให้ promotion modal ใช้
  const clsSel = document.getElementById('stu-sel-class');
  const sm2Cls = document.getElementById('sm2-class');
  const prmYear = document.getElementById('prm-year');

  // ปีการศึกษาดึงจาก teacher_subjects แทน
  const { data: tsYears } = await pawDb.from('teacher_subjects').select('academic_year');
  const uniqueYears = [...new Set((tsYears || []).map(r => r.academic_year).filter(Boolean))].sort((a, b) => b.localeCompare(a));
  if (prmYear) prmYear.innerHTML = uniqueYears.map(y => `<option value="${y}">${y}</option>`).join('');

  (cls || []).forEach(c => {
    const txt = c.name;
    clsSel.innerHTML += `<option value="${c.id}">${txt}</option>`;
    if (sm2Cls) sm2Cls.innerHTML += `<option value="${c.id}">${txt}</option>`;
  });

}

let stuAllData = [];

async function fetchStudents() {
  const cid = document.getElementById('stu-sel-class')?.value;
  if (!cid) return;
  document.getElementById('stu-loading').textContent = 'กำลังโหลด...';
  document.getElementById('stu-loading').classList.remove('hidden');
  document.getElementById('stu-table').classList.add('hidden');
  document.getElementById('stu-stats').classList.add('hidden');

  const { data } = await pawDb.from('students').select('*').eq('classroom_id', cid).order('student_no');
  stuAllData = data || [];
  renderStudents(stuAllData);
}

function filterStudents() {
  const q = (document.getElementById('stu-search')?.value || '').toLowerCase();
  renderStudents(q ? stuAllData.filter(s => s.name?.toLowerCase().includes(q) || s.student_no?.toLowerCase().includes(q)) : stuAllData);
}

function renderStudents(data) {
  document.getElementById('stu-loading').classList.add('hidden');
  const tbl = document.getElementById('stu-table');
  const tbody = document.getElementById('stu-tbody');
  if (!data?.length) {
    tbl.classList.add('hidden');
    document.getElementById('stu-loading').textContent = 'ไม่พบนักเรียน';
    document.getElementById('stu-loading').classList.remove('hidden');
    return;
  }
  tbl.classList.remove('hidden');
  // stats
  document.getElementById('stu-stats').classList.remove('hidden');
  document.getElementById('stu-count-all').textContent = stuAllData.length;
  document.getElementById('stu-count-active').textContent = stuAllData.filter(s => s.is_active).length;
  document.getElementById('stu-count-f').textContent = stuAllData.filter(s => s.gender === 'หญิง').length;
  document.getElementById('stu-count-m').textContent = stuAllData.filter(s => s.gender === 'ชาย').length;

  tbody.innerHTML = data.map((s, i) => `
<tr class="${i % 2 === 0 ? '' : 'bg-slate-50/50'} hover:bg-emerald-50/30 border-b border-slate-50 transition">
  <td class="px-4 py-2.5 text-slate-400 text-xs">${i + 1}</td>
  <td class="px-4 py-2.5 font-mono text-xs text-slate-500">${s.student_no || '-'}</td>
  <td class="px-4 py-2.5 font-medium text-slate-700">${s.name || '-'}</td>
  <td class="px-4 py-2.5 text-center">
    <span class="text-xs px-2 py-0.5 rounded-full font-semibold ${s.gender === 'หญิง' ? 'bg-pink-100 text-pink-700' : 'bg-sky-100 text-sky-700'}">${s.gender || '-'}</span>
  </td>
  <td class="px-4 py-2.5 text-center">
    <span class="text-xs px-2 py-0.5 rounded-full font-semibold ${s.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}">${s.is_active ? 'ใช้งาน' : 'ออก'}</span>
  </td>
  <td class="px-4 py-2.5 text-center">
    <button onclick="openEditStudent(stuAllData.find(x=>x.id===${s.id}))"
      class="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-semibold transition">
      <i class="fa-solid fa-pen"></i>
    </button>
  </td>
</tr>`).join('');
}

function openAddStudent() {
  ['sm2-id', 'sm2-no', 'sm2-name', 'sm2-seat', 'sm2-birth', 'sm2-natid', 'sm2-nationality', 'sm2-ethnicity', 'sm2-religion', 'sm2-address', 'sm2-father', 'sm2-mother', 'sm2-parent', 'sm2-phone'].forEach(id => {
    const el = document.getElementById(id); if (el) el.value = '';
  });
  const defMap = { 'sm2-nationality': 'ไทย', 'sm2-ethnicity': 'ไทย', 'sm2-religion': 'พุทธ', 'sm2-relation': 'บิดา' };
  Object.entries(defMap).forEach(([id, v]) => { const el = document.getElementById(id); if (el) el.value = v; });
  document.getElementById('sm2-gender').value = 'ชาย';
  document.getElementById('sm2-active').checked = true;
  const cid = document.getElementById('stu-sel-class')?.value;
  if (cid) document.getElementById('sm2-class').value = cid;
  document.getElementById('stu-delete-btn').classList.add('hidden');
  document.getElementById('stu-modal-title').innerHTML = '<i class="fa-solid fa-user-plus text-emerald-500"></i> เพิ่มนักเรียน';
  document.getElementById('stu-modal').classList.remove('hidden');
}

function openEditStudent(s) {
  document.getElementById('sm2-id').value = s.id || '';
  document.getElementById('sm2-no').value = s.student_no || '';
  document.getElementById('sm2-seat').value = s.seat_no || '';
  document.getElementById('sm2-name').value = s.name || '';
  document.getElementById('sm2-gender').value = s.gender || 'ชาย';
  document.getElementById('sm2-birth').value = s.birth_date || '';
  document.getElementById('sm2-natid').value = s.national_id || '';
  document.getElementById('sm2-nationality').value = s.nationality || 'ไทย';
  document.getElementById('sm2-ethnicity').value = s.ethnicity || 'ไทย';
  document.getElementById('sm2-religion').value = s.religion || 'พุทธ';
  document.getElementById('sm2-address').value = s.address || '';
  document.getElementById('sm2-father').value = s.father_name || '';
  document.getElementById('sm2-mother').value = s.mother_name || '';
  document.getElementById('sm2-parent').value = s.parent_name || '';
  document.getElementById('sm2-relation').value = s.parent_relation || 'บิดา';
  document.getElementById('sm2-phone').value = s.parent_phone || '';
  document.getElementById('sm2-class').value = s.classroom_id || '';
  document.getElementById('sm2-active').checked = s.is_active !== false;
  document.getElementById('stu-delete-btn').classList.remove('hidden');
  document.getElementById('stu-modal-title').innerHTML = '<i class="fa-solid fa-pen text-emerald-500"></i> แก้ไขนักเรียน';
  document.getElementById('stu-modal').classList.remove('hidden');
}

async function saveStudent() {
  const id = document.getElementById('sm2-id').value;
  const seatVal = document.getElementById('sm2-seat').value;
  const obj = {
    student_no: document.getElementById('sm2-no').value.trim(),
    name: document.getElementById('sm2-name').value.trim(),
    gender: document.getElementById('sm2-gender').value,
    classroom_id: parseInt(document.getElementById('sm2-class').value) || null,
    is_active: document.getElementById('sm2-active').checked,
    seat_no: seatVal ? parseInt(seatVal) : null,
    birth_date: document.getElementById('sm2-birth').value || null,
    national_id: document.getElementById('sm2-natid').value.trim() || null,
    nationality: document.getElementById('sm2-nationality').value.trim() || null,
    ethnicity: document.getElementById('sm2-ethnicity').value.trim() || null,
    religion: document.getElementById('sm2-religion').value.trim() || null,
    address: document.getElementById('sm2-address').value.trim() || null,
    father_name: document.getElementById('sm2-father').value.trim() || null,
    mother_name: document.getElementById('sm2-mother').value.trim() || null,
    parent_name: document.getElementById('sm2-parent').value.trim() || null,
    parent_relation: document.getElementById('sm2-relation').value || null,
    parent_phone: document.getElementById('sm2-phone').value.trim() || null,
  };
  if (!obj.student_no || !obj.name || !obj.classroom_id) { Swal.fire({ icon: 'warning', title: 'กรุณากรอกข้อมูลให้ครบ', timer: 2000, showConfirmButton: false }); return; }
  const { error } = id ? await pawDb.from('students').update(obj).eq('id', id)
    : await pawDb.from('students').insert(obj);
  if (error) { Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message }); return; }
  document.getElementById('stu-modal').classList.add('hidden');
  await fetchStudents();
}

async function deleteStudent() {
  const id = document.getElementById('sm2-id').value;
  const { isConfirmed: _cstu } = await Swal.fire({ icon: 'warning', title: 'ลบนักเรียนคนนี้?', showCancelButton: true, confirmButtonColor: '#dc2626', confirmButtonText: 'ลบ', cancelButtonText: 'ยกเลิก' }); if (!_cstu) return;
  const { error } = await pawDb.from('students').delete().eq('id', id);
  if (error) { Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message }); return; }
  document.getElementById('stu-modal').classList.add('hidden');
  await fetchStudents();
}

// ══════════════════════════════════════════════════════════
// ระบบเลื่อนชั้นนักเรียน
// ══════════════════════════════════════════════════════════

// ══════════════════════════════════════════════════════════
// ระบบเลื่อนชั้น — Promotion Plan (3 ขั้นตอน)
// ══════════════════════════════════════════════════════════

let currentPlanId = null;  // plan_id ที่กำลังดำเนินการ
let currentPlanYear = null;  // ปีของ plan นี้
let allClassrooms = [];    // cache รายการห้องทั้งหมด

async function openPromoteModal() {
  currentPlanId = null;
  currentPlanYear = null;
  document.getElementById('prm-admin-pass').value = '';
  document.getElementById('prm-pass-err').classList.add('hidden');
  goStep(1);

  // ดึงปีจาก school_settings แทนการให้เลือกเอง
  const { data: ss } = await supabaseAdmin
    .from('school_settings').select('current_year').eq('id', 1).single();
  const curYear = ss?.current_year || '';
  const nextYear = curYear ? (parseInt(curYear) + 1).toString() : '';

  const yearSel = document.getElementById('prm-year');
  if (yearSel && curYear) {
    yearSel.innerHTML = `<option value="${curYear}" selected>${curYear} → ${nextYear}</option>`;
    yearSel.disabled = true; // ล็อคให้ใช้ปีปัจจุบันเท่านั้น
  }

  // อัปเดต label บน modal ให้ชัดเจน
  const prmTitle = document.getElementById('prm-year-label');
  if (prmTitle) prmTitle.textContent = `เลื่อนชั้น ปีการศึกษา ${curYear} → ${nextYear}`;

  await _ensurePromoteModalData();
  document.getElementById('promote-modal').classList.remove('hidden');
}

async function _ensurePromoteModalData() {
  if (allClassrooms.length > 0) return;
  const [clsRes, tsYearRes] = await Promise.all([
    pawDb.from('classrooms').select('id,name,grade,level'),
    pawDb.from('teacher_subjects').select('academic_year')
  ]);
  allClassrooms = sortClassrooms(clsRes.data);
  const uniqueYears = [...new Set((tsYearRes.data || []).map(r => r.academic_year).filter(Boolean))].sort((a, b) => b.localeCompare(a));
  const prmYear = document.getElementById('prm-year');
  if (prmYear && uniqueYears.length) prmYear.innerHTML = uniqueYears.map(y => `<option value="${y}">${y}</option>`).join('');
}

function closePromoteModal() {
  document.getElementById('promote-modal').classList.add('hidden');
}

function goStep(n) {
  [1, 2, 3].forEach(i => {
    document.getElementById(`prm-step-${i}`).classList.toggle('hidden', i !== n);
    const dot = document.getElementById(`step-dot-${i}`);
    if (i < n) {
      dot.className = 'text-xs font-semibold px-2 py-0.5 rounded-full bg-violet-200 text-violet-700';
    } else if (i === n) {
      dot.className = 'text-xs font-semibold px-2 py-0.5 rounded-full bg-violet-600 text-white';
    } else {
      dot.className = 'text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-500';
    }
  });
}

// ── ขั้น 1: สร้างแผน ────────────────────────────────────────
async function createPlan() {
  const year = document.getElementById('prm-year').value;
  if (!year) { Swal.fire({ icon: 'warning', title: 'กรุณาเลือกปีการศึกษา', timer: 2000, showConfirmButton: false }); return; }

  const btn = document.getElementById('prm-create-btn');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1"></i> กำลังสร้างแผน...';
  btn.disabled = true;

  try {
    const { data, error } = await pawDb.rpc('create_promotion_plan', {
      p_year: year,
      p_teacher_id: null
    });
    if (error) throw error;
    if (!data?.success) throw new Error(data?.message || 'เกิดข้อผิดพลาด');

    currentPlanId = data.plan_id;
    currentPlanYear = year;

    // โหลด plan_items สำหรับแสดงใน step 2
    await loadPlanRooms(data.plan_id);
    goStep(2);

    if (data.reused) {
      Swal.fire({ icon: 'info', title: 'ใช้แผนที่มีอยู่แล้ว', text: `พบแผนปี ${year} ที่ยังไม่ได้ execute`, timer: 2500, showConfirmButton: false });
    }
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: e.message });
  } finally {
    btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles mr-1"></i> สร้างแผนเลื่อนชั้น';
    btn.disabled = false;
  }
}

// ── ขั้น 2: โหลดตาราง mapping ────────────────────────────────
async function loadPlanRooms(planId) {
  const { data: items, error } = await pawDb
    .from('promotion_plan_items')
    .select(`
                id, student_id, note,
                from_classroom:from_classroom_id(id, name, grade),
                to_classroom:to_classroom_id(id, name, grade)
            `)
    .eq('plan_id', planId)
    .order('id');
  if (error) throw error;

  // จัดกลุ่มตาม from_classroom
  const roomMap = {};
  (items || []).forEach(item => {
    const fid = item.from_classroom?.id || 'null';
    if (!roomMap[fid]) roomMap[fid] = {
      from_id: item.from_classroom?.id,
      from_name: item.from_classroom?.name || '—',
      from_grade: item.from_classroom?.grade ?? 99,
      to_id: item.to_classroom?.id || null,
      to_name: item.to_classroom?.name || 'จบการศึกษา',
      to_grade: item.to_classroom?.grade ?? 99,
      note: item.note || '',
      students: []
    };
    roomMap[fid].students.push(item.student_id);
  });

  // สร้าง dropdown options สำหรับห้องปลายทาง
  const toOpts = '<option value="">จบการศึกษา</option>' +
    allClassrooms.map(c => `<option value="${c.id}" data-grade="${c.grade}">${c.name}</option>`).join('');

  // update header เพิ่มคอลัมน์หมายเหตุ
  document.querySelector('#prm-rooms-table thead tr').innerHTML = `
            <th class="px-3 py-2 text-left text-xs font-bold text-violet-700">ห้องต้นทาง</th>
            <th class="px-3 py-2 text-center text-xs font-bold text-slate-400">จำนวน</th>
            <th class="px-3 py-2 text-left text-xs font-bold text-violet-700">ห้องปลายทาง</th>
            <th class="px-3 py-2 text-left text-xs font-bold text-slate-400">หมายเหตุ</th>
        `;

  const tbody = document.getElementById('prm-rooms-body');
  tbody.innerHTML = Object.values(roomMap).map(room => {
    const isDemotion = room.to_id && room.to_grade < room.from_grade;
    const isGraduate = !room.to_id;
    const badge = isDemotion
      ? `<span class="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 border border-orange-200 ml-1">
                       <i class="fa-solid fa-arrow-down" style="font-size:10px"></i> ลดชั้น
                   </span>`
      : isGraduate
        ? `<span class="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 border border-purple-200 ml-1">
                       <i class="fa-solid fa-graduation-cap" style="font-size:10px"></i> จบ
                   </span>`
        : '';
    return `
            <tr class="hover:bg-slate-50 transition border-b border-slate-50" data-from="${room.from_id}">
                <td class="px-3 py-2.5">
                    <span class="font-semibold text-slate-700">${room.from_name}</span>
                </td>
                <td class="px-3 py-2.5 text-center">
                    <button onclick="showRoomStudents(${room.from_id},'${room.from_name}',${currentPlanId})"
                        class="text-xs px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 hover:bg-violet-200 transition font-semibold">
                        ${room.students.length} คน
                    </button>
                </td>
                <td class="px-3 py-2.5">
                    <div class="flex items-center gap-1">
                        <select
                            data-from-id="${room.from_id}"
                            data-from-grade="${room.from_grade}"
                            onchange="onMappingChange(this)"
                            class="flex-1 border border-slate-200 rounded-lg px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-violet-300">
                            ${toOpts}
                        </select>
                        <span class="badge-cell">${badge}</span>
                    </div>
                </td>
                <td class="px-3 py-2.5">
                    <input type="text"
                        data-from-id="${room.from_id}"
                        value="${room.note || ''}"
                        placeholder="ซ้ำชั้น, ลดชั้น..."
                        oninput="onNoteChange(this)"
                        class="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-violet-300 min-w-[100px]">
                </td>
            </tr>`;
  }).join('');

  // set selected values + badge ตาม mapping ปัจจุบัน
  const rows = tbody.querySelectorAll('tr');
  Object.values(roomMap).forEach((room, i) => {
    const row = rows[i];
    if (!row) return;
    const sel = row.querySelector('select');
    if (sel) sel.value = room.to_id || '';
  });
}

function onMappingChange(sel) {
  const fromId = parseInt(sel.dataset.fromId);
  const fromGrade = parseInt(sel.dataset.fromGrade) || 0;
  const toValue = sel.value;
  const toId = toValue === '' ? null : parseInt(toValue);
  const toOpt = sel.selectedOptions[0];
  const toGrade = toOpt ? parseInt(toOpt.dataset.grade) || 0 : 0;

  // อัป badge ทันที
  const badgeCell = sel.closest('td').querySelector('.badge-cell');
  const isDemotion = toId && toGrade < fromGrade;
  const isGraduate = !toId;
  badgeCell.innerHTML = isDemotion
    ? `<span class="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 border border-orange-200">
                   <i class="fa-solid fa-arrow-down" style="font-size:10px"></i> ลดชั้น
               </span>`
    : isGraduate
      ? `<span class="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 border border-purple-200">
                   <i class="fa-solid fa-graduation-cap" style="font-size:10px"></i> จบ
               </span>`
      : '';

  // หาหมายเหตุปัจจุบันจาก note input ใน row เดียวกัน
  const noteEl = sel.closest('tr').querySelector('input[data-from-id]');
  const note = noteEl ? noteEl.value.trim() : '';
  updateMapping(currentPlanId, fromId, toValue, note);
}

function onNoteChange(input) {
  const fromId = parseInt(input.dataset.fromId);
  const sel = input.closest('tr').querySelector('select[data-from-id]');
  const toValue = sel ? sel.value : '';
  updateMapping(currentPlanId, fromId, toValue, input.value.trim());
}

async function updateMapping(planId, fromClassroomId, toValue, note = '') {
  const toId = toValue === '' ? null : parseInt(toValue);
  const { data, error } = await pawDb.rpc('update_plan_item_mapping', {
    p_plan_id: planId,
    p_from_classroom_id: fromClassroomId,
    p_to_classroom_id: toId
  });
  if (error || !data?.success) {
    Swal.fire({ icon: 'error', title: 'แก้ mapping ไม่สำเร็จ', text: error?.message || data?.message, timer: 2500, showConfirmButton: false });
    return;
  }
  // บันทึก note แยก (update promotion_plan_items โดยตรง)
  if (note !== undefined) {
    await pawDb.from('promotion_plan_items')
      .update({ note: note || null })
      .eq('plan_id', planId)
      .eq('from_classroom_id', fromClassroomId);
  }
}

async function showRoomStudents(fromClassroomId, roomName, planId) {
  const { data } = await pawDb
    .from('promotion_plan_items')
    .select('students(student_no, name, gender)')
    .eq('plan_id', planId)
    .eq('from_classroom_id', fromClassroomId);
  document.getElementById('prm-students-title').textContent = roomName;
  const list = document.getElementById('prm-students-list');
  const students = (data || []).map(d => d.students).filter(Boolean);
  list.innerHTML = students.length
    ? students.map((s, i) => `
                <div class="flex items-center gap-2 py-1">
                    <span class="text-slate-400 w-5 text-right">${i + 1}.</span>
                    <span class="font-mono text-slate-400 w-20">${s.student_no || '-'}</span>
                    <span class="text-slate-700 font-medium flex-1">${s.name}</span>
                    <span class="text-xs px-1.5 rounded ${s.gender === 'หญิง' ? 'bg-pink-100 text-pink-600' : 'bg-sky-100 text-sky-600'}">${s.gender}</span>
                </div>`).join('')
    : '<p class="text-slate-400">ไม่พบรายชื่อ</p>';
  document.getElementById('prm-students-modal').classList.remove('hidden');
}

// ── ขั้น 3: สรุปและ execute ──────────────────────────────────
function goStep3FromStep2() {
  const rows = document.querySelectorAll('#prm-rooms-body tr');
  let totalStudents = 0;
  let demotionCount = 0;
  let summaryHtml = `<p class="font-semibold text-slate-700 mb-2">สรุปแผนปีการศึกษา ${currentPlanYear}</p>`;
  rows.forEach(row => {
    const fromName = row.querySelector('td:first-child .font-semibold')?.textContent || '';
    const countBtn = row.querySelector('td:nth-child(2) button');
    const toSel = row.querySelector('select[data-from-id]');
    const noteInput = row.querySelector('input[data-from-id]');
    const badgeEl = row.querySelector('.badge-cell');
    const n = parseInt(countBtn?.textContent) || 0;
    const toName = toSel?.selectedOptions[0]?.text || 'จบการศึกษา';
    const isDemotion = badgeEl?.innerHTML.includes('ลดชั้น');
    const note = noteInput?.value.trim() || '';
    totalStudents += n;
    if (isDemotion) demotionCount += n;

    const rowBadge = isDemotion
      ? `<span class="text-xs font-semibold px-1.5 py-0.5 rounded bg-orange-100 text-orange-700 ml-1">ลดชั้น</span>`
      : toName === 'จบการศึกษา'
        ? `<span class="text-xs font-semibold px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 ml-1">จบ</span>`
        : '';

    summaryHtml += `<div class="flex items-center gap-2 text-xs py-0.5">
                <span class="text-slate-500 w-20 font-medium shrink-0">${fromName}</span>
                <span class="text-slate-400">→</span>
                <span class="text-slate-700 font-medium flex-1">${toName}${rowBadge}</span>
                ${note ? `<span class="text-slate-400 text-xs italic">${note}</span>` : ''}
                <span class="text-violet-600 font-semibold shrink-0">${n} คน</span>
            </div>`;
  });
  summaryHtml += `<div class="border-t border-slate-200 pt-2 mt-2 space-y-1">
            <div class="flex justify-between font-semibold text-sm">
                <span>รวมทั้งหมด</span><span class="text-violet-700">${totalStudents} คน</span>
            </div>
            ${demotionCount > 0 ? `<div class="flex justify-between text-xs text-orange-700">
                <span>ในนั้นลดชั้น</span><span class="font-semibold">${demotionCount} คน</span>
            </div>` : ''}
        </div>`;
  document.getElementById('prm-summary').innerHTML = summaryHtml;
  document.getElementById('prm-admin-pass').value = '';
  document.getElementById('prm-pass-err').classList.add('hidden');
  goStep(3);
}

async function executePlan() {
  const adminPass = document.getElementById('prm-admin-pass').value;
  const passErr = document.getElementById('prm-pass-err');

  if (!adminPass) {
    passErr.textContent = 'กรุณาใส่รหัสผ่าน Admin';
    passErr.classList.remove('hidden'); return;
  }

  // ตรวจรหัสผ่าน admin ด้วย Supabase Auth (ระบบเดียวกับ login หน้า admin)
  passErr.classList.add('hidden');
  const { data: { user }, error: sessionErr } = await supabaseAdmin.auth.getUser();
  if (sessionErr || !user) {
    passErr.textContent = 'session หมดอายุ กรุณา login ใหม่';
    passErr.classList.remove('hidden'); return;
  }

  // re-authenticate ด้วยรหัสที่กรอกเพื่อยืนยัน
  const { error: signInErr } = await supabaseAdmin.auth.signInWithPassword({
    email: user.email,
    password: adminPass
  });
  if (signInErr) {
    passErr.textContent = 'รหัสผ่านไม่ถูกต้อง';
    passErr.classList.remove('hidden'); return;
  }

  // ยืนยันครั้งสุดท้าย
  const conf = await Swal.fire({
    icon: 'warning',
    title: 'ยืนยัน Execute แผนเลื่อนชั้น',
    html: `<p>ปีการศึกษา <strong>${currentPlanYear}</strong><br>การกระทำนี้ <strong>ไม่สามารถย้อนกลับได้</strong></p>`,
    showCancelButton: true,
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#6b7280',
    confirmButtonText: 'ยืนยัน Execute',
    cancelButtonText: 'ยกเลิก'
  });
  if (!conf.isConfirmed) return;

  const btn = document.getElementById('prm-execute-btn');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1"></i> กำลังดำเนินการ...';
  btn.disabled = true;

  try {
    const { data, error } = await pawDb.rpc('execute_promotion_plan', {
      p_plan_id: currentPlanId,
      p_teacher_id: null
    });
    if (error) throw error;
    if (!data?.success) throw new Error(data?.message || 'เกิดข้อผิดพลาด');

    // ── Reset school_settings หลังเลื่อนชั้นสำเร็จ ──────────
    const newYear = data.new_year || (parseInt(currentPlanYear) + 1).toString();
    await supabaseAdmin.from('school_settings').update({
      current_year: newYear,
      current_semester: 1,
      is_grading_open: true,
      sem1_closed: false,
      sem2_closed: false,
    }).eq('id', 1);

    closePromoteModal();
    await Swal.fire({
      icon: 'success',
      title: 'เลื่อนชั้นสำเร็จ!',
      html: `<div class="text-sm space-y-2 text-left">
                    <p>ย้ายนักเรียนทั้งหมด <strong>${data.count} คน</strong> เรียบร้อยแล้ว</p>
                    <p class="text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2">
                        <i class="fa-solid fa-circle-check mr-1"></i>
                        ระบบขึ้นปีการศึกษา <strong>${newYear}</strong> ภาคเรียนที่ 1 อัตโนมัติแล้ว
                    </p>
                    <p class="text-amber-700 bg-amber-50 rounded-lg px-3 py-2">
                        <i class="fa-solid fa-circle-exclamation mr-1"></i>
                        กรุณามอบหมายรายวิชาครูสำหรับปี <strong>${newYear}</strong> ใหม่ใน <em>กำหนดวิชาที่สอน</em>
                    </p>
                </div>`,
      confirmButtonColor: '#7c3aed'
    });
    refreshYearBadge();
    await loadSettingsSection(); // รีโหลดหน้าตั้งค่าเพื่อแสดงปีใหม่ทันที
    await fetchStudents();

  } catch (e) {
    Swal.fire({ icon: 'error', title: 'Execute ไม่สำเร็จ', text: e.message });
  } finally {
    btn.innerHTML = '<i class="fa-solid fa-graduation-cap mr-1"></i> Execute เลื่อนชั้น';
    btn.disabled = false;
  }
}


// ═══════════════════════════════════════════════════════════════════
// ตั้งค่าตารางเรียน — Timetable Settings
// ═══════════════════════════════════════════════════════════════════

let _ttYear = '';
let _ttPeriods = [];
let _ttDragIdx = null;

async function loadTimetableSettingsSection() {
  setActivePawMenu('menu-timetable');
  document.getElementById('breadcrumb-text').textContent = 'ระบบ ปพ. › ตารางเรียน';
  const main = document.getElementById('main-area');
  main.innerHTML = `<div class="h-full flex items-center justify-center"><i class="fa-solid fa-spinner fa-spin text-2xl text-sky-400"></i></div>`;

  const { data: ss } = await supabaseAdmin.from('school_settings').select('current_year').eq('id', 1).single();
  _ttYear = ss?.current_year || '';

  main.innerHTML = `
<div class="animate-fade-in-up max-w-4xl">
  <div class="mb-4">
    <h1 class="text-xl font-bold text-slate-800">ตั้งค่าตารางเรียน</h1>
    <p class="text-sm text-slate-400 mt-1">กำหนดคาบเรียน เวลา และกิจกรรมพิเศษสำหรับปีการศึกษา <span class="font-semibold text-sky-600">${_ttYear}</span></p>
  </div>
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
    <div class="lg:col-span-1 space-y-4">
      <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <div class="w-8 h-8 rounded-xl bg-sky-50 flex items-center justify-center"><i class="fa-solid fa-sliders text-sky-500 text-sm"></i></div>
          <p class="font-semibold text-slate-800 text-sm">การตั้งค่าพื้นฐาน</p>
        </div>
        <div class="p-4 space-y-3">
          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-1">เวลาเริ่มโรงเรียน</label>
            <input id="tt-start" type="time" value="07:30" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-sky-300 outline-none">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-1">นาทีต่อคาบ (คาบปกติ)</label>
            <input id="tt-duration" type="number" min="20" max="120" value="50" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-sky-300 outline-none">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-1">จำนวนคาบปกติต่อวัน</label>
            <input id="tt-periods" type="number" min="1" max="16" value="8" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-sky-300 outline-none">
          </div>
          <button onclick="ttAutoGenerate()" class="w-full mt-1 flex items-center justify-center gap-2 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-lg py-2 text-sm font-semibold transition">
            <i class="fa-solid fa-wand-magic-sparkles text-xs"></i> สร้างตารางอัตโนมัติ
          </button>
          <p class="text-[11px] text-slate-400 text-center">สร้างคาบตามการตั้งค่าด้านบน (จะล้างตารางเดิม)</p>
        </div>
      </div>
      <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <div class="w-8 h-8 rounded-xl bg-violet-50 flex items-center justify-center"><i class="fa-solid fa-eye text-violet-500 text-sm"></i></div>
          <p class="font-semibold text-slate-800 text-sm">ตัวอย่างหัวตาราง</p>
        </div>
        <div class="p-4"><div id="tt-preview"><p class="text-xs text-slate-400 text-center py-4">จะแสดงหลังโหลดข้อมูล</p></div></div>
      </div>
    </div>
    <div class="lg:col-span-2">
      <div class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center"><i class="fa-solid fa-list-ol text-indigo-500 text-sm"></i></div>
            <div>
              <p class="font-semibold text-slate-800 text-sm">รายการช่องเวลา</p>
              <p class="text-[11px] text-slate-400">ลากเพื่อเรียงลำดับ · คลิกเพื่อแก้ไข</p>
            </div>
          </div>
          <div class="flex gap-2">
            <button onclick="ttOpenAddPeriod()" class="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition shadow-sm">
              <i class="fa-solid fa-plus text-[10px]"></i> เพิ่มช่วงเวลา
            </button>
            <button onclick="ttSaveAll()" class="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition shadow-sm">
              <i class="fa-solid fa-floppy-disk text-[10px]"></i> บันทึกทั้งหมด
            </button>
          </div>
        </div>
        <div class="px-5 pt-3 flex flex-wrap gap-3">
          <span class="flex items-center gap-1.5 text-[11px] text-slate-500"><span class="w-3 h-3 rounded-sm bg-white border-2 border-slate-200 inline-block"></span> คาบเรียนปกติ</span>
          <span class="flex items-center gap-1.5 text-[11px] text-slate-500"><span class="w-3 h-3 rounded-sm bg-amber-100 border-2 border-amber-300 inline-block"></span> กิจกรรมพิเศษ / พัก</span>
          <span class="flex items-center gap-1.5 text-[11px] text-slate-400"><i class="fa-solid fa-grip-lines"></i> ลากเพื่อเรียงลำดับ</span>
        </div>
        <div id="tt-periods-list" class="p-4 space-y-2 min-h-[200px]">
          <p class="text-center py-8 text-slate-400 text-sm"><i class="fa-solid fa-spinner fa-spin mr-2"></i>กำลังโหลด...</p>
        </div>
      </div>
    </div>
  </div>
</div>`;

  await ttLoadPeriods();
}

async function ttLoadPeriods() {
  const { data: settings } = await supabaseAdmin.from('timetable_settings').select('*').eq('academic_year', _ttYear).single();
  if (settings) {
    const el_s = document.getElementById('tt-start');     if (el_s) el_s.value = settings.school_start_time?.slice(0,5) || '07:30';
    const el_d = document.getElementById('tt-duration');  if (el_d) el_d.value = settings.period_duration || 50;
    const el_p = document.getElementById('tt-periods');   if (el_p) el_p.value = settings.periods_per_day || 8;
  }
  const { data: rows } = await supabaseAdmin.from('timetable_periods').select('id,academic_year,slot_number,start_time,end_time,label,is_break,color,days_of_week,sort_order').eq('academic_year', _ttYear).order('sort_order');
  _ttPeriods = rows || [];
  ttRenderList();
  ttRenderPreview();
}

function ttRenderList() {
  const el = document.getElementById('tt-periods-list');
  if (!el) return;
  if (!_ttPeriods.length) {
    el.innerHTML = `<div class="text-center py-10 text-slate-400"><i class="fa-solid fa-calendar-xmark text-3xl mb-2 opacity-30"></i><p class="text-sm mt-2">ยังไม่มีช่วงเวลา — กด "เพิ่มช่วงเวลา" หรือ "สร้างตารางอัตโนมัติ"</p></div>`;
    return;
  }
  let periodNum = 0;
  el.innerHTML = _ttPeriods.map((p, i) => {
    const isBreak = p.is_break;
    if (!isBreak) periodNum++;
    const dotColor = p.color || (isBreak ? '#94a3b8' : '#6366f1');
    const cardBg   = isBreak ? 'bg-amber-50/60 border-amber-200' : 'bg-white border-slate-200';
    const pLabel   = !isBreak ? `คาบ ${periodNum}` : (p.label || 'กิจกรรม');
    return `<div class="tt-period-row flex items-center gap-3 px-3 py-2.5 rounded-xl border ${cardBg} hover:shadow-sm transition group cursor-grab active:cursor-grabbing"
      draggable="true" data-idx="${i}"
      ondragstart="ttDragStart(event,${i})" ondragover="ttDragOver(event,${i})"
      ondrop="ttDrop(event,${i})" ondragend="ttDragEnd()">
      <div class="text-slate-300 group-hover:text-slate-400 transition flex-shrink-0"><i class="fa-solid fa-grip-lines text-sm"></i></div>
      <div class="w-3 h-3 rounded-full flex-shrink-0" style="background:${dotColor}"></div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-xs font-bold text-slate-700">${pLabel}</span>
          ${isBreak ? '<span class="text-[10px] px-1.5 py-0.5 rounded-md font-semibold bg-amber-100 text-amber-700">พิเศษ</span>' : ''}
          ${!isBreak && p.label ? `<span class="text-[10px] text-slate-400">(${p.label})</span>` : ''}
          ${isBreak && p.days_of_week && p.days_of_week.length > 0 ? `<span class="text-[10px] px-1.5 py-0.5 rounded-md font-semibold bg-sky-100 text-sky-700">${['','จ','อ','พ','พฤ','ศ'].filter((_,i)=>p.days_of_week.includes(i)).join(' ')}</span>` : ''}
        </div>
        <p class="text-[11px] text-slate-400 mt-0.5">${p.start_time?.slice(0,5)||'—'} – ${p.end_time?.slice(0,5)||'—'}
          · ${(() => { const [sh,sm]=( p.start_time||'0:0').split(':').map(Number); const [eh,em]=(p.end_time||'0:0').split(':').map(Number); return (eh*60+em)-(sh*60+sm); })()} นาที
        </p>
      </div>
      <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition">
        <button type="button" onclick="ttOpenEdit(${i})" class="w-7 h-7 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-500 flex items-center justify-center transition"><i class="fa-solid fa-pen text-[10px]"></i></button>
        <button type="button" onclick="ttDeletePeriod(${i})" class="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center transition"><i class="fa-solid fa-trash text-[10px]"></i></button>
      </div>
    </div>`;
  }).join('');
}

function ttRenderPreview() {
  const el = document.getElementById('tt-preview');
  if (!el || !_ttPeriods.length) return;

  // Group by start_time (เหมือน renderTimetableGrid)
  const groups = [];
  const seen = {};
  _ttPeriods.forEach(p => {
    const key = p.start_time || `s${p.slot_number}`;
    if (seen[key] === undefined) { seen[key] = groups.length; groups.push({ base: p, variants: [p] }); }
    else { groups[seen[key]].variants.push(p); }
  });

  let periodNum = 0;
  const cells = groups.map(({ base, variants }) => {
    const isBreak = base.is_break;
    if (!isBreak) periodNum++;
    const hasMulti = variants.length > 1 && variants.every(v => v.is_break);
    const bg    = base.color ? `${base.color}22` : (isBreak ? '#fef3c7' : '#eef2ff');
    const color = base.color || (isBreak ? '#d97706' : '#4338ca');
    const label = hasMulti
      ? variants.map(v => v.label || '—').join('/')
      : (isBreak ? (base.label || '—') : `${periodNum}`);
    return `<div class="flex-shrink-0 text-center px-2 py-2 rounded-lg min-w-[52px]" style="background:${bg}">
      <p class="text-[11px] font-bold leading-tight" style="color:${color}">${label}</p>
      <p class="text-[9px] text-slate-400 mt-0.5">${base.start_time?.slice(0,5)||''}</p>
    </div>`;
  });
  el.innerHTML = `<div class="flex gap-1.5 flex-nowrap overflow-x-auto pb-1">${cells.join('')}</div>`;
}

function ttDragStart(e, i) { _ttDragIdx = i; e.currentTarget.style.opacity = '0.4'; }
function ttDragOver(e, i) {
  e.preventDefault();
  document.querySelectorAll('.tt-period-row').forEach((r,ri) => {
    r.classList.toggle('ring-2', ri === i); r.classList.toggle('ring-indigo-400', ri === i);
  });
}
function ttDragEnd() {
  document.querySelectorAll('.tt-period-row').forEach(r => { r.style.opacity=''; r.classList.remove('ring-2','ring-indigo-400'); });
}
function ttDrop(e, targetIdx) {
  e.preventDefault();
  if (_ttDragIdx === null || _ttDragIdx === targetIdx) return;
  const moved = _ttPeriods.splice(_ttDragIdx, 1)[0];
  _ttPeriods.splice(targetIdx, 0, moved);
  _ttDragIdx = null;
  ttRenderList(); ttRenderPreview();
}

function ttAutoGenerate() {
  const startStr = document.getElementById('tt-start')?.value || '07:30';
  const duration = parseInt(document.getElementById('tt-duration')?.value) || 50;
  const numP     = parseInt(document.getElementById('tt-periods')?.value)  || 8;
  Swal.fire({
    title: 'สร้างตารางอัตโนมัติ?',
    html: `จะล้างตารางเดิมและสร้างใหม่ <b>${numP} คาบ</b> คาบละ <b>${duration} นาที</b> เริ่ม <b>${startStr}</b> น.`,
    icon: 'question', showCancelButton: true,
    confirmButtonText: 'สร้างเลย', cancelButtonText: 'ยกเลิก', confirmButtonColor: '#0ea5e9'
  }).then(res => {
    if (!res.isConfirmed) return;
    const [sh, sm] = startStr.split(':').map(Number);
    const toTime = (min) => {
      const abs = sh*60 + sm + min;
      return `${String(Math.floor(abs/60)).padStart(2,'0')}:${String(abs%60).padStart(2,'0')}`;
    };
    _ttPeriods = [];
    for (let i = 1; i <= numP; i++) {
      _ttPeriods.push({ id:null, academic_year:_ttYear, slot_number:i, start_time:toTime((i-1)*duration), end_time:toTime(i*duration), label:null, is_break:false, color:null, sort_order:i });
    }
    ttRenderList(); ttRenderPreview();
    Swal.fire({ icon:'success', title:`สร้าง ${numP} คาบเรียบร้อย`, text:'กด "บันทึกทั้งหมด" เพื่อบันทึกลงฐานข้อมูล', timer:2500, showConfirmButton:false });
  });
}

function ttOpenAddPeriod() {
  const last = _ttPeriods[_ttPeriods.length-1];
  const ns = last?.end_time?.slice(0,5) || '08:00';
  const dur = parseInt(document.getElementById('tt-duration')?.value||50);
  const [h,m] = ns.split(':').map(Number);
  const ne = `${String(Math.floor((h*60+m+dur)/60)).padStart(2,'0')}:${String((h*60+m+dur)%60).padStart(2,'0')}`;
  _ttOpenPeriodModal({ idx:-1, start:ns, end:ne, label:'', is_break:false, color:'#6366f1', days_of_week:[] });
}
function ttOpenEdit(i) {
  const p = _ttPeriods[i];
  _ttOpenPeriodModal({ idx:i, start:p.start_time?.slice(0,5)||'', end:p.end_time?.slice(0,5)||'', label:p.label||'', is_break:!!p.is_break, color:p.color||'#6366f1', days_of_week:p.days_of_week||[] });
}
function _ttOpenPeriodModal({ idx, start, end, label, is_break, color, days_of_week }) {
  const modal = document.getElementById('tt-period-modal');
  if (!modal) return;
  document.getElementById('tt-m-idx').value     = idx;
  document.getElementById('tt-m-start').value   = start;
  document.getElementById('tt-m-end').value     = end;
  document.getElementById('tt-m-label').value   = label;
  document.getElementById('tt-m-break').checked = is_break;
  document.getElementById('tt-m-color').value   = color || '#6366f1';
  document.getElementById('tt-m-title').textContent = idx === -1 ? 'เพิ่มช่วงเวลา' : 'แก้ไขช่วงเวลา';
  // ตั้งค่า days_of_week checkboxes
  const dayChecks = document.querySelectorAll('.tt-m-day');
  dayChecks.forEach(cb => { cb.checked = days_of_week && days_of_week.includes(parseInt(cb.value)); });
  _ttToggleBreak();
  modal.classList.remove('hidden'); modal.classList.add('flex');
}
function _ttToggleBreak() {
  const isBreak  = document.getElementById('tt-m-break')?.checked;
  const labelInp = document.getElementById('tt-m-label');
  const colorRow = document.getElementById('tt-m-color-row');
  const daysRow  = document.getElementById('tt-m-days-row');
  if (labelInp) labelInp.placeholder = isBreak ? 'เช่น โฮมรูม, พักกลางวัน, ชุมนุม' : 'ไม่ระบุ = คาบปกติ';
  if (colorRow) colorRow.style.opacity = isBreak ? '1' : '0.35';
  if (daysRow)  { daysRow.style.opacity = isBreak ? '1' : '0.35'; daysRow.style.pointerEvents = isBreak ? '' : 'none'; }
}
function ttSavePeriodModal() {
  const idx      = parseInt(document.getElementById('tt-m-idx').value);
  const start    = document.getElementById('tt-m-start').value;
  const end      = document.getElementById('tt-m-end').value;
  const label    = document.getElementById('tt-m-label').value.trim() || null;
  const is_break = document.getElementById('tt-m-break').checked;
  const color    = is_break ? (document.getElementById('tt-m-color').value || null) : null;
  const days_of_week = is_break
    ? Array.from(document.querySelectorAll('.tt-m-day:checked')).map(c => parseInt(c.value))
    : [];
  if (!start || !end) { Swal.fire({ icon:'warning', title:'กรุณากรอกเวลาเริ่มและสิ้นสุด', timer:2000, showConfirmButton:false }); return; }
  const base = idx >= 0 ? _ttPeriods[idx] : {};
  const entry = { ...base, academic_year:_ttYear, slot_number: idx>=0 ? (base.slot_number||idx+1) : _ttPeriods.length+1, start_time:start, end_time:end, label, is_break, color, days_of_week, sort_order: idx>=0 ? (base.sort_order||idx+1) : _ttPeriods.length+1 };
  if (idx === -1) _ttPeriods.push(entry); else _ttPeriods[idx] = entry;
  const m = document.getElementById('tt-period-modal');
  m.classList.add('hidden'); m.classList.remove('flex');
  ttRenderList(); ttRenderPreview();
}
function ttDeletePeriod(i) { _ttPeriods.splice(i,1); ttRenderList(); ttRenderPreview(); }

async function ttSaveAll() {
  const year = _ttYear;
  if (!year) { Swal.fire({ icon:'warning', title:'ไม่พบปีการศึกษา', timer:2000, showConfirmButton:false }); return; }
  const startT = document.getElementById('tt-start')?.value || '07:30';
  const dur    = parseInt(document.getElementById('tt-duration')?.value) || 50;
  const numP   = parseInt(document.getElementById('tt-periods')?.value)  || 8;
  const btn = document.querySelector('[onclick="ttSaveAll()"]');
  if (btn) { btn.innerHTML='<i class="fa-solid fa-spinner fa-spin text-[10px]"></i> กำลังบันทึก...'; btn.disabled=true; }
  try {
    await supabaseAdmin.from('timetable_settings').upsert({ academic_year:year, periods_per_day:numP, period_duration:dur, school_start_time:startT, updated_at:new Date().toISOString() }, { onConflict:'academic_year' });
    await supabaseAdmin.from('timetable_periods').delete().eq('academic_year', year);
    if (_ttPeriods.length > 0) {
      const toInsert = _ttPeriods.map((p,i) => ({ academic_year:year, slot_number:i+1, start_time:p.start_time, end_time:p.end_time, label:p.label||null, is_break:!!p.is_break, color:p.color||null, days_of_week:p.days_of_week||[], sort_order:i+1 }));
      const { error } = await supabaseAdmin.from('timetable_periods').insert(toInsert);
      if (error) throw error;
    }
    await ttLoadPeriods();
    Swal.fire({ icon:'success', title:'บันทึกตารางเรียบร้อย', timer:1800, showConfirmButton:false });
  } catch(e) {
    Swal.fire({ icon:'error', title:'เกิดข้อผิดพลาด', text:e.message });
  } finally {
    if (btn) { btn.innerHTML='<i class="fa-solid fa-floppy-disk text-[10px]"></i> บันทึกทั้งหมด'; btn.disabled=false; }
  }
}

// ═══════════════════════════════════════════════════════════════════
// นำเข้านักเรียนจาก Excel (DMC / SchoolMIS)
// ═══════════════════════════════════════════════════════════════════

let _importRows     = [];   // parsed rows จาก Excel
let _importClsMap   = {};   // { "ป.1/1": classroom_id }
let _importAllCls   = [];   // classrooms จาก DB

// ── Mapping: ชื่อคอลัมน์ DMC → field ──────────────────────────────
const DMC_COL = {
  national_id:     'เลขประจำตัวนักเรียน',   // col index 2 (13 หลัก)
  student_no:      'เลขประจำตัวนักเรียน',   // col index 5 (เลขสั้น)
  grade_raw:       'ชั้น',
  room_raw:        'ห้อง',
  gender:          'เพศ',
  prefix:          'คำนำหน้าชื่อ',
  first_name:      'ชื่อ',
  last_name:       'นามสกุล',
  birth_date:      'วันเกิด',
  religion:        'ศาสนา',
  ethnicity:       'เชื้อชาติ',
  nationality:     'สัญชาติ',
  addr_no:         'บ้านเลขที่',
  addr_moo:        'หมู่',
  addr_road:       'ถนน/ซอย',
  addr_tambon:     'ตำบล',
  addr_amphoe:     'อำเภอ',
  addr_province:   'จังหวัด',
  parent_name:     'ชื่อผู้ปกครอง',
  parent_lastname: 'นามสกุลผู้ปกครอง',
  parent_relation: 'ความเกี่ยวข้องของผู้ปกครองกับนักเรียน',
  father_name:     'ชื่อบิดา',
  father_lastname: 'นามสกุลบิดา',
  mother_name:     'ชื่อมารดา',
  mother_lastname: 'นามสกุลมารดา',
};

function openImportStudents() {
  importGoStep(1);
  _importRows = [];
  document.getElementById('imp-file-input').value = '';
  const m = document.getElementById('import-students-modal');
  m.classList.remove('hidden'); m.classList.add('flex');
}
function closeImportStudents() {
  const m = document.getElementById('import-students-modal');
  m.classList.add('hidden'); m.classList.remove('flex');
}

// ── สลับ Step ────────────────────────────────────────────────────
function importGoStep(step) {
  [1,2,3].forEach(s => {
    document.getElementById(`imp-panel-${s}`).classList.toggle('hidden', s !== step);
    const badge = document.getElementById(`imp-step${s}-badge`);
    const label = document.getElementById(`imp-step${s}-label`);
    if (s < step) {
      badge.className = 'px-2.5 py-1 rounded-full font-semibold bg-emerald-500 text-white';
      badge.innerHTML = '<i class="fa-solid fa-check text-[10px]"></i>';
      label.className = 'font-semibold text-emerald-600';
    } else if (s === step) {
      badge.className = 'px-2.5 py-1 rounded-full font-semibold bg-sky-600 text-white';
      badge.textContent = s;
      label.className = 'font-semibold text-sky-600';
    } else {
      badge.className = 'px-2.5 py-1 rounded-full font-semibold bg-slate-200 text-slate-500';
      badge.textContent = s;
      label.className = 'text-slate-400';
    }
  });
  document.getElementById('imp-btn-back').classList.toggle('hidden', step <= 1);
  document.getElementById('imp-btn-next').classList.toggle('hidden', step !== 2);
  document.getElementById('imp-btn-import').classList.toggle('hidden', step !== 2);
}

// ── อ่านไฟล์ Excel ────────────────────────────────────────────────
function importHandleFile(file) {
  if (!file) return;
  if (!file.name.match(/\.(xlsx|xls)$/i)) {
    Swal.fire({ icon: 'warning', title: 'ไฟล์ไม่ถูกต้อง', text: 'กรุณาเลือกไฟล์ .xlsx หรือ .xls เท่านั้น', timer: 3000, showConfirmButton: false });
    return;
  }
  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const wb   = XLSX.read(e.target.result, { type: 'array', cellDates: false });
      const ws   = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

      if (json.length < 2) {
        Swal.fire({ icon: 'error', title: 'ไฟล์ว่างเปล่า', timer: 2000, showConfirmButton: false }); return;
      }

      const headers = json[0].map(h => String(h).trim());
      const dataRows = json.slice(1).filter(r => r.some(c => c !== ''));

      // Parse แต่ละแถว
      _importRows = dataRows.map(row => {
        const get = (colName, colIdx) => {
          const idx = colIdx !== undefined ? colIdx : headers.indexOf(colName);
          return idx >= 0 ? String(row[idx] || '').trim() : '';
        };

        // national_id = col 2 (13 หลัก), student_no = col 5 (เลขสั้น)
        const natId    = get('', 2);
        const stuNo    = get('', 5);
        const gradeRaw = get('ชั้น');
        const roomRaw  = get('ห้อง');
        const classKey = `${gradeRaw}/${roomRaw}`;

        // แปลงวันเกิด DD/MM/YYYY → YYYY-MM-DD
        const bdRaw = get('วันเกิด');
        let birthDate = null;
        if (bdRaw && bdRaw.includes('/')) {
          const parts = bdRaw.split('/');
          if (parts.length === 3) {
            let [d, m, y] = parts.map(Number);
            // DMC ใช้ พ.ศ. ถ้า y > 2500 แปลงเป็น ค.ศ.
            if (y > 2500) y = y - 543;
            birthDate = `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
          }
        }

        // รวมที่อยู่
        const addr = [
          get('บ้านเลขที่') ? `${get('บ้านเลขที่')}` : '',
          get('หมู่') ? `ม.${get('หมู่')}` : '',
          get('ถนน/ซอย') && get('ถนน/ซอย') !== '-' ? get('ถนน/ซอย') : '',
          get('ตำบล') ? `ต.${get('ตำบล')}` : '',
          get('อำเภอ') ? `อ.${get('อำเภอ')}` : '',
          get('จังหวัด') ? `จ.${get('จังหวัด')}` : '',
        ].filter(Boolean).join(' ');

        return {
          national_id:    natId,
          student_no:     stuNo,
          class_key:      classKey,
          name:           `${get('คำนำหน้าชื่อ')}${get('ชื่อ')} ${get('นามสกุล')}`.trim(),
          gender:         get('เพศ') === 'ช' ? 'ชาย' : get('เพศ') === 'ญ' ? 'หญิง' : get('เพศ'),
          birth_date:     birthDate,
          religion:       get('ศาสนา'),
          ethnicity:      get('เชื้อชาติ'),
          nationality:    get('สัญชาติ'),
          address:        addr,
          parent_name:    `${get('ชื่อผู้ปกครอง')} ${get('นามสกุลผู้ปกครอง')}`.trim(),
          parent_relation: get('ความเกี่ยวข้องของผู้ปกครองกับนักเรียน'),
          father_name:    `${get('ชื่อบิดา')} ${get('นามสกุลบิดา')}`.trim(),
          mother_name:    `${get('ชื่อมารดา')} ${get('นามสกุลมารดา')}`.trim(),
          is_active:      true,
        };
      });

      await importBuildPreview();
    } catch(err) {
      Swal.fire({ icon: 'error', title: 'อ่านไฟล์ไม่ได้', text: err.message });
    }
  };
  reader.readAsArrayBuffer(file);
}

// ── สร้าง Preview ─────────────────────────────────────────────────
async function importBuildPreview() {
  // โหลด classrooms จาก DB
  const { data: cls } = await supabaseAdmin.from('classrooms').select('id,name,level,grade,room');
  _importAllCls = cls || [];

  // หา unique class keys ในไฟล์
  const classKeys = [...new Set(_importRows.map(r => r.class_key))].sort();

  // สร้าง initial mapping: ลอง auto-match ชื่อห้อง
  _importClsMap = {};
  classKeys.forEach(key => {
    // key เช่น "ป.1/1", "อ.2/1", "ม.3/1"
    const match = _importAllCls.find(c =>
      c.name === key || c.name.replace(' ','') === key.replace(' ','')
    );
    _importClsMap[key] = match ? match.id : '';
  });

  // Summary cards
  const byClass = {};
  _importRows.forEach(r => { byClass[r.class_key] = (byClass[r.class_key]||0)+1; });
  document.getElementById('imp-summary').innerHTML = `
    <div class="bg-sky-50 border border-sky-200 rounded-xl p-4 text-center">
      <p class="text-2xl font-bold text-sky-700">${_importRows.length}</p>
      <p class="text-xs text-sky-600 mt-1">นักเรียนทั้งหมด</p>
    </div>
    <div class="bg-violet-50 border border-violet-200 rounded-xl p-4 text-center">
      <p class="text-2xl font-bold text-violet-700">${classKeys.length}</p>
      <p class="text-xs text-violet-600 mt-1">ห้องเรียน</p>
    </div>
    <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
      <p class="text-2xl font-bold text-emerald-700">${Object.values(_importClsMap).filter(Boolean).length}</p>
      <p class="text-xs text-emerald-600 mt-1">จับคู่ห้องได้อัตโนมัติ</p>
    </div>`;

  // Classroom mapping dropdowns
  const mapHtml = classKeys.map(key => {
    const count = byClass[key] || 0;
    const opts  = _importAllCls.map(c =>
      `<option value="${c.id}" ${_importClsMap[key]==c.id?'selected':''}>${c.name}</option>`
    ).join('');
    return `<div class="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
      <span class="font-bold text-sm text-slate-700 w-20 flex-shrink-0">${key}</span>
      <span class="text-xs text-slate-400">${count} คน →</span>
      <select class="flex-1 border border-slate-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-sky-300"
        onchange="_importClsMap['${key}']=this.value">
        <option value="">— ไม่จับคู่ —</option>
        ${opts}
      </select>
      ${_importClsMap[key] ? '<i class="fa-solid fa-circle-check text-emerald-500 flex-shrink-0"></i>' : '<i class="fa-solid fa-circle-exclamation text-amber-400 flex-shrink-0"></i>'}
    </div>`;
  }).join('');
  document.getElementById('imp-class-map').classList.remove('hidden');
  document.getElementById('imp-class-map-rows').innerHTML = mapHtml;

  // Preview table (5 แถวแรก)
  const previewCols = ['student_no','name','gender','birth_date','class_key','religion'];
  const colLabels   = { student_no:'เลขนักเรียน', name:'ชื่อ-นามสกุล', gender:'เพศ', birth_date:'วันเกิด', class_key:'ชั้น/ห้อง', religion:'ศาสนา' };
  document.getElementById('imp-preview-head').innerHTML = previewCols.map(c =>
    `<th class="px-3 py-2 text-left font-semibold text-slate-600 whitespace-nowrap">${colLabels[c]||c}</th>`
  ).join('');
  document.getElementById('imp-preview-body').innerHTML = _importRows.slice(0,5).map((r,i) =>
    `<tr class="${i%2?'bg-slate-50':'bg-white'}">
      ${previewCols.map(c=>`<td class="px-3 py-2 text-slate-700 whitespace-nowrap">${r[c]||'—'}</td>`).join('')}
    </tr>`
  ).join('');

  // ตรวจ duplicate national_id ในไฟล์
  const natIds = _importRows.map(r => r.national_id).filter(Boolean);
  const dupsInFile = natIds.filter((id,i) => natIds.indexOf(id) !== i);
  if (dupsInFile.length > 0) {
    document.getElementById('imp-dup-warn').classList.remove('hidden');
    document.getElementById('imp-dup-msg').innerHTML =
      `พบเลขประจำตัวซ้ำในไฟล์ <b>${dupsInFile.length} รายการ</b> — ระบบจะใช้แถวล่าสุดเมื่อซ้ำ`;
  }

  importGoStep(2);
}

// ── Execute Import ────────────────────────────────────────────────
async function importExecute() {
  const unmapped = Object.entries(_importClsMap).filter(([,v]) => !v);
  if (unmapped.length > 0) {
    const names = unmapped.map(([k]) => k).join(', ');
    const { isConfirmed } = await Swal.fire({
      icon: 'warning',
      title: 'มีห้องที่ยังไม่ได้จับคู่',
      html: `<b>${names}</b><br>นักเรียนในห้องเหล่านี้จะไม่ถูกนำเข้า ต้องการดำเนินการต่อไหม?`,
      showCancelButton: true,
      confirmButtonText: 'ดำเนินการต่อ',
      cancelButtonText: 'กลับไปแก้ไข',
      confirmButtonColor: '#0ea5e9'
    });
    if (!isConfirmed) return;
  }

  const btn = document.getElementById('imp-btn-import');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-xs"></i> กำลังนำเข้า...';
  btn.disabled = true;

  let inserted = 0, updated = 0, skipped = 0;
  const errors = [];

  for (const row of _importRows) {
    const clsId = _importClsMap[row.class_key] ? parseInt(_importClsMap[row.class_key]) : null;
    if (!clsId) { skipped++; continue; }

    const obj = {
      student_no:      row.student_no     || null,
      national_id:     row.national_id    || null,
      name:            row.name,
      gender:          row.gender         || null,
      birth_date:      row.birth_date     || null,
      classroom_id:    clsId,
      religion:        row.religion       || null,
      ethnicity:       row.ethnicity      || null,
      nationality:     row.nationality    || null,
      address:         row.address        || null,
      parent_name:     row.parent_name    || null,
      parent_relation: row.parent_relation || null,
      father_name:     row.father_name    || null,
      mother_name:     row.mother_name    || null,
      is_active:       true,
    };

    // Upsert โดยใช้ national_id เป็น key (ถ้ามี) ไม่งั้น insert ใหม่
    if (obj.national_id) {
      const { data: exist } = await supabaseAdmin
        .from('students').select('id').eq('national_id', obj.national_id).single();
      if (exist) {
        const { error } = await supabaseAdmin.from('students').update(obj).eq('id', exist.id);
        if (error) errors.push(`${obj.name}: ${error.message}`);
        else updated++;
      } else {
        const { error } = await supabaseAdmin.from('students').insert(obj);
        if (error) errors.push(`${obj.name}: ${error.message}`);
        else inserted++;
      }
    } else {
      const { error } = await supabaseAdmin.from('students').insert(obj);
      if (error) errors.push(`${obj.name}: ${error.message}`);
      else inserted++;
    }
  }

  // แสดงผล
  importGoStep(3);
  document.getElementById('imp-result-icon').textContent = errors.length > 0 ? '⚠️' : '✅';
  document.getElementById('imp-result-title').textContent = errors.length > 0
    ? `นำเข้าเสร็จสิ้น (มีบางรายการผิดพลาด)`
    : `นำเข้าสำเร็จทั้งหมด`;
  document.getElementById('imp-result-sub').innerHTML =
    `เพิ่มใหม่ <b class="text-emerald-600">${inserted}</b> คน &nbsp;·&nbsp;
     อัปเดต <b class="text-sky-600">${updated}</b> คน &nbsp;·&nbsp;
     ข้าม <b class="text-slate-500">${skipped}</b> คน
     ${errors.length > 0 ? `<br><span class="text-red-500 text-xs">${errors.slice(0,3).join('<br>')}</span>` : ''}`;

  document.getElementById('imp-btn-import').classList.add('hidden');
  // รีโหลดรายชื่อนักเรียน
  if (typeof fetchStudents === 'function') await fetchStudents();
}
