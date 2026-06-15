<template>
  <div class="proposal-generator">
    <div class="header">
      <h1>🎮 ゲーム企画書自動生成ツール</h1>
      <p class="subtitle">Gemini AIを活用して企画書の初稿を自動生成します</p>
    </div>

    <div class="content">
      <!-- 入力フォーム -->
      <div class="form-section">
        <div class="section-header">
          <h2>📝 ゲーム情報入力</h2>
          <button @click="loadSampleData" class="sample-button">
            💡 サンプルを読み込む
          </button>
        </div>
        
        <div class="form-group">
          <label for="title">ゲームタイトル <span class="required">*</span></label>
          <input 
            id="title"
            v-model="formData.title" 
            type="text" 
            placeholder="例: パズルクエスト"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="genre">ジャンル <span class="required">*</span></label>
          <select id="genre" v-model="formData.genre" class="form-select">
            <option value="">選択してください</option>
            <option value="パズル">パズル</option>
            <option value="RPG">RPG</option>
            <option value="アクション">アクション</option>
            <option value="シミュレーション">シミュレーション</option>
            <option value="アドベンチャー">アドベンチャー</option>
            <option value="ストラテジー">ストラテジー</option>
            <option value="カジュアル">カジュアル</option>
            <option value="その他">その他</option>
          </select>
        </div>

        <div class="form-group">
          <label for="concept">ゲームコンセプト <span class="required">*</span></label>
          <textarea 
            id="concept"
            v-model="formData.concept" 
            placeholder="ゲームの核となるアイデアを200文字程度で記述してください&#10;例: 3つのジュエルを揃えて消す落ち物パズル。連鎖システムでスコアを競う。初心者から上級者まで楽しめるシンプルで奥深いゲーム性。"
            class="form-textarea"
            rows="5"
          ></textarea>
          <div class="char-count">{{ formData.concept.length }} / 300文字</div>
        </div>

        <div class="form-group">
          <label>ターゲット年齢層 <span class="required">*</span></label>
          <div class="checkbox-group">
            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.targetAge" value="10代" />
              10代
            </label>
            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.targetAge" value="20代" />
              20代
            </label>
            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.targetAge" value="30代" />
              30代
            </label>
            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.targetAge" value="40代以上" />
              40代以上
            </label>
          </div>
        </div>

        <div class="form-group">
          <label for="targetGender">ターゲット性別 <span class="required">*</span></label>
          <select id="targetGender" v-model="formData.targetGender" class="form-select">
            <option value="">選択してください</option>
            <option value="全性別">全性別</option>
            <option value="男性">男性メイン</option>
            <option value="女性">女性メイン</option>
          </select>
        </div>

        <div class="form-group">
          <label>プラットフォーム <span class="required">*</span></label>
          <div class="checkbox-group">
            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.platform" value="スマートフォン" />
              スマートフォン
            </label>
            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.platform" value="PC" />
              PC
            </label>
            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.platform" value="コンシューマー" />
              コンシューマー
            </label>
            <label class="checkbox-label">
              <input type="checkbox" v-model="formData.platform" value="ブラウザ" />
              ブラウザ
            </label>
          </div>
        </div>

        <div class="form-group">
          <label for="monetization">マネタイズ方法 <span class="required">*</span></label>
          <select id="monetization" v-model="formData.monetization" class="form-select">
            <option value="">選択してください</option>
            <option value="基本無料（アプリ内課金）">基本無料（アプリ内課金）</option>
            <option value="買い切り">買い切り</option>
            <option value="サブスクリプション">サブスクリプション</option>
            <option value="広告収益">広告収益</option>
            <option value="複合型">複合型</option>
          </select>
        </div>

        <div class="form-group">
          <label for="developmentPeriod">開発期間 <span class="required">*</span></label>
          <select id="developmentPeriod" v-model="formData.developmentPeriod" class="form-select">
            <option value="">選択してください</option>
            <option value="3ヶ月">3ヶ月</option>
            <option value="6ヶ月">6ヶ月</option>
            <option value="1年">1年</option>
            <option value="1年以上">1年以上</option>
          </select>
        </div>

        <div class="form-group">
          <label for="teamSize">開発規模 <span class="required">*</span></label>
          <select id="teamSize" v-model="formData.teamSize" class="form-select">
            <option value="">選択してください</option>
            <option value="小規模（1-5人）">小規模（1-5人）</option>
            <option value="中規模（6-20人）">中規模（6-20人）</option>
            <option value="大規模（21人以上）">大規模（21人以上）</option>
          </select>
        </div>

        <div class="form-group">
          <label for="referenceGames">参考ゲーム（任意）</label>
          <input 
            id="referenceGames"
            v-model="formData.referenceGames" 
            type="text" 
            placeholder="例: Candy Crush, テトリス"
            class="form-input"
          />
        </div>

        <button 
          @click="generateProposal" 
          :disabled="!isFormValid || isLoading"
          class="generate-button"
        >
          <span v-if="!isLoading">🚀 企画書を生成</span>
          <span v-else>⏳ AIが企画書を作成中...</span>
        </button>

        <div v-if="error" class="error-message">
          <div class="error-title">❌ エラーが発生しました</div>
          <div class="error-detail">{{ error }}</div>
          <div v-if="error.includes('APIキー')" class="error-help">
            <p><strong>解決方法：</strong></p>
            <ol>
              <li>プロジェクトのルートディレクトリに <code>.env</code> ファイルを作成</li>
              <li>以下の内容を記述：<br><code>VITE_GEMINI_API_KEY=あなたのAPIキー</code></li>
              <li>開発サーバーを再起動してください</li>
            </ol>
            <p>APIキーは <a href="https://makersuite.google.com/app/apikey" target="_blank">Google AI Studio</a> で取得できます。</p>
          </div>
        </div>
      </div>

      <!-- 出力表示 -->
      <div v-if="generatedProposal" class="output-section">
        <div class="output-header">
          <h2>📄 生成された企画書</h2>
          <button @click="copyToClipboard" class="copy-button">
            {{ copied ? '✅ コピー完了' : '📋 コピー' }}
          </button>
        </div>
        
        <div class="output-content" v-html="renderedProposal"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { marked } from 'marked'

