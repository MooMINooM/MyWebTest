// Auto-extracted from admin.html
// Do not edit admin.html JS directly — edit this file instead

// ===== GALLERY UPLOAD SECTION =====
window.openGalleryUpload = async function (albumId, folderPath) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.multiple = true;
  input.onchange = async () => {
    const files = Array.from(input.files);
    if (!files.length) return;
    let successCount = 0;
    let lastError = null;
    const total = files.length;
    Swal.fire({
      title: 'กำลังอัปโหลด...',
      html: `<div class="text-sm text-slate-500">0 / ${total} ไฟล์</div>`,
      allowOutsideClick: false,
      showConfirmButton: false,
      didOpen: () => Swal.showLoading()
    });
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fixedFile = await _getFixedFile(file);
      const filePath = `${folderPath}/${fixedFile.name}`;
      const { error } = await supabaseAdmin.storage.from('gallery').upload(filePath, fixedFile, {
        upsert: true,
        contentType: fixedFile.type
      });
      if (!error) successCount++;
      else lastError = error;
      Swal.update({ html: `<div class="text-sm text-slate-500">${i + 1} / ${total} ไฟล์</div>` });
    }

    if (successCount === total) {
      Swal.fire({ icon: 'success', title: `อัปโหลดสำเร็จ ${total} ไฟล์`, timer: 1500, showConfirmButton: false });
    } else {
      // แสดง error จริงๆ พร้อมคำแนะนำ
      const errMsg = lastError?.message || 'ไม่ทราบสาเหตุ';
      const isNoPolicy = errMsg.includes('policy') || errMsg.includes('Unauthorized') || errMsg.includes('403') || errMsg.includes('row-level');
      const isBucketNotFound = errMsg.includes('Bucket not found') || errMsg.includes('404') || errMsg.includes('does not exist');
      let hint = '';
      if (isBucketNotFound) {
        hint = `<div class="mt-3 p-3 bg-amber-50 rounded-xl text-left text-xs text-amber-700 leading-relaxed">
                        <b>วิธีแก้:</b> ไปที่ Supabase Dashboard → Storage<br>
                        → กด <b>New Bucket</b> → ชื่อ <b>gallery</b> → เปิด Public ✓
                    </div>`;
      } else if (isNoPolicy) {
        hint = `<div class="mt-3 p-3 bg-amber-50 rounded-xl text-left text-xs text-amber-700 leading-relaxed">
                        <b>วิธีแก้:</b> ไปที่ Supabase → SQL Editor แล้วรัน:<br>
                        <code class="block mt-1 bg-white p-1.5 rounded text-slate-600 font-mono">CREATE POLICY "admin_upload_gallery"<br>
ON storage.objects FOR INSERT<br>
WITH CHECK (bucket_id = 'gallery'<br>
AND auth.role() = 'authenticated');</code>
                    </div>`;
      } else {
        hint = `<div class="mt-3 p-3 bg-slate-50 rounded-xl text-left text-xs text-slate-600">${errMsg}</div>`;
      }
      Swal.fire({
        icon: 'error',
        title: `อัปโหลดไม่สำเร็จ (${successCount}/${total})`,
        html: hint,
        confirmButtonColor: '#6366f1',
        confirmButtonText: 'รับทราบ'
      });
    }
  };
  input.click();
};

