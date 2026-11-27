import type { Difficulty, SudokuMode } from '../config/gameConfig';
import { MODE_META } from '../config/gameConfig';

export type AppLanguage = 'en' | 'zh-Hant';

const WARM_TAGLINES_ZH = [
  '玩一陣記住行下，玩到咁上下飲下水',
  '唔使急，慢慢嚟都得。',
  '今日都係輕輕鬆鬆，陪自己玩一局。',
  '攰就停一停，唔緊要。',
  '一個格一個格，好似行路咁。',
  '你已經好叻，繼續就得。',
  '飲啖水，再嚟兩格。',
  '唔使一次做完，開心就得。',
  '起身行下，返嚟再玩。',
  '輕輕鬆鬆，今日為自己留一陣。',
  '食左飯未？食完先玩。',
  '今日食乜餸？食飽先玩。',
  '有得必有失，有失必有得。',
  '今日贏左幾多局？點都係勝!', 
  '伸下手，伸下腳，新一局。',
  '扭下腰，揈下手，到下格。',
  '輕輕鬆鬆，抖下再玩。',
  '食左飯未呀？',
  '行下，飲水，再玩。',
  '玩完呢局，同人分享下。',
  '唔好望咁耐，望下街景睇下花。',
  '見字飲水，見格就填。',
  '慢慢玩，慢慢填，慢慢填。',
  '夠鐘食飯未？食完先玩。',
  '夠鐘瞓覺未？瞓完先玩。',
  '填一格，休息一分鐘。',
  '心急飲唔到熱豆漿。',
  '慢慢嚟，比較快。',
  '知足常樂。',
  '今日嘅你已經好夠。',
  '休息係為咗行更遠。',
  '一於輕鬆，唔使硬撐。',
  '笑一笑，十年少。',
  '有心就唔怕遲。',
  '一步一步，終會到。',
  '靜下心，再填一格。',
  '唔贏都係一種贏。',
  '日子長，慢慢嚟。',
  '得閒飲茶。',
  '慢慢黎，唔好急。',
  '唔使客氣，放輕鬆。',
  '今日天氣幾好。',
  '飲多啲水啦。',
  '行多兩步都好。',
  '唔好成日坐向度。',
  '攰就瞓一陣。',
  '開心最緊要。',
  '有咩事慢慢講。',
  '唔使同人比。',
  '自己開心就得。',
  '今朝早食咗早餐未？',
  '出街記得帶遮。',
  '凍就加件衫。',
];

const WARM_TAGLINES_EN = [
  'Play a bit, then stretch — sip some water when you like.',
  'No rush. Slow and steady is perfect.',
  'A quiet little puzzle for today — just for you.',
  'Tired? Pause anytime. That is okay.',
  'One cell at a time, like a gentle walk.',
  'You are doing wonderfully. Keep going.',
  'Sip some water, then try two more cells.',
  'You do not need to finish it all — joy is enough.',
  'Stand up, walk a bit, then come back.',
  'Easy does it. A little time just for you today.',
  'Eaten yet? Eat first, then play.',
  'What’s for dinner? Full belly, then play.',
  'Gain and loss take turns — both are okay.',
  'Won a few today? Still a win either way!',
  'Stretch hands, stretch feet — new round.',
  'Twist the waist, shake the hands — next cell.',
  'Easy does it. Shake it out, then play.',
  'Have you eaten yet?',
  'Move a little, drink a little.',
  'Slow and steady wins.',
  'Soft day, soft play.',
  'Rest is part of the path.',
  'Step by step, cell by cell.',
  'You’re enough; just continue.',
  'One sip, two cells.',
  'Joy over perfection.',
  'Stand up and walk, then play again.',
  'A little time, just yours.',
  'Walk, drink water, then play.',
  'Finish this round, then share a little.',
  'Don’t stare too long — look outside at the flowers.',
  'See the word: drink. See a cell: fill it.',
  'Play slow, fill slow, fill slow.',
  'Time to eat? Eat first, then play.',
  'Time for bed? Sleep first, then play.',
  'Fill one cell, rest one minute.',
  'Haste makes waste.',
  'Slow down to go farther.',
  'Contentment is joy.',
  'You are already enough today.',
  'Rest so you can go farther.',
  'Take it easy — no need to push.',
  'A smile keeps you young.',
  'Where there’s a will, it’s never too late.',
  'Step by step, you’ll arrive.',
  'Quiet the mind, then fill a cell.',
  'Not winning is still a kind of win.',
  'The days are long — take your time.',
  'When free, have some tea.',
  'Eat slow — no rush.',
  'No need to be polite — just relax.',
  'The weather’s rather nice today.',
  'Drink a bit more water.',
  'Even two more steps help.',
  'Don’t sit all day.',
  'Tired? Nap a while.',
  'Being happy matters most.',
  'Whatever it is, say it slow.',
  'No need to compare with others.',
  'As long as you’re happy.',
  'Had breakfast this morning?',
  'Bring an umbrella when you go out.',
  'Cold? Put on another layer.',
];

