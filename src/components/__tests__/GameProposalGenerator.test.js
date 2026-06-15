import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import GameProposalGenerator from '../GameProposalGenerator.vue'

describe('GameProposalGenerator', () => {
  let wrapper

  beforeEach(() => {
    // モックのAPI環境変数を設定
    vi.stubEnv('VITE_GEMINI_API_KEY', 'test-api-key')
    
    wrapper = mount(GameProposalGenerator)
  })

  describe('初期状態', () => {
    it('コンポーネントが正しくマウントされる', () => {
      expect(wrapper.exists()).toBe(true)
    })

    it('タイトルが表示される', () => {
      expect(wrapper.text()).toContain('ゲーム企画書自動生成ツール')
    })

    it('初期状態では生成ボタンが無効', () => {
      const button = wrapper.find('.generate-button')
      expect(button.element.disabled).toBe(true)
    })

    it('サンプルデータ読み込みボタンが表示される', () => {
      const sampleButton = wrapper.find('.sample-button')
      expect(sampleButton.exists()).toBe(true)
      expect(sampleButton.text()).toContain('サンプルを読み込む')
    })
  })

  describe('フォームバリデーション', () => {
    it('必須項目がすべて入力されると生成ボタンが有効になる', async () => {
      // すべての必須フィールドに入力
      await wrapper.find('#title').setValue('テストゲーム')
      await wrapper.find('#genre').setValue('パズル')
      await wrapper.find('#concept').setValue('これは50文字以上のテキストです。テストのために十分な長さのコンセプト文を書いています。ゲームの内容をしっかりと説明します。')
      
      // チェックボックスの選択（ターゲット年齢）
      const ageCheckboxes = wrapper.findAll('input[type="checkbox"][value]')
      const targetAgeCheckbox = ageCheckboxes.find(cb => cb.element.value === '20代')
      await targetAgeCheckbox.setValue(true)
      
      await wrapper.find('#targetGender').setValue('全性別')
      
      // プラットフォーム選択
      const platformCheckbox = ageCheckboxes.find(cb => cb.element.value === 'スマートフォン')
      await platformCheckbox.setValue(true)
      
      await wrapper.find('#monetization').setValue('基本無料（アプリ内課金）')
      await wrapper.find('#developmentPeriod').setValue('6ヶ月')
      await wrapper.find('#teamSize').setValue('小規模（1-5人）')

      // ボタンが有効になることを確認
      await wrapper.vm.$nextTick()
      const button = wrapper.find('.generate-button')
      expect(button.element.disabled).toBe(false)
    })

    it('必須項目が欠けているとボタンが無効のまま', async () => {
      // タイトルのみ入力
      await wrapper.find('#title').setValue('テストゲーム')
      
      await wrapper.vm.$nextTick()
      const button = wrapper.find('.generate-button')
      expect(button.element.disabled).toBe(true)
    })
  })

  describe('サンプルデータ読み込み', () => {
    it('サンプルボタンをクリックするとフォームにデータが入る', async () => {
      const sampleButton = wrapper.find('.sample-button')
      await sampleButton.trigger('click')
      
      await wrapper.vm.$nextTick()
      
      // サンプルデータが入力されていることを確認
      expect(wrapper.find('#title').element.value).toBe('ジュエルクラッシュ')
      expect(wrapper.find('#genre').element.value).toBe('パズル')
      expect(wrapper.find('#concept').element.value).toContain('3つ以上の同じ色のジュエル')
    })

    it('サンプルデータ読み込み後は生成ボタンが有効', async () => {
      const sampleButton = wrapper.find('.sample-button')
      await sampleButton.trigger('click')
      
      await wrapper.vm.$nextTick()
      
      const button = wrapper.find('.generate-button')
      expect(button.element.disabled).toBe(false)
    })
  })

  describe('文字数カウント', () => {
    it('コンセプト欄の文字数が正しく表示される', async () => {
      const testText = 'これはテストです。'
      await wrapper.find('#concept').setValue(testText)
      
      await wrapper.vm.$nextTick()
      
      const charCount = wrapper.find('.char-count')
      expect(charCount.text()).toContain(`${testText.length} / 300文字`)
    })
  })

  describe('入力制限', () => {
    it('ジャンルのセレクトボックスに正しい選択肢がある', () => {
      const genreSelect = wrapper.find('#genre')
      const options = genreSelect.findAll('option')
      
      const optionTexts = options.map(opt => opt.text())
      expect(optionTexts).toContain('パズル')
      expect(optionTexts).toContain('RPG')
      expect(optionTexts).toContain('アクション')
      expect(optionTexts).toContain('シミュレーション')
    })

    it('ターゲット年齢層のチェックボックスが存在する', () => {
      const checkboxLabels = wrapper.findAll('.checkbox-label')
      const labelTexts = checkboxLabels.map(label => label.text())
      
      expect(labelTexts.some(text => text.includes('10代'))).toBe(true)
      expect(labelTexts.some(text => text.includes('20代'))).toBe(true)
      expect(labelTexts.some(text => text.includes('30代'))).toBe(true)
      expect(labelTexts.some(text => text.includes('40代以上'))).toBe(true)
    })
  })

  describe('エラー表示', () => {
    it('エラーがない場合、エラーメッセージは表示されない', () => {
      const errorMessage = wrapper.find('.error-message')
      expect(errorMessage.exists()).toBe(false)
    })
  })

  describe('UI要素', () => {
    it('すべての必須フィールドに required マークがある', () => {
      const requiredMarks = wrapper.findAll('.required')
      // 9つの必須項目（参考ゲームを除く）
      expect(requiredMarks.length).toBeGreaterThanOrEqual(8)
    })

    it('ヘッダーセクションが存在する', () => {
      const header = wrapper.find('.header')
      expect(header.exists()).toBe(true)
      expect(header.find('h1').text()).toContain('ゲーム企画書自動生成ツール')
    })

    it('入力フォームセクションが存在する', () => {
      const formSection = wrapper.find('.form-section')
      expect(formSection.exists()).toBe(true)
    })
  })
})
