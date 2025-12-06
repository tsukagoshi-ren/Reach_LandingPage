/**
 * お知らせセクションの動作制御
 * 機能：
 * - Notionからデータ取得
 * - リスト表示
 * - 社内報リンク処理
 * 場所：会社特徴の下
 */

class Announcements {
    constructor() {
        this.container = document.getElementById('announcements-container');
        this.loading = document.getElementById('announcements-loading');
        this.databaseId = '2af5cd8cf06f80b5bb42fc72c87ef61d';
        this.apiEndpoint = '/.netlify/functions/notion-proxy';
    }

    async init() {
        await this.loadAnnouncements();
    }

    /**
     * お知らせデータを読み込む
     */
    async loadAnnouncements() {
        if (!this.container) return;

        // ローディング表示
        if (this.loading) {
            this.loading.style.display = 'block';
        }

        try {
            // データベースID未設定の場合はモックデータ
            if (this.databaseId === 'YOUR_ANNOUNCEMENTS_DATABASE_ID') {
                const mockData = this.getMockData();
                this.displayAnnouncements(mockData);
            } else {
                // Notion APIから取得
                const data = await this.fetchFromNotion();
                const announcements = this.parseData(data);
                this.displayAnnouncements(announcements);
            }
        } catch (error) {
            console.error('お知らせの読み込みエラー:', error);
            this.container.innerHTML = '<p class="no-data">お知らせの読み込みに失敗しました</p>';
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
                page_size: 10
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
                link: this.getPropertyValue(props.Link),
                isNewsletter: this.getPropertyValue(props.Type) === 'newsletter',
                url: page.url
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
            case 'date':
                return property.date?.start || null;
            case 'url':
                return property.url || '';
            case 'select':
                return property.select?.name || '';
            default:
                return null;
        }
    }

    /**
     * お知らせを表示
     */
    displayAnnouncements(announcements) {
        if (!this.container) return;

        if (announcements.length === 0) {
            this.container.innerHTML = '<p class="no-data">お知らせはありません</p>';
            return;
        }

        const html = announcements.map(item => {
            const date = this.formatDate(item.date);
            const linkHtml = item.link
                ? `<a href="${item.link}" target="_blank" rel="noopener noreferrer" class="announcement-link">`
                : '<div class="announcement-item">';
            const closingTag = item.link ? '</a>' : '</div>';

            return `
                ${linkHtml}
                    <span class="announcement-date">${date}</span>
                    <span class="announcement-title">
                        ${item.title}
                        ${item.link ? '<span class="link-icon">🔗</span>' : ''}
                        ${item.isNewsletter ? '<span class="badge">社内報</span>' : ''}
                    </span>
                ${closingTag}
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
     * モックデータ
     */
    getMockData() {
        return [
            {
                id: '1',
                title: '2024年1月度 社内報を公開しました',
                date: '2024-01-15',
                link: '#',
                isNewsletter: true
            },
            {
                id: '2',
                title: '年末年始休業のお知らせ',
                date: '2024-01-10',
                link: null,
                isNewsletter: false
            },
            {
                id: '3',
                title: 'システムメンテナンスのお知らせ',
                date: '2024-01-05',
                link: null,
                isNewsletter: false
            }
        ];
    }
}

// エクスポート
window.Announcements = Announcements;
