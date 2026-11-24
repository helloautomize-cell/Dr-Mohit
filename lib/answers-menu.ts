// Patient Answers dropdown: the 30 answer pages grouped by topic (short
// labels). Client-safe and small; generated from resources/content/answers.en.json.
import groups from './answers-menu.json';

export type AnswerMenuGroup = { name: string; icon: string; anchor: string; items: { label: string; href: string }[] };
export const ANSWER_MENU = groups as AnswerMenuGroup[];
