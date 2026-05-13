// Auto-extracted from admin.html
// Do not edit admin.html JS directly — edit this file instead

const SUPABASE_URL = 'https://dazypxnsfwdwrqluicbc.supabase.co'; const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRhenlweG5zZndkd3JxbHVpY2JjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcxNDkzMDIsImV4cCI6MjA4MjcyNTMwMn0.hAxjy_poDer5ywgRAZwzTkXF-OAcpduLxESW3v5adxo';
let supabaseAdmin;
try { supabaseAdmin = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY); } catch (e) { console.error("Supabase Init Error:", e); }

// ============ COLLAPSIBLE MENU ============
function toggleGroup(btn) {
  const items = btn.nextElementSibling;
  const isOpen = items.classList.contains('open');
  btn.classList.toggle('expanded', !isOpen);
  items.classList.toggle('open', !isOpen);
}

// ============ CLOCK ============
function updateClock() {
  const el = document.getElementById('current-time');
  if (el) {
    const now = new Date();
    el.textContent = now.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' ' + now.toLocaleTimeString('th-TH');
  }
}
updateClock();
setInterval(updateClock, 1000);

// ============ SCHEMAS ============
const SCHEMAS = {
  school_info: {
    title: "ข้อมูลโรงเรียน", fields: [
      { type: "header", label: "--- 1. ข้อมูลพื้นฐาน ---" },
      { key: "school_code_10", label: "รหัสโรงเรียน 10 หลัก", type: "text" },
      { key: "smis_code_8", label: "รหัส Smis 8 หลัก", type: "text" },
      { key: "obec_code_6", label: "รหัส Obec 6 หลัก", type: "text" },
      { key: "school_name", label: "ชื่อสถานศึกษา (ไทย)", type: "text" },
      { key: "school_name_en", label: "ชื่อสถานศึกษา (อังกฤษ)", type: "text" },
      { key: "affiliation", label: "สังกัด", type: "text" },
      { key: "address", label: "ที่อยู่", type: "textarea", rows: 3 },

      { type: "header", label: "--- 2. เกี่ยวกับโรงเรียน ---" },
      { key: "founding_date", label: "วันที่ก่อตั้ง (เพื่อคำนวณอายุ)", type: "date" },
      { key: "history", label: "ประวัติของโรงเรียน", type: "textarea", rows: 5 },
      { key: "philosophy", label: "ปรัชญา", type: "text" },
      { key: "vision", label: "วิสัยทัศน์", type: "textarea", rows: 3 },
      { key: "mission", label: "พันธกิจ", type: "textarea", rows: 3 },

      { type: "header", label: "--- 3. อัตลักษณ์ & เอกลักษณ์ ---" },
      { key: "motto", label: "คำขวัญ", type: "text" },
      { key: "identity", label: "อัตลักษณ์", type: "text" },
      { key: "uniqueness", label: "เอกลักษณ์", type: "text" },

      { type: "header", label: "--- 4. รูปภาพ & สี ---" },
      { key: "logo_url", label: "ตราสัญลักษณ์ (URL รูป)", type: "url" },
      { key: "uniform_url", label: "รูปเครื่องแบบนักเรียน (URL รูป)", type: "url" },
      { key: "color_code_1", label: "สีประจำโรงเรียน 1", type: "color" },
      { key: "color_code_2", label: "สีประจำโรงเรียน 2", type: "color" },

      { type: "header", label: "--- 5. สื่อ & Social & แผนที่ ---" },
      { key: "vtr_url", label: "VTR (Youtube Link)", type: "url" },
      { key: "song_url", label: "เพลงโรงเรียน (File URL)", type: "url" },
      { key: "facebook", label: "Facebook URL", type: "url" },
      { key: "show_facebook_feed", label: "แสดง Facebook Feed ในหน้าแรก", type: "select", options: ["เปิดใช้งาน", "ปิดการใช้งาน"] },
      { key: "youtube", label: "Youtube Channel URL", type: "url" },
      { key: "map_embed", label: "Google Maps Embed Code (วางโค้ด iframe ที่นี่)", type: "textarea", rows: 4 },

      { type: "header", label: "--- 6. ป๊อปอัพประกาศพิเศษ (Popup Announcement) ---" },
      { key: "popup_img", label: "URL รูปภาพประกาศ (แสดงเมื่อเข้าเว็บ)", type: "url" },
      { key: "show_popup", label: "สถานะการแสดงป๊อปอัพ", type: "select", options: ["เปิดใช้งาน", "ปิดการใช้งาน"] },

      { type: "header", label: "--- 7. ข้อความวิ่งด้านบนเว็บ (Ticker) ---" },
      { key: "ticker_text", label: "ข้อความวิ่ง (คั่นแต่ละข้อความด้วย | เช่น ยินดีต้อนรับ | เปิดรับสมัคร ป.1 | )", type: "textarea", rows: 3 },

    ]
  },

  personnel: { title: "บุคลากรปัจจุบัน", fields: [{ key: "name", label: "ชื่อ-สกุล", type: "text", required: true }, { key: "role", label: "ตำแหน่ง", type: "text", required: true }, { key: "image", label: "รูปภาพ (URL)", type: "url" }] },
  personnel_history: { title: "ทำเนียบบุคลากร", fields: [{ key: "name", label: "ชื่อ-สกุล", type: "text" }, { key: "role", label: "ตำแหน่ง", type: "text" }, { key: "year", label: "ปี/วาระ (เช่น 2560-2564)", type: "text" }, { key: "image", label: "รูปภาพ (URL)", type: "url" }] },
  student_data: { title: "ข้อมูลจำนวนนักเรียน", fields: [{ key: "grade", label: "ระดับชั้น", type: "text" }, { key: "male", label: "ชาย (คน)", type: "number" }, { key: "female", label: "หญิง (คน)", type: "number" }] },
  school_board: { title: "คณะกรรมการสถานศึกษา", fields: [{ key: "name", label: "ชื่อ-สกุล", type: "text" }, { key: "role", label: "ตำแหน่ง", type: "text" }, { key: "image", label: "รูปภาพ (URL)", type: "url" }] },
  student_council: { title: "สภานักเรียน", fields: [{ key: "name", label: "ชื่อ-สกุล", type: "text" }, { key: "role", label: "ตำแหน่ง", type: "text" }, { key: "image", label: "รูปภาพ (URL)", type: "url" }] },
  news: { title: "ข่าวประชาสัมพันธ์", fields: [{ key: "title", label: "หัวข้อข่าว", type: "text", required: true }, { key: "academic_year", label: "ปีการศึกษา (เช่น 2568)", type: "text" }, { key: "date", label: "วันที่", type: "date" }, { key: "image", label: "รูปภาพ (URL)", type: "url" }, { key: "link", label: "ลิงก์อ่านต่อ", type: "url" }] },
  eservices: { title: "ลิงก์ระบบสารสนเทศ", fields: [{ key: "title", label: "ชื่อระบบ", type: "text", required: true }, { key: "url", label: "URL ปลายทาง", type: "url", required: true }] },
  onet: { title: "ผลสัมฤทธิ์ O-NET", fields: [{ key: "title", label: "ชื่อเอกสาร", type: "text" }, { key: "tag", label: "ปีการศึกษา", type: "text" }, { key: "file_url", label: "ไฟล์ (URL)", type: "url" }, { key: "date", label: "วันที่", type: "date" }] },
  nt: { title: "ผลสัมฤทธิ์ NT", fields: [{ key: "title", label: "ชื่อเอกสาร", type: "text" }, { key: "tag", label: "ปีการศึกษา", type: "text" }, { key: "file_url", label: "ไฟล์ (URL)", type: "url" }, { key: "date", label: "วันที่", type: "date" }] },
  rt: { title: "ผลสัมฤทธิ์ RT", fields: [{ key: "title", label: "ชื่อเอกสาร", type: "text" }, { key: "tag", label: "ปีการศึกษา", type: "text" }, { key: "file_url", label: "ไฟล์ (URL)", type: "url" }, { key: "date", label: "วันที่", type: "date" }] },
  teacher_awards: { title: "ผลงานครู", fields: [{ key: "name", label: "ชื่อครู", type: "text" }, { key: "title", label: "รางวัล", type: "text" }, { key: "program", label: "รายการ", type: "text" }, { key: "competition", label: "รายการแข่ง", type: "text" }, { key: "image", label: "รูปภาพ/เกียรติบัตร", type: "url" }] },
  student_awards: { title: "ผลงานนักเรียน", fields: [{ key: "students", label: "ชื่อนักเรียน", type: "text" }, { key: "title", label: "รางวัล", type: "text" }, { key: "program", label: "รายการ", type: "text" }, { key: "competition", label: "รายการแข่ง", type: "text" }, { key: "image", label: "รูปภาพ/เกียรติบัตร", type: "url" }] },
  school_awards: { title: "ผลงานโรงเรียน", fields: [{ key: "title", label: "ชื่อรางวัล", type: "text" }, { key: "date", label: "วันที่", type: "date" }, { key: "image", label: "รูปภาพ", type: "url" }] },
  innovations: { title: "นวัตกรรม", fields: [{ key: "title", label: "ชื่อนวัตกรรม", type: "text" }, { key: "creator", label: "ผู้จัดทำ", type: "text" }, { key: "subject", label: "วิชา", type: "text" }, { key: "class", label: "ระดับชั้น", type: "text" }, { key: "fileUrl", label: "ไฟล์ผลงาน (URL)", type: "url" }, { key: "coverImageUrl", label: "รูปปก (URL)", type: "url" }] },
  onet_settings: {
    title: "รูปสรุปผล O-NET", singleRow: true, fields: [
      { key: "img_1", label: "รูปที่ 1 — ปีล่าสุด (URL)", type: "url" },
      { key: "img_2", label: "รูปที่ 2 (URL)", type: "url" },
      { key: "img_3", label: "รูปที่ 3 (URL)", type: "url" },
      { key: "img_4", label: "รูปที่ 4 — เปรียบเทียบย้อนหลัง (URL)", type: "url" }
    ]
  },
  nt_settings: {
    title: "รูปสรุปผล NT", singleRow: true, fields: [
      { key: "img_1", label: "รูปที่ 1 — ปีล่าสุด (URL)", type: "url" },
      { key: "img_2", label: "รูปที่ 2 (URL)", type: "url" },
      { key: "img_3", label: "รูปที่ 3 (URL)", type: "url" },
      { key: "img_4", label: "รูปที่ 4 — เปรียบเทียบย้อนหลัง (URL)", type: "url" }
    ]
  },
  rt_settings: {
    title: "รูปสรุปผล RT", singleRow: true, fields: [
      { key: "img_1", label: "รูปที่ 1 — ปีล่าสุด (URL)", type: "url" },
      { key: "img_2", label: "รูปที่ 2 (URL)", type: "url" },
      { key: "img_3", label: "รูปที่ 3 (URL)", type: "url" },
      { key: "img_4", label: "รูปที่ 4 — เปรียบเทียบย้อนหลัง (URL)", type: "url" }
    ]
  },
  documents: { title: "เอกสารราชการ", fields: [{ key: "title", label: "ชื่อเอกสาร", type: "text" }, { key: "category", label: "หมวดหมู่", type: "text" }, { key: "fileUrl", label: "ไฟล์ (URL)", type: "url" }, { key: "uploadDate", label: "วันที่", type: "date" }] },
  forms: { title: "แบบฟอร์ม", fields: [{ key: "title", label: "ชื่อแบบฟอร์ม", type: "text" }, { key: "category", label: "หมวดหมู่", type: "text" }, { key: "fileUrl", label: "ไฟล์ (URL)", type: "url" }, { key: "uploadDate", label: "วันที่", type: "date" }] },
  calendar_events: {
    title: "ปฏิทินกิจกรรม", fields: [
      { key: "title", label: "ชื่อกิจกรรม", type: "text", required: true },
      { key: "type", label: "ประเภทกิจกรรม", type: "select", options: ["academic", "activity", "holiday", "exam", "other"] },
      { key: "start_date", label: "วันที่เริ่ม", type: "date", required: true },
      { key: "end_date", label: "วันที่สิ้นสุด (ถ้ามี)", type: "date" },
      { key: "description", label: "รายละเอียด", type: "text" },
      { key: "location", label: "สถานที่", type: "text" }
    ]
  },
  gallery_albums: {
    title: "แกลลอรี่อัลบั้ม", fields: [
      { key: "title", label: "ชื่ออัลบั้ม", type: "text", required: true },
      { key: "description", label: "คำอธิบาย", type: "text" },
      { key: "category", label: "หมวดหมู่", type: "select", options: ["academic", "activity", "sport", "ceremony", "other"] },
      { key: "album_url", label: "Link อัลบั้ม (Google Photos / Drive / อื่นๆ)", type: "url", required: true },
      { key: "cover_url", label: "URL รูปปกอัลบั้ม (ไม่บังคับ)", type: "url" },
      { key: "event_date", label: "วันที่จัดกิจกรรม", type: "date" },
      { key: "academic_year", label: "ปีการศึกษา (เช่น 2568)", type: "text" }
    ]
  }
};

