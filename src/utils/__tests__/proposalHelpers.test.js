import { describe, it, expect } from 'vitest'
import { validateFormData, createPrompt, SYSTEM_INSTRUCTION } from '../proposalHelpers'

describe('proposalHelpers', () => {
  describe('validateFormData', () => {
    const validFormData = {
      title: 'テストゲーム',
      concept: 'これは50文字以上のコンセプトです。ゲームの詳細な説明を含みます。プレイヤーが楽しめる要素が満載です。',
      targetAge: ['20代', '30代'],
      platform: ['スマートフォン']
    }

    it('正しいデータではnullを返す', () => {
      const result = validateFormData(validFormData)
      expect(result).toBeNull()
    })

    describe('タイトルのバリデーション', () => {
      it('タイトルが2文字未満の場合エラー', () => {
        const data = { ...validFormData, title: 'あ' }
        const result = validateFormData(data)
        expect(result).toContain('2文字以上')
      })

      it('タイトルが50文字を超える場合エラー', () => {
        const data = { ...validFormData, title: 'あ'.repeat(51) }
        const result = validateFormData(data)
        expect(result).toContain('50文字以内')
      })

      it('タイトルが2文字の場合は問題なし', () => {
        const data = { ...validFormData, title: 'テス' }
        const result = validateFormData(data)
        expect(result).toBeNull()
      })

      it('タイトルが50文字の場合は問題なし', () => {
        const data = { ...validFormData, title: 'あ'.repeat(50) }
        const result = validateFormData(data)
        expect(result).toBeNull()
      })
    })

    describe('コンセプトのバリデーション', () => {
      it('コンセプトが50文字未満の場合エラー', () => {
        const data = { ...validFormData, concept: '短すぎるコンセプト' }
        const result = validateFormData(data)
        expect(result).toContain('50文字以上')
        expect(result).toContain('現在:')
      })

      it('コンセプトが500文字を超える場合エラー', () => {
        const data = { ...validFormData, concept: 'あ'.repeat(501) }
        const result = validateFormData(data)
        expect(result).toContain('500文字以内')
        expect(result).toContain('現在:')
      })

      it('コンセプトが50文字の場合は問題なし', () => {
        const data = { ...validFormData, concept: 'あ'.repeat(50) }
        const result = validateFormData(data)
        expect(result).toBeNull()
      })

      it('コンセプトが500文字の場合は問題なし', () => {
        const data = { ...validFormData, concept: 'あ'.repeat(500) }
        const result = validateFormData(data)
        expect(result).toBeNull()
      })
    })

    describe('ターゲット年齢層のバリデーション', () => {
      it('ターゲット年齢層が空の場合エラー', () => {
        const data = { ...validFormData, targetAge: [] }
        const result = validateFormData(data)
        expect(result).toContain('ターゲット年齢層')
        expect(result).toContain('少なくとも1つ')
      })

      it('ターゲット年齢層が1つ以上あれば問題なし', () => {
        const data = { ...validFormData, targetAge: ['20代'] }
        const result = validateFormData(data)
        expect(result).toBeNull()
      })

      it('複数のターゲット年齢層でも問題なし', () => {
        const data = { ...validFormData, targetAge: ['10代', '20代', '30代'] }
        const result = validateFormData(data)
        expect(result).toBeNull()
      })
    })

    describe('プラットフォームのバリデーション', () => {
      it('プラットフォームが空の場合エラー', () => {
        const data = { ...validFormData, platform: [] }
        const result = validateFormData(data)
        expect(result).toContain('プラットフォーム')
        expect(result).toContain('少なくとも1つ')
      })

      it('プラットフォームが1つ以上あれば問題なし', () => {
        const data = { ...validFormData, platform: ['PC'] }
        const result = validateFormData(data)
        expect(result).toBeNull()
      })

      it('複数のプラットフォームでも問題なし', () => {
        const data = { ...validFormData, platform: ['スマートフォン', 'PC', 'ブラウザ'] }
        const result = validateFormData(data)
        expect(result).toBeNull()
      })
    })
  })

  describe('createPrompt', () => {
    const testFormData = {
      title: 'パズルアドベンチャー',
      genre: 'パズル',
      concept: 'マッチ3パズルとRPG要素を融合した新感覚ゲーム。プレイヤーはパズルを解きながら物語を進めていきます。',
      targetAge: ['20代', '30代'],
      targetGender: '全性別',
      platform: ['スマートフォン', 'タブレット'],
      monetization: '基本無料（アプリ内課金）',
      developmentPeriod: '6ヶ月',
      teamSize: '中規模（6-20人）',
      referenceGames: 'Candy Crush, パズドラ'
    }

    it('プロンプトが生成される', () => {
      const prompt = createPrompt(testFormData)
      expect(prompt).toBeTruthy()
      expect(typeof prompt).toBe('string')
    })

    it('プロンプトにタイトルが含まれる', () => {
      const prompt = createPrompt(testFormData)
      expect(prompt).toContain(testFormData.title)
    })

    it('プロンプトにジャンルが含まれる', () => {
      const prompt = createPrompt(testFormData)
      expect(prompt).toContain(testFormData.genre)
    })

    it('プロンプトにコンセプトが含まれる', () => {
      const prompt = createPrompt(testFormData)
      expect(prompt).toContain(testFormData.concept)
    })

    it('プロンプトにターゲット年齢層が含まれる', () => {
      const prompt = createPrompt(testFormData)
      expect(prompt).toContain('20代')
      expect(prompt).toContain('30代')
    })

    it('プロンプトにプラットフォームが含まれる', () => {
      const prompt = createPrompt(testFormData)
      expect(prompt).toContain('スマートフォン')
      expect(prompt).toContain('タブレット')
    })

    it('参考ゲームがある場合、プロンプトに含まれる', () => {
      const prompt = createPrompt(testFormData)
      expect(prompt).toContain('Candy Crush')
      expect(prompt).toContain('パズドラ')
    })

    it('参考ゲームがない場合でもエラーにならない', () => {
      const dataWithoutReference = { ...testFormData, referenceGames: '' }
      const prompt = createPrompt(dataWithoutReference)
      expect(prompt).toBeTruthy()
    })

    it('プロンプトに要求事項のセクションが含まれる', () => {
      const prompt = createPrompt(testFormData)
      expect(prompt).toContain('## 1. エグゼクティブサマリー')
      expect(prompt).toContain('## 2. ゲームコンセプト')
      expect(prompt).toContain('## 3. ターゲット市場分析')
      expect(prompt).toContain('## 4. マネタイズ戦略')
      expect(prompt).toContain('## 5. 開発計画概要')
      expect(prompt).toContain('## 6. KPI設計案')
    })

    it('プロンプトに詳細な要求事項が含まれる', () => {
      const prompt = createPrompt(testFormData)
      expect(prompt).toContain('**要求事項**')
      expect(prompt).toContain('**含めるべき要素**')
      expect(prompt).toContain('**表形式で記述**')
    })
  })

  describe('SYSTEM_INSTRUCTION', () => {
    it('システムインストラクションが文字列である', () => {
      expect(typeof SYSTEM_INSTRUCTION).toBe('string')
    })

    it('システムインストラクションが空でない', () => {
      expect(SYSTEM_INSTRUCTION.length).toBeGreaterThan(0)
    })

    it('システムインストラクションにペルソナ情報が含まれる', () => {
      expect(SYSTEM_INSTRUCTION).toContain('ゲームプランナー')
      expect(SYSTEM_INSTRUCTION).toContain('実務経験')
    })

    it('システムインストラクションに専門性が示されている', () => {
      expect(SYSTEM_INSTRUCTION).toContain('企画')
      expect(SYSTEM_INSTRUCTION).toContain('分析')
    })
  })
})
