// Auto-extracted from admin.html
// Do not edit admin.html JS directly — edit this file instead

// ============================================================
// บุคลากรปัจจุบัน — Personnel (canonical teacher management)
// ============================================================
async function loadPersonnelSection() {
  document.querySelectorAll('.admin-menu-item').forEach(e => e.classList.remove('active'));
  document.getElementById('menu-personnel')?.classList.add('active');
  document.getElementById('breadcrumb-text').textContent = 'บุคลากรปัจจุบัน';
  const main = document.getElementById('main-area');
  main.innerHTML = `
<div class="max-w-5xl mx-auto px-2 py-4">
  <div class="flex items-center justify-between mb-5">
<div>
  <h2 class="text-lg font-bold text-slate-800 flex items-center gap-2">
    <i class="fa-solid fa-user-tie text-violet-500"></i> บุคลากรปัจจุบัน
  </h2>
  <p class="text-xs text-slate-400 mt-0.5">ข้อมูลครูและบัญชีสำหรับเข้าสู่ระบบ ปพ.5</p>
</div>
<button onclick="openPersonnelModal()"
  class="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow transition">
  <i class="fa-solid fa-plus"></i> เพิ่มครู
</button>
  </div>

  <div id="per-loading" class="text-center py-16 text-slate-400"><i class="fa-solid fa-spinner fa-spin text-2xl"></i></div>
  <div id="per-grid" class="hidden grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"></div>
</div>

<!-- Modal เพิ่ม/แก้ไขครู -->
<div id="per-modal" class="fixed inset-0 bg-slate-900/60 hidden z-50 flex items-center justify-center backdrop-blur-sm p-4">
  <div class="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
<div class="flex justify-between items-center px-6 py-4 border-b bg-slate-50">
  <h3 id="per-modal-title" class="font-bold text-slate-800 flex items-center gap-2">
    <i class="fa-solid fa-user-plus text-violet-500"></i> เพิ่มครู
  </h3>
  <button onclick="closePersonnelModal()" class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-500 flex items-center justify-center transition">
    <i class="fa-solid fa-times text-sm"></i>
  </button>
</div>
<div class="px-6 py-5 space-y-3 max-h-[75vh] overflow-y-auto">
  <input type="hidden" id="per-id">

  <div class="flex justify-center">
    <div class="w-20 h-20 rounded-full overflow-hidden bg-slate-100 border-2 border-slate-200 flex items-center justify-center">
      <img id="per-img-preview" src="" class="w-full h-full object-cover hidden">
      <i id="per-img-icon" class="fa-solid fa-user text-3xl text-slate-400"></i>
    </div>
  </div>
  <div>
    <label class="block text-xs font-semibold text-slate-500 mb-1">URL รูปภาพ</label>
    <input id="per-image" type="text" placeholder="https://..." oninput="previewImage(this.value)"
      class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
  </div>
  <div class="grid grid-cols-2 gap-3">
    <div>
      <label class="block text-xs font-semibold text-slate-500 mb-1">ชื่อ-นามสกุล <span class="text-red-500">*</span></label>
      <input id="per-name" type="text" placeholder="นายสมชาย ใจดี"
        class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
    </div>
    <div>
      <label class="block text-xs font-semibold text-slate-500 mb-1">บทบาท/ตำแหน่งที่แสดง</label>
      <input id="per-role" type="text" placeholder="เช่น ผู้อำนวยการสถานศึกษา"
        class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
    </div>
  </div>
  <div class="grid grid-cols-2 gap-3">
    <div>
      <label class="block text-xs font-semibold text-slate-500 mb-1">ตำแหน่งทางราชการ</label>
      <select id="per-position" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
        <option>ครู</option><option>ครูชำนาญการ</option>
        <option>ครูชำนาญการพิเศษ</option><option>ครูเชี่ยวชาญ</option>
        <option>ผู้อำนวยการ</option><option>รองผู้อำนวยการ</option>
      </select>
    </div>
    <div>
      <label class="block text-xs font-semibold text-slate-500 mb-1">วิทยฐานะ</label>
      <select id="per-standing" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
        <option value="">— ไม่มี —</option>
        <option>ชำนาญการ</option><option>ชำนาญการพิเศษ</option>
        <option>เชี่ยวชาญ</option><option>ผู้ทรงคุณค่า</option>
      </select>
    </div>
  </div>
  <div class="grid grid-cols-3 gap-3 items-end">
    <div class="col-span-2">
      <label class="block text-xs font-semibold text-slate-500 mb-1">วุฒิการศึกษา</label>
      <input id="per-education" type="text" placeholder="เช่น ค.บ. ภาษาไทย มหาวิทยาลัย..."
        class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
    </div>
    <div>
      <label class="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
        ลำดับแสดง
        <span class="text-[10px] text-slate-400 font-normal">(1=ผอ.)</span>
      </label>
      <input id="per-sort-order" type="number" min="1" max="999" placeholder="—"
        class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-violet-400">
    </div>
  </div>

  <div class="border-t border-slate-100 pt-3">
    <p class="text-xs font-bold text-violet-600 uppercase tracking-wider mb-2 flex items-center gap-1.5">
      <i class="fa-solid fa-key"></i> บัญชีสำหรับเข้าระบบ ปพ.5
    </p>
    <div class="grid grid-cols-2 gap-3">
      <div>
        <label class="block text-xs font-semibold text-slate-500 mb-1">Username <span class="text-red-500">*</span></label>
        <input id="per-username" type="text" placeholder="teacher01"
          class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 font-mono">
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-500 mb-1">
          รหัสผ่าน <span id="per-pwd-req" class="text-red-500">*</span>
          <span id="per-pwd-opt" class="hidden text-slate-400 font-normal">(ว่าง = ไม่เปลี่ยน)</span>
        </label>
        <input id="per-password" type="password" placeholder="••••••"
          class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
      </div>
    </div>
    <div class="flex items-center gap-2 mt-2">
      <input type="checkbox" id="per-active" class="w-4 h-4 accent-violet-600" checked>
      <label for="per-active" class="text-sm text-slate-600">เปิดใช้งานบัญชีนี้</label>
    </div>
  </div>
</div>
<div class="px-6 py-4 border-t flex justify-between">
  <button id="per-delete-btn" onclick="deletePersonnel()" class="hidden text-red-500 hover:text-red-700 text-sm font-semibold px-4 py-2 hover:bg-red-50 rounded-lg transition">
    <i class="fa-solid fa-trash mr-1"></i> ลบ
  </button>
  <div class="flex gap-2 ml-auto">
    <button onclick="closePersonnelModal()" class="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition">ยกเลิก</button>
    <button onclick="savePersonnel()" class="px-5 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-semibold shadow transition">
      <i class="fa-solid fa-floppy-disk mr-1"></i> บันทึก
    </button>
  </div>
</div>
  </div>
</div>`;
  await fetchPersonnel();
}