let currentSection, currentData;
async function checkAuth() { try { const { data: { session } } = await supabaseAdmin.auth.getSession(); if (!session) window.location.href = 'index.html'; } catch (e) { } }
async function refreshYearBadge() {
  try {
    const { data: s } = await supabaseAdmin
      .from('school_settings').select('current_year,current_semester').eq('id', 1).single();
    if (!s) return;
    const badge = document.getElementById('year-sem-badge');
    const yr = document.getElementById('badge-year');
    const sem = document.getElementById('badge-sem');
    if (badge) badge.classList.remove('hidden');
    if (yr) yr.textContent = `ปีการศึกษา ${s.current_year}`;
    if (sem) sem.textContent = `ภาคเรียนที่ ${s.current_semester}`;
  } catch (e) { /* silent */ }
}
checkAuth(); refreshYearBadge();
async function logout() { await supabaseAdmin.auth.signOut(); window.location.href = 'index.html'; }

async function loadSection(sec) {
  currentSection = sec; const s = SCHEMAS[sec];

  // ถ้า sec ไม่มีใน SCHEMAS ให้ route ไปฟังก์ชันเฉพาะแทน
  if (sec === 'school_settings') { await loadSettingsSection(); return; }
  if (!s) { console.warn('loadSection: no schema for', sec); return; }

  const main = document.getElementById('main-area');
  main.innerHTML = `<div class="h-full flex items-center justify-center"><div class="flex flex-col items-center gap-3"><div class="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center"><i class="fa-solid fa-spinner fa-spin text-2xl text-indigo-500"></i></div><p class="text-sm text-slate-400 font-medium">กำลังโหลดข้อมูล...</p></div></div>`;

  // Update breadcrumb
  document.getElementById('breadcrumb-text').textContent = s.title;

  // Update active menu
  document.querySelectorAll('.admin-menu-item').forEach(el => el.classList.remove('active'));
  if (event && event.currentTarget) event.currentTarget.classList.add('active');

  if (sec === 'school_info') {
    const { data } = await supabaseAdmin.from(sec).select('*').limit(1).single();
    renderForm(data || {});
  } else {
    const { data } = await supabaseAdmin.from(sec).select('*').order('id', { ascending: false });
    currentData = data; renderList(s);
  }
}

