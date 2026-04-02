/**
 * メインアプリケーション
 * 全セクションの読み込みと初期化を管理
 */

class App {
    constructor() {
        // index.html内の各セクション情報
        // name: セクション名(フォルダ名)
        // selector: index.htmlの挿入先
        // class: JavaScriptクラス名
        this.sections = [
            {
                name: 'header-navigation',
                selector: '#header-container',
                class: 'HeaderNavigation'
            },
            {
                name: 'main-visual',
                selector: '#hero-container',
                class: 'MainVisual'
            },
            // {
            //     name: 'company-features',
            //     selector: '#features-container',
            //     class: 'CompanyFeatures'
            // },
            {
                name: 'company-mvv',
                selector: '#mvv-container',
                class: 'CompanyMVV'
            },
            {
                name: 'announcements',
                selector: '#announcements-container',
                class: 'Announcements'
            },
            {
                name: 'company-newsletter',
                selector: '#newsletter-container',
                class: 'CompanyNewsletter'
            },
            {
                name: 'about-company',
                selector: '#about-container',
                class: 'AboutCompany'
            },
            {
                name: 'recruitment-links',
                selector: '#recruitment-container',
                class: 'RecruitmentLinks'
            },
            {
                name: 'footer-info',
                selector: '#footer-container',
                class: 'FooterInfo'
            }
        ];

        this.loadedSections = [];
    }

    /**
     * アプリケーション初期化
     */
    async init() {
        console.log('アプリケーション起動中...');

        // セクションのHTMLとJSを読み込み
        await this.loadSections();

        // 各セクションのJavaScriptを初期化
        this.initializeSections();

        // ローディング完了
        this.onLoadComplete();
    }

    /**
     * セクションの読み込み
     */
    async loadSections() {
        for (const section of this.sections) {
            try {
                // HTMLを読み込み
                await this.loadSectionHTML(section);

                // CSSを読み込み
                this.loadSectionCSS(section);

                // JSを読み込み
                await this.loadSectionJS(section);

                console.log(`${section.name} を読み込みました`);
            } catch (error) {
                console.error(`${section.name} の読み込みエラー:`, error);
            }
        }
    }

    /**
     * セクションのHTMLを読み込み
     */
    async loadSectionHTML(section) {
        const container = document.querySelector(section.selector);
        if (!container) {
            console.warn(`Container not found: ${section.selector}`);
            return;
        }

        try {
            const response = await fetch(`sections/${section.name}/${section.name}.html`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

            const html = await response.text();
            container.innerHTML = html;
        } catch (error) {
            console.error(`Failed to load HTML for ${section.name}:`, error);
        }
    }

    /**
     * セクションのCSSを読み込み
     */
    loadSectionCSS(section) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = `sections/${section.name}/${section.name}.css`;
        document.head.appendChild(link);
    }

    /**
     * セクションのJSを読み込み
     */
    async loadSectionJS(section) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = `sections/${section.name}/${section.name}.js`;
            script.onload = () => {
                this.loadedSections.push(section);
                resolve();
            };
            script.onerror = reject;
            document.body.appendChild(script);
        });
    }

    /**
     * セクションを初期化
     */
    initializeSections() {
        this.loadedSections.forEach(section => {
            try {
                // グローバルに登録されたクラスを取得
                const SectionClass = window[section.class];

                if (SectionClass) {
                    const instance = new SectionClass();
                    if (instance.init) {
                        instance.init();
                    }
                    console.log(`${section.name} を初期化しました`);
                }
            } catch (error) {
                console.error(`Failed to initialize ${section.name}:`, error);
            }
        });
    }

    /**
     * 読み込み完了処理
     */
    onLoadComplete() {
        // ローディング表示を解除
        document.body.classList.remove('loading');

        // カスタムイベントを発火
        document.dispatchEvent(new Event('app:loaded'));

        console.log('アプリケーション起動完了');
    }
}

// DOMContentLoaded時に起動
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
    window.app.init();
});
