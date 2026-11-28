(() => {
  const form = document.getElementById('partnerForm');
  const status = document.getElementById('status');
  const STORAGE_KEY = 'mithaq_partner_preferences_v1';
  const progressBar = document.getElementById('progressBar');
  const progressLabel = document.getElementById('progressLabel');
  document.getElementById('year').textContent = new Date().getFullYear();

  const fields = [...form.querySelectorAll('input, select, textarea')];
  function updateProgress() {
    const filled = fields.filter(el => el.type === 'checkbox' ? el.checked : String(el.value || '').trim() !== '').length;
    const percent = Math.round(filled / fields.length * 100);
    progressBar.style.width = percent + '%';
    progressLabel.textContent = `اكتمال النموذج ${percent}%`;
  }
  function collectData() {
    const data = {};
    const grouped = {};
    fields.forEach(el => {
      if (!el.name) return;
      if (el.type === 'checkbox') {
        if (!grouped[el.name]) grouped[el.name] = [];
        if (el.checked) grouped[el.name].push(el.value);
      } else data[el.name] = el.value.trim();
    });
    Object.assign(data, grouped);
    data.savedAt = new Date().toISOString();
    data.app = 'ميثاق — مواصفات شريك الحياة';
    return data;
  }
  function fillForm(data) {
    fields.forEach(el => {
      if (!el.name || !(el.name in data)) return;
      if (el.type === 'checkbox') el.checked = Array.isArray(data[el.name]) && data[el.name].includes(el.value);
      else el.value = data[el.name] ?? '';
    });
    updateProgress();
  }
  function saveLocal(showMessage=true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(collectData()));
      if (showMessage) status.textContent = 'تم حفظ تفضيلاتك على هذا الجهاز فقط.';
    } catch (e) {
      status.textContent = 'تعذّر الحفظ المحلي. قد تكون مساحة التخزين ممتلئة أو معطّلة.';
    }
  }
  function downloadJSON() {
    const blob = new Blob([JSON.stringify(collectData(), null, 2)], {type:'application/json;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'mithaq-partner-preferences.json'; a.click();
    URL.revokeObjectURL(url);
    status.textContent = 'تم تجهيز ملف JSON للتنزيل.';
  }
  fields.forEach(el => el.addEventListener('input', updateProgress));
  form.addEventListener('submit', e => { e.preventDefault(); saveLocal(); });
  document.getElementById('downloadBtn').addEventListener('click', downloadJSON);
  document.getElementById('printBtn').addEventListener('click', () => window.print());
  document.getElementById('clearBtn').addEventListener('click', () => {
    if (!confirm('هل تريد مسح جميع البيانات المحفوظة على هذا الجهاز؟')) return;
    form.reset(); localStorage.removeItem(STORAGE_KEY); updateProgress();
    status.textContent = 'تم مسح النموذج والبيانات المحلية.';
  });
  document.getElementById('themeToggle').addEventListener('click', () => {
    document.body.classList.toggle('dark');
    localStorage.setItem('mithaq_theme', document.body.classList.contains('dark') ? 'dark' : 'light');
  });
  if (localStorage.getItem('mithaq_theme') === 'dark') document.body.classList.add('dark');
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) { fillForm(JSON.parse(saved)); status.textContent = 'تم استعادة آخر نموذج محفوظ من هذا الجهاز.'; }
  } catch (e) { status.textContent = 'تعذّر قراءة الحفظ السابق.'; }
  updateProgress();
})();
