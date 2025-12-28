<script setup>
import { ref, reactive, onMounted, watch } from 'vue'

// 定数
const COLS = 6
const ROWS = 13
const JEWEL_COLORS = 6
const GRAVITY_MS = 500
const JEWEL_SIZE = 42

// グリッド初期化
const grid = reactive(Array.from({ length: ROWS }, () => Array(COLS).fill(-1)))

// ピース生成
function randomColors() {
  return Array.from({ length: 3 }, () => Math.floor(Math.random() * JEWEL_COLORS))
}

const active = reactive({
  col: Math.floor(COLS / 2),
  rowTop: -2,
  colors: randomColors(),
  alive: true
})
const next = reactive({ colors: randomColors() })

// スコア・連鎖
const score = ref(0)
const chainCount = ref(0)
const gameOver = ref(false)
const chainAnim = ref(false)

// BGM
const bgm = ref(null)
const bgmOn = ref(true)
const bgmVolume = ref(0.5)
const bgmReady = ref(false)

// タイマー
let lastFall = 0
let animating = false
let resolving = false

// ピース出現
function spawn() {
  active.col = Math.floor(COLS / 2)
  active.rowTop = -2
  active.colors = next.colors.slice()
  active.alive = true
  next.colors = randomColors()
  // ゲームオーバー判定（active.col列の0,1,2行すべてが空でなければゲームオーバー）
  // Only consider game over when the top visible row is occupied.
  // The piece spawns above the field (rowTop = -2), so rows 1..2 being occupied
  // should not immediately trigger game over; only row 0 matters.
  if (grid[0][active.col] !== -1) {
    gameOver.value = true
    stopBgm()
    return
  }
}

// 衝突判定
function collides(col, row) {
  // Columns out of bounds always collide
  if (col < 0 || col >= COLS) return true
  // Rows above the visible field (row < 0) should NOT be treated as collision
  // because pieces spawn above the field and must be allowed to fall in.
  if (row < 0) return false
  // Rows below or within the field: out-of-range rows collide
  if (row >= ROWS) return true
  return grid[row][col] !== -1
}

// ピース移動
function tryMove(dx, dy) {
  if (!active.alive) return false
  const newCol = active.col + dx
  const newRow = active.rowTop + dy
  // 下端判定
  for (let i = 0; i < 3; i++) {
    if (collides(newCol, newRow + i)) return false
  }
  active.col = newCol
  active.rowTop = newRow
  return true
}

// ピースロック
function lockPiece() {
  for (let i = 0; i < 3; i++) {
    const r = active.rowTop + i
    if (r >= 0 && r < ROWS) grid[r][active.col] = active.colors[i]
  }
  active.alive = false
  // Start resolve when a piece locks. Use an async IIFE to ensure resolving flag
  // is correctly managed and to avoid duplicate starts from multiple callers.
  if (!resolving) {
    (async () => {
      resolving = true
      try {
        await resolveBoard()
        if (!gameOver.value) spawn()
      } catch (err) {
        console.error('resolveBoard error:', err)
      } finally {
        resolving = false
      }
    })()
  }
}

// 回転（色順入替）
function rotate(dir = 1) {
  if (!active.alive) return
  if (dir === 1) {
    active.colors.unshift(active.colors.pop())
  } else {
    active.colors.push(active.colors.shift())
  }
}

// ハードドロップ
function hardDrop() {
  while (tryMove(0, 1));
  lockPiece()
}

// ソフトドロップ
function softDrop() {
  if (!tryMove(0, 1)) lockPiece()
}

// 左右移動
function moveLeft() { tryMove(-1, 0) }
function moveRight() { tryMove(1, 0) }

// キー操作
function handleKey(e) {
  if (gameOver.value) return
  if (!bgmReady.value) playBgm()
  switch (e.code) {
    case 'KeyA': moveLeft(); break
    case 'KeyD': moveRight(); break
    case 'KeyS': softDrop(); break
    case 'KeyW': rotate(1); break
    case 'KeyQ': rotate(-1); break
    case 'Space': hardDrop(); break
  }
}

// BGM再生
function playBgm() {
  if (bgm.value && bgmOn.value) {
    bgm.value.volume = bgmVolume.value
    bgm.value.loop = true
    bgm.value.play()
    bgmReady.value = true
  }
}
function stopBgm() {
  if (bgm.value) bgm.value.pause()
}
function toggleBgm() {
  bgmOn.value = !bgmOn.value
  if (bgmOn.value) playBgm(); else stopBgm()
}
function setVolume(e) {
  bgmVolume.value = e.target.value
  if (bgm.value) bgm.value.volume = bgmVolume.value
}

// 連鎖・消去・落下
async function resolveBoard() {
  let totalCleared = 0
  chainCount.value = 0
  const MAX_CHAINS = 50
  while (true) {
    const { mark, found } = findMatches()
    console.log('resolveBoard step', { found, chain: chainCount.value })
    if (found === 0) break
    await applyClear(mark)
    await applyGravity()
    chainCount.value++
    chainAnim.value = true
    totalCleared += found
    await new Promise(r => setTimeout(r, 300))
    chainAnim.value = false
    if (chainCount.value >= MAX_CHAINS) {
      console.warn('resolveBoard: exceeded max chain limit, breaking to avoid hang')
      break
    }
  }
  score.value += totalCleared * 10 * (chainCount.value || 1)
}

