export type SkillOwner = 'shiro' | 'ryo' | 'pair' | 'boat'
export type TravelRealm = 'river' | 'clouds' | 'galaxy'
export interface SkillDefinition {
  week: number
  name: string | null
  owner: SkillOwner
  realm: TravelRealm
  milestone: boolean
  ability?: { summary: string; usage: string }
}

/** Planned content is not announced until its mechanics and visuals are implemented. */
export const IMPLEMENTED_WEEK = 26
// Cumulative seconds with recent paddle input, from the first stroke to the final form.
export const PRACTICE_MILESTONES = [
  60, 95, 130, 165, 203, 241, 279, 317, 358, 399, 440, 481, 523,
  565, 607, 649, 692, 735, 778, 821, 864, 907, 950, 985, 1020, 1055,
] as const
export const practiceAt = (level: number) => PRACTICE_MILESTONES[level - 1] ?? 0
export const MAX_PRACTICE_SECONDS = PRACTICE_MILESTONES[PRACTICE_MILESTONES.length - 1]

const PLANNED_SKILLS: readonly SkillDefinition[] = [
  { week: 1, name: '大概是一个可靠的人', owner: 'shiro', realm: 'river', milestone: false,
    ability: { summary: '士郎总算把船摆正了一点。', usage: '士郎这一桨划得远了些。松开手，船也能早些停下打转。' } },
  { week: 2, name: '勉强划一下', owner: 'ryo', realm: 'river', milestone: false,
    ability: { summary: '了也划了一下。就一下。', usage: '了肯往前划的时候，船走得更直，也更远。反着划的时候就另说了。' } },
  { week: 3, name: '谁要和你配合啊？', owner: 'pair', realm: 'river', milestone: false,
    ability: { summary: '刚才那两桨，居然齐了。', usage: '同时按住两个人，或紧接着点另一个。两桨都往前，船就会稳住，往前窜一截。' } },
  { week: 4, name: '好想回家！', owner: 'boat', realm: 'river', milestone: true,
    ability: { summary: '船头都翘起来了。', usage: '两人接连划齐，船会一桨比一桨快，直到第四回。中间乱了拍子，就得重新找节奏。' } },
  { week: 5, name: '好想上班！', owner: 'shiro', realm: 'river', milestone: false },
  { week: 6, name: '尾巴很可爱哦', owner: 'ryo', realm: 'river', milestone: false },
  { week: 7, name: '文明驾驶', owner: 'pair', realm: 'river', milestone: false },
  { week: 8, name: '輪舞', owner: 'boat', realm: 'river', milestone: true },
  { week: 9, name: '讨厌情侣', owner: 'shiro', realm: 'river', milestone: false },
  { week: 10, name: '尾巴并不可爱', owner: 'ryo', realm: 'river', milestone: false },
  { week: 11, name: 'Drift driving', owner: 'pair', realm: 'river', milestone: false },
  { week: 12, name: 'Fly Away!', owner: 'boat', realm: 'river', milestone: true },
  { week: 13, name: '击溃吧！', owner: 'shiro', realm: 'river', milestone: false },
  { week: 14, name: '不知道是什么东西！', owner: 'ryo', realm: 'river', milestone: false },
  { week: 15, name: '比翼双飞', owner: 'pair', realm: 'river', milestone: false },
  { week: 16, name: '月云', owner: 'boat', realm: 'clouds', milestone: true },
  { week: 17, name: '星屑マジック', owner: 'shiro', realm: 'clouds', milestone: false },
  { week: 18, name: '月云，了', owner: 'ryo', realm: 'clouds', milestone: false },
  { week: 19, name: 'RIDING', owner: 'pair', realm: 'clouds', milestone: false },
  { week: 20, name: '星巡りの観測者', owner: 'boat', realm: 'galaxy', milestone: true },
  { week: 21, name: '士郎、行きまーす！', owner: 'shiro', realm: 'galaxy', milestone: false },
  { week: 22, name: '了、行きまーす！', owner: 'ryo', realm: 'galaxy', milestone: false },
  { week: 23, name: 'Binary Idiot', owner: 'pair', realm: 'galaxy', milestone: false },
  // Week 24 has a supplied transformation but no supplied skill title yet.
  { week: 24, name: null, owner: 'boat', realm: 'galaxy', milestone: false },
  { week: 25, name: '変身！', owner: 'boat', realm: 'galaxy', milestone: false },
  { week: 26, name: 'BREAK THE LIMITATION', owner: 'boat', realm: 'galaxy', milestone: true },
]

