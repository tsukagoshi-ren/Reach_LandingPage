/**
 * 社内報セクションの動作制御
 * 機能：
 * - Notionから社内報データ取得
 * - カード形式で表示
 * - Notionページへのリンク
 * 場所：お知らせセクションの下
 */

class CompanyNewsletter {
    constructor() {
        this.container = document.getElementById('newsletter-container');
        this.loading = document.getElementById('newsletter-loading');
        this.databaseId = 'YOUR_NEWSLETTER_DATABASE_ID'; // 要設定
        this.apiEndpoint = '/.netlify/functions/notion-proxy';
    }

    async init() {
        await this.loadNewsletters();
    }

    /**
     * 社内報データを読み込む
     */
    async loadNewsletters() {
        if (!this.container) return;
        
        // ローディング表示
        if (this.loading) {
            this.loading.style.display = 'block';
        }

        try {
            // データベースID未設定の場合はモックデータ
            if (this.databaseId === 'YOUR_NEWSLETTER_DATABASE_ID') {
                const mockData = this.getMockData();
                this.displayNewsletters(mockData);
            } else {
                // Notion APIから取得
                const data = await this.fetchFromNotion();
                const newsletters = this.parseData(data);
                this.displayNewsletters(newsletters);
            }
        } catch (error) {
            console.error('社内報の読み込みエラー:', error);
            this.container.innerHTML = '<p class="no-data">社内報の読み込みに失敗しました</p>';
        } finally {
            if (this.loading) {
                this.loading.style.display = 'none';
            }
        }
    }

    /**
     * Notionからデータ取得
     */
    async fetchFromNotion() {
        const response = await fetch(this.apiEndpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'query',
                databaseId: this.databaseId,
                page_size: 6
            })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.statusText}`);
        }

        return await response.json();
    }

    /**
     * データをパース
     */
    parseData(data) {
        if (!data || !data.results) return [];

        return data.results.map(page => {
            const props = page.properties;
            return {
                id: page.id,
                title: this.getPropertyValue(props.Title || props.Name),
                date: this.getPropertyValue(props.Date),
                category: this.getPropertyValue(props.Category),
                headline: this.getPropertyValue(props.Headline || props.Summary),
                url: page.url,
                notionUrl: this.getPropertyValue(props.NotionURL) || page.url
            };
        });
    }

    /**
     * プロパティ値を取得
     */
    getPropertyValue(property) {
        if (!property) return null;

        switch (property.type) {
            case 'title':
            case 'rich_text':
                return property[property.type]?.[0]?.plain_text || '';
            case 'select':
                return property.select?.name || '';
            case 'date':
                return property.date?.start || null;
            case 'url':
                return property.url || '';
            default:
                return null;
        }
    }

    /**
     * 社内報を表示
     */
    displayNewsletters(newsletters) {
        if (!this.container) return;

        if (newsletters.length === 0) {
            this.container.innerHTML = '<p class="no-data">社内報はありません</p>';
            return;
        }

        const html = newsletters.map(item => {
            const date = this.formatDate(item.date);
            const categoryClass = this.getCategoryClass(item.category);
            
            return `
                <a href="${item.notionUrl}" target="_blank" rel="noopener noreferrer" class="newsletter-card">
                    <div class="newsletter-header">
                        <span class="newsletter-date">${date}</span>
                        <span class="newsletter-category ${categoryClass}">${item.category || 'お知らせ'}</span>
                    </div>
                    <h3 class="newsletter-title">${item.title}</h3>
                    <p class="newsletter-headline">${item.headline || ''}</p>
                    <div class="newsletter-footer">
                        <span class="read-more">Notionで読む →</span>
                    </div>
                </a>
            `;
        }).join('');

        this.container.innerHTML = html;
    }

    /**
     * 日付フォーマット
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
     * カテゴリークラスを取得
     */
    getCategoryClass(category) {
        const categoryMap = {
            '経営': 'category-management',
            '人事': 'category-hr',
            '技術': 'category-tech',
            'イベント': 'category-event',
            'お知らせ': 'category-news'
        };
        return categoryMap[category] || 'category-default';
    }

    /**
     * モックデータ
     */
    getMockData() {
        return [
            {
                id: '1',
                title: '2024年新年号',
                date: '2024-01-01',
                category: '経営',
                headline: '新年のご挨拶と今年の経営方針について',
                notionUrl: 'https://notion.so/sample1'
            },
            {
                id: '2',
                title: '12月度 活動報告',
                date: '2023-12-25',
                category: 'イベント',
                headline: '忘年会レポートと年末の振り返り',
                notionUrl: 'https://notion.so/sample2'
            },
            {
                id: '3',
                title: '新入社員紹介',
                date: '2023-12-15',
                category: '人事',
                headline: '12月入社の新しい仲間をご紹介します',
                notionUrl: 'https://notion.so/sample3'
            }
        ];
    }
}

// エクスポート
window.CompanyNewsletter = CompanyNewsletter;