function renderForm(data) {
  const f = SCHEMAS['school_info'].fields.map(field => {
    if (field.type === 'header') return `<div class="pt-6 pb-2 first:pt-0"><h3 class="font-bold text-indigo-600 text-sm tracking-wide flex items-center gap-2"><div class="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>${field.label.replace(/---/g, '').trim()}</h3><div class="h-px bg-gradient-to-r from-indigo-100 to-transparent mt-2"></div></div>`;
    let val = data[field.key] || '';

    if (field.key === 'show_popup') {
      val = (data[field.key] === true) ? "เปิดใช้งาน" : "ปิดการใช้งาน";
    }
    if (field.key === 'show_facebook_feed') {
      val = (data[field.key] === true || data[field.key] === 'เปิดใช้งาน') ? "เปิดใช้งาน" : "ปิดการใช้งาน";
    }

    let inp;
    const inputClass = "w-full border border-slate-200 px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-white text-sm hover:border-slate-300";

    if (field.type === 'textarea') {
      inp = `<textarea id="si-${field.key}" class="${inputClass} resize-none" rows="${field.rows}">${val}</textarea>`;
    } else if (field.type === 'color') {
      inp = `<div class="flex items-center gap-3"><input type="color" id="si-${field.key}" value="${val || '#000000'}" class="h-10 w-16 border border-slate-200 rounded-xl cursor-pointer"><span class="text-xs text-slate-400">เลือกสี</span></div>`;
    } else if (field.type === 'select') {
      inp = `<select id="si-${field.key}" class="${inputClass}">
                    ${field.options.map(opt => `<option value="${opt}" ${val === opt ? 'selected' : ''}>${opt}</option>`).join('')}
                </select>`;
    } else {
      inp = `<input type="${field.type}" id="si-${field.key}" value="${val}" class="${inputClass}">`;
    }

    // URL fields ที่เป็นรูปภาพ → เพิ่มปุ่มอัปโหลด
    if (field.type === 'url' && _isImageField(field.label)) {
      inp = _imgFieldHtml(inp, `si-${field.key}`, val);
    }

    return `<div><label class="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">${field.label}</label>${inp}</div>`;
  }).join('');

  document.getElementById('main-area').innerHTML = `<div class="max-w-4xl mx-auto animate-fade-in-up">
            <div class="bg-white p-8 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100">
                <div class="flex items-center gap-3 mb-8 pb-6 border-b border-slate-100">
                    <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-lg shadow-lg shadow-indigo-500/30">
                        <i class="fa-solid fa-school"></i>
                    </div>
                    <div>
                        <h2 class="text-xl font-bold text-slate-800">ข้อมูลโรงเรียน</h2>
                        <p class="text-xs text-slate-400">จัดการข้อมูลพื้นฐานของสถานศึกษา</p>
                    </div>
                </div>
                <form id="school-info-form" class="space-y-4">
                    <input type="hidden" id="si-id" value="${data.id || ''}">
                    ${f}
                    <div class="pt-6">
                        <button type="button" onclick="saveSchoolInfo()" class="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 transition-all text-sm flex items-center justify-center gap-2">
                            <i class="fa-solid fa-floppy-disk"></i> บันทึกข้อมูลโรงเรียน
                        </button>
                    </div>
                </form>
            </div>
        </div>`;
}

