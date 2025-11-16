/**
 * Notion News Manager - Netlify対応版
 * Netlify Functionsと連携してNotionデータを取得
 */

class NotionNewsManager {
    constructor() {
        this.config = {
            // Netlify Functionsのエンドポイント
            // 本番環境では自動的に正しいURLになります
            endpoint: '/.netlify/functions/notion-proxy',
            
            // データベースID（環境に応じて変更）
            databaseId: 'YOUR_DATABASE_ID', // ここにNotionデータベースIDを設定
            
            // 開発環境用の設定
            isDevelopment: window.location.hostname === 'localhost',
        };

        this.newsContainer = null;
        this.loadingElement = null;
        this.errorElement = null;
        this.newsCache = null;
        this.cacheTime = 5 * 60 * 1000; // 5分間キャッシュ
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

        // キャッシュのクリア設定
        this.setupCacheInvalidation();
    }

    /**
     * キャッシュ無効化の設定
     */
    setupCacheInvalidation() {
        // ページがフォーカスを取得したときにキャッシュをチェック
        window.addEventListener('focus', () => {
            if (this.isCacheExpired()) {
                this.loadNews(true);
            }
        });
    }

    /**
     * キャッシュの有効期限チェック
     */
    isCacheExpired() {
        if (!this.newsCache) return true;
        const now = Date.now();
        return (now - this.newsCache.timestamp) > this.cacheTime;
    }