// マッチ判定
function findMatches() {
  const mark = Array.from({ length: ROWS }, () => Array(COLS).fill(false))
  let found = 0
  // 横・縦・斜め
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
  const color = grid[r][c]
  // ignore empty (-1) and clearing (-2) cells
  if (color < 0) continue
      // 横
      if (c <= COLS - 3 && color === grid[r][c + 1] && color === grid[r][c + 2]) {
        mark[r][c] = mark[r][c + 1] = mark[r][c + 2] = true
      }
      // 縦
      if (r <= ROWS - 3 && color === grid[r + 1][c] && color === grid[r + 2][c]) {
        mark[r][c] = mark[r + 1][c] = mark[r + 2][c] = true
      }
      // 斜め右下
      if (c <= COLS - 3 && r <= ROWS - 3 && color === grid[r + 1][c + 1] && color === grid[r + 2][c + 2]) {
        mark[r][c] = mark[r + 1][c + 1] = mark[r + 2][c + 2] = true
      }
      // 斜め左下
      if (c >= 2 && r <= ROWS - 3 && color === grid[r + 1][c - 1] && color === grid[r + 2][c - 2]) {
        mark[r][c] = mark[r + 1][c - 1] = mark[r + 2][c - 2] = true
      }
    }
  }
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (mark[r][c]) found++
    }
  }
  return { mark, found }
}

// 消去アニメ
async function applyClear(mark) {
  animating = true
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (mark[r][c]) grid[r][c] = -2 // -2:消去中
    }
  }
  await new Promise(r => setTimeout(r, 200))
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (mark[r][c]) grid[r][c] = -1
    }
  }
  animating = false
}

// 落下アニメ
async function applyGravity() {
  // For each column, collect non-empty cells and place them from bottom up.
  let moved = false
  for (let c = 0; c < COLS; c++) {
    const stack = []
    for (let r = 0; r < ROWS; r++) {
      if (grid[r][c] >= 0) stack.push(grid[r][c])
    }
    // Fill column from bottom with stack values
    for (let r = ROWS - 1; r >= 0; r--) {
      const val = stack.length > 0 ? stack.pop() : -1
      if (grid[r][c] !== val) moved = true
      grid[r][c] = val
    }
  }
  if (moved) await new Promise(r => setTimeout(r, 50))
}

// ゲームループ
function tick(ts) {
  if (gameOver.value) return
  if (!active.alive) {
    // waiting for resolve to complete (resolve is started when a piece locks)
  } else {
    if (!animating && ts - lastFall > GRAVITY_MS) {
      if (!tryMove(0, 1)) {
        lockPiece()
      }
      lastFall = ts
    }
  }
  requestAnimationFrame(tick)
}

onMounted(() => {
  window.addEventListener('keydown', handleKey)
  // Initialize lastFall so the first automatic fall happens after GRAVITY_MS
  lastFall = performance.now()
  requestAnimationFrame(tick)
})

watch(bgmOn, v => { if (v) playBgm(); else stopBgm() })

</script>

<template>
  <div class="game-container">
    <div>
      <div class="score-panel">
        <h2>Score: {{ score }}</h2>
        <div>Chain: <span v-if="chainCount > 1" class="chain-anim">x{{ chainCount }}</span><span v-else>x1</span></div>
      </div>
      <div class="next-panel">
        <div>NEXT</div>
        <div class="next-jewel">
          <div v-for="(c, i) in next.colors" :key="i">
            <img v-if="c >= 0" :src="`/src/assets/jewels/${c}.png`" :width="JEWEL_SIZE" :height="JEWEL_SIZE" alt="jewel" />
            <div v-else :style="{ width: JEWEL_SIZE + 'px', height: JEWEL_SIZE + 'px', background: '#555', borderRadius: '6px' }"></div>
          </div>
        </div>
      </div>
      <div class="bgm-panel">
        <button @click="toggleBgm">BGM {{ bgmOn ? 'ON' : 'OFF' }}</button>
        <input type="range" min="0" max="1" step="0.01" :value="bgmVolume" @input="setVolume" />
        <audio ref="bgm" src="/src/assets/bgm.mp3"></audio>
      </div>
      <div class="controls-panel">
        <h3>操作方法</h3>
        <ul>
          <li><strong>A</strong> : 左に1マス</li>
          <li><strong>D</strong> : 右に1マス</li>
          <li><strong>S</strong> : ソフトドロップ（1マス）</li>
          <li><strong>W</strong> : 回転（上→中→下）</li>
          <li><strong>Q</strong> : 逆回転</li>
          <li><strong>Space</strong> : ハードドロップ（最下段へ）</li>
        </ul>
      </div>
    </div>
    <div class="board">
      <template v-for="r in ROWS">
        <template v-for="c in COLS" :key="r + '-' + c">
          <div
            class="cell"
            :class="{
              jewel: grid[r-1][c-1] >= 0,
              clear: grid[r-1][c-1] === -2
            }"
          >
            <img v-if="grid[r-1][c-1] >= 0" :src="`/src/assets/jewels/${grid[r-1][c-1]}.png`" :width="JEWEL_SIZE" :height="JEWEL_SIZE" alt="jewel" />
          </div>
        </template>
      </template>
      <!-- アクティブピース描画 -->
      <template v-if="active.alive">
        <div
          v-for="i in 3"
          :key="i"
          class="cell jewel"
          :style="{
            position: 'absolute',
            left: (active.col * (JEWEL_SIZE + 2)) + 'px',
            top: ((active.rowTop + i - 1) * (JEWEL_SIZE + 2)) + 'px',
            zIndex: 2,
            width: JEWEL_SIZE + 'px',
            height: JEWEL_SIZE + 'px'
          }"
        >
          <img :src="`/src/assets/jewels/${active.colors[i-1]}.png`" :width="JEWEL_SIZE" :height="JEWEL_SIZE" alt="jewel" />
        </div>
      </template>
      <!-- ゲームオーバー -->
      <div v-if="gameOver" class="gameover">
        <div class="gameover-panel">Game Over</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* style.cssで全体デザイン済み。必要なら個別調整可 */
</style>