async function saveSchoolInfo() {
  const data = {}; const id = document.getElementById('si-id').value;
  SCHEMAS['school_info'].fields.forEach(f => {
    if (f.key) {
      let val = document.getElementById(`si-${f.key}`).value;
      if (f.key === 'show_popup') {
        data[f.key] = (val === "เปิดใช้งาน");
      } else if (f.key === 'show_facebook_feed') {
        data[f.key] = (val === "เปิดใช้งาน");
      } else {
        data[f.key] = val;
      }
    }
  });
  const { error } = id ? await supabaseAdmin.from('school_info').update(data).eq('id', id) : await supabaseAdmin.from('school_info').insert([data]);
  if (error) Swal.fire({ icon: 'error', title: 'Error', text: error.message, confirmButtonColor: '#6366f1' });
  else Swal.fire({ icon: 'success', title: 'สำเร็จ', text: 'บันทึกเรียบร้อย', confirmButtonColor: '#6366f1' });
}

function renderList(s) {
  const main = document.getElementById('main-area'); const key = s.fields[0].key;
  let h = `<div class="animate-fade-in-up">
            <div class="flex justify-between items-center mb-6">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-sm shadow-lg shadow-indigo-500/30">
                        <i class="fa-solid fa-database"></i>
                    </div>
                    <div>
                        <h2 class="text-xl font-bold text-slate-800">${s.title}</h2>
                        <p class="text-xs text-slate-400">${currentData ? currentData.length : 0} รายการ</p>
                    </div>
                </div>
                <button onclick="openModal()" class="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-500/20 font-semibold flex items-center gap-2 text-sm transition-all hover:shadow-xl hover:shadow-indigo-500/30">
                    <i class="fa-solid fa-plus"></i> เพิ่มข้อมูล
                </button>
            </div>
            <div class="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
                <div class="divide-y divide-slate-50">`;

  if (!currentData || !currentData.length) {
    h += `<div class="p-12 text-center">
                <div class="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 text-2xl mx-auto mb-3"><i class="fa-solid fa-inbox"></i></div>
                <p class="text-slate-400 font-medium">ยังไม่มีข้อมูล</p>
                <p class="text-xs text-slate-300 mt-1">กดปุ่ม "เพิ่มข้อมูล" เพื่อเริ่มต้น</p>
            </div>`;
  } else {
    currentData.forEach(i => {
      const imgUrl = i.image || i.imageUrl || i.coverImageUrl || i.cover_url || null;
      const thumbHtml = imgUrl
        ? `<div class="w-10 h-10 rounded-xl overflow-hidden border border-slate-200 flex-shrink-0"><img src="${imgUrl}" class="w-full h-full object-cover" onerror="this.parentElement.innerHTML='<div class=\'w-full h-full bg-indigo-50 flex items-center justify-center text-indigo-400 text-xs\'><i class=\'fa-solid fa-image\'></i></div>'"></div>`
        : `<div class="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 text-indigo-500 flex items-center justify-center font-bold text-sm border border-indigo-100/50 flex-shrink-0">${i.id}</div>`;
      const subInfo = i.academic_year ? `<span class="text-xs text-slate-400 ml-2 bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded font-medium">ปี ${i.academic_year}</span>` : (i.start_date ? `<span class="text-xs text-slate-400 ml-2">${i.start_date}</span>` : (i.date ? `<span class="text-xs text-slate-400 ml-2">${i.date}</span>` : ''));
      h += `<div class="px-5 py-4 flex justify-between items-center hover:bg-slate-50/80 transition-all group">
                <div class="flex items-center gap-4">
                    ${thumbHtml}
                    <div>
                        <div class="font-semibold text-slate-700 text-sm group-hover:text-indigo-600 transition-colors">${i[key] || '-'}</div>
                        ${subInfo}
                    </div>
                </div>
                <div class="flex gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                    <button onclick="editItem('${i.id}')" class="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-500 hover:bg-indigo-100 flex items-center justify-center transition-all text-xs">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button onclick="deleteItem('${i.id}')" class="w-9 h-9 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 flex items-center justify-center transition-all text-xs">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>`;
    });
  }
  h += `</div></div></div>`; main.innerHTML = h;
  setTimeout(postRenderEnhance, 80);
}

