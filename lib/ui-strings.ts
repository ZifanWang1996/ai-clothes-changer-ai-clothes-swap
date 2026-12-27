// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
 fitMonth:"月付",fitYear:"年付",fitClosed:"暂未开放订阅",fitReturn:"回到双图换装",fitEmail:"回复邮箱",fitMsg:"留言内容",fitSent:"留言已保存。",fitFail:"留言未保存，请重试。",fitSend:"发送留言",fitSending:"正在保存…",
 fitLogin:"登录",fitSoon:"登录暂未开放",fitLogout:"退出登录",fitAccount:"账户",fitUpgrade:"升级",fitManage:"管理订阅",fitLoadDemo:"载入示例照片",fitCredit:"图片来源：Unsplash License（允许商业使用与改编）",fitExample:"换装示例：印花短袖",fitTry:"试调示例肩宽",fitSource:"服装原图",fitPerson:"选择人物照片",fitTop:"选择服装参考图",fitRead:"读取中…",fitReplace:"更换图片",fitBad:"无法读取，请选择有效图片。",fitBoth:"选择两张照片",fitNeed:"请先在这里添加照片。",fitChunk:"组件未能加载，请检查网络后重试。",fitChoose:"选择文件",fitMore:"高级校正",fitFields:"肩部中心,肩线高度,肩宽,衣长,下摆宽度,倾斜,去背景容差",fitStages:"定位肩线,提取服装,生成换装图",fitReset:"恢复默认",fitRun:"开始换装",fitDone:"换装完成",fitSave:"下载换装图",fitBefore:"人物原图",fitAfter:"换装图",fitHint:"正面半身照 + 纯色背景上装。本机贴合预览，不是生成式换装。",fitError:"合成失败，照片仍在。请重试。",fitMenu:"菜单",fitSkip:"跳到正文",fitBrand:"AI Clothes Changer",
  // toolStart: "Start",
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
