// ================================================
// teacher-auth.js — ระบบล็อกอินครู ปพ.5 / ปพ.6
// v2.0 — ใช้ school_settings เป็น Single Source of Truth
// ================================================

const PROJECT_URL = 'https://dazypxnsfwdwrqluicbc.supabase.co';
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRhenlweG5zZndkd3JxbHVpY2JjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcxNDkzMDIsImV4cCI6MjA4MjcyNTMwMn0.hAxjy_poDer5ywgRAZwzTkXF-OAcpduLxESW3v5adxo';

export const db = window.supabase.createClient(PROJECT_URL, ANON_KEY);
const SESSION_KEY = 'paw_teacher_session';
const SETTINGS_CACHE = 'paw_school_settings';
const CACHE_TTL_MS = 10 * 1000; // cache 10 วินาที — ป้องกัน stale data หลัง admin เปลี่ยนเทอม

// ================================================
// SCHOOL SETTINGS — Single Source of Truth
// ================================================

/**
 * ดึง school_settings (1 row) พร้อม cache 5 นาที
 * ทุกฟังก์ชันที่ต้องการปี/เทอม/โครงคะแนน ให้เรียกตรงนี้เสมอ
 */
export async function getSchoolSettings() {
    // ตรวจ cache ก่อน
    try {
        const cached = JSON.parse(sessionStorage.getItem(SETTINGS_CACHE));
        if (cached && Date.now() - cached._ts < CACHE_TTL_MS) {
            return cached;
        }
    } catch { /* cache เสีย ดึงใหม่ */ }

    const { data, error } = await db
        .from('school_settings')
        .select('*')
        .eq('id', 1)
        .single();
    if (error) throw error;

    const result = { ...data, _ts: Date.now() };
    sessionStorage.setItem(SETTINGS_CACHE, JSON.stringify(result));
    return result;
}

/** ล้าง cache เมื่อ Admin เปลี่ยนค่า settings */
export function clearSettingsCache() {
    sessionStorage.removeItem(SETTINGS_CACHE);
}

/**
 * ดึงปีการศึกษาปัจจุบันจาก school_settings
 * แทนการคำนวณจาก student_promotions (แบบเก่า)
 */
export async function getCurrentAcademicYear() {
    const s = await getSchoolSettings();
    return s.current_year; // เช่น "2568"
}

/**
 * ดึงภาคเรียนปัจจุบันจาก school_settings
 */
export async function getCurrentSemester() {
    const s = await getSchoolSettings();
    return s.current_semester; // 1 หรือ 2
}

/**
 * ตรวจสอบว่าระบบกรอกเกรดเปิดอยู่ไหม (Global Lock)
 * false = ปิดทั้งโรงเรียน ครูทุกคนเป็น read-only
 */
export async function isGradingOpen() {
    const s = await getSchoolSettings();
    return s.is_grading_open;
}

/**
 * ดึงโครงคะแนนตามระดับชั้น
 * @param {'pri'|'sec'} level — pri=ประถม, sec=มัธยม
 * @returns {{ assignment: number, midterm: number, final: number, total: number }}
 */
export async function getScoreStructure(level) {
    const s = await getSchoolSettings();
    if (level === 'pri') {
        return {
            assignment: s.pri_score_assignment,
            midterm: s.pri_score_midterm,
            final: s.pri_score_final,
            total: s.pri_score_assignment + s.pri_score_midterm + s.pri_score_final,
        };
    }
    return {
        assignment: s.sec_score_assignment,
        midterm: s.sec_score_midterm,
        final: s.sec_score_final,
        total: s.sec_score_assignment + s.sec_score_midterm + s.sec_score_final,
    };
}

// ================================================
// AUTH
// ================================================

export async function loginTeacher(username, password) {
    const { data, error } = await db.rpc('authenticate_teacher', {
        p_username: username.trim(),
        p_password: password
    });
    if (error) throw error;
    if (!data || data.length === 0)
        throw new Error('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(data[0]));
    return data[0];
}

export function getTeacherSession() {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); }
    catch { return null; }
}

export function logoutTeacher() {
    sessionStorage.removeItem(SESSION_KEY);
    clearSettingsCache();
}

// ================================================
// TEACHER ASSIGNMENTS (วิชาที่ครูสอน)
// ================================================

/**
 * ดึงวิชาที่ครูสอน แยกตามปีและเทอม
 *
 * ปีปัจจุบัน  → query teacher_subjects.academic_year + semester ตรงๆ
 * ปีย้อนหลัง → หาห้องจาก student_promotions ก่อน เพราะ
 *              teacher_subjects.academic_year อาจถูก update แล้ว
 */