// フォームデータ
const formData = ref({
  title: '',
  genre: '',
  concept: '',
  targetAge: [],
  targetGender: '',
  platform: [],
  monetization: '',
  developmentPeriod: '',
  teamSize: '',
  referenceGames: ''
})

// 状態管理
const generatedProposal = ref('')
const isLoading = ref(false)
const error = ref(null)
const copied = ref(false)

// サンプルデータ読み込み
const loadSampleData = () => {
  formData.value = {
    title: 'ジュエルクラッシュ',
    genre: 'パズル',
    concept: '3つ以上の同じ色のジュエルを揃えて消すマッチ3パズルゲーム。連鎖を組み合わせて高スコアを狙う。初心者でも楽しめるシンプルな操作性と、やり込み要素豊富なステージ設計が特徴。',
    targetAge: ['20代', '30代'],
    targetGender: '全性別',
    platform: ['スマートフォン', 'ブラウザ'],
    monetization: '基本無料（アプリ内課金）',
    developmentPeriod: '6ヶ月',
    teamSize: '小規模（1-5人）',
    referenceGames: 'Candy Crush Saga, Bejeweled'
  }
}

// フォームバリデーション
const isFormValid = computed(() => {
  return formData.value.title &&
         formData.value.genre &&
         formData.value.concept &&
         formData.value.targetAge.length > 0 &&
         formData.value.targetGender &&
         formData.value.platform.length > 0 &&
         formData.value.monetization &&
         formData.value.developmentPeriod &&
         formData.value.teamSize
})

// マークダウンをHTMLにレンダリング
const renderedProposal = computed(() => {
  if (!generatedProposal.value) return ''
  return marked(generatedProposal.value)
})

// システムインストラクション
const SYSTEM_INSTRUCTION = `あなたは15年の実務経験を持つシニアゲームプランナーです。
過去に50本以上のゲームタイトルの企画立案と市場分析を行い、うち20本がヒットを記録しています。
特にモバイルゲーム市場とF2P（基本無料）モデルに精通しており、データに基づいた実践的な企画書作成が得意です。
企画書は具体的な数値と事例を含め、実際の企画会議で即座に活用できるクオリティで作成してください。`