const LATER_ABILITIES: Record<number, { summary: string; usage: string }> = {
  5: { summary: '再转下去，上班要迟了。', usage: '打转的时候让士郎补一桨，船头就好扳回来了。' },
  6: { summary: '尾巴也在帮忙。', usage: '了往前划时，尾巴会帮着掌舵。' },
  7: { summary: '好险，差点又撞上了。', usage: '划得太快又在转弯，或前面有船时，两人一起下桨就能刹住。' },
  8: { summary: '刚才那几圈没白转。', usage: '转圈攒下的劲，等两人划齐了就能一下子使出来。要是先刹了船，这股劲还能留着。' },
  9: { summary: '士郎开始绕着情侣船走。', usage: '迎面来船时让士郎划，他会往空处让一让。离得太近，还会慢下来。' },
  10: { summary: '点一下那对情侣。了的尾巴已经翘起来了。', usage: '了偶尔会用尾巴拍水加速。点情侣船试试，这回水全往他们那边去了。' },
  11: { summary: '这回是浪推着船走的。', usage: '连着两回划齐，就能顺着浪滑一段，转弯也少费些劲。' },
  12: { summary: '船底下，长出了翅膀。', usage: '划快些，水翼就会把船托出水面。慢下来，又会落回去。' },
  13: { summary: '在天上也得掌舵。', usage: '离开水面以后，让士郎划一桨，落下去之前还能把船稳住。' },
  14: { summary: '了好像还不想下去。', usage: '趁船还在空中，让了往前划，能多飞一小段。' },
  15: { summary: '飞过去了。连人带船。', usage: '两人连着三回划齐，就能从别的船头顶飞过去。落地时记得看看下面。' },
  16: { summary: '云上怎么也有情侣船？', usage: '桨伸进云里，划起来轻了不少。小心，云里的船一样撞得上。' },
  17: { summary: '再点一下挨泼的那对。士郎有办法。', usage: '士郎划出的星光能稳住船头。再点一下冒火的情侣船，还能让他们忘了是谁泼的水。衣服就没办法了。' },
  18: { summary: '尾巴上沾了星星。', usage: '了往前划时，尾巴会拖出一点紫色星光，再推船一把。' },
  19: { summary: '这次搭上了流星。', usage: '两人划齐一回，就能顺着流星滑出去。前面要是有危险，还是先刹船。' },
  20: { summary: '银河里也有情侣船。', usage: '到了银河，船还能划得更快。星星能穿过去，情侣船可不行。' },
  21: { summary: '士郎已经习惯这个速度了。', usage: '船越快，士郎这一桨越能稳住船头。只让他一个人划，照样会绕圈。' },
  22: { summary: '了拽着星光转了个弯。', usage: '划快了再让了往前划，他会顺着船头转过去，再把船稳住。' },
  23: { summary: '两道光，拧到一起去了。', usage: '两人一起往前划，灰紫两道光就会汇在一起，推着船冲出去。刹船时看不到这一幕。' },
  24: { summary: '船长出了两条胳膊。', usage: '机械臂接过了桨。每一下都更有力了，擦船而过时也得多留点空。' },
  25: { summary: '连驾驶舱都有了。', usage: '护甲和推进器都展开了。还是一人一支桨，倒是划得更快了。' },
  26: { summary: '都变成机器人了，还得划。', usage: '两个人一边一支光桨。划齐了能飞快地穿过银河，划不齐，就在银河里画个大圈。' },
}
export const SKILLS: readonly SkillDefinition[] = PLANNED_SKILLS.map(skill => ({ ...skill, ability: skill.ability ?? LATER_ABILITIES[skill.week] }))
// Week 24 has no supplied title: use a neutral interface label, not an invented skill name.
export const skillTitle = (skill: SkillDefinition) => skill.name ?? '船体进化'

export const SKILL_OWNERS: Record<SkillOwner, string> = { shiro: '宇都木士郎', ryo: '月云了', pair: '共同能力', boat: '船体进化' }
export const skillTone = (owner: SkillOwner) => owner === 'shiro' ? 'silver' : owner === 'ryo' ? 'violet' : 'woven'
/** Derive from the awarded level; never maintain a second unlock list in UI or storage. */
export const acquiredSkills = (level: number) => SKILLS.filter(skill => skill.week <= level && skill.week <= IMPLEMENTED_WEEK && skill.ability)

export interface UpgradeLine { who: 'shiro' | 'ryo'; text: string }
/** Only user-approved lines go here. Empty entries skip directly to the reveal. */
export const UPGRADE_DIALOGUE: Readonly<Partial<Record<number, readonly UpgradeLine[]>>> = {}

/** Space required by successive manoeuvres; interpolation is continuous, not a level-up jump. */
export const SPACE_MILESTONES = [
  { week: 0, scale: 1 }, { week: 1, scale: 1.8 }, { week: 4, scale: 3 },
  { week: 8, scale: 4.5 }, { week: 12, scale: 6 }, { week: 16, scale: 8 },
  { week: 20, scale: 11 }, { week: 26, scale: 15 },
] as const