export async function getTeacherAssignments(teacherId, academicYear, semester = null) {
    const [currentYear, currentSemester] = await Promise.all([
        getCurrentAcademicYear(),
        getCurrentSemester()
    ]);

    // semester: null = ดึงทุกเทอม, 1 หรือ 2 = กรองเทอมนั้น
    // undefined = fallback ไปเทอมปัจจุบัน (backward compat)
    const sem = semester === undefined ? currentSemester : semester;

    if (academicYear === currentYear) {
        // ── ปีปัจจุบัน ────────────────────────────────────────────
        let q = db
            .from('teacher_subjects')
            .select(`
                id, academic_year, semester, special_unlock,
                subjects(id, code, name, group_name, credits, hours_per_week, semester),
                classrooms(id, name, level, grade)
            `)
            .eq('teacher_id', teacherId)
            .eq('academic_year', academicYear);
        // กรองเทอมเฉพาะเมื่อระบุ — ถ้า null = ดึงทุกเทอม
        if (sem) q = q.eq('semester', sem);

        const { data, error } = await q;
        if (error) throw error;
        return (data || []).filter(a => a.classrooms != null);
    }

    // ── ปีย้อนหลัง ────────────────────────────────────────────────
    // 1. หา classroom_id ที่มีนักเรียนจริงในปีนั้น
    const { data: sp, error: spErr } = await db
        .from('student_promotions')
        .select('from_classroom_id')
        .eq('academic_year', academicYear);
    if (spErr) throw spErr;

    const classroomIds = [...new Set(
        (sp || []).map(r => r.from_classroom_id).filter(Boolean)
    )];
    if (!classroomIds.length) return [];

    // 2. ดึง teacher_subjects ที่ classroom อยู่ในชุดนั้น + เทอมที่ระบุ
    let hq = db
        .from('teacher_subjects')
        .select(`
            id, academic_year, semester, special_unlock,
            subjects(id, code, name, group_name, credits, hours_per_week, semester),
            classrooms(id, name, level, grade)
        `)
        .eq('teacher_id', teacherId)
        .in('classroom_id', classroomIds);
    if (sem) hq = hq.eq('semester', sem);
    const { data, error } = await hq;
    if (error) throw error;
    return (data || []).filter(a => a.classrooms != null);
}

// ================================================
// STUDENTS
// ================================================

/**
 * ดึงนักเรียนในห้องปัจจุบัน
 * status = 1 (กำลังศึกษา)
 * fallback: is_active = true สำหรับข้อมูลเก่าที่ยังไม่ migrate
 */
export async function getStudentsByClass(classroomId) {
    // ลอง status ก่อน
    let { data, error } = await db
        .from('students')
        .select('id, student_no, name, gender')
        .eq('classroom_id', classroomId)
        .eq('status', 1);

    // ถ้า column status ยังไม่มี (error) ให้ใช้ is_active แทน
    if (error && error.code === '42703') {
        ({ data, error } = await db
            .from('students')
            .select('id, student_no, name, gender')
            .eq('classroom_id', classroomId)
            .eq('is_active', true));
    }
    if (error) throw error;
    return _sortStudents(data || []);
}

/** ดึงนักเรียนที่เคยอยู่ห้องนี้ในปีที่ระบุ (ดูย้อนหลัง) */
export async function getStudentsByClassHistory(classroomId, academicYear) {
    const { data, error } = await db
        .from('student_promotions')
        .select('student_id, students(id, student_no, name, gender)')
        .eq('from_classroom_id', classroomId)
        .eq('academic_year', academicYear);
    if (error) throw error;
    return _sortStudents((data || []).map(r => r.students).filter(Boolean));
}

/** ดึงนักเรียนที่จบการศึกษาในปีที่ระบุ */
export async function getGraduatedStudents(academicYear) {
    const { data, error } = await db
        .from('student_promotions')
        .select('student_id, students(id, student_no, name, gender)')
        .eq('academic_year', academicYear)
        .is('to_classroom_id', null);
    if (error) throw error;
    return _sortStudents((data || []).map(r => r.students).filter(Boolean));
}

function _sortStudents(students) {
    return students.sort((a, b) => {
        const gA = a.gender === 'ชาย' ? 0 : 1;
        const gB = b.gender === 'ชาย' ? 0 : 1;
        if (gA !== gB) return gA - gB;
        return (a.student_no || '').localeCompare(b.student_no || '', undefined, { numeric: true });
    });
}

// ================================================
// P5 GRADES — ปพ.5
// ================================================

export async function getP5Grades(teacherSubjectId, semester = null, academicYear = null) {
    let q = db.from('p5_grades').select('*').eq('teacher_subject_id', teacherSubjectId);
    if (semester !== null) q = q.eq('semester', semester);
    if (academicYear !== null) q = q.eq('academic_year', academicYear);
    const { data, error } = await q;
    if (error) throw error;
    return data || [];
}

/**
 * บันทึกคะแนน — ตรวจสอบสิทธิ์ก่อนบันทึกเสมอ
 * gradeObj ต้องมี: teacher_subject_id, student_id, semester, academic_year
 */
