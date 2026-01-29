/**
 * MVVセクションの動作制御
 * 機能：
 * - スクロール時のアニメーション
 * - インタラクション効果
 * 場所：会社特徴セクションの後
 */

class CompanyMVV {
    constructor() {
        this.section = document.querySelector('.mvv');
        this.cards = document.querySelectorAll('.mission-card, .vision-card, .value-item');
        this.hasAnimated = false;
    }

    init() {
        this.setupScrollAnimation();
        this.setupInteractions();
    }

    /**
     * スクロール時のアニメーション
     */
    setupScrollAnimation() {
        const observerOptions = {
            threshold: 0.2,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting && !this.hasAnimated) {
                    this.triggerAnimations();
                    this.hasAnimated = true;
                }
            });
        }, observerOptions);

        if (this.section) {
            observer.observe(this.section);
        }
    }

    /**
     * アニメーションを実行
     */
    triggerAnimations() {
        // カードを順番にフェードイン
        this.cards.forEach((card, index) => {
            setTimeout(() => {
                card.style.opacity = '0';
                card.style.transform = 'translateY(30px)';
                
                setTimeout(() => {
                    card.style.transition = 'all 0.8s ease';
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 50);
            }, index * 150);
        });
    }

    /**
     * インタラクション効果
     */
    setupInteractions() {
        // カードホバー効果
        this.cards.forEach(card => {
            card.addEventListener('mouseenter', this.onCardHover);
            card.addEventListener('mouseleave', this.onCardLeave);
        });

        // 代表メッセージのパララックス効果（軽微）
        this.setupParallax();
    }

    /**
     * カードホバー時の処理
     */
    onCardHover(event) {
        const card = event.currentTarget;
        card.style.transform = 'translateY(-8px) scale(1.02)';
    }

    /**
     * カードマウスリーブ時の処理
     */
    onCardLeave(event) {
        const card = event.currentTarget;
        card.style.transform = 'translateY(0) scale(1)';
    }

    /**
     * 軽微なパララックス効果
     */
    setupParallax() {
        const ceoMessage = document.querySelector('.ceo-message');
        if (!ceoMessage) return;

        let ticking = false;

        const updateParallax = () => {
            const scrolled = window.pageYOffset;
            const sectionTop = this.section?.offsetTop || 0;
            const sectionHeight = this.section?.offsetHeight || 0;
            
            // セクションが画面内にある時のみ実行
            if (scrolled + window.innerHeight > sectionTop && 
                scrolled < sectionTop + sectionHeight) {
                
                const yPos = (scrolled - sectionTop) * 0.1;
                ceoMessage.style.transform = `translateY(${yPos}px)`;
            }
            
            ticking = false;
        };

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        }, { passive: true });
    }
}

// エクスポート
window.CompanyMVV = CompanyMVV;
