/**
 * Notion News Manager
 * NotionデータベースからNewsを取得して表示する
 */

class NotionNewsManager {
    constructor() {
        // Notion API設定
        // 注意: 本番環境では、APIキーをフロントエンドに露出させないでください！
        // プロキシサーバーやバックエンドAPIを経由することを推奨します
        this.config = {
            // Notion Integration Token (読み取り専用を推奨)
            apiKey: 'YOUR_NOTION_API_KEY', // ここに実際のAPIキーを設定
            
            // NotionデータベースのID
            databaseId: 'YOUR_DATABASE_ID', // ここにデータベースIDを設定
            
            // プロキシエンドポイント（セキュリティ対策として推奨）
            proxyUrl: '/api/notion-proxy', // バックエンドのプロキシURL
            
            // 直接APIを使う場合（開発環境のみ）
            directApiUrl: 'https://api.notion.com/v1',
            
            // 使用するモード ('proxy' または 'direct')
            mode: 'proxy' // 本番環境では必ず 'proxy' を使用
        };

        this.newsContainer = null;
        this.loadingElement = null;
        this.errorElement = null;
    }

    /**
     * 初期化
     */
    init() {
        this.newsContainer = document.getElementById('news-container');
        this.loadingElement = document.getElementById('news-loading');
        this.errorElement = document.getElementById('news-error');
        
        if (this.newsContainer) {
            this.loadNews();
        }
    }

    /**
     * Notionからニュースを取得
     */
    async fetchFromNotion() {
        if (this.config.mode === 'proxy') {
            return this.fetchViaProxy();
        } else {
            return this.fetchDirect();
        }
    }