function openModal(isEdit = false, id = null) {
  const schema = SCHEMAS[currentSection];
  document.getElementById('modal-title').innerHTML = `<div class="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center"><i class="fa-solid fa-${isEdit ? 'pen-to-square' : 'plus-circle'} text-indigo-500 text-sm"></i></div> ${isEdit ? 'แก้ไขข้อมูล' : 'เพิ่มข้อมูลใหม่'}`;
  document.getElementById('field-id').value = id || '';
  let item = (isEdit && id) ? currentData.find(d => d.id == id) || {} : {};
  const inputClass = "w-full border border-slate-200 px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-white text-sm hover:border-slate-300";
  document.getElementById('form-fields').innerHTML = schema.fields.map(f => {
    if (f.type === 'header') return '';
    let val = item[f.key] || '';
    let inp = f.type === 'select' ? `<select name="${f.key}" class="${inputClass}">${f.options.map(o => `<option value="${o}" ${val === o ? 'selected' : ''}>${o}</option>`).join('')}</select>` : `<input type="${f.type}" name="${f.key}" id="field-${f.key}" value="${val}" class="${inputClass}" ${f.required ? 'required' : ''}>`;
    // URL fields ที่เป็นรูปภาพ → เพิ่มปุ่มอัปโหลด
    if (f.type === 'url' && _isImageField(f.label)) {
      inp = _imgFieldHtml(inp, `field-${f.key}`, val);
    }
    return `<div class="mb-4"><label class="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">${f.label}</label>${inp}</div>`;
  }).join('');
  document.getElementById('modal').classList.remove('hidden');
}
function closeModal() { document.getElementById('modal').classList.add('hidden'); }
window.editItem = (id) => openModal(true, id);