window.viewGalleryPhotos = async function (folderPath, albumTitle) {
  const { data: files, error } = await supabaseAdmin.storage.from('gallery').list(folderPath, { limit: 200 });
  const main = document.getElementById('main-area');
  if (error || !files) {
    Swal.fire({ icon: 'error', title: 'ไม่สามารถโหลดรูปได้', text: 'ตรวจสอบว่าสร้าง Storage Bucket "gallery" แล้ว', confirmButtonColor: '#6366f1' });
    return;
  }
  const imgFiles = files.filter(f => f.name && /\.(jpg|jpeg|png|gif|webp|avif)$/i.test(f.name));
  const { data: { publicUrl: base } } = supabaseAdmin.storage.from('gallery').getPublicUrl(`${folderPath}/placeholder`);
  const baseUrl = base.replace('/placeholder', '');
  const grid = imgFiles.map(f => {
    const url = `${baseUrl}/${f.name}`;
    return `<div class="relative group rounded-2xl overflow-hidden aspect-square bg-slate-100">
                <img src="${url}" class="w-full h-full object-cover" loading="lazy" onerror="this.parentElement.remove()">
                <div class="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition flex items-end justify-center pb-3 gap-2 opacity-0 group-hover:opacity-100">
                    <button onclick="deleteGalleryPhoto('${folderPath}','${f.name}')" class="bg-red-500 text-white text-xs px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 hover:bg-red-600 transition"><i class="fa-solid fa-trash text-[10px]"></i> ลบ</button>
                </div>
            </div>`;
  }).join('');
  main.innerHTML = `<div class="animate-fade-in-up">
            <div class="flex items-center justify-between mb-6">
                <div class="flex items-center gap-3">
                    <button onclick="loadSection('gallery_albums')" class="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-500 flex items-center justify-center shadow-sm transition"><i class="fa-solid fa-arrow-left text-sm"></i></button>
                    <div>
                        <h2 class="text-xl font-bold text-slate-800">${albumTitle}</h2>
                        <p class="text-xs text-slate-400">${imgFiles.length} รูปภาพ · โฟลเดอร์: ${folderPath}</p>
                    </div>
                </div>
                <button onclick="window.openGalleryUpload(null,'${folderPath}')" class="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white px-5 py-2.5 rounded-xl shadow-lg font-semibold flex items-center gap-2 text-sm transition-all">
                    <i class="fa-solid fa-cloud-arrow-up"></i> อัปโหลดรูปภาพ
                </button>
            </div>
            <div class="bg-white rounded-2xl border border-slate-100 shadow-xl p-6">
                ${imgFiles.length === 0
      ? `<div class="text-center py-16 text-slate-300"><i class="fa-solid fa-images text-5xl block mb-3"></i><p class="font-medium">ยังไม่มีรูปภาพ</p><p class="text-sm mt-1">กดปุ่ม "อัปโหลดรูปภาพ" เพื่อเพิ่มรูป</p></div>`
      : `<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">${grid}</div>`}
            </div>
        </div>`;
};

window.deleteGalleryPhoto = async function (folderPath, fileName) {
  const result = await Swal.fire({ title: 'ลบรูปนี้?', icon: 'warning', showCancelButton: true, confirmButtonColor: '#ef4444', cancelButtonColor: '#64748b', confirmButtonText: 'ลบ', cancelButtonText: 'ยกเลิก' });
  if (!result.isConfirmed) return;
  const { error } = await supabaseAdmin.storage.from('gallery').remove([`${folderPath}/${fileName}`]);
  if (error) { Swal.fire({ icon: 'error', title: 'ลบไม่สำเร็จ', text: error.message, confirmButtonColor: '#6366f1' }); }
  else { Swal.fire({ icon: 'success', title: 'ลบเรียบร้อย', timer: 1000, showConfirmButton: false }); }
};

// ===== COMBINED ACADEMIC SECTION (รูป + เอกสาร) =====
const _acCfg = {
  onet: { title: 'ผลสัมฤทธิ์ O-NET', docTable: 'onet', settingsTable: 'onet_settings', icon: 'fa-chart-line', color: 'text-emerald-400', colorBg: 'bg-emerald-50', colorText: 'text-emerald-700', colorBorder: 'border-emerald-200' },
  nt: { title: 'ผลสัมฤทธิ์ NT', docTable: 'nt', settingsTable: 'nt_settings', icon: 'fa-chart-simple', color: 'text-blue-400', colorBg: 'bg-blue-50', colorText: 'text-blue-700', colorBorder: 'border-blue-200' },
  rt: { title: 'ผลสัมฤทธิ์ RT', docTable: 'rt', settingsTable: 'rt_settings', icon: 'fa-book-open', color: 'text-violet-400', colorBg: 'bg-violet-50', colorText: 'text-violet-700', colorBorder: 'border-violet-200' }
};
let _acCurrentType = null;

async function loadAcademicSection(type) {
  _acCurrentType = type;
  currentSection = type;
  const cfg = _acCfg[type];
  const main = document.getElementById('main-area');
  document.getElementById('breadcrumb-text').textContent = cfg.title;
  document.querySelectorAll('.admin-menu-item').forEach(el => el.classList.remove('active'));
  if (event && event.currentTarget) event.currentTarget.classList.add('active');

  main.innerHTML = `<div class="h-full flex items-center justify-center"><div class="flex flex-col items-center gap-3"><div class="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center"><i class="fa-solid fa-spinner fa-spin text-2xl text-indigo-500"></i></div><p class="text-sm text-slate-400">กำลังโหลด...</p></div></div>`;

  // Fetch both settings and documents in parallel
  const [settingsRes, docsRes] = await Promise.all([
    supabaseAdmin.from(cfg.settingsTable).select('*').limit(1).maybeSingle(),
    supabaseAdmin.from(cfg.docTable).select('*').order('id', { ascending: false })
  ]);

  const settings = settingsRes.data || {};
  const docs = docsRes.data || [];
  currentData = docs;

  _renderAcademicPage(type, settings, docs);
}

function _renderAcademicPage(type, settings, docs) {
  const cfg = _acCfg[type];
  const main = document.getElementById('main-area');
  const inputCls = 'w-full border border-slate-200 px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-white text-sm hover:border-slate-300';

  // Settings card HTML
  const imgFields = [1, 2, 3, 4].map(n => {
    const curUrl = (settings[`img_${n}`] || '').trim();
    const inputId = `acimg-${type}-${n}`;
    const labelSuffix = n === 1 ? ' (ปีล่าสุด)' : n === 4 ? ' (เปรียบเทียบย้อนหลัง)' : '';
    const inp = `<input type="url" id="${inputId}" value="${curUrl.replace(/"/g, '&quot;')}" placeholder="https://..." class="${inputCls} flex-1">`;
    return `<div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">รูปที่ ${n}${labelSuffix}</label>
                ${_imgFieldHtml(inp, inputId, curUrl)}
            </div>`;
  }).join('');

  // Docs list HTML
  const docSchema = SCHEMAS[cfg.docTable];
  const docKey = docSchema.fields[0].key;
  const docItems = !docs.length
    ? `<div class="p-12 text-center"><div class="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 text-2xl mx-auto mb-3"><i class="fa-solid fa-inbox"></i></div><p class="text-slate-400 font-medium">ยังไม่มีข้อมูล</p></div>`
    : docs.map(i => {
      const sub = i.tag ? `<span class="text-xs bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded font-medium ml-2">ปี ${i.tag}</span>` : (i.date ? `<span class="text-xs text-slate-400 ml-2">${i.date}</span>` : '');
      return `<div class="px-5 py-4 flex justify-between items-center hover:bg-slate-50/80 transition-all group">
                    <div class="flex items-center gap-4">
                        <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 text-indigo-500 flex items-center justify-center font-bold text-sm border border-indigo-100/50 flex-shrink-0">${i.id}</div>
                        <div><div class="font-semibold text-slate-700 text-sm group-hover:text-indigo-600 transition-colors">${i[docKey] || '-'}</div>${sub}</div>
                    </div>
                    <div class="flex gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                        <button onclick="editItem('${i.id}')" class="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-500 hover:bg-indigo-100 flex items-center justify-center transition-all text-xs"><i class="fa-solid fa-pen"></i></button>
                        <button onclick="deleteItem('${i.id}')" class="w-9 h-9 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 flex items-center justify-center transition-all text-xs"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </div>`;
    }).join('');

  main.innerHTML = `<div class="space-y-6 animate-fade-in-up max-w-3xl mx-auto">

            <!-- Settings Card -->
            <div class="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
                <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 ${cfg.colorBg}">
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-xl bg-white/70 flex items-center justify-center shadow-sm">
                            <i class="fa-solid fa-images ${cfg.color} text-sm"></i>
                        </div>
                        <div>
                            <h3 class="font-bold text-sm ${cfg.colorText}">รูปสรุปผลและเปรียบเทียบย้อนหลัง</h3>
                            <p class="text-xs ${cfg.colorText} opacity-60">ใส่ได้สูงสุด 4 รูป · รูปที่ไม่มี URL จะซ่อนอัตโนมัติ</p>
                        </div>
                    </div>
                    <button onclick="_saveAcademicSettings('${type}')"
                        class="bg-white ${cfg.colorText} ${cfg.colorBorder} border font-bold text-xs px-4 py-2 rounded-xl hover:shadow-md transition flex items-center gap-2">
                        <i class="fa-solid fa-floppy-disk"></i> บันทึกรูป
                    </button>
                </div>
                <div class="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input type="hidden" id="acimg-${type}-id" value="${settings.id || ''}">
                    ${imgFields}
                </div>
            </div>

            <!-- Document List Card -->
            <div class="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
                <div class="flex justify-between items-center px-6 py-4 border-b border-slate-100">
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-sm shadow-lg shadow-indigo-500/30">
                            <i class="fa-solid fa-file-lines"></i>
                        </div>
                        <div>
                            <h3 class="font-bold text-sm text-slate-800">รายการเอกสาร / ไฟล์</h3>
                            <p class="text-xs text-slate-400">${docs.length} รายการ</p>
                        </div>
                    </div>
                    <button onclick="openModal()" class="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white px-4 py-2 rounded-xl shadow-lg shadow-indigo-500/20 font-semibold flex items-center gap-2 text-xs transition-all">
                        <i class="fa-solid fa-plus"></i> เพิ่มเอกสาร
                    </button>
                </div>
                <div class="divide-y divide-slate-50">${docItems}</div>
            </div>

        </div>`;
}

async function _saveAcademicSettings(type) {
  const id = document.getElementById(`acimg-${type}-id`).value;
  const cfg = _acCfg[type];
  const data = {};
  [1, 2, 3, 4].forEach(n => {
    const v = (document.getElementById(`acimg-${type}-${n}`)?.value || '').trim();
    data[`img_${n}`] = v || null;
  });
  const { error } = id
    ? await supabaseAdmin.from(cfg.settingsTable).update(data).eq('id', id)
    : await supabaseAdmin.from(cfg.settingsTable).insert([data]);
  if (error) Swal.fire({ icon: 'error', title: 'Error', text: error.message, confirmButtonColor: '#6366f1' });
  else Swal.fire({ icon: 'success', title: 'บันทึกรูปเรียบร้อย', timer: 1200, showConfirmButton: false });
  // Reload to refresh previews
  loadAcademicSection(type);
}
window._saveAcademicSettings = _saveAcademicSettings;

// ============================================================
// IMAGE UPLOAD TO SUPABASE STORAGE (bucket: "images")
// ============================================================

