document.addEventListener('DOMContentLoaded', () => {
    // --- 1. منطق العداد التنازلي والإخفاء التلقائي ---
    const registrationDeadline = new Date("January 15, 2027 23:59:59").getTime();
    
    // عناصر الواجهة التي سنتحكم بها
    const participateBtn = document.getElementById('participate-btn');
    const deadlineNote = document.querySelector('.deadline-note');
    const countdownContainer = document.getElementById('countdown');
    
    const updateCountdown = () => {
        const now = new Date().getTime();
        const distance = registrationDeadline - now;
        
        if (distance < 0) {
            // عند انتهاء الوقت: إخفاء العداد والزر والملاحظة
            if (countdownContainer) countdownContainer.innerHTML = "<span class='text-black' style='font-weight:800;'>⛔ انتهى موعد التسجيل</span>";
            if (participateBtn) participateBtn.style.display = 'none';
            if (deadlineNote) deadlineNote.style.display = 'none';
            return;
        }
        
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        document.getElementById("days").innerText = String(days).padStart(2, '0');
        document.getElementById("hours").innerText = String(hours).padStart(2, '0');
        document.getElementById("minutes").innerText = String(minutes).padStart(2, '0');
        document.getElementById("seconds").innerText = String(seconds).padStart(2, '0');
    };
    
    setInterval(updateCountdown, 1000);
    updateCountdown(); // تشغيل فوري لتجنب التأخير

    // --- 2. إدارة القوائم المنبثقة (Modals) ---
    window.openModal = (id) => {
        const overlay = document.getElementById('modal-overlay');
        const modal = document.getElementById(id);
        if (overlay && modal) {
            overlay.classList.add('active');
            modal.classList.add('active');
        }
    };

    const closeModals = () => {
        const overlay = document.getElementById('modal-overlay');
        if (overlay) overlay.classList.remove('active');
        document.querySelectorAll('.clean-modal').forEach(m => m.classList.remove('active'));
    };

    document.querySelectorAll('.close-btn').forEach(btn => btn.addEventListener('click', closeModals));
    
    const overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.addEventListener('click', closeModals);

    // --- 3. زر المشاركة الرئيسي (تم التصحيح للتوجيه الفعلي) ---
    if (participateBtn) {
        participateBtn.addEventListener('click', (e) => {
            e.preventDefault(); // منع السلوك الافتراضي مؤقتاً لعرض الإشعار
            
            showToast('جاري توجيهك إلى منصة التسجيل...');
            
            // التوجيه بعد وقت قصير جداً لضمان ظهور الإشعار
            setTimeout(() => {
                window.location.href = '../register/register.html';
            }, 600);
        });
    }

    // --- 4. زر مشاركة الموقع ---
    const shareBtn = document.getElementById('share-btn');
    if (shareBtn) {
        shareBtn.addEventListener('click', async () => {
            if (navigator.share) {
                try { 
                    await navigator.share({ 
                        title: 'مسابقة الإبداع الكتابي | PolyWrites', 
                        text: 'شاركنا إبداعك في مسابقة الكتابة!',
                        url: location.href 
                    }); 
                } catch (err) { console.log(err); }
            } else {
                navigator.clipboard.writeText(location.href);
                showToast('تم نسخ رابط المسابقة!');
            }
        });
    }

    // --- 5. إغلاق الأسئلة الشائعة تلقائياً عند فتح سؤال آخر ---
    document.querySelectorAll('.faq-item').forEach(item => {
        item.addEventListener('toggle', () => {
            if (item.open) {
                document.querySelectorAll('.faq-item').forEach(other => {
                    if (other !== item && other.open) {
                        other.open = false;
                    }
                });
            }
        });
    });
});

// --- دالة نظام الإشعارات (تظهر في الأعلى) ---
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
