/**
 * 会社の特徴セクションの動作制御
 * 機能：
 * - スクロール時のアニメーション
 * - カードのインタラクション
 * 場所：メインビジュアルの下
 */

class CompanyFeatures {
    constructor() {
        this.featureCards = document.querySelectorAll('.feature-card');
        this.hasAnimated = false;
    }

    init() {
        this.setupScrollAnimation();
    }

    /**
     * スクロール時のアニメーション
     */
    setupScrollAnimation() {
        const observerOptions = {
            threshold: 0.3,
            rootMargin: '0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting && !this.hasAnimated) {
                    // カードを順番にフェードイン
                    setTimeout(() => {
                        entry.target.style.opacity = '0';
                        entry.target.style.transform = 'translateY(30px)';
                        
                        setTimeout(() => {
                            entry.target.style.transition = 'all 0.6s ease';
                            entry.target.style.opacity = '1';
                            entry.target.style.transform = 'translateY(0)';
                        }, index * 100);
                    }, 100);
                }
            });
            
            // アニメーション実行済みフラグ
            if (entries.some(entry => entry.isIntersecting)) {
                this.hasAnimated = true;
            }
        }, observerOptions);

        // 各カードを監視
        this.featureCards.forEach(card => {
            observer.observe(card);
        });
    }
}

// エクスポート
window.CompanyFeatures = CompanyFeatures;