async function submitForm() {
  const form = document.getElementById('data-form'); if (!form.checkValidity()) { form.reportValidity(); return; }
  const formData = new FormData(form); const data = Object.fromEntries(formData.entries());
  const id = data.id; delete data.id; Object.keys(data).forEach(k => { if (data[k] === '') data[k] = null; });
  const { error } = id ? await supabaseAdmin.from(currentSection).update(data).eq('id', id) : await supabaseAdmin.from(currentSection).insert([data]);
  if (error) Swal.fire({ icon: 'error', title: 'Error', text: error.message, confirmButtonColor: '#6366f1' });
  else { closeModal(); loadSection(currentSection); Swal.fire({ icon: 'success', title: 'สำเร็จ', text: 'บันทึกข้อมูลเรียบร้อย', confirmButtonColor: '#6366f1' }); }
}
async function deleteItem(id) {
  const result = await Swal.fire({
    title: 'ยืนยันการลบ?',
    text: 'ข้อมูลนี้จะถูกลบถาวร',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'ลบ',
    cancelButtonText: 'ยกเลิก'
  });
  if (!result.isConfirmed) return;
  const { error } = await supabaseAdmin.from(currentSection).delete().eq('id', id);
  if (!error) loadSection(currentSection);
}


// ── Google Drive URL converter ──
function _gdriveToDirectUrl(url) {
  if (!url) return url;
  // รูปแบบ 1: /file/d/ID/view หรือ /file/d/ID/edit
  const m1 = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (m1) return `https://drive.google.com/uc?export=view&id=${m1[1]}`;
  // รูปแบบ 2: id=ID (query param)
  const m2 = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m2) return `https://drive.google.com/uc?export=view&id=${m2[1]}`;
  // รูปแบบ 3: open?id=ID
  const m3 = url.match(/open\?id=([a-zA-Z0-9_-]+)/);
  if (m3) return `https://drive.google.com/uc?export=view&id=${m3[1]}`;
  return url; // ไม่ใช่ Drive URL → คืนค่าเดิม
}

function _isGdriveUrl(url) {
  return url && url.includes('drive.google.com');
}

// กด "Google Drive" → popup อธิบาย + input ใส่ลิงก์
window.pasteGDrive = function (inputId) {
  Swal.fire({
    title: '<span style="font-size:16px;font-weight:600">วาง Link Google Drive</span>',
    html: `<div style="text-align:left;font-size:13px;color:#64748b;line-height:1.7">
                <b style="color:#334155">ขั้นตอน:</b><br>
                1. เปิด Google Drive → คลิกขวารูป → แชร์<br>
                2. เปลี่ยนเป็น "ทุกคนที่มีลิงก์"<br>
                3. คัดลอก Link แล้ววางด้านล่าง
            </div>
            <input type="text" id="gdrive-input" placeholder="https://drive.google.com/file/d/..."
                style="width:100%;margin-top:12px;padding:10px 14px;border:1.5px solid #e2e8f0;border-radius:10px;font-size:13px;outline:none;box-sizing:border-box"
                onfocus="this.style.borderColor='#6366f1'"
                onblur="this.style.borderColor='#e2e8f0'">`,
    showCancelButton: true,
    confirmButtonText: 'แปลง URL',
    cancelButtonText: 'ยกเลิก',
    confirmButtonColor: '#6366f1',
    preConfirm: () => {
      const raw = document.getElementById('gdrive-input').value.trim();
      if (!raw) { Swal.showValidationMessage('กรุณาวาง Link'); return false; }
      const converted = _gdriveToDirectUrl(raw);
      if (converted === raw && !raw.includes('uc?export=view')) {
        Swal.showValidationMessage('ไม่พบ Google Drive URL — ลองคัดลอก link ใหม่');
        return false;
      }
      return converted;
    }
  }).then(result => {
    if (!result.isConfirmed) return;
    const url = result.value;
    // ใส่ URL ในช่อง input
    const inp = document.getElementById(inputId)
      || document.querySelector(`[name="${inputId.split('-').slice(1).join('-')}"]`);
    if (inp) {
      inp.value = url;
      inp.classList.add('gdrive-converted');
      setTimeout(() => inp.classList.remove('gdrive-converted'), 600);
      inp.dispatchEvent(new Event('input'));
    }
    // อัปเดต preview
    const prevImg = document.getElementById(`prev-${inputId}`);
    if (prevImg) { prevImg.src = url; prevImg.style.display = 'block'; }
  });
};

