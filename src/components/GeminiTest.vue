<template>
  <div class="gemini-test">
    <h2>🤖 Gemini API 動作確認</h2>
    
    <div class="input-area">
      <textarea 
        v-model="prompt" 
        placeholder="Geminiに質問を入力してください..."
        rows="4"
      ></textarea>
      <button @click="callGemini" :disabled="loading">
        {{ loading ? '送信中...' : 'Geminiに送信' }}
      </button>
    </div>

    <div v-if="error" class="error">
      ❌ エラー: {{ error }}
    </div>

    <div v-if="response" class="response">
      <h3>📝 Geminiの回答:</h3>
      <div class="response-text">{{ response }}</div>
    </div>

    <div class="info">
      <p>💡 このページは学習用のテストページです</p>
      <p>APIキーは .env ファイルに設定してください</p>
      <details v-if="availableModels.length > 0">
        <summary>利用可能なモデル一覧</summary>
        <ul>
          <li v-for="model in availableModels" :key="model.name">
            {{ model.name }}
          </li>
        </ul>
      </details>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const prompt = ref('こんにちは！Gemini APIのテストです。簡単な自己紹介をしてください。')
const response = ref('')
const loading = ref(false)
const error = ref('')
const availableModels = ref([])

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY

async function listModels() {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`
    )
    const data = await res.json()
    availableModels.value = data.models || []
    console.log('Available models:', data.models)
  } catch (err) {
    console.error('Failed to list models:', err)
  }
}

async function callGemini() {
  if (!API_KEY || API_KEY === 'your_api_key_here') {
    error.value = 'APIキーが設定されていません。.env ファイルを確認してください。'
    return
  }

  loading.value = true
  error.value = ''
  response.value = ''

  try {
    // Try gemini-2.5-flash (latest fast model)
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt.value
            }]
          }]
        })
      }
    )

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}))
      const errorMsg = errorData.error?.message || `${res.status} ${res.statusText}`
      throw new Error(`API Error: ${errorMsg}`)
    }

    const data = await res.json()
    
    if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
      response.value = data.candidates[0].content.parts[0].text
    } else {
      throw new Error('予期しないレスポンス形式です')
    }
  } catch (err) {
    error.value = err.message
    console.error('Gemini API Error:', err)
  } finally {
    loading.value = false
  }
}

// Load available models on mount
listModels()
</script>

<style scoped>
.gemini-test {
  max-width: 800px;
  margin: 40px auto;
  padding: 30px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

h2 {
  color: #1a73e8;
  margin-bottom: 30px;
}

.input-area {
  margin-bottom: 20px;
}

textarea {
  width: 100%;
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
  margin-bottom: 10px;
  resize: vertical;
}

textarea:focus {
  outline: none;
  border-color: #1a73e8;
}

button {
  background: #1a73e8;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

button:hover:not(:disabled) {
  background: #1557b0;
}

button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.error {
  background: #fee;
  border: 2px solid #f88;
  color: #c00;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.response {
  background: #f8f9fa;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
}

.response h3 {
  margin-top: 0;
  color: #1a73e8;
}

.response-text {
  white-space: pre-wrap;
  line-height: 1.6;
  color: #333;
}

.info {
  background: #e8f0fe;
  border-left: 4px solid #1a73e8;
  padding: 15px;
  border-radius: 4px;
  font-size: 14px;
  color: #666;
}

.info p {
  margin: 5px 0;
}
</style>
