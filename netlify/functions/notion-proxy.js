/**
 * Notion APIプロキシサーバー
 * 
 * このファイルはバックエンド（Node.js）で動作します。
 * フロントエンドから直接Notion APIを呼び出すとCORSエラーが発生し、
 * APIキーが露出する問題があるため、このプロキシを経由します。
 */

const express = require('express');
const { Client } = require('@notionhq/client');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Notionクライアントの初期化
const notion = new Client({
    auth: process.env.NOTION_API_KEY, // 環境変数からAPIキーを取得
});

// ミドルウェア
app.use(cors());
app.use(express.json());

// Notionデータベースから記事を取得するエンドポイント
app.post('/api/notion-proxy', async (req, res) => {
    try {
        const { databaseId, action, filters, sorts, page_size } = req.body;

        // セキュリティ: 許可されたデータベースIDのみアクセス可能
        const allowedDatabases = process.env.ALLOWED_DATABASE_IDS?.split(',') || [];
        if (!allowedDatabases.includes(databaseId)) {
            return res.status(403).json({ error: 'Access denied to this database' });
        }

        // Notionデータベースをクエリ
        if (action === 'query') {
            const response = await notion.databases.query({
                database_id: databaseId,
                filter: filters,
                sorts: sorts,
                page_size: page_size || 10,
            });

            // 必要な情報のみを返す（セキュリティ対策）
            const sanitizedResults = response.results.map(page => ({
                id: page.id,
                properties: page.properties,
                url: page.url,
                created_time: page.created_time,
                last_edited_time: page.last_edited_time,
            }));

            res.json({
                results: sanitizedResults,
                has_more: response.has_more,
                next_cursor: response.next_cursor,
            });
        } 
        // ページの詳細を取得
        else if (action === 'get_page') {
            const { pageId } = req.body;
            
            const page = await notion.pages.retrieve({ page_id: pageId });
            const blocks = await notion.blocks.children.list({ block_id: pageId });

            res.json({
                page: page,
                blocks: blocks.results,
            });
        }
        else {
            res.status(400).json({ error: 'Invalid action' });
        }

    } catch (error) {
        console.error('Notion API Error:', error);
        res.status(500).json({ 
            error: 'Failed to fetch from Notion',
            message: error.message 
        });
    }
});

// ヘルスチェックエンドポイント
app.get('/health', (req, res) => {
    res.json({ status: 'OK', service: 'Notion Proxy' });
});

// サーバー起動
app.listen(PORT, () => {
    console.log(`Notion proxy server running on port ${PORT}`);
});

/* 
環境変数ファイル（.env）の例:

NOTION_API_KEY=secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
ALLOWED_DATABASE_IDS=database_id_1,database_id_2,database_id_3
PORT=3000

パッケージインストール:
npm init -y
npm install express @notionhq/client cors dotenv
*/
