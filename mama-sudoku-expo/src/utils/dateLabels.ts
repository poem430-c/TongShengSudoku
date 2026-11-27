import type { AppLanguage } from '../i18n/strings';

const MONTH_EN = [
  'JANUARY',
  'FEBRUARY',
  'MARCH',
  'APRIL',
  'MAY',
  'JUNE',
  'JULY',
  'AUGUST',
  'SEPTEMBER',
  'OCTOBER',
  'NOVEMBER',
  'DECEMBER',
];

const MONTH_ZH = [
  '一月',
  '二月',
  '三月',
  '四月',
  '五月',
  '六月',
  '七月',
  '八月',
  '九月',
  '十月',
  '十一月',
  '十二月',
];

const WEEK_EN = [
  'SUNDAY',
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
];

const WEEK_ZH = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

export function calendarLabels(lang: AppLanguage, date = new Date()) {
  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();
  const w = date.getDay();
  return {
    year: String(y),
    day: d,
    monthEn: MONTH_EN[m],
    monthZh: MONTH_ZH[m],
    weekEn: WEEK_EN[w],
    weekZh: WEEK_ZH[w],
    monthLabel: lang === 'zh-Hant' ? MONTH_ZH[m] : MONTH_EN[m],
    weekLabel: lang === 'zh-Hant' ? WEEK_ZH[w] : WEEK_EN[w],
  };
}