async function fetchPersonnel() {
  const { data } = await supabaseAdmin
    .from('teachers').select('*')
    .order('sort_order', { ascending: true, nullsFirst: false })
    .order('id');
  const loading = document.getElementById('per-loading');
  const grid = document.getElementById('per-grid');
  if (!loading || !grid) return;
  loading.classList.add('hidden');
  grid.classList.remove('hidden');
  if (!data?.length) {
    grid.innerHTML = '<p class="col-span-full text-center text-slate-400 py-12">ยังไม่มีบุคลากร</p>';
    return;
  }
  grid.innerHTML = data.map(t => `
<div class="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition flex flex-col items-center text-center p-5 gap-2 relative group"
  data-id="${t.id}">
  <div class="w-24 h-24 rounded-full overflow-hidden border-4 ${t.is_active ? 'border-violet-100' : 'border-slate-100'} shadow-sm bg-slate-100 flex items-center justify-center">
${t.image ? `<img src="${t.image}" class="w-full h-full object-cover" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">` : ''}
<div class="${t.image ? 'hidden' : 'flex'} w-full h-full items-center justify-center">
  <i class="fa-solid fa-user text-3xl text-slate-400"></i>
</div>
  </div>
  <div class="flex-1">
<p class="font-bold text-slate-800 text-sm leading-snug">${t.name || '—'}</p>
<p class="text-xs text-violet-600 font-medium mt-0.5">${t.role || t.position || '—'}</p>
${t.academic_standing ? `<p class="text-[10px] text-slate-400 mt-0.5">${t.academic_standing}</p>` : ''}
  </div>
  <div class="flex items-center gap-1.5 mt-1">
<span class="text-[10px] font-mono px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full">${t.username || '—'}</span>
<span class="text-[10px] px-2 py-0.5 rounded-full font-semibold ${t.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}">${t.is_active ? 'ใช้งาน' : 'ปิด'}</span>
  </div>
  <button onclick="openPersonnelModal(${t.id})"
class="absolute top-2 right-2 w-7 h-7 rounded-lg bg-slate-50 hover:bg-violet-100 text-slate-400 hover:text-violet-600 flex items-center justify-center transition opacity-0 group-hover:opacity-100">
<i class="fa-solid fa-pen text-xs"></i>
  </button>
</div>`).join('');
}

function previewImage(url) {
  const img = document.getElementById('per-img-preview');
  const icon = document.getElementById('per-img-icon');
  if (url && url.startsWith('http')) {
    img.src = url;
    img.classList.remove('hidden');
    icon.classList.add('hidden');
  } else {
    img.classList.add('hidden');
    icon.classList.remove('hidden');
  }
}

async function openPersonnelModal(id = null) {
  ['per-name', 'per-role', 'per-position', 'per-standing', 'per-education',
    'per-image', 'per-username', 'per-password'].forEach(i => {
      const el = document.getElementById(i);
      if (el) el.value = el.tagName === 'SELECT' ? (i === 'per-position' ? 'ครู' : '') : '';
    });
  previewImage('');
  document.getElementById('per-active').checked = true;

  if (id) {
    const { data: t } = await supabaseAdmin.from('teachers').select('*').eq('id', id).single();
    if (t) {
      document.getElementById('per-id').value = id;
      document.getElementById('per-name').value = t.name || '';
      document.getElementById('per-role').value = t.role || '';
      document.getElementById('per-position').value = t.position || 'ครู';
      document.getElementById('per-standing').value = t.academic_standing || '';
      document.getElementById('per-education').value = t.education || '';
      document.getElementById('per-image').value = t.image || '';
      document.getElementById('per-username').value = t.username || '';
      document.getElementById('per-sort-order').value = t.sort_order ?? '';
      document.getElementById('per-active').checked = t.is_active;
      previewImage(t.image || '');
      document.getElementById('per-pwd-req').classList.add('hidden');
      document.getElementById('per-pwd-opt').classList.remove('hidden');
      document.getElementById('per-delete-btn').classList.remove('hidden');
      document.getElementById('per-modal-title').innerHTML =
        '<i class="fa-solid fa-pen text-violet-500"></i> แก้ไขข้อมูลครู';
    }
  } else {
    document.getElementById('per-id').value = '';
    document.getElementById('per-sort-order').value = '';
    document.getElementById('per-pwd-req').classList.remove('hidden');
    document.getElementById('per-pwd-opt').classList.add('hidden');
    document.getElementById('per-delete-btn').classList.add('hidden');
    document.getElementById('per-modal-title').innerHTML =
      '<i class="fa-solid fa-user-plus text-violet-500"></i> เพิ่มครูใหม่';
  }
  document.getElementById('per-modal').classList.remove('hidden');
}

function closePersonnelModal() { document.getElementById('per-modal').classList.add('hidden'); }

async function savePersonnel() {
  const id = document.getElementById('per-id').value;
  const name = document.getElementById('per-name').value.trim();
  const username = document.getElementById('per-username').value.trim();
  const password = document.getElementById('per-password').value;
  if (!name || !username) {
    Swal.fire({ icon: 'warning', title: 'กรุณากรอกชื่อและ username', timer: 2000, showConfirmButton: false }); return;
  }
  if (!id && !password) {
    Swal.fire({ icon: 'warning', title: 'กรุณาตั้งรหัสผ่านสำหรับครูใหม่', timer: 2000, showConfirmButton: false }); return;
  }
  const sortOrderVal = document.getElementById('per-sort-order').value;
  const payload = {
    name, username, is_active: document.getElementById('per-active').checked,
    role: document.getElementById('per-role').value.trim(),
    position: document.getElementById('per-position').value,
    academic_standing: document.getElementById('per-standing').value,
    education: document.getElementById('per-education').value.trim(),
    image: document.getElementById('per-image').value.trim(),
    sort_order: sortOrderVal !== '' ? parseInt(sortOrderVal) : 99,
  };
  if (password) payload.password_hash = password;

  const { error } = id
    ? await supabaseAdmin.from('teachers').update(payload).eq('id', parseInt(id))
    : await supabaseAdmin.from('teachers').insert(payload);

  if (error) { Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message }); return; }
  closePersonnelModal();
  Swal.fire({ icon: 'success', title: 'บันทึกสำเร็จ', timer: 1500, showConfirmButton: false });
  await fetchPersonnel();
}

async function deletePersonnel() {
  const id = document.getElementById('per-id').value;
  const { isConfirmed } = await Swal.fire({
    icon: 'warning', title: 'ลบครูคนนี้?',
    text: 'ข้อมูลการสอนและคะแนนที่เกี่ยวข้องจะถูกลบทั้งหมด',
    showCancelButton: true, confirmButtonColor: '#dc2626',
    confirmButtonText: 'ลบเลย', cancelButtonText: 'ยกเลิก'
  });
  if (!isConfirmed) return;
  const { error } = await supabaseAdmin.from('teachers').delete().eq('id', parseInt(id));
  if (error) { Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', text: error.message }); return; }
  closePersonnelModal();
  Swal.fire({ icon: 'success', title: 'ลบสำเร็จ', timer: 1500, showConfirmButton: false });
  await fetchPersonnel();
}