// プロンプト生成（改善版）
const createPrompt = () => {
  const data = formData.value
  return `${SYSTEM_INSTRUCTION}

【ゲーム情報】
- タイトル: ${data.title}
- ジャンル: ${data.genre}
- コンセプト: ${data.concept}
- ターゲット年齢層: ${data.targetAge.join('、')}
- ターゲット性別: ${data.targetGender}
- プラットフォーム: ${data.platform.join('、')}
- マネタイズ方法: ${data.monetization}
- 開発期間: ${data.developmentPeriod}
- 開発規模: ${data.teamSize}
${data.referenceGames ? `- 参考ゲーム: ${data.referenceGames}` : ''}

以下の構成と要求事項に従って、Markdown形式でゲーム企画書を作成してください：

# ${data.title} - ゲーム企画書

## 1. エグゼクティブサマリー
**要求事項**: 3-4行で、このゲームの魅力、市場機会、期待される成果を要約
**含めるべき要素**: 独自性、ターゲット市場、収益見込み

## 2. ゲームコンセプト

### 2.1 コアゲームプレイ
**要求事項**: プレイヤーの具体的な行動とゲームループを200文字以上で説明
**含めるべき要素**: 基本操作、ゲームの流れ、リワード体系
**例**: 「プレイヤーは画面をスワイプして同色のジュエルを3つ以上揃え、消去してスコアを獲得します。連鎖を組み合わせることで高得点ボーナスが発生し..."

### 2.2 ユニークセールスポイント（USP）
**要求事項**: 競合との明確な差別化要素を3つ、各100文字以上で説明
**含めるべき要素**: 技術的優位性、ゲーム体験の独自性、IP・世界観の魅力
**番号付きリスト形式で記述**

### 2.3 プレイヤー体験
**要求事項**: プレイヤーが得られる感情的価値を150文字以上で説明
**含めるべき要素**: 「達成感」「爽快感」「成長実感」などの感情キーワード

## 3. ターゲット市場分析

### 3.1 ターゲットユーザープロフィール
**要求事項**: 具体的なペルソナを2-3パターン作成
**含めるべき要素**: 年齢、職業、ライフスタイル、ゲーム経験、1日のプレイ時間
**例**: 「26歳女性、OL、通勤電車で1日30分プレイ、パズルゲーム経験者」

### 3.2 市場規模と競合
**要求事項**: 市場規模の推定値と主要競合3-5タイトルの分析
**含めるべき要素**: 市場規模（金額）、成長率、競合の強み・弱み

## 4. マネタイズ戦略

### 4.1 収益モデル
**要求事項**: 具体的な収益源を3つ以上、それぞれ100文字以上で説明
**例**: 「①ライフ課金（5ライフ=120円）、②ブースターアイテム販売（300-980円）、③限定キャラクターガチャ（1回300円）」

### 4.2 想定価格・課金設計
**要求事項**: 価格帯と課金導線を具体的に設計
**含めるべき要素**: 初回課金価格、平均課金額、課金誘導タイミング

### 4.3 収益予測
**要求事項**: 3ヶ月・6ヶ月・1年後の収益シミュレーション
**含めるべき要素**: DAU予測、課金率、ARPU、月間売上
**表形式で記述**

## 5. 開発計画概要

### 5.1 開発フェーズ
**要求事項**: 開発期間を3-4フェーズに分割し、各フェーズのタスクと成果物を明記
**表形式で記述**: フェーズ名 | 期間 | 主要タスク | 成果物

### 5.2 必要なリソース
**要求事項**: 具体的な人員構成と技術スタックを記述
**含めるべき要素**: 職種別人数、必要スキル、推奨技術、概算予算

### 5.3 主要リスクと対策
**要求事項**: リスク要因3つとそれぞれの対策を記述
**表形式で記述**: リスク | 発生確率 | 影響度 | 対策

## 6. KPI設計案

### 6.1 重要指標
**要求事項**: 以下の指標の具体的な目標値を設定
- DAU（デイリーアクティブユーザー数）
- MAU（マンスリーアクティブユーザー数）
- 継続率（D1、D7、D30）
- 課金率
- ARPU（ユーザー当たり平均収益）
- ARPPU（課金ユーザー当たり平均収益）
**表形式で記述**

### 6.2 成功基準
**要求事項**: ローンチ後の時系列マイルストーンを設定
**表形式で記述**: 期間 | ユーザー数 | 売上目標 | 達成条件

---

**重要な注意事項**:
- すべての数値は現実的で達成可能な範囲で設定
- 表形式の指示がある箇所は必ずMarkdownテーブル構文を使用
- 各セクションは指定された文字数・要素を満たすこと
- 抽象的な表現は避け、具体的な数値・事例・固有名詞を含める`
}

// リトライ設定
const MAX_RETRIES = 3
const RETRY_DELAY = 2000 // 2秒

// リトライ用のsleep関数
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

