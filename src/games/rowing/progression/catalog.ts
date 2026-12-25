export type SkillOwner = 'shiro' | 'ryo' | 'pair' | 'boat'
export type TravelRealm = 'river' | 'clouds' | 'galaxy'
export interface SkillDefinition {
  week: number
  name: string | null
  owner: SkillOwner
  realm: TravelRealm
  milestone: boolean
  ability?: { usage: string }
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
    ability: { usage: '士郎这一桨划得远了些。松开手，船也能早些停下打转。' } },
  { week: 2, name: '勉强划一下', owner: 'ryo', realm: 'river', milestone: false,
    ability: { usage: '了肯往前划的时候，船走得更直，也更远。反着划的时候就另说了。' } },
  { week: 3, name: '谁要和你配合啊？', owner: 'pair', realm: 'river', milestone: false,
    ability: { usage: '同时按住两个人，或紧接着点另一个。两桨都往前，船就会稳住，往前窜一截。' } },
  { week: 4, name: '好想回家！', owner: 'boat', realm: 'river', milestone: true,
    ability: { usage: '两人接连划齐，船会一桨比一桨快，直到第四回。中间乱了拍子，就得重新找节奏。' } },
  { week: 5, name: '好想上班！', owner: 'shiro', realm: 'river', milestone: false },
  { week: 6, name: '尾巴很可爱哦', owner: 'ryo', realm: 'river', milestone: false },
  { week: 7, name: '文明驾驶', owner: 'pair', realm: 'river', milestone: false },
  { week: 8, name: '輪舞', owner: 'boat', realm: 'river', milestone: true },
  { week: 9, name: '讨厌情侣', owner: 'shiro', realm: 'river', milestone: false },
  { week: 10, name: '尾巴并不可爱', owner: 'ryo', realm: 'river', milestone: false },
  { week: 11, name: 'Drift driving', owner: 'pair', realm: 'river', milestone: false },
  { week: 12, name: 'Fly Away!', owner: 'boat', realm: 'river', milestone: true },
  { week: 15, name: '比翼双飞', owner: 'pair', realm: 'river', milestone: false },
  { week: 16, name: '月云', owner: 'boat', realm: 'clouds', milestone: true },
  { week: 17, name: '星屑マジック', owner: 'shiro', realm: 'clouds', milestone: false },
  { week: 18, name: '月云，了', owner: 'ryo', realm: 'clouds', milestone: false },
  { week: 19, name: 'RIDING', owner: 'pair', realm: 'clouds', milestone: false },
  { week: 20, name: '星巡りの観測者', owner: 'boat', realm: 'galaxy', milestone: true },
  { week: 21, name: '击溃吧！', owner: 'ryo', realm: 'galaxy', milestone: false },
  { week: 22, name: '不知道什么东西！', owner: 'shiro', realm: 'galaxy', milestone: false },
  { week: 23, name: 'Binary Idiot', owner: 'pair', realm: 'galaxy', milestone: false },
  // Week 24 has a supplied transformation but no supplied skill title yet.
  { week: 24, name: null, owner: 'boat', realm: 'galaxy', milestone: false },
  { week: 25, name: '变身！', owner: 'boat', realm: 'galaxy', milestone: false },
  { week: 26, name: 'BREAK THE LIMITATION', owner: 'boat', realm: 'galaxy', milestone: true },
]

