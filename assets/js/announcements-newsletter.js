/**
 * お知らせ・社内報管理システム
 * 2つの異なるNotionデータベースから情報を取得
 */

class AnnouncementsManager {
    constructor() {
        this.config = {
            endpoint: '/.netlify/functions/notion-proxy',
            // お知らせ用データベースID
            announcementsDatabaseId: 'YOUR_ANNOUNCEMENTS_DATABASE_ID', // ← 設定必要
            // 社内報用データベースID  
            newsletterDatabaseId: 'YOUR_NEWSLETTER_DATABASE_ID', // ← 設定必要
            isDevelopment: window.location.hostname === 'localhost',
        };
    }

    /**
     * 初期化
     */
    init() {
        this.loadAnnouncements();
        this.loadNewsletters();
    }

    /**
     * お知らせを読み込む
     */
    async loadAnnouncements() {
        const container = document.getElementById('announcements-container');
        const loading = document.getElementById('announcements-loading');
        
        if (!container) return;
        
        if (loading) loading.style.display = 'block';

        try {
            // データベースIDが未設定の場合はモックデータ
            if (this.config.announcementsDatabaseId === 'YOUR_ANNOUNCEMENTS_DATABASE_ID') {
                const mockData = this.getMockAnnouncements();
                this.displayAnnouncements(mockData);
            } else {
                // Notion APIから取得
                const data = await this.fetchFromNotion(this.config.announcementsDatabaseId);
                const announcements = this.parseAnnouncementsData(data);
                this.displayAnnouncements(announcements);
            }
        } catch (error) {
            console.error('Failed to load announcements:', error);
            container.innerHTML = '<p class="error-message">お知らせの読み込みに失敗しました</p>';
        } finally {
            if (loading) loading.style.display = 'none';
        }
    }

    /**
     * 社内報を読み込む
     */
    async loadNewsletters() {
        const container = document.getElementById('newsletter-container');
        const loading = document.getElementById('newsletter-loading');
        
        if (!container) return;
        
        if (loading) loading.style.display = 'block';

        try {
            // データベースIDが未設定の場合はモックデータ
            if (this.config.newsletterDatabaseId === 'YOUR_NEWSLETTER_DATABASE_ID') {
                const mockData = this.getMockNewsletters();
                this.displayNewsletters(mockData);
            } else {
                // Notion APIから取得
                const data = await this.fetchFromNotion(this.config.newsletterDatabaseId);
                const newsletters = this.parseNewsletterData(data);
                this.displayNewsletters(newsletters);
            }
        } catch (error) {
            console.error('Failed to load newsletters:', error);
            container.innerHTML = '<p class="error-message">社内報の読み込みに失敗しました</p>';
        } finally {
            if (loading) loading.style.display = 'none';
        }
    }

    /**
     * Notionからデータを取得
     */
    async fetchFromNotion(databaseId) {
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
                databaseId: databaseId,
                page_size: 10
            })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.statusText}`);
        }

        return await response.json();
    }

    /**
     * お知らせデータをパース
     */
    parseAnnouncementsData(data) {
        if (!data || !data.results) return [];

        return data.results.map(page => {
            const props = page.properties;
            return {
                id: page.id,
                title: this.getPropertyValue(props.Title || props.Name),
                date: this.getPropertyValue(props.Date),
                link: this.getPropertyValue(props.Link) || this.getPropertyValue(props.URL),
                isNewsletter: this.getPropertyValue(props.IsNewsletter || props.Type) === 'newsletter',
                url: page.url
            };
        });
    }

    /**
     * 社内報データをパース
     */
    parseNewsletterData(data) {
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
     * お知らせを表示
     */
    displayAnnouncements(announcements) {
        const container = document.getElementById('announcements-container');
        if (!container) return;

        if (announcements.length === 0) {
            container.innerHTML = '<p class="no-data">お知らせはありません</p>';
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

        container.innerHTML = html;
    }

    /**
     * 社内報を表示
     */
    displayNewsletters(newsletters) {
        const container = document.getElementById('newsletter-container');
        if (!container) return;

        if (newsletters.length === 0) {
            container.innerHTML = '<p class="no-data">社内報はありません</p>';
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

        container.innerHTML = html;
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
     * カテゴリーのクラスを取得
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
     * モックデータ：お知らせ
     */
    getMockAnnouncements() {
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

    /**
     * モックデータ：社内報
     */
    getMockNewsletters() {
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

// グローバルに公開
window.AnnouncementsManager = AnnouncementsManager;

// 初期化
document.addEventListener('DOMContentLoaded', () => {
    window.announcementsManager = new AnnouncementsManager();
    
    // componentsLoadedイベントがある場合はそれを待つ
    if (window.componentLoader) {
        document.addEventListener('componentsLoaded', () => {
            window.announcementsManager.init();
        });
    } else {
        window.announcementsManager.init();
    }
});