// รูป label keywords ที่ควรมีปุ่มอัปโหลด
const _IMG_KEYWORDS = ['รูป', 'image', 'logo', 'cover', 'popup', 'uniform', 'photo', 'img'];
// link label keywords ที่ไม่ควรมีปุ่ม
const _LINK_KEYWORDS = ['facebook', 'youtube', 'vtr', 'youtube', 'google maps', 'embed', 'link', 'ลิงก์', 'เพลง', 'file url', 'ไฟล์'];

function _isImageField(label) {
  const l = label.toLowerCase();
  const hasImg = _IMG_KEYWORDS.some(k => l.includes(k));
  const hasLink = _LINK_KEYWORDS.some(k => l.includes(k));
  return hasImg && !hasLink;
}

// สร้าง HTML wrapper สำหรับ url input + ปุ่ม + thumbnail
function _imgFieldHtml(inputHtml, inputId, currentUrl, extraCls = '') {
  const thumb = currentUrl
    ? `<img src="${currentUrl}" id="prev-${inputId}" class="img-preview-thumb" style="display:block" onerror="this.style.display='none'">`
    : `<img id="prev-${inputId}" class="img-preview-thumb">`;
  return `<div class="img-field-wrap ${extraCls}">
            ${inputHtml}
            <button type="button" class="gdrive-btn" title="วาง Link จาก Google Drive"
                onclick="pasteGDrive('${inputId}')">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style="flex-shrink:0">
                    <path d="M12 2L2 19h20L12 2z" fill="#4285F4" opacity=".2"/>
                    <path d="M2 19l6.5-11.25L12 13l-3.5 6H2z" fill="#0F9D58"/>
                    <path d="M22 19l-6.5-11.25L12 13l3.5 6H22z" fill="#FBBC05"/>
                    <path d="M8.5 7.75L12 2l3.5 5.75H8.5z" fill="#4285F4"/>
                    <path d="M8.5 13H15.5L12 19L8.5 13z" fill="#EA4335" opacity=".8"/>
                </svg>
                Drive
            </button>
            <button type="button" class="upload-img-btn" id="upbtn-${inputId}"
                onclick="uploadImg('${inputId}')">
                <i class="fa-solid fa-arrow-up-from-bracket text-xs"></i> อัปโหลด
            </button>
            ${thumb}
        </div>`;
}

// อัปโหลดรูปจริง → Supabase Storage bucket "images"
// ── ตรวจ MIME type จริงแล้วแปลงนามสกุลให้ถูกต้อง ──
// แก้ปัญหารูปจาก LINE / HEIC / ไม่มีนามสกุล
const _MIME_TO_EXT = {
  'image/jpeg': 'jpg', 'image/jpg': 'jpg',
  'image/png': 'png', 'image/gif': 'gif',
  'image/webp': 'webp', 'image/heic': 'jpg',
  'image/heif': 'jpg', 'image/bmp': 'jpg',
  'image/tiff': 'jpg', 'image/avif': 'webp'
};

async function _getFixedFile(file) {
  // ดึง extension จาก MIME type จริง
  const mime = file.type || 'image/jpeg';
  const ext = _MIME_TO_EXT[mime] || 'jpg';

  // ถ้า HEIC → แปลงเป็น JPEG ก่อนอัปโหลด (ผ่าน canvas)
  if (mime === 'image/heic' || mime === 'image/heif') {
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width; canvas.height = bitmap.height;
      canvas.getContext('2d').drawImage(bitmap, 0, 0);
      const blob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.92));
      return new File([blob], `img_${Date.now()}.jpg`, { type: 'image/jpeg' });
    } catch (e) { /* fallback */ }
  }

  // สร้างชื่อไฟล์ใหม่ที่ clean เสมอ
  const safeName = `img_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.${ext}`;
  return new File([file], safeName, { type: mime === 'image/heic' ? 'image/jpeg' : mime });
}

