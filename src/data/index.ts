import { ABC_DATA } from './abcData';
import { BOPOMOFO_DATA } from './bopomofoData';
import type { LearningItem, SubjectType } from './types';

export * from './types';
export { ABC_DATA } from './abcData';
export { BOPOMOFO_DATA, BOPOMOFO_GROUP_LABELS } from './bopomofoData';
export { REWARD_STICKERS } from './rewardsData';

export function getItemsBySubject(subject: SubjectType): LearningItem[] {
  return subject === 'abc' ? ABC_DATA : BOPOMOFO_DATA;
}

export const ALL_LEARNING_ITEMS: LearningItem[] = [...ABC_DATA, ...BOPOMOFO_DATA];