    /**
     * プロキシ経由でデータを取得（推奨）
     */
    async fetchViaProxy() {
        try {
            const response = await fetch(this.config.proxyUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    databaseId: this.config.databaseId,
                    action: 'query',
                    filters: {
                        property: 'Status',
                        select: {
                            equals: 'Published'
                        }
                    },
                    sorts: [
                        {
                            property: 'Date',
                            direction: 'descending'
                        }
                    ],
                    page_size: 6
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Proxy fetch error:', error);
            throw error;
        }
    }

    /**
     * Notion APIを直接呼び出す（開発環境のみ）
     * 注意: CORSの問題があるため、実際にはプロキシが必要
     */
    async fetchDirect() {
        try {
            const response = await fetch(`${this.config.directApiUrl}/databases/${this.config.databaseId}/query`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.config.apiKey}`,
                    'Notion-Version': '2022-06-28',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    filter: {
                        property: 'Status',
                        select: {
                            equals: 'Published'
                        }
                    },
                    sorts: [
                        {
                            property: 'Date',
                            direction: 'descending'
                        }
                    ],
                    page_size: 6
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Direct API fetch error:', error);
            throw error;
        }
    }

    /**
     * ニュースデータをパース
     */
    parseNotionData(data) {
        if (!data || !data.results) return [];

        return data.results.map(page => {
            const properties = page.properties;
            
            return {
                id: page.id,
                title: this.getPropertyValue(properties.Title || properties.Name),
                date: this.getPropertyValue(properties.Date),
                category: this.getPropertyValue(properties.Category),
                excerpt: this.getPropertyValue(properties.Excerpt || properties.Summary),
                tags: this.getPropertyValue(properties.Tags),
                url: page.url,
                featured: this.getPropertyValue(properties.Featured) || false
            };
        });
    }

    /**
     * Notionプロパティの値を取得
     */
    getPropertyValue(property) {
        if (!property) return null;

        switch (property.type) {
            case 'title':
            case 'rich_text':
                return property[property.type]?.[0]?.plain_text || '';
            
            case 'select':
                return property.select?.name || '';
            
            case 'multi_select':
                return property.multi_select?.map(item => item.name) || [];
            
            case 'date':
                return property.date?.start || null;
            
            case 'checkbox':
                return property.checkbox || false;
            
            case 'url':
                return property.url || '';
            
            default:
                return null;
        }
    }

    /**
     * ニュースを読み込んで表示
     */
    async loadNews() {
        this.showLoading();

        try {
            // モックデータ（Notion APIが設定されていない場合のフォールバック）
            let newsData;
            
            if (this.config.apiKey === 'YOUR_NOTION_API_KEY') {
                // APIキーが設定されていない場合はモックデータを使用
                newsData = this.getMockData();
            } else {
                // Notion APIからデータを取得
                const response = await this.fetchFromNotion();
                newsData = this.parseNotionData(response);
            }

            this.displayNews(newsData);
        } catch (error) {
            console.error('Failed to load news:', error);
            this.showError();
        }
    }

    /**
     * モックデータを取得（デモ用）
     */
    getMockData() {
        return [
            {
                id: '1',
                title: '新サービス「Reach Connect」をリリースしました',
                date: '2025-01-15',
                category: 'release',
                excerpt: '企業と顧客をシームレスにつなぐ新しいコミュニケーションプラットフォーム「Reach Connect」の提供を開始しました。',
                tags: ['新サービス', 'プラットフォーム', 'コミュニケーション'],
                featured: true
            },
            {
                id: '2',
                title: '年末年始の営業について',
                date: '2024-12-20',
                category: 'important',
                excerpt: '2024年12月29日から2025年1月3日まで、年末年始休業とさせていただきます。',
                tags: ['お知らせ', '営業時間'],
                featured: false
            },
            {
                id: '3',
                title: 'Webセミナー「DX推進の実践方法」開催のお知らせ',
                date: '2024-12-15',
                category: 'event',
                excerpt: '中小企業様向けにDX推進の具体的な方法をご紹介するWebセミナーを開催いたします。',
                tags: ['セミナー', 'DX', 'イベント'],
                featured: false
            },
            {
                id: '4',
                title: 'システムメンテナンスのお知らせ',
                date: '2024-12-10',
                category: 'update',
                excerpt: '12月15日深夜2:00〜4:00の間、システムメンテナンスを実施いたします。',
                tags: ['メンテナンス', 'システム'],
                featured: false
            },
            {
                id: '5',
                title: '採用情報を更新しました',
                date: '2024-12-01',
                category: 'update',
                excerpt: 'エンジニア、デザイナー、営業職の募集を開始しました。詳細は採用ページをご覧ください。',
                tags: ['採用', '求人'],
                featured: false
            },
            {
                id: '6',
                title: '創立5周年記念キャンペーン実施中',
                date: '2024-11-25',
                category: 'event',
                excerpt: 'おかげさまで創立5周年を迎えました。感謝の気持ちを込めて特別キャンペーンを実施しています。',
                tags: ['キャンペーン', '記念'],
                featured: false
            }
        ];
    }

    /**
     * ニュースを表示
     */
    displayNews(newsData) {
        if (!newsData || newsData.length === 0) {
            this.newsContainer.innerHTML = '<p class="no-news">現在、お知らせはありません。</p>';
            this.hideLoading();
            this.showContainer();
            return;
        }

        const newsHTML = newsData.map(news => this.createNewsItem(news)).join('');
        this.newsContainer.innerHTML = newsHTML;
        
        this.hideLoading();
        this.showContainer();
        this.attachEventListeners();
    }

    /**
     * ニュースアイテムのHTMLを作成
     */
    createNewsItem(news) {
        const formattedDate = this.formatDate(news.date);
        const categoryClass = news.category ? news.category.toLowerCase() : 'update';
        const featuredClass = news.featured ? 'featured' : '';
        
        const tagsHTML = news.tags && news.tags.length > 0 
            ? `<div class="news-tags">
                ${news.tags.map(tag => `<span class="news-tag">#${tag}</span>`).join('')}
               </div>` 
            : '';

        return `
            <article class="news-item ${featuredClass}" data-id="${news.id}">
                <div class="news-header">
                    <span class="news-date">${formattedDate}</span>
                    <span class="news-category ${categoryClass}">${this.getCategoryLabel(news.category)}</span>
                </div>
                <h3 class="news-title">${news.title}</h3>
                <p class="news-excerpt">${news.excerpt}</p>
                ${tagsHTML}
            </article>
        `;
    }

    /**
     * カテゴリーラベルを取得
     */
    getCategoryLabel(category) {
        const labels = {
            'release': 'リリース',
            'update': 'アップデート',
            'event': 'イベント',
            'important': '重要',
            'news': 'ニュース'
        };
        return labels[category] || 'お知らせ';
    }

    /**
     * 日付をフォーマット
     */
    formatDate(dateString) {
        if (!dateString) return '';
        
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        
        return `${year}.${month}.${day}`;
    }

    /**
     * イベントリスナーを設定
     */
    attachEventListeners() {
        // 各ニュースアイテムにクリックイベントを設定
        document.querySelectorAll('.news-item').forEach(item => {
            item.addEventListener('click', () => {
                const newsId = item.dataset.id;
                this.openNewsDetail(newsId);
            });
        });

        // 「すべてのニュースを見る」ボタン
        const viewAllBtn = document.getElementById('view-all-news');
        if (viewAllBtn) {
            viewAllBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.openAllNews();
            });
        }
    }

    /**
     * ニュース詳細を開く
     */
    openNewsDetail(newsId) {
        console.log('Opening news detail:', newsId);
        // ここに詳細ページへの遷移やモーダル表示の処理を実装
        alert(`ニュース詳細: ${newsId}\n\n実際の実装では、ここでNotionページへリンクするか、詳細モーダルを表示します。`);
    }

    /**
     * すべてのニュースを表示
     */
    openAllNews() {
        console.log('Opening all news');
        // ここにニュース一覧ページへの遷移処理を実装
        alert('ニュース一覧ページへ遷移します。\n\n実際の実装では、Notionのデータベースビューへリンクするか、専用ページを表示します。');
    }

    /**
     * UI制御メソッド
     */
    showLoading() {
        this.loadingElement.style.display = 'block';
        this.errorElement.style.display = 'none';
        this.newsContainer.style.display = 'none';
    }

    hideLoading() {
        this.loadingElement.style.display = 'none';
    }

    showError() {
        this.loadingElement.style.display = 'none';
        this.errorElement.style.display = 'block';
        this.newsContainer.style.display = 'none';
    }

    showContainer() {
        this.newsContainer.style.display = 'grid';
    }
}

// グローバルに公開
window.NotionNewsManager = NotionNewsManager;

// DOMContentLoadedで自動初期化
document.addEventListener('DOMContentLoaded', () => {
    window.newsManager = new NotionNewsManager();
    // componentsLoadedイベント後に初期化
    document.addEventListener('componentsLoaded', () => {
        window.newsManager.init();
    });
});