// APIリクエスト実行（リトライロジック付き）
const executeAPIRequest = async (apiKey, prompt, retryCount = 0) => {
  try {
    console.log(`API Request attempt ${retryCount + 1}/${MAX_RETRIES + 1}...`)
    
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,  // 創造性と一貫性のバランス
            topP: 0.95,
            topK: 40,
            maxOutputTokens: 8192,  // 長い企画書に対応
            candidateCount: 1
          },
          safetySettings: [
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' }
          ]
        })
      }
    )

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      
      // リトライ可能なエラーの場合
      if ((response.status === 429 || response.status >= 500) && retryCount < MAX_RETRIES) {
        console.warn(`Retryable error (${response.status}), waiting ${RETRY_DELAY}ms...`)
        await sleep(RETRY_DELAY * (retryCount + 1)) // 指数バックオフ
        return executeAPIRequest(apiKey, prompt, retryCount + 1)
      }
      
      throw new Error(`API Error: ${response.status} - ${JSON.stringify(errorData)}`)
    }

    const data = await response.json()
    
    if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
      return data.candidates[0].content.parts[0].text
    } else {
      throw new Error('レスポンスの形式が不正です')
    }
  } catch (err) {
    // ネットワークエラーなどの場合もリトライ
    if (retryCount < MAX_RETRIES && (err.name === 'TypeError' || err.message.includes('fetch'))) {
      console.warn(`Network error, retrying... (${retryCount + 1}/${MAX_RETRIES})`)
      await sleep(RETRY_DELAY * (retryCount + 1))
      return executeAPIRequest(apiKey, prompt, retryCount + 1)
    }
    throw err
  }
}

// 企画書生成（改善版）
const generateProposal = async () => {
  if (!isFormValid.value) return

  isLoading.value = true
  error.value = null
  generatedProposal.value = ''

  try {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY
    
    if (!apiKey) {
      throw new Error('APIキーが設定されていません。.envファイルを確認してください。')
    }

    // 入力内容の詳細バリデーション
    const validationError = validateFormData()
    if (validationError) {
      throw new Error(validationError)
    }

    const prompt = createPrompt()
    
    console.log('Generating proposal with Gemini 2.5 Flash...')
    const result = await executeAPIRequest(apiKey, prompt)
    
    generatedProposal.value = result
    console.log('Proposal generated successfully!')
    
  } catch (err) {
    console.error('Full error details:', err)
    
    let errorMsg = '企画書の生成に失敗しました'
    
    if (err.message) {
      if (err.message.includes('not found') || err.message.includes('404')) {
        errorMsg = 'モデルが見つかりません。APIの設定を確認してください。'
      } else if (err.message.includes('API key') || err.message.includes('API_KEY')) {
        errorMsg = 'APIキーが無効です。正しいAPIキーを設定してください。'
      } else if (err.message.includes('quota') || err.message.includes('limit') || err.message.includes('429')) {
        errorMsg = 'API利用制限に達しました。しばらく待ってから再度お試しください。'
      } else if (err.message.includes('timeout') || err.name === 'AbortError') {
        errorMsg = 'リクエストがタイムアウトしました。ネットワーク接続を確認してください。'
      } else if (err.name === 'TypeError' || err.message.includes('fetch')) {
        errorMsg = 'ネットワークエラーが発生しました。インターネット接続を確認してください。'
      } else if (err.message.includes('バリデーション')) {
        errorMsg = err.message
      } else {
        errorMsg = `エラー: ${err.message}`
      }
    }
    
    error.value = errorMsg
    console.error('Generation error:', err)
  } finally {
    isLoading.value = false
  }
}

// 詳細バリデーション関数
const validateFormData = () => {
  const data = formData.value
  
  // タイトルの長さチェック
  if (data.title.length < 2) {
    return 'バリデーションエラー: ゲームタイトルは2文字以上で入力してください。'
  }
  if (data.title.length > 50) {
    return 'バリデーションエラー: ゲームタイトルは50文字以内で入力してください。'
  }
  
  // コンセプトの長さチェック
  if (data.concept.length < 50) {
    return 'バリデーションエラー: ゲームコンセプトは50文字以上で入力してください（現在: ' + data.concept.length + '文字）。'
  }
  if (data.concept.length > 500) {
    return 'バリデーションエラー: ゲームコンセプトは500文字以内で入力してください（現在: ' + data.concept.length + '文字）。'
  }
  
  // 選択項目の妥当性チェック
  if (data.targetAge.length === 0) {
    return 'バリデーションエラー: ターゲット年齢層を少なくとも1つ選択してください。'
  }
  
  if (data.platform.length === 0) {
    return 'バリデーションエラー: プラットフォームを少なくとも1つ選択してください。'
  }
  
  // 問題なし
  return null
}

