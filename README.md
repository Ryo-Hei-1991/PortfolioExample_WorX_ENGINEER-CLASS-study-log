# PortfolioExample_WorX_ENGINEER-CLASS-study-log
# アプリ概要
# アプリ名：study-log
StudyLogは、日々の学習内容や学習時間を記録・管理できる個人向けの学習記録アプリです。
ユーザーはアカウントを登録してログインすることで、自分の学習記録を登録・編集・削除できます。
学習日、学習内容、カテゴリー、学習時間などを記録することで、日々の学習状況を振り返り、継続的な学習習慣の形成をサポートします。
また、ユーザーごとにデータを管理することで、他のユーザーから自分の学習記録を閲覧・変更されない仕組みにしています。

# 開発目的
プログラミング学習を進める中で、日々の学習内容や学習時間を記録し、自分の学習状況を把握・管理できる仕組みが必要だと考え、StudyLogを開発しました。
学習内容を記録することで、自分が何を学んだのかを振り返り、学習の進捗状況を可視化することを目的としています。
また、単に学習記録を残すだけでなく、ユーザー認証やデータベースとの連携、ユーザーごとのデータ管理など、Webアプリケーション開発に必要な基本的な技術を実践的に学ぶことも開発目的の一つです。

URL:https://study-log-woad.vercel.app/


# サイトイメージ
![ログインページ](https://github.com/Ryo-Hei-1991/PortfolioExample_WorX_ENGINEER-CLASS-study-log/blob/77cd3013d3525e1b89d148a3c54f7c5808c5bd97/docs/%E3%83%AD%E3%82%B0%E3%82%A4%E3%83%B3%E7%94%BB%E9%9D%A2.png?raw=true)


![メインページ](https://github.com/Ryo-Hei-1991/PortfolioExample_WorX_ENGINEER-CLASS-study-log/blob/77cd3013d3525e1b89d148a3c54f7c5808c5bd97/docs/%E3%83%A1%E3%82%A4%E3%83%B3%E3%83%9A%E3%83%BC%E3%82%B8.png?raw=true)



# 使用技術
・フロントエンド Next.js<br>
・UIライブラリ React<br>
・言語 TypeScript<br>
・CSS Tilwid CSS<br>
・バックエンド・DB　Supabase<br>
・認証機能 Supabase Auth<br>
・データベース ProstgreSQL<br>
・開発環境 VSCode<br>
・バージョン管理　Git/Github<br>
・開発支援 vo ChatGPT<br>
・テスト・デバッグ：DevTools（Chrome）<br>
・CI/CD：GitHub Actions（ESLint）<br>

# 設計ドキュメント

[要件定義・基本設計・詳細設計の一覧_Googleスプレッドシート](https://docs.google.com/spreadsheets/d/1mFKZac0hiBws6AR_IVVAqZKjL0HlQUUsAMUwJTMTNfg/edit?gid=983827669#gid=983827669)

詳細設計時のワイヤーフレーム、ER図、ワークフロー図の画像はdocsディレクトリに格納しています[こちらからアクセス](https://github.com/Ryo-Hei-1991/PortfolioExample_WorX_ENGINEER-CLASS-study-log/tree/main/docs)

# 技術選定理由

・Next.js・React：画面の構築や機能の実装を効率的に行うため。<br>
・TypeScript：型定義によってエラーを防ぎ、保守性を高めるため。<br>
・Tailwind CSS：シンプルで統一感のあるデザインを効率的に作成するため。<br> 
・Supabase：データベースとユーザー認証機能をまとめて管理するため。<br>
・Git / GitHub：ソースコードの変更履歴を管理するため。<br>

# 機能一覧

| 分類 | 機能名 | 機能概要 |
|---|---|---|
| ユーザー管理 | 新規登録 | メールアドレスとパスワードを使用してアカウントを作成する。 |
| ユーザー管理 | ログイン | 登録済みのアカウントでログインする。 |
| ユーザー管理 | ログアウト | ログイン状態を解除する。 |
| 学習記録管理 | 学習記録登録 | 学習内容、カテゴリー、学習時間、学習日を登録する。 |
| 学習記録管理 | 学習記録一覧表示 | 自分が登録した学習記録を一覧で表示する。 |
| 学習記録管理 | 学習記録編集 | 登録済みの学習記録を編集する。 |
| 学習記録管理 | 学習記録削除 | 不要になった学習記録を削除する。 |
| データ管理 | ユーザー別データ管理 | ログインユーザー本人の学習記録のみ閲覧・操作できるようにする。 |
| 画面表示 | レスポンシブ対応 | PC・スマートフォンの画面サイズに合わせて表示を最適化する。 |

# テスト・修正の設計及び実施書
[テスト・修正の設計及び実施書_Googleスプレッドシート](https://docs.google.com/spreadsheets/d/1CB1yvSED4YrRBtk8GePJjQHOmxNsNQQbH-vbEjNMKOw/edit?gid=799863560#gid=799863560)

# アプリの改善案

[アプリの改善案_Googleスプレッドシート](https://docs.google.com/spreadsheets/d/1RRwqLaLSOVAtoKPcMRbPFl3kEtnhWglLUZOOgJ_vIo4/edit?gid=0#gid=0)



# 備考
・　活用した生成AIとその用途<br>
ChatGPT：要件定義、設計、各種リサーチ<br>
v0：アプリのモック作成<br>
GitHub Copilot Chat：ローカル環境でのコードの修正相談<br>

[ESLintの実行結果](https://github.com/Ryo-Hei-1991/PortfolioExample_WorX_ENGINEER-CLASS-study-log/actions/runs/50625506680/job/156212428260?raw=true)

# 補足
1. CRUD処理：学習記録の登録・表示・編集・削除を実装
2. ユーザー認証：Supabase Authを利用したログイン機能を実装
3. セキュリティ：RLSを利用してユーザーごとにデータを保護
