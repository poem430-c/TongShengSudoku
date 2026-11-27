export type MysteryReward = {
  id: string;
  emoji: string;
  nameZh: string;
  nameEn: string;
  ring: string;
  fill: string;
};

/** 24 treats — enough variety; easy to add more later. */
export const MYSTERY_REWARDS: MysteryReward[] = [
  { id: 'pizza', emoji: '🍕', nameZh: 'Pizza', nameEn: 'Pizza', ring: '#C4A574', fill: '#F5D76E' },
  { id: 'cake', emoji: '🎂', nameZh: '蛋糕', nameEn: 'Cake', ring: '#E8B4BC', fill: '#FFF0F3' },
  { id: 'coffee', emoji: '☕', nameZh: '咖啡', nameEn: 'Coffee', ring: '#6F4E37', fill: '#D7CCC8' },
  { id: 'tea', emoji: '🍵', nameZh: '茶', nameEn: 'Tea', ring: '#7CB342', fill: '#E8F5E9' },
  { id: 'donut', emoji: '🍩', nameZh: '冬甩', nameEn: 'Donut', ring: '#D7A86E', fill: '#FFE0E6' },
  { id: 'icecream', emoji: '🍦', nameZh: '雪糕', nameEn: 'Ice cream', ring: '#F8BBD0', fill: '#FFF8E7' },
  { id: 'cookie', emoji: '🍪', nameZh: '曲奇', nameEn: 'Cookie', ring: '#A1887F', fill: '#FFE0B2' },
  { id: 'bread', emoji: '🥐', nameZh: '牛角包', nameEn: 'Croissant', ring: '#D4A373', fill: '#FFF3E0' },
  { id: 'ramen', emoji: '🍜', nameZh: '拉麵', nameEn: 'Ramen', ring: '#EF6C00', fill: '#FFF3E0' },
  { id: 'sushi', emoji: '🍣', nameZh: '壽司', nameEn: 'Sushi', ring: '#5D4037', fill: '#E8F5E9' },
  { id: 'dumpling', emoji: '🥟', nameZh: '餃子', nameEn: 'Dumpling', ring: '#C9A227', fill: '#FFFDE7' },
  { id: 'apple', emoji: '🍎', nameZh: '蘋果', nameEn: 'Apple', ring: '#C62828', fill: '#FFEBEE' },
  { id: 'grape', emoji: '🍇', nameZh: '提子', nameEn: 'Grapes', ring: '#6A1B9A', fill: '#F3E5F5' },
  { id: 'watermelon', emoji: '🍉', nameZh: '西瓜', nameEn: 'Watermelon', ring: '#2E7D32', fill: '#FFCDD2' },
  { id: 'flower', emoji: '🌸', nameZh: '花', nameEn: 'Flower', ring: '#EC407A', fill: '#FCE4EC' },
  { id: 'sunflower', emoji: '🌻', nameZh: '向日葵', nameEn: 'Sunflower', ring: '#F9A825', fill: '#FFFDE7' },
  { id: 'star', emoji: '⭐', nameZh: '星星', nameEn: 'Star', ring: '#FBC02D', fill: '#FFF8E1' },
  { id: 'heart', emoji: '💛', nameZh: '小心心', nameEn: 'Heart', ring: '#F06292', fill: '#FCE4EC' },
  { id: 'balloon', emoji: '🎈', nameZh: '氣球', nameEn: 'Balloon', ring: '#E53935', fill: '#FFEBEE' },
  { id: 'gift', emoji: '🎁', nameZh: '禮物', nameEn: 'Gift', ring: '#43A047', fill: '#E8F5E9' },
  { id: 'trophy', emoji: '🏆', nameZh: '獎盃', nameEn: 'Trophy', ring: '#FFB300', fill: '#FFF8E1' },
  { id: 'cat', emoji: '🐱', nameZh: '小貓', nameEn: 'Kitty', ring: '#FF8A65', fill: '#FBE9E7' },
  { id: 'dog', emoji: '🐶', nameZh: '小狗', nameEn: 'Puppy', ring: '#8D6E63', fill: '#EFEBE9' },
  { id: 'rainbow', emoji: '🌈', nameZh: '彩虹', nameEn: 'Rainbow', ring: '#5C6BC0', fill: '#E8EAF6' },
];

export function rewardById(id: string | undefined | null): MysteryReward {
  return MYSTERY_REWARDS.find((r) => r.id === id) ?? MYSTERY_REWARDS[0];
}

export function pickRandomRewardId(excludeId?: string | null): string {
  const pool =
    excludeId && MYSTERY_REWARDS.length > 1
      ? MYSTERY_REWARDS.filter((r) => r.id !== excludeId)
      : MYSTERY_REWARDS;
  return pool[Math.floor(Math.random() * pool.length)].id;
}