// クリップボードにコピー
const copyToClipboard = async () => {
  try {
    await navigator.clipboard.writeText(generatedProposal.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (err) {
    console.error('Copy failed:', err)
  }
}
</script>

<style scoped>
.proposal-generator {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.header {
  text-align: center;
  margin-bottom: 40px;
  padding: 30px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

.header h1 {
  margin: 0;
  font-size: 2.5em;
  font-weight: bold;
}

.subtitle {
  margin: 10px 0 0 0;
  font-size: 1.1em;
  opacity: 0.95;
}

.content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}

@media (max-width: 1200px) {
  .content {
    grid-template-columns: 1fr;
  }
}

.form-section, .output-section {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.form-section h2, .output-section h2 {
  margin-top: 0;
  color: #333;
  font-size: 1.5em;
  border-bottom: 3px solid #667eea;
  padding-bottom: 10px;
}

.form-group {
  margin-bottom: 25px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #555;
}

.required {
  color: #e74c3c;
}

.form-input, .form-select, .form-textarea {
  width: 100%;
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1em;
  transition: border-color 0.3s;
  box-sizing: border-box;
}

.form-input:focus, .form-select:focus, .form-textarea:focus {
  outline: none;
  border-color: #667eea;
}

.form-textarea {
  resize: vertical;
  font-family: inherit;
}

.char-count {
  text-align: right;
  font-size: 0.85em;
  color: #888;
  margin-top: 5px;
}

.checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-weight: normal;
}

.checkbox-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.generate-button {
  width: 100%;
  padding: 16px;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1.2em;
  font-weight: bold;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

.generate-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0,0,0,0.15);
}

.generate-button:disabled {
  background: #ccc;
  cursor: not-allowed;
  transform: none;
}

.error-message {
  margin-top: 15px;
  padding: 12px;
  background-color: #fee;
  border-left: 4px solid #e74c3c;
  color: #c0392b;
  border-radius: 4px;
}

.output-section {
  position: sticky;
  top: 20px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
}

.output-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.copy-button {
  padding: 10px 20px;
  background-color: #2196F3;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.95em;
  transition: background-color 0.3s;
}

.copy-button:hover {
  background-color: #1976D2;
}

.output-content {
  line-height: 1.8;
  color: #333;
}

.output-content :deep(h1) {
  color: #667eea;
  border-bottom: 3px solid #667eea;
  padding-bottom: 10px;
  margin-top: 30px;
}

.output-content :deep(h2) {
  color: #764ba2;
  margin-top: 25px;
  border-left: 4px solid #764ba2;
  padding-left: 12px;
}

.output-content :deep(h3) {
  color: #555;
  margin-top: 20px;
}

.output-content :deep(ul), .output-content :deep(ol) {
  padding-left: 25px;
}

.output-content :deep(li) {
  margin-bottom: 8px;
}

.output-content :deep(strong) {
  color: #667eea;
}

.output-content :deep(code) {
  background-color: #f5f5f5;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: 'Courier New', monospace;
}

/* セクションヘッダー */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
}

.section-header h2 {
  margin: 0;
}

/* サンプルボタン */
.sample-button {
  padding: 8px 16px;
  background: linear-gradient(135deg, #FFA726 0%, #FF9800 100%);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 0.9em;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.sample-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.15);
}

/* エラーメッセージスタイル改善 */
.error-message {
  margin-top: 20px;
  padding: 20px;
  background-color: #fff3f3;
  border: 2px solid #e74c3c;
  border-radius: 8px;
  color: #c0392b;
}

.error-title {
  font-size: 1.1em;
  font-weight: bold;
  margin-bottom: 10px;
}

.error-detail {
  margin-bottom: 15px;
  font-size: 1em;
}

.error-help {
  background-color: #fff;
  padding: 15px;
  border-radius: 6px;
  margin-top: 15px;
  color: #555;
  line-height: 1.6;
}

.error-help strong {
  color: #333;
}

.error-help ol {
  margin: 10px 0;
  padding-left: 20px;
}

.error-help li {
  margin: 8px 0;
}

.error-help code {
  background-color: #f5f5f5;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: 'Courier New', monospace;
  color: #e74c3c;
  font-size: 0.9em;
}

.error-help a {
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
}

.error-help a:hover {
  text-decoration: underline;
}
</style>