export function pickWarmTagline(lang: AppLanguage, avoid?: string): string {
  const list = lang === 'zh-Hant' ? WARM_TAGLINES_ZH : WARM_TAGLINES_EN;
  if (list.length === 0) return '';
  if (list.length === 1) return list[0];
  let next = list[Math.floor(Math.random() * list.length)];
  if (avoid && list.length > 1) {
    let guard = 0;
    while (next === avoid && guard < 8) {
      next = list[Math.floor(Math.random() * list.length)];
      guard++;
    }
  }
  return next;
}

export function getStrings(lang: AppLanguage) {
  const zh = lang === 'zh-Hant';
  return {
    appName: zh ? '通勝數獨日曆' : 'Tong Sheng Sudoku',
    tagline: pickWarmTagline(lang),
    chooseBoard: zh ? '選擇棋盤' : 'Choose board',
    chooseDifficulty: zh ? '選擇難度' : 'Choose difficulty',
    startPuzzle: zh ? '開始遊戲' : 'Start Puzzle',
    playToday: zh ? '今日玩一題' : 'Play Today',
    playTodayDone: zh ? '今日已玩' : 'Played today',
    calendarNote: zh ? '宜' : 'DO',
    casualPlay: zh ? '輕鬆開玩' : 'Play Casually',
    casualPlayHint: zh ? '再玩多局 →' : 'Play more →',
    wins: zh ? '功業' : 'Merit',
    total: zh ? '總計' : 'Total',
    pizza: zh ? '開運' : 'Fortune',
    pizzaCaption: (_pixels: number, _total: number) =>
      zh ? '繼續贏就知係咩…' : 'Keep winning to find out…',
    monthRecord: zh ? '月曆打卡' : 'Month record',
    playedThisMonth: zh ? '本月有玩' : 'Played this month',
    playedDaysLabel: zh ? '已玩' : 'Played',
    daysUnit: zh ? '日' : 'days',
    monthDaysLabel: zh ? '本月共' : 'Days in month',
    playedDotHint: zh ? '有綠／紅點＝當日有開局' : 'Dot = played that day',
    wonThisMonth: zh ? '本月有贏' : 'Won this month',
    winIconHint: zh
      ? '🏆 ＝當日有贏（圈右上數字＝贏幾局）'
      : '🏆 = won that day (number at circle top-right = wins)',
    recordRocketHint: zh
      ? '🚀 ＝當日破咗自己最快紀錄'
      : '🚀 = new personal best that day',
    playedMarkHint: zh ? '⭕ ＝當日有開局' : '⭕ = played that day',
    /** Almanac-style section title (通勝 vibe); clock / outline-medal explained in the legend. */
    fastestTimes: zh ? '功績錄' : 'Records',
    bestTimeShort: zh ? '最快' : 'Fast',
    bestScoreShort: zh ? '最高分' : 'Score',
    noBestYet: zh ? '—' : '—',

    tapDateHint: zh ? '撳日期睇月曆' : 'Tap date for month',

    yi: zh ? '宜' : 'DO',
    ji: zh ? '忌' : 'AVOID',
    pizzaGain: (_gain: number) =>
      zh ? '有啲嘢變咗！' : 'Something changed!',
    pizzaFull: (name: string) =>
      zh ? `原來係${name}！一整個完成！` : `It was ${name} all along!`,
    pizzaNext: zh ? '下一個又係咩呢…' : 'What will the next one be…',
    builtWith: zh ? 'Built with C' : 'Built with C',
    modeDescription: (mode: SudokuMode) =>
      mode === 'classic9'
        ? zh
          ? '經典 3×3 小格'
          : 'Classic 3×3 blocks'
        : zh
          ? '大棋盤 3×4 小格'
          : 'Large 3×4 blocks',
    difficultyLabel: (d: Difficulty) =>
      d === 'easy' ? (zh ? '簡單' : 'Easy') : d === 'medium' ? (zh ? '中等' : 'Medium') : zh ? '困難' : 'Hard',
    difficultyHint: (d: Difficulty) =>
      d === 'easy'
        ? zh
          ? '提示多，輕鬆玩'
          : 'Lots of clues — relaxing'
        : d === 'medium'
          ? zh
            ? '適中挑戰'
            : 'Balanced challenge'
          : zh
            ? '提示少，挑戰高'
            : 'Fewer clues — advanced',
    wonderful: zh ? '太棒了！' : 'Wonderful!',
    solvedMessage: (mode: SudokuMode, d: Difficulty) =>
      zh
        ? `你完成了 ${MODE_META[mode].label}「${getStrings(lang).difficultyLabel(d)}」題目！`
        : `You solved the ${MODE_META[mode].label} ${getStrings(lang).difficultyLabel(d)} puzzle.`,
    playAgain: zh ? '再玩一局' : 'Play Again',
    home: zh ? '回主頁' : 'Home',
    preparing: zh ? '正在準備題目…' : 'Preparing your puzzle…',
    back: zh ? '返回' : 'Back',
    favorite: zh ? '收藏' : 'Favorite',
    favorites: zh ? '已收藏' : 'Favorites',
    favoritesEmpty: zh
      ? '未有收藏。遊戲中撳星星即可儲存。'
      : 'No favorites yet. Tap the star during a game to save.',
    continuePuzzle: zh ? '繼續玩' : 'Continue',
    removeFavorite: zh ? '移除' : 'Remove',
    themeLight: zh ? '淺色' : 'Light',
    themeDark: zh ? '深色' : 'Dark',
    adPlaceholder: zh ? '廣告位置' : 'Advertisement',
    removeAds: zh ? '移除廣告' : 'Remove ads',
    removeAdsDesc: zh
      ? '一次過購買，永久移除廣告。請用 App Store Connect「優惠代碼／Offer Codes」（唔係舊式 Promo Codes）。'
      : 'One-time purchase to remove ads forever. Use App Store Connect Offer Codes (not legacy Promo Codes).',
    removeAdsBuy: zh ? '購買' : 'Buy',
    removeAdsRestore: zh ? '恢復購買' : 'Restore purchases',
    removeAdsRestoreEmpty: zh
      ? '呢個 Apple ID 未有移除廣告記錄。請確認已用「Offer Codes」兌換成功。'
      : 'No remove-ads purchase for this Apple ID. Confirm you redeemed an Offer Code for this IAP.',
    removeAdsRedeem: zh ? '輸入優惠碼' : 'Redeem offer code',
    removeAdsRedeemTitle: zh ? '優惠碼' : 'Offer code',
    removeAdsRedeemHint: zh
      ? '若 Apple 顯示已兌換但廣告仍在，請撳「恢復購買」。要用 Connect 入面 IAP 嘅 Offer Codes（產品 com.poemc.tongshengsudoku.removeads）。'
      : 'If Apple says redeemed but ads remain, tap Restore. Codes must be Offer Codes for IAP com.poemc.tongshengsudoku.removeads.',
    removeAdsRedeemIosOnly: zh
      ? '優惠碼兌換只支援 iOS。'
      : 'Offer code redemption is available on iOS only.',
    removeAdsThanksTitle: zh ? '多謝支持！' : 'Thank you!',
    removeAdsThanksBody: zh
      ? '廣告已移除。你嘅支持幫到我繼續更新通勝數獨。'
      : 'Ads are gone. Your support helps keep Tong Sheng Sudoku going.',
    removeAdsUnavailable: zh
      ? '暫時連唔到 App Store，請稍後再試。'
      : 'App Store is unavailable right now. Try again later.',
    removeAdsError: zh ? '購買未能完成，請稍後再試。' : 'Purchase could not complete. Please try again.',
    seriousMode: zh ? '認真解謎' : 'Focus',
    seriousModeOn: zh ? '認真解謎 · 開' : 'Focus · ON',
    seriousModeHint: zh
      ? '開啟後唔會即時震錯／計錯，用「檢查」先知'
      : 'No instant shake or error count — use Check',
    paused: zh ? '已暫停 — 撳播放繼續' : 'Game paused — tap play to continue',
    noHints: zh ? '沒有提示或沒有空格' : 'No hints left or no empty cells',
    errors: zh ? '錯誤' : 'Errors',
    score: zh ? '分數' : 'Score',
    time: zh ? '時間' : 'Time',
    undo: zh ? '復原' : 'Undo',
    erase: zh ? '清除' : 'Erase',
    notes: zh ? '筆記' : 'Notes',
    notesOn: zh ? '筆記開' : 'Notes ON',
    hint: zh ? '提示' : 'Hint',
    highlightSame: zh ? '標示相同' : 'Highlight same',
    check: zh ? '檢查' : 'Check',
  };
}

export type AppStrings = ReturnType<typeof getStrings>;
