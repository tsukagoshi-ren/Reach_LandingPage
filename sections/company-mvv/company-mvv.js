/**
 * MVVセクションの動作制御（インパクトデザイン）
 * 機能：
 * - スクロール時のアニメーション
 * - フル幅セクションの視覚効果
 * 場所：メインビジュアルの直後
 */

class CompanyMVV {
    constructor() {
        this.section = document.querySelector('.mvv');
        this.missionSection = document.querySelector('.mission-section');
        this.visionSection = document.querySelector('.vision-section');
        this.ceoMessage = document.querySelector('.ceo-message');
        this.hasAnimated = false;
    }

    init() {
        this.setupScrollAnimations();
        this.setupParallaxEffects();
        this.setupIntersectionObserver();
    }

    /**
     * スクロール時のアニメーション設定
     */
    setupScrollAnimations() {
        const observerOptions = {
            threshold: 0.3,
            rootMargin: '0px 0px -100px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    this.triggerSectionAnimation(entry.target);
                }
            });
        }, observerOptions);

        // 各セクションを監視
        if (this.missionSection) observer.observe(this.missionSection);
        if (this.visionSection) observer.observe(this.visionSection);
        if (this.ceoMessage) observer.observe(this.ceoMessage);
    }

    /**
     * セクション別アニメーション実行
     */
    triggerSectionAnimation(section) {
        if (section.classList.contains('animated')) return;

        section.classList.add('animated');
        
        // セクション内の要素を順番にアニメーション
        const elements = section.querySelectorAll('.mission-label, .vision-label, .mission-title, .vision-title, .mission-description, .vision-description');
        
        elements.forEach((element, index) => {
            setTimeout(() => {
                element.style.opacity = '0';
                element.style.transform = 'translateY(30px)';
                
                setTimeout(() => {
                    element.style.transition = 'all 0.8s ease';
                    element.style.opacity = '1';
                    element.style.transform = 'translateY(0)';
                }, 50);
            }, index * 200);
        });
    }

    /**
     * パララックス効果（軽微）
     */
    setupParallaxEffects() {
        let ticking = false;

        const updateParallax = () => {
            const scrolled = window.pageYOffset;
            
            // ミッションセクションのパララックス
            if (this.missionSection) {
                const missionTop = this.missionSection.offsetTop;
                const missionHeight = this.missionSection.offsetHeight;
                
                if (scrolled + window.innerHeight > missionTop && 
                    scrolled < missionTop + missionHeight) {
                    const yPos = (scrolled - missionTop) * 0.1;
                    this.missionSection.style.transform = `translateY(${yPos}px)`;
                }
            }
            
            // ビジョンセクションのパララックス（逆方向）
            if (this.visionSection) {
                const visionTop = this.visionSection.offsetTop;
                const visionHeight = this.visionSection.offsetHeight;
                
                if (scrolled + window.innerHeight > visionTop && 
                    scrolled < visionTop + visionHeight) {
                    const yPos = (scrolled - visionTop) * -0.05;
                    this.visionSection.style.transform = `translateY(${yPos}px)`;
                }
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

    /**
     * Intersection Observer による視覚効果
     */
    setupIntersectionObserver() {
        const observerOptions = {
            threshold: 0.5,
            rootMargin: '0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    // セクションが表示されたときの処理
                    entry.target.style.filter = 'none';
                    entry.target.style.transform = 'scale(1)';
                } else {
                    // セクションが非表示になったときの処理
                    entry.target.style.filter = 'blur(1px)';
                    entry.target.style.transform = 'scale(0.98)';
                }
            });
        }, observerOptions);

        // 大きなセクションを監視
        if (this.missionSection) observer.observe(this.missionSection);
        if (this.visionSection) observer.observe(this.visionSection);
    }

    /**
     * レスポンシブ対応のチェック
     */
    handleResize() {
        // モバイルでは一部のエフェクトを無効化
        const isMobile = window.innerWidth <= 768;
        
        if (isMobile) {
            // モバイルではパララックスを無効化
            if (this.missionSection) {
                this.missionSection.style.transform = 'none';
            }
            if (this.visionSection) {
                this.visionSection.style.transform = 'none';
            }
        }
    }
}

// リサイズイベント
window.addEventListener('resize', () => {
    if (window.companyMVVInstance) {
        window.companyMVVInstance.handleResize();
    }
});

// エクスポート
window.CompanyMVV = CompanyMVV;
