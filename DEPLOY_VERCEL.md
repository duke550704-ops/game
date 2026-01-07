# Vercel デプロイ手順

前提:
- リポジトリが GitHub/GitLab/Bitbucket にプッシュ済みであること
- `package.json` に `build` スクリプト(`vite build`)があること

1. リポジトリをプッシュ

```bash
git add .
git commit -m "Add vercel config and deploy docs"
git push
```

2. Vercel にログインしてプロジェクト作成
- https://vercel.com にサインイン
- 「New Project」→ リポジトリを選択してインポート
- Build Command: `npm run build`
- Output Directory: `dist`

3. 環境変数があれば Vercel の Project → Settings → Environment Variables に登録

4. デプロイ確認
- デプロイ後に発行される `your-project.vercel.app` にアクセスして動作確認

5. カスタムドメイン（任意）
- Project → Domains で追加。DNS を設定すれば自動で HTTPS が有効になります。

注意:
- 秘密情報（APIキー等）はリポジトリに含めないでください。`.env` を `.gitignore` に追加してください。