export async function saveP5Grade(gradeObj) {
    // ตรวจ global lock
    const open = await isGradingOpen();
    if (!open) {
        // ตรวจ special_unlock รายวิชา
        const { data: ts } = await db
            .from('teacher_subjects')
            .select('special_unlock')
            .eq('id', gradeObj.teacher_subject_id)
            .single();
        if (!ts?.special_unlock) {
            throw new Error('ระบบกรอกเกรดปิดอยู่ กรุณาติดต่อ Admin');
        }
    }

    const { data, error } = await db
        .from('p5_grades')
        .upsert(gradeObj, {
            onConflict: 'teacher_subject_id,student_id,semester,academic_year'
        })
        .select();
    if (error) throw error;
    return data;
}

/**
 * Admin แก้เกรดหลัง lock — บันทึก audit_log อัตโนมัติ
 */
export async function adminSaveP5Grade(gradeObj, adminId, reason = '') {
    // ดึงของเดิมก่อน
    const { data: old } = await db
        .from('p5_grades')
        .select('*')
        .eq('teacher_subject_id', gradeObj.teacher_subject_id)
        .eq('student_id', gradeObj.student_id)
        .eq('semester', gradeObj.semester)
        .eq('academic_year', gradeObj.academic_year)
        .maybeSingle();

    // บันทึก
    const { data, error } = await db
        .from('p5_grades')
        .upsert(gradeObj, {
            onConflict: 'teacher_subject_id,student_id,semester,academic_year'
        })
        .select();
    if (error) throw error;

    // บันทึก audit_log
    await db.from('audit_logs').insert({
        table_name: 'p5_grades',
        record_id: data?.[0]?.id ?? old?.id,
        changed_by: adminId,
        old_data: old ?? null,
        new_data: data?.[0] ?? gradeObj,
        change_reason: reason,
    });

    return data;
}

// ================================================
// P5 SUMMARY & ATTENDANCE
// ================================================

export async function getP5Summary(classroomId, academicYear, semester) {
    const { data, error } = await db
        .from('p5_summary').select('*')
        .eq('classroom_id', classroomId)
        .eq('academic_year', academicYear)
        .eq('semester', parseInt(semester));
    if (error) throw error;
    return data || [];
}

export async function saveP5Summary(obj) {
    const { data, error } = await db
        .from('p5_summary')
        .upsert(obj, { onConflict: 'student_id,classroom_id,semester,academic_year' })
        .select();
    if (error) throw error;
    return data;
}

export async function getAttendance(classroomId, dateStart, dateEnd) {
    const { data, error } = await db
        .from('p5_attendance').select('*')
        .eq('classroom_id', classroomId)
        .gte('attend_date', dateStart)
        .lte('attend_date', dateEnd);
    if (error) throw error;
    return data || [];
}

export async function saveAttendance(records) {
    const { data, error } = await db
        .from('p5_attendance')
        .upsert(records, { onConflict: 'student_id,classroom_id,attend_date' })
        .select();
    if (error) throw error;
    return data;
}

// ================================================
// P6 — ปพ.6
// ================================================

export async function getP6Records(classroomId, academicYear, semester) {
    const { data, error } = await db
        .from('p6_characteristics').select('*')
        .eq('classroom_id', classroomId)
        .eq('academic_year', academicYear)
        .eq('semester', parseInt(semester));
    if (error) throw error;
    return data || [];
}

export async function saveP6Record(recordObj) {
    const { data, error } = await db
        .from('p6_characteristics')
        .upsert(recordObj, { onConflict: 'student_id,semester,academic_year' })
        .select();
    if (error) throw error;
    return data;
}

// ================================================
// ACADEMIC YEARS (สำหรับ Dropdown ย้อนหลัง)
// ================================================

/**
 * ดึงปีการศึกษาทั้งหมดที่มีข้อมูล
 * รวมปีปัจจุบันจาก school_settings เสมอ
 */
export async function getAcademicYears() {
    const [currentYear, r1, r2] = await Promise.all([
        getCurrentAcademicYear(),
        db.from('teacher_subjects').select('academic_year'),
        db.from('student_promotions').select('academic_year'),
    ]);

    const all = [
        currentYear,
        ...((r1.data || []).map(r => r.academic_year)),
        ...((r2.data || []).map(r => r.academic_year)),
    ].filter(Boolean);

    return [...new Set(all)].sort((a, b) => b.localeCompare(a));
}

// ================================================
// UTILITIES — ตัดเกรด / label
// ================================================

/**
 * ตัดเกรดจากเปอร์เซ็นต์ (มัธยม — ต่อเทอม)
 * ประถม ใช้ฟังก์ชันนี้เหมือนกัน แต่คะแนนรวม 2 เทอมก่อนค่อยตัด
 */
export function scoreToGrade(pct) {
    if (pct >= 80) return '4';
    if (pct >= 75) return '3.5';
    if (pct >= 70) return '3';
    if (pct >= 65) return '2.5';
    if (pct >= 60) return '2';
    if (pct >= 55) return '1.5';
    if (pct >= 50) return '1';
    return '0';
}

export function traitLabel(val) {
    return { 3: 'ดีเยี่ยม', 2: 'ดี', 1: 'ผ่าน', 0: 'ไม่ผ่าน' }[val] ?? '—';
}