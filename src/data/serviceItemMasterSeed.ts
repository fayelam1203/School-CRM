const CATEGORY_A = 'A — 校園數碼社群建設及營運支援'
const CATEGORY_B = 'B — 學生學習體驗及內容支援'
const CATEGORY_C = 'C — 教師專業發展及培訓'

function row(
  n: number,
  categoryCode: string,
  categoryLabel: string,
  nameZh: string,
  nameEn: string,
  unitZh: string,
  unitEn: string,
  price: number,
  appliesTo: Array<'K' | 'P' | 'S'>,
  chineseReady: boolean,
  englishReady: boolean,
) {
  return {
    id: `si-${n}`,
    displaySequence: n,
    categoryCode,
    categoryLabel,
    nameZh,
    nameEn,
    unitCode: unitEn.toLowerCase().replace(/\s+/g, '_'),
    unitLabelZh: unitZh,
    unitLabelEn: unitEn,
    quantityIncrement: 1,
    defaultPriceHkd: price,
    appliesTo,
    chineseReady,
    englishReady,
    needsReview: true,
    status: 'Active',
    updatedAt: '2026-10-11',
  }
}

/** Capture-aligned demo master list (23 active items, 1 Chinese-ready). */
export const SEED_SERVICE_ITEM_MASTER = [
  row(1, 'A', CATEGORY_A, '校園內容管理系統年費', 'Campus CMS annual licence', '帳戶／年', 'Account / Year', 48000, ['K', 'P', 'S'], true, false),
  row(2, 'A', CATEGORY_A, '數碼社群平台建設', 'Digital community platform setup', '項', 'Item', 125000, ['P', 'S'], false, false),
  row(3, 'A', CATEGORY_A, '家長通訊模組', 'Parent communication module', '校／年', 'School / Year', 36000, ['K', 'P'], false, false),
  row(4, 'A', CATEGORY_A, '內容審核與發佈服務', 'Content moderation service', '月', 'Month', 8500, ['P', 'S'], false, false),
  row(5, 'A', CATEGORY_A, '社群管理員培訓', 'Community manager training', '場', 'Session', 12000, ['K', 'P', 'S'], false, false),
  row(6, 'B', CATEGORY_B, 'STEM 體驗工作坊套裝', 'STEM experience workshop kit', '套', 'Kit', 28000, ['P'], false, false),
  row(7, 'B', CATEGORY_B, '幼兒探究課程包', 'Kindergarten inquiry pack', '套', 'Kit', 22000, ['K'], false, false),
  row(8, 'B', CATEGORY_B, '英語閱讀推廣計劃', 'English reading promotion plan', '校／年', 'School / Year', 54000, ['P'], false, false),
  row(9, 'B', CATEGORY_B, '校本課程共備支援', 'School-based curriculum co-design', '天', 'Day', 6800, ['K', 'P', 'S'], false, false),
  row(10, 'B', CATEGORY_B, '學習數據儀表板', 'Learning analytics dashboard', '校／年', 'School / Year', 42000, ['P', 'S'], false, false),
  row(11, 'B', CATEGORY_B, '課後延伸活動導師', 'After-school enrichment mentor', '人／月', 'Person / Month', 15000, ['K', 'P'], false, false),
  row(12, 'B', CATEGORY_B, '科普演示器材租借', 'Science demo equipment rental', '套／月', 'Kit / Month', 9500, ['P', 'S'], false, false),
  row(13, 'C', CATEGORY_C, '新入職教師培訓', 'New teacher induction', '人', 'Person', 4500, ['K', 'P', 'S'], false, false),
  row(14, 'C', CATEGORY_C, '數碼素養教師工作坊', 'Digital literacy teacher workshop', '場', 'Session', 18000, ['P', 'S'], false, false),
  row(15, 'C', CATEGORY_C, '課程領導發展日', 'Curriculum leadership development day', '日', 'Day', 32000, ['P'], false, false),
  row(16, 'C', CATEGORY_C, '教學觀課及回饋', 'Lesson observation and feedback', '次', 'Visit', 7500, ['K', 'P', 'S'], false, false),
  row(17, 'C', CATEGORY_C, '校本評估顧問', 'School-based assessment consultancy', '天', 'Day', 11000, ['S'], false, false),
  row(18, 'A', CATEGORY_A, '校友網絡維護', 'Alumni network maintenance', '年', 'Year', 19000, ['S'], false, false),
  row(19, 'B', CATEGORY_B, '職業體驗日統籌', 'Career day coordination', '次', 'Event', 24000, ['S'], false, false),
  row(20, 'B', CATEGORY_B, '校園開放日支援', 'Open day support package', '次', 'Event', 16000, ['K', 'P'], false, false),
  row(21, 'A', CATEGORY_A, '多語系介面客製化', 'Multilingual UI customisation', '項', 'Item', 67000, ['P', 'S'], false, false),
  row(22, 'C', CATEGORY_C, '教師協作平台席位', 'Teacher collaboration seats', '席位／年', 'Seat / Year', 9600, ['K', 'P', 'S'], false, false),
  row(23, 'A', CATEGORY_A, '雲端備份與復原服務', 'Cloud backup and restore', '校／年', 'School / Year', 14000, ['K', 'P', 'S'], false, false),
]

export const SERVICE_ITEM_CATEGORIES = [
  { value: 'A', label: CATEGORY_A },
  { value: 'B', label: CATEGORY_B },
  { value: 'C', label: CATEGORY_C },
] as const