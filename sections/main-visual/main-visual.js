/**
 * メインビジュアルの動作制御
 * 機能：
 * - パララックス効果（オプション）
 * - タイピングアニメーション（オプション）
 * 場所：ヘッダー直下のトップビジュアル
 */

class MainVisual {
    constructor() {
        this.hero = document.querySelector('.hero');
        this.heroTitle = document.querySelector('.hero-title');
        this.isAnimated = false;
    }

    init() {
        // オプション: パララックス効果
        // this.setupParallax();
        
        // オプション: タイピングアニメーション
        // this.setupTypingAnimation();
    }

    /**
     * パララックス効果（オプション）
     * 必要に応じてコメントアウトを解除
     */
    setupParallax() {
        window.addEventListener('scroll', () => {
            const scrolled = window.scrollY;
            const parallaxSpeed = 0.5;
            
            if (this.hero) {
                this.hero.style.transform = `translateY(${scrolled * parallaxSpeed}px)`;
            }
        });
    }

    /**
     * タイピングアニメーション（オプション）
     * 必要に応じてコメントアウトを解除
     */
    setupTypingAnimation() {
        if (!this.heroTitle || this.isAnimated) return;
        
        const text = this.heroTitle.textContent;
        this.heroTitle.textContent = '';
        this.isAnimated = true;
        
        let index = 0;
        const typeInterval = setInterval(() => {
            if (index < text.length) {
                this.heroTitle.textContent += text.charAt(index);
                index++;
            } else {
                clearInterval(typeInterval);
            }
        }, 100);
    }
}

// エクスポート
window.MainVisual = MainVisual;