window.uploadImg = async function (inputId) {
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.onchange = async () => {
    const file = fileInput.files[0];
    if (!file) return;

    const btn = document.getElementById(`upbtn-${inputId}`);
    if (btn) { btn.classList.add('uploading'); btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-xs"></i> กำลังอัปโหลด...'; }

    // แปลงไฟล์ให้มีนามสกุลถูกต้อง (รองรับรูปจาก LINE, HEIC ฯลฯ)
    const fixedFile = await _getFixedFile(file);
    const path = fixedFile.name;

    const { data, error } = await supabaseAdmin.storage.from('images').upload(path, fixedFile, {
      upsert: true,
      contentType: fixedFile.type
    });

    if (btn) { btn.classList.remove('uploading'); btn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up text-xs"></i> อัปโหลด'; }

    if (error) {
      Swal.fire({ icon: 'error', title: 'อัปโหลดไม่สำเร็จ', html: `<div class="text-sm">${error.message}</div><div class="text-xs text-slate-400 mt-2">ตรวจสอบว่าสร้าง Storage Bucket ชื่อ <b>"images"</b> แล้วเปิด Public</div>`, confirmButtonColor: '#6366f1' });
      return;
    }

    // Get public URL
    const { data: { publicUrl } } = supabaseAdmin.storage.from('images').getPublicUrl(path);

    // Fill the input
    const inp = document.getElementById(inputId) || document.querySelector(`[name="${inputId.split('-').slice(1).join('-')}"]`);
    if (inp) { inp.value = publicUrl; inp.dispatchEvent(new Event('input')); }

    // Show/update preview thumbnail
    const prevImg = document.getElementById(`prev-${inputId}`);
    if (prevImg) { prevImg.src = publicUrl; prevImg.style.display = 'block'; }

    Swal.fire({ icon: 'success', title: 'อัปโหลดสำเร็จ!', text: 'URL ถูกใส่ในช่องอัตโนมัติแล้ว', timer: 1800, showConfirmButton: false });
  };
  fileInput.click();
};

// auto-preview + auto-convert Google Drive URL เมื่อวาง/พิมพ์
document.addEventListener('input', e => {
  if (!e.target.id && !e.target.name) return;
  const inputEl = e.target;
  let url = inputEl.value.trim();

  // Auto-convert Google Drive URL
  if (_isGdriveUrl(url) && !url.includes('uc?export=view')) {
    const converted = _gdriveToDirectUrl(url);
    if (converted !== url) {
      inputEl.value = converted;
      inputEl.classList.add('gdrive-converted');
      setTimeout(() => inputEl.classList.remove('gdrive-converted'), 600);
      url = converted;
    }
  }

  // Update preview thumbnail
  const inputId = inputEl.id || `field-${inputEl.name}`;
  const prevImg = document.getElementById(`prev-${inputId}`);
  if (!prevImg) return;
  if (url) { prevImg.src = url; prevImg.style.display = 'block'; }
  else { prevImg.style.display = 'none'; }
});

// Also auto-convert on paste event (before input fires)
document.addEventListener('paste', e => {
  const inputEl = e.target;
  if (inputEl.tagName !== 'INPUT' && inputEl.tagName !== 'TEXTAREA') return;
  setTimeout(() => {
    const url = inputEl.value.trim();
    if (_isGdriveUrl(url) && !url.includes('uc?export=view')) {
      const converted = _gdriveToDirectUrl(url);
      if (converted !== url) {
        inputEl.value = converted;
        inputEl.classList.add('gdrive-converted');
        setTimeout(() => inputEl.classList.remove('gdrive-converted'), 600);
        // Trigger preview update
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
  }, 10);
});

// Post-render enhancement hook (called after renderList finishes)
function postRenderEnhance() {
  if (currentSection === 'gallery_albums' && currentData && currentData.length > 0) {
    const rows = document.querySelectorAll('#main-area .divide-y > div');
    rows.forEach((row, idx) => {
      if (!currentData[idx]) return;
      const album = currentData[idx];
      const btnGroup = row.querySelector('.flex.gap-2');
      if (btnGroup && album.album_url) {
        const viewBtn = document.createElement('button');
        viewBtn.onclick = (e) => { e.stopPropagation(); window.open(album.album_url, '_blank'); };
        viewBtn.className = 'w-9 h-9 rounded-xl bg-blue-50 text-blue-500 hover:bg-blue-100 flex items-center justify-center transition-all text-xs';
        viewBtn.innerHTML = '<i class="fa-solid fa-arrow-up-right-from-square"></i>';
        viewBtn.title = 'เปิดอัลบั้ม';
        btnGroup.insertBefore(viewBtn, btnGroup.firstChild);
      }
    });
  }
  if (currentSection === 'calendar_events' && currentData && currentData.length > 0) {
    const typeLabel = { academic: 'วิชาการ', activity: 'กิจกรรม', holiday: 'วันหยุด', exam: 'สอบ', other: 'อื่นๆ' };
    const typeBg = { academic: 'bg-blue-100 text-blue-700', activity: 'bg-emerald-100 text-emerald-700', holiday: 'bg-red-100 text-red-700', exam: 'bg-amber-100 text-amber-700', other: 'bg-slate-100 text-slate-600' };
    document.querySelectorAll('#main-area .divide-y > div').forEach((row, idx) => {
      if (!currentData[idx]) return;
      const ev = currentData[idx];
      const nameEl = row.querySelector('.font-semibold');
      if (nameEl && ev.type) {
        const badge = document.createElement('span');
        badge.className = `text-[10px] font-bold px-2 py-0.5 rounded-lg ml-2 ${typeBg[ev.type] || typeBg.other}`;
        badge.textContent = typeLabel[ev.type] || ev.type;
        nameEl.appendChild(badge);
      }
      // Also show date
      const subEl = row.querySelector('.text-xs.text-slate-400');
      if (subEl && ev.start_date) {
        subEl.textContent = ev.start_date;
      }
    });
  }
}

// ═══════════════════════════════════════════════════════════════════
// ระบบ ปพ. — จัดการครูผู้สอน
