// ===== المواعيد (الشهر يبدأ من 0: جانفي = 0 ، ديسمبر = 11) =====
// آخر أجل للتسجيل: عدّله هنا، وعدّل معه النص في index.html
const REGISTRATION_DEADLINE = new Date(2027, 0, 15, 23, 59, 59);

// بداية كل مرحلة بالتوقيت المحلي، بنفس ترتيب المراحل في index.html
const STAGE_STARTS = [
    new Date(2026, 11, 22), // الإعلان
    new Date(2026, 11, 25), // استقبال المشاركات
    new Date(2027, 0, 6),   // الفرز
    new Date(2027, 0, 8),   // التقييم
    new Date(2027, 0, 13),  // المتأهلون
    new Date(2027, 0, 15),  // الورشة
    new Date(2027, 0, 26)   // الحفل
];
const COMPETITION_END = new Date(2027, 0, 27); // بعده يصبح الخط كله رماديا

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. العداد التنازلي ---
    const participateBtn = document.getElementById('participate-btn');
    const deadlineNote = document.querySelector('.deadline-note');
    const countdown = document.getElementById('countdown');
    const timerLabel = document.querySelector('.timer-label');
    let timer;

    const updateCountdown = () => {
        const distance = REGISTRATION_DEADLINE - new Date();

        if (distance <= 0) {
            clearInterval(timer);
            if (countdown) countdown.innerHTML = "<span class='text-black' style='font-weight:800;' dir='rtl'>انتهى موعد التسجيل</span>";
            if (timerLabel) timerLabel.style.display = 'none';
            if (participateBtn) participateBtn.style.display = 'none';
            if (deadlineNote) deadlineNote.style.display = 'none';
            return;
        }

        const values = {
            days: Math.floor(distance / 86400000),
            hours: Math.floor(distance / 3600000) % 24,
            minutes: Math.floor(distance / 60000) % 60,
            seconds: Math.floor(distance / 1000) % 60
        };
        Object.entries(values).forEach(([id, value]) => {
            const el = document.getElementById(id);
            if (el) el.textContent = String(value).padStart(2, '0');
        });
    };

    timer = setInterval(updateCountdown, 1000);
    updateCountdown();

    // --- 2. القوائم المنبثقة ---
    const overlay = document.getElementById('modal-overlay');

    window.openModal = (id) => {
        const modal = document.getElementById(id);
        if (modal && overlay) {
            overlay.classList.add('active');
            modal.classList.add('active');
        } else if (id === 'tech-modal') {
            // لا توجد نافذة للبطاقة التقنية: ننتقل إلى رحلة المسابقة
            const section = document.querySelector('.timeline-section');
            if (section) section.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const closeModals = () => {
        if (overlay) overlay.classList.remove('active');
        document.querySelectorAll('.clean-modal').forEach(m => m.classList.remove('active'));
    };

    document.querySelectorAll('.close-btn').forEach(btn => btn.addEventListener('click', closeModals));
    if (overlay) overlay.addEventListener('click', closeModals);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModals(); });

    // --- 3. زر المشاركة الرئيسي ---
    if (participateBtn) {
        participateBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showToast('جاري توجيهك إلى منصة التسجيل...');
            setTimeout(() => { window.location.href = participateBtn.getAttribute('href'); }, 600);
        });
    }

    // --- 4. زر مشاركة الموقع ---
    const shareBtn = document.getElementById('share-btn');
    if (shareBtn) {
        shareBtn.addEventListener('click', async () => {
            try {
                if (navigator.share) {
                    await navigator.share({
                        title: 'مسابقة الإبداع الكتابي | Polymathis Club',
                        text: 'شاركنا إبداعك في مسابقة الكتابة!',
                        url: location.href
                    });
                } else {
                    await navigator.clipboard.writeText(location.href);
                    showToast('تم نسخ رابط المسابقة!');
                }
            } catch (err) {
                if (err.name !== 'AbortError') showToast('تعذرت المشاركة، انسخ الرابط يدويا');
            }
        });
    }

    // --- 5. فتح سؤال واحد فقط ---
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        item.addEventListener('toggle', () => {
            if (item.open) faqItems.forEach(other => { if (other !== item) other.open = false; });
        });
    });

    // --- 6. الخط الزمني (يتحدث كل دقيقة) ---
    updateTimelineStatus();
    setInterval(updateTimelineStatus, 60000);

    // --- 7. رسم المسار المتموج (يعاد رسمه عند تغير العرض أو الخط) ---
    const wrapper = document.getElementById('mainTimeline');
    if (wrapper) {
        drawTimelinePath(wrapper);
        new ResizeObserver(() => drawTimelinePath(wrapper)).observe(wrapper);
    }
});

// المنجزة والحالية ملونة، والقادمة رمادية
function updateTimelineStatus() {
    const now = new Date();
    let current = -1;
    STAGE_STARTS.forEach((start, i) => { if (now >= start) current = i; });
    if (now >= COMPETITION_END) current = STAGE_STARTS.length; // كل المراحل منجزة

    document.querySelectorAll('.timeline-step').forEach((step, i) => {
        const isCurrent = i === current;
        step.classList.toggle('active', isCurrent);
        step.classList.toggle('completed', i < current);
        if (isCurrent) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
    });
}

function drawTimelinePath(wrapper) {
    const NS = 'http://www.w3.org/2000/svg';
    let svg = wrapper.querySelector('.timeline-path');
    if (!svg) {
        svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'timeline-path');
        svg.setAttribute('aria-hidden', 'true');
        svg.appendChild(document.createElementNS(NS, 'path'));
        wrapper.prepend(svg);
    }
    // مركز كل دائرة وحدود مرحلتها
    const points = [...wrapper.querySelectorAll('.timeline-step')].map(step => {
        const icon = step.querySelector('.step-icon');
        return {
            x: icon.offsetLeft + icon.offsetWidth / 2,
            y: icon.offsetTop + icon.offsetHeight / 2,
            top: step.offsetTop,
            bottom: step.offsetTop + step.offsetHeight
        };
    });
    // الانتقال الأفقي يكون في الفراغ بين المرحلتين حتى لا يمر الخط على الكتابة
    const d = points.map((p, i) => {
        if (i === 0) return `M ${p.x} ${p.y}`;
        const prev = points[i - 1];
        return `C ${prev.x} ${prev.bottom + 45}, ${p.x} ${p.top - 45}, ${p.x} ${p.y}`;
    }).join(' ');
    svg.firstChild.setAttribute('d', d);
}

function showToast(msg) {
    const box = document.getElementById('toast-box');
    if (!box) return;

    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    box.appendChild(t);

    setTimeout(() => {
        t.style.opacity = '0';
        t.style.transform = 'translateY(-20px)';
        setTimeout(() => t.remove(), 300);
    }, 3000);
}
