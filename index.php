<!doctype html>
<html lang="ja">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>株式会社Reach</title>
    <link rel="icon" href="assets/images/favicon.ico" />
    <link rel="stylesheet" href="assets/stylesheets/app.css" />
</head>

<body>
    <!-- ヘッダー -->
    <?php include 'components/header.html'; ?>

    <!-- ヒーロー -->
    <?php include 'components/hero.html'; ?>

    <!-- メインコンテンツ -->
    <main class="container">
        <!-- 特徴セクション -->
        <?php include 'components/features.html'; ?>

        <!-- 概要セクション -->
        <?php include 'components/about.html'; ?>

        <!-- お問い合わせセクション -->
        <?php include 'components/contact.html'; ?>
    </main>

    <!-- フッター -->
    <?php include 'components/footer.html'; ?>

    <!-- フォーム処理用JavaScript -->
    <script>
        document.addEventListener('DOMContentLoaded', () => {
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
    </script>
</body>

</html>
