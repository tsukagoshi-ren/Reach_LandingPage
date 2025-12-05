/**
 * コンポーネントローダー
 * 各セクションのHTMLファイルを動的に読み込んで表示
 */

class ComponentLoader {
    constructor() {
        this.componentsPath = 'components/';
        this.components = [
            { name: 'header', target: '#header-container' },
            { name: 'hero', target: '#hero-container' },
            { name: 'features', target: '#features-container' },
            { name: 'announcements', target: '#announcements-container-wrapper' },
            { name: 'newsletter', target: '#newsletter-container-wrapper' },
            { name: 'about', target: '#about-container' },
            { name: 'contact', target: '#contact-container' },
            { name: 'footer', target: '#footer-container' }
        ];
    }

    /**
     * コンポーネントを読み込む
     * @param {string} componentName - コンポーネント名
     * @param {string} targetSelector - 挿入先のセレクター
     */
    async loadComponent(componentName, targetSelector) {
        try {
            const response = await fetch(`${this.componentsPath}${componentName}.html`);
            
            if (!response.ok) {
                throw new Error(`Failed to load ${componentName}: ${response.status}`);
            }
            
            const html = await response.text();
            const targetElement = document.querySelector(targetSelector);
            
            if (targetElement) {
                targetElement.innerHTML = html;
                console.log(`✓ Loaded: ${componentName}`);
            } else {
                console.error(`Target element not found: ${targetSelector}`);
            }
        } catch (error) {
            console.error(`Error loading component ${componentName}:`, error);
            // フォールバック: エラー時のメッセージを表示
            const targetElement = document.querySelector(targetSelector);
            if (targetElement) {
                targetElement.innerHTML = `
                    <div style="padding: 1rem; color: #ef4444; background: #fee; border-radius: 8px;">
                        コンポーネント「${componentName}」の読み込みに失敗しました
                    </div>
                `;
            }
        }
    }

    /**
     * すべてのコンポーネントを読み込む
     */
    async loadAll() {
        console.log('Loading components...');
        
        const loadPromises = this.components.map(component => 
            this.loadComponent(component.name, component.target)
        );
        
        await Promise.all(loadPromises);
        console.log('All components loaded');
        
        // コンポーネント読み込み後のイベントを発火
        document.dispatchEvent(new CustomEvent('componentsLoaded'));
    }

    /**
     * 特定のコンポーネントをリロード
     * @param {string} componentName - リロードするコンポーネント名
     */
    async reload(componentName) {
        const component = this.components.find(c => c.name === componentName);
        if (component) {
            await this.loadComponent(component.name, component.target);
        } else {
            console.error(`Component not found: ${componentName}`);
        }
    }
}

// ページ読み込み時に実行
document.addEventListener('DOMContentLoaded', () => {
    const loader = new ComponentLoader();
    loader.loadAll();
    
    // グローバルに公開（デバッグ用）
    window.componentLoader = loader;
});

// フォーム送信の処理（お問い合わせフォーム用）
document.addEventListener('componentsLoaded', () => {
    const form = document.querySelector('form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const formData = new FormData(form);
            const data = Object.fromEntries(formData);
            
            console.log('Form submitted:', data);
            alert('お問い合わせを受け付けました。ありがとうございます。');
            
            // フォームをリセット
            form.reset();
        });
    }
});