const LATER_ABILITIES: Record<number, { usage: string }> = {
  5: { usage: '打转的时候让士郎补一桨，船头就好扳回来了。' },
  6: { usage: '了往前划时，尾巴会帮着掌舵。' },
  7: { usage: '划得太快又在转弯，或前面有船时，两人一起下桨就能刹住。' },
  8: { usage: '转圈攒下的劲，等两人划齐了就能一下子使出来。要是先刹了船，这股劲还能留着。' },
  9: { usage: '迎面来船时让士郎划，他会往空处让一让。离得太近，还会慢下来。' },
  10: { usage: '了偶尔会用尾巴拍水加速。点情侣船试试，这回水全往他们那边去了。' },
  11: { usage: '连着两回划齐，就能顺着浪滑一段，转弯也少费些劲。' },
  12: { usage: '划快些，水翼就会把船托出水面。慢下来，又会落回去。' },
  15: { usage: '两人连着三回划齐，就能从别的船头顶飞过去。落地时记得看看下面。' },
  16: { usage: '桨伸进云里，划起来轻了不少。小心，云里的船一样撞得上。' },
  17: { usage: '士郎划出的星光能稳住船头。再点一下冒火的情侣船，还能让他们忘了是谁泼的水。衣服就没办法了。' },
  18: { usage: '了往前划时，尾巴会拖出一点紫色星光，再推船一把。' },
  19: { usage: '两人划齐一回，就能顺着流星滑出去。前面要是有危险，还是先刹船。' },
  20: { usage: '到了银河，船还能划得更快。星星能穿过去，情侣船可不行。' },
  21: { usage: '轻点情侣船，月云了会朝它发射一颗子弹。长按还能泼水或消除记忆。' },
  22: { usage: '轻点情侣船，士郎和月云了轮流发射子弹。长按还能泼水或消除记忆。' },
  23: { usage: '两人一起往前划，灰紫两道光就会汇在一起，推着船冲出去。刹船时看不到这一幕。' },
  24: { usage: '机械臂接过了桨。每一下都更有力了，擦船而过时也得多留点空。' },
  25: { usage: '护甲和推进器都展开了。还是一人一支桨，倒是划得更快了。' },
  26: { usage: '两个人一边一支光桨。划齐了能飞快地穿过银河，划不齐，就在银河里画个大圈。' },
}
export const SKILLS: readonly SkillDefinition[] = PLANNED_SKILLS.map(skill => ({ ...skill, ability: skill.ability ?? LATER_ABILITIES[skill.week] }))
// Save IDs and timing stay stable even though 13 and 14 no longer grant skills.
export const skillAt = (week: number) => SKILLS.find(skill => skill.week === week)
// Week 24 has no supplied title: use a neutral interface label, not an invented skill name.
export const skillTitle = (skill: SkillDefinition) => skill.name ?? '船体进化'

export const SKILL_OWNERS: Record<SkillOwner, string> = { shiro: '宇都木士郎', ryo: '月云了', pair: '共同能力', boat: '船体进化' }
export const skillTone = (owner: SkillOwner) => owner === 'shiro' ? 'silver' : owner === 'ryo' ? 'violet' : 'woven'
/** Derive from the awarded level; never maintain a second unlock list in UI or storage. */
export const acquiredSkills = (level: number) => SKILLS.filter(skill => skill.week <= level && skill.week <= IMPLEMENTED_WEEK && skill.ability)

export interface UpgradeLine { who: 'shiro' | 'ryo'; text: string }
/** Only supplied lines belong here. Keys are stable unlock numbers, independent of the displayed title. */
export const UPGRADE_DIALOGUE: Readonly<Partial<Record<number, readonly UpgradeLine[]>>> = {
  3: [
    { who: 'shiro', text: '你可以起码努力划一下吗？' },
    { who: 'ryo', text: '才不要？明明划船是士郎的工作' },
    { who: 'shiro', text: '你不想回家吗' },
    { who: 'ryo', text: '哦，随便' },
  ],
  4: [
    { who: 'shiro', text: '了く你不觉得很奇怪吗' },
    { who: 'ryo', text: '这难道还需要问？？' },
    { who: 'shiro', text: '……' },
    { who: 'ryo', text: '这条河的一切都简直不能更荒谬！' },
    { who: 'shiro', text: '好想打车回家，就算要花掉我一个月的工资……' },
    { who: 'ryo', text: '说到底为什么无法靠岸啊？？？' },
    { who: 'shiro', text: '同感' },
  ],
  5: [
    { who: 'shiro', text: '我明明只是一个职场新人，为什么要这样对我……' },
  ],
  6: [
    { who: 'ryo', text: '啊！！！！好烦！' },
    { who: 'shiro', text: '同感' },
    { who: 'ryo', text: '啊！！！！！！😡' },
    { who: 'ryo', text: '😡😡😡' },
    { who: 'shiro', text: '好吵' },
  ],
  19: [
    { who: 'ryo', text: 'Riding riding～🎶' },
    { who: 'shiro', text: 'Riding riding……💤' },
  ],
  20: [
    { who: 'ryo', text: '士郎，你会射箭吗？快把天上这个吵到我眼睛的东西打下来？？！？' },
  ],
  21: [{ who: 'ryo', text: '击溃吧！' }],
  22: [{ who: 'shiro', text: '不知道什么东西！' }],
}

/** Space required by successive manoeuvres; interpolation is continuous, not a level-up jump. */
export const SPACE_MILESTONES = [
  { week: 0, scale: 1 }, { week: 1, scale: 1.8 }, { week: 4, scale: 3 },
  { week: 8, scale: 4.5 }, { week: 12, scale: 6 }, { week: 16, scale: 8 },
  { week: 20, scale: 11 }, { week: 26, scale: 15 },
] as const
