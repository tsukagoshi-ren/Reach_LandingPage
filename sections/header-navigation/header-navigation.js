/**
 * ヘッダーナビゲーションの動作制御
 * 機能：
 * - スムーススクロール
 * - アクティブ状態の管理
 * 場所：ページ最上部
 */

class HeaderNavigation {
    constructor() {
        this.header = document.querySelector('.header');
        this.navLinks = document.querySelectorAll('.nav-links a');
    }

    init() {
        this.setupSmoothScroll();
        this.setupActiveState();
    }

    /**
     * スムーススクロールの設定
     */
    setupSmoothScroll() {
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                
                // #で始まるリンクのみ処理
                if (href.startsWith('#')) {
                    e.preventDefault();
                    const target = document.querySelector(href);
                    
                    if (target) {
                        const headerHeight = this.header.offsetHeight;
                        const targetPosition = target.offsetTop - headerHeight;
                        
                        window.scrollTo({
                            top: targetPosition,
                            behavior: 'smooth'
                        });
                    }
                }
            });
        });
    }

    /**
     * アクティブ状態の管理
     */
    setupActiveState() {
        window.addEventListener('scroll', () => {
            const scrollPosition = window.scrollY;
            
            this.navLinks.forEach(link => {
                const href = link.getAttribute('href');
                if (href.startsWith('#')) {
                    const section = document.querySelector(href);
                    
                    if (section) {
                        const sectionTop = section.offsetTop - this.header.offsetHeight - 50;
                        const sectionBottom = sectionTop + section.offsetHeight;
                        
                        if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
                            link.classList.add('active');
                        } else {
                            link.classList.remove('active');
                        }
                    }
                }
            });
        });
    }
}

// エクスポート
window.HeaderNavigation = HeaderNavigation;