    /**
     * Netlify Function経由でNotionデータを取得
     */
    async fetchFromNetlify() {
        try {
            // 開発環境の場合のエンドポイント調整
            const endpoint = this.config.isDevelopment 
                ? 'http://localhost:8888/.netlify/functions/notion-proxy'
                : this.config.endpoint;

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'query',
                    databaseId: this.config.databaseId,
                    page_size: 6
                })
            });

            if (!response.ok) {
                // エラーレスポンスの詳細を取得
                const errorData = await response.json();
                console.error('API Error:', errorData);
                throw new Error(`API Error: ${errorData.error || response.statusText}`);
            }

            const data = await response.json();
            return data;

        } catch (error) {
            console.error('Fetch error:', error);
            
            // ネットワークエラーの場合はキャッシュを使用
            if (this.newsCache && this.newsCache.data) {
                console.log('Using cached data due to network error');
                return this.newsCache.data;
            }
            
            throw error;
        }
    }

    /**
     * Notionデータをパース
     */
    parseNotionData(data) {
        if (!data || !data.results) return [];

        return data.results.map(page => {
            const props = page.properties;
            
            return {
                id: page.id,
                title: this.getPropertyValue(props.Title || props.Name),
                date: this.getPropertyValue(props.Date),
                category: this.getPropertyValue(props.Category),
                excerpt: this.getPropertyValue(props.Excerpt || props.Summary),
                tags: this.getPropertyValue(props.Tags),
                url: page.url,
                featured: this.getPropertyValue(props.Featured) || false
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
    async loadNews(forceRefresh = false) {
        // キャッシュが有効で強制更新でない場合
        if (!forceRefresh && this.newsCache && !this.isCacheExpired()) {
            this.displayNews(this.newsCache.parsedData);
            return;
        }

        this.showLoading();

        try {
            let newsData;
            
            // データベースIDが設定されていない場合はモックデータを使用
            if (this.config.databaseId === 'YOUR_DATABASE_ID') {
                console.log('Using mock data. Please set your Notion database ID.');
                newsData = this.getMockData();
            } else {
                // Netlify Function経由でデータを取得
                const response = await this.fetchFromNetlify();
                newsData = this.parseNotionData(response);
                
                // キャッシュに保存
                this.newsCache = {
                    data: response,
                    parsedData: newsData,
                    timestamp: Date.now()
                };
            }

            this.displayNews(newsData);
            
        } catch (error) {
            console.error('Failed to load news:', error);
            this.showError(error.message);
        }
    }

    /**
     * モックデータ（開発・デモ用）
     */
    getMockData() {
        return [
            {
                id: '1',
                title: '新サービス「Reach Connect」をリリースしました',
                date: '2025-01-15',
                category: 'release',
                excerpt: '企業と顧客をシームレスにつなぐ新しいコミュニケーションプラットフォーム「Reach Connect」の提供を開始しました。AIを活用した自動応答機能も搭載。',
                tags: ['新サービス', 'AI', 'プラットフォーム'],
                featured: true
            },
            {
                id: '2',
                title: '年末年始の営業について',
                date: '2024-12-20',
                category: 'important',
                excerpt: '2024年12月29日から2025年1月3日まで、年末年始休業とさせていただきます。期間中のお問い合わせは1月4日以降順次対応いたします。',
                tags: ['お知らせ', '営業時間'],
                featured: false
            },
            {
                id: '3',
                title: 'Webセミナー「DX推進の実践方法」開催',
                date: '2024-12-15',
                category: 'event',
                excerpt: '中小企業様向けにDX推進の具体的な方法をご紹介するWebセミナーを開催いたします。参加費無料、事前登録制です。',
                tags: ['セミナー', 'DX', 'イベント'],
                featured: false
            },
            {
                id: '4',
                title: 'システムメンテナンスのお知らせ',
                date: '2024-12-10',
                category: 'update',
                excerpt: '12月15日深夜2:00〜4:00の間、システムメンテナンスを実施いたします。メンテナンス中はサービスをご利用いただけません。',
                tags: ['メンテナンス', 'システム'],
                featured: false
            },
            {
                id: '5',
                title: 'エンジニア・デザイナー募集中',
                date: '2024-12-01',
                category: 'update',
                excerpt: '事業拡大に伴い、エンジニアとデザイナーを募集しています。フルリモート勤務可、フレックスタイム制を導入しています。',
                tags: ['採用', '求人', 'エンジニア'],
                featured: false
            },
            {
                id: '6',
                title: '創立5周年記念キャンペーン',
                date: '2024-11-25',
                category: 'event',
                excerpt: 'おかげさまで創立5周年を迎えました。感謝を込めて、全サービス20%OFFの特別キャンペーンを実施中です。',
                tags: ['キャンペーン', '記念', '割引'],
                featured: false
            }
        ];
    }

    /**
     * ニュースを表示
     */
    displayNews(newsData) {
        if (!newsData || newsData.length === 0) {
            this.newsContainer.innerHTML = `
                <div class="no-news">
                    <p>現在、お知らせはありません。</p>
                </div>
            `;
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
            <article class="news-item ${featuredClass}" data-id="${news.id}" data-url="${news.url || ''}">
                <div class="news-header">
                    <span class="news-date">${formattedDate}</span>
                    <span class="news-category ${categoryClass}">${this.getCategoryLabel(news.category)}</span>
                </div>
                <h3 class="news-title">${this.escapeHtml(news.title)}</h3>
                <p class="news-excerpt">${this.escapeHtml(news.excerpt)}</p>
                ${tagsHTML}
            </article>
        `;
    }

    /**
     * HTMLエスケープ
     */
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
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
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        // 7日以内なら「〇日前」表示
        if (diffDays <= 7 && date <= now) {
            if (diffDays === 0) return '今日';
            if (diffDays === 1) return '昨日';
            return `${diffDays}日前`;
        }
        
        // それ以外は日付表示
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
            item.addEventListener('click', (e) => {
                const newsId = item.dataset.id;
                const url = item.dataset.url;
                
                // Notionページへのリンクがある場合
                if (url && url.startsWith('http')) {
                    window.open(url, '_blank');
                } else {
                    this.openNewsDetail(newsId);
                }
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
        // ここに詳細表示の実装
        // 例: モーダル表示、別ページへ遷移など
    }

    /**
     * すべてのニュースを表示
     */
    openAllNews() {
        console.log('Opening all news');
        // ニュース一覧ページへの遷移
        // または、Notionページへの直接リンク
    }

    /**
     * UI制御メソッド
     */
    showLoading() {
        if (this.loadingElement) {
            this.loadingElement.style.display = 'block';
        }
        if (this.errorElement) {
            this.errorElement.style.display = 'none';
        }
        if (this.newsContainer) {
            this.newsContainer.style.display = 'none';
        }
    }

    hideLoading() {
        if (this.loadingElement) {
            this.loadingElement.style.display = 'none';
        }
    }

    showError(message = '') {
        if (this.loadingElement) {
            this.loadingElement.style.display = 'none';
        }
        if (this.errorElement) {
            this.errorElement.style.display = 'block';
            if (message) {
                const errorText = this.errorElement.querySelector('p');
                if (errorText) {
                    errorText.textContent = `エラー: ${message}`;
                }
            }
        }
        if (this.newsContainer) {
            this.newsContainer.style.display = 'none';
        }
    }

    showContainer() {
        if (this.newsContainer) {
            this.newsContainer.style.display = 'grid';
        }
    }
}

// グローバルに公開
window.NotionNewsManager = NotionNewsManager;

// DOMContentLoadedで自動初期化
document.addEventListener('DOMContentLoaded', () => {
    window.newsManager = new NotionNewsManager();
    
    // componentsLoadedイベントがある場合はそれを待つ
    if (window.componentLoader) {
        document.addEventListener('componentsLoaded', () => {
            window.newsManager.init();
        });
    } else {
        // 単独で動作する場合
        window.newsManager.init();
    }
});
