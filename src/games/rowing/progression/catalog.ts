export type SkillOwner = 'shiro' | 'ryo' | 'pair' | 'boat' | 'ending'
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
  60, 95, 130, 165, 203, 241, 279, 317, 358, 399, 440, 481, 495,
  509, 523, 565, 607, 649, 692, 735, 778, 821, 864, 885, 906, 948,
] as const
export const practiceAt = (level: number) => PRACTICE_MILESTONES[level - 1] ?? 0
export const MAX_PRACTICE_SECONDS = PRACTICE_MILESTONES[PRACTICE_MILESTONES.length - 1]

const PLANNED_SKILLS: readonly SkillDefinition[] = [
  { week: 1, name: '大概是一个可靠的人', owner: 'shiro', realm: 'river', milestone: false,
    ability: { usage: '为了补上月云了偷懒的工作，士郎这一桨划得远了些。' } },
  { week: 2, name: '勉强划一下', owner: 'ryo', realm: 'river', milestone: false,
    ability: { usage: '月云了勉强往前划的时候，船会走得更稳，虽然反着划的时候就另说了。' } },
  { week: 3, name: '谁要和你配合啊？', owner: 'pair', realm: 'river', milestone: false,
    ability: { usage: '同时按住两个人，或紧接着点另一个，两桨都会往前。' } },
  { week: 4, name: '好想回家！', owner: 'boat', realm: 'river', milestone: true,
    ability: { usage: '两人如果动作整齐，船就会一桨比一桨快' } },
  { week: 5, name: '好想上班！', owner: 'shiro', realm: 'river', milestone: false },
  { week: 6, name: '尾巴很可爱哦', owner: 'ryo', realm: 'river', milestone: false },
  { week: 7, name: '文明驾驶', owner: 'pair', realm: 'river', milestone: false },
  { week: 10, name: '尾巴并不可爱', owner: 'ryo', realm: 'river', milestone: false },
  { week: 11, name: 'Drift driving', owner: 'pair', realm: 'river', milestone: false },
  { week: 12, name: 'Fly Away!', owner: 'boat', realm: 'river', milestone: true },
  { week: 16, name: '月云', owner: 'boat', realm: 'clouds', milestone: true },
  { week: 18, name: '月云，了', owner: 'ryo', realm: 'clouds', milestone: false },
  { week: 19, name: 'RIDING', owner: 'pair', realm: 'clouds', milestone: false },
  { week: 20, name: '星巡りの観測者', owner: 'boat', realm: 'galaxy', milestone: true },
  { week: 21, name: '击溃吧！', owner: 'ryo', realm: 'galaxy', milestone: false },
  { week: 22, name: '不知道什么东西！', owner: 'shiro', realm: 'galaxy', milestone: false },
  { week: 23, name: 'Binary Idiot', owner: 'pair', realm: 'galaxy', milestone: false },
  { week: 25, name: '变身！', owner: 'boat', realm: 'galaxy', milestone: false },
  { week: 26, name: 'BREAK THE LIMITATION', owner: 'ending', realm: 'galaxy', milestone: true },
]

const LATER_ABILITIES: Record<number, { usage: string }> = {
  5: { usage: '月云了捣乱的时候让士郎补一桨，船头就好扳回来了。' },
  6: { usage: '了往前划时，尾巴会帮着掌舵。' },
  7: { usage: '划得太快又在转弯，或前面有船时，两人一起下桨就能刹住。' },
  10: { usage: '了偶尔会用尾巴拍水加速。点情侣船试试，这回水全往他们那边去了。' },
  11: { usage: '连着两次划整齐，就能获得buff' },
  12: { usage: '学会了滑翔' },
  16: { usage: '桨伸进云里，船真的会飞了。' },
  18: { usage: '了往前划时，尾巴会拖出一点紫色星光，再推船一把。' },
  19: { usage: '两人划齐一回，就能顺着流星滑出去。前面要是有危险，还是先刹船。' },
  20: { usage: '到了银河，船还能划得更快。星星能穿过去，情侣船可不行。' },
  21: { usage: '轻点情侣船，月云了会朝它发射一颗子弹。' },
  22: { usage: '糟糕，月云了乱攻击情侣。为了避免麻烦，现在宇都木士郎学会了消除情侣被攻击的记忆' },
  23: { usage: '好甜蜜？' },
  25: { usage: '机械臂接过了桨，护甲和推进器随之展开。' },
  26: { usage: '到达永不完结的彼岸。' },
}
export const SKILLS: readonly SkillDefinition[] = PLANNED_SKILLS.map(skill => ({ ...skill, ability: skill.ability ?? LATER_ABILITIES[skill.week] }))
// Keep the original IDs for imported saves. 24 now leads into the transformation without its own notice.
export const skillAt = (week: number) => SKILLS.find(skill => skill.week === week)
export const skillTitle = (skill: SkillDefinition) => skill.name ?? '船体进化'

export const SKILL_OWNERS: Record<SkillOwner, string> = { shiro: '宇都木士郎', ryo: '月云了', pair: '共同能力', boat: '船体进化', ending: '结局成就' }
export const skillTone = (owner: SkillOwner) => owner === 'shiro' ? 'silver' : owner === 'ryo' ? 'violet' : 'woven'
/** Derive from the awarded level; never maintain a second unlock list in UI or storage. */
export const acquiredSkills = (level: number) => SKILLS.filter(skill => skill.week <= level && skill.week <= IMPLEMENTED_WEEK && skill.ability)

export interface UpgradeLine { who: 'shiro' | 'ryo'; text: string }
export const BRAKE_LINES: readonly UpgradeLine[] = [
  { who: 'shiro', text: '啊抱歉！' },
  { who: 'shiro', text: '咦，真的停下了？' },
]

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
  10: [
    { who: 'ryo', text: '这群情侣好麻烦，什么时候可以让他们离我们远点啊？？' },
    { who: 'shiro', text: '了くん，文明驾驶哦' },
    { who: 'ryo', text: '要你管！' },
    { who: 'shiro', text: '诶' },
    { who: 'ryo', text: '付出代价吧！' },
  ],
  11: [
    { who: 'ryo', text: 'Drift driving⚡' },
    { who: 'shiro', text: 'Drift driving⚡⚡⚡' },
  ],
  12: [
    { who: 'ryo', text: '这艘船好慢啊，它就不能飞吗？天知道什么时候能离开这里？' },
    { who: 'shiro', text: '天也不知道' },
    { who: 'ryo', text: '你就不能会飞吗？？回答我？现在学会飞我给你涨工资？？' },
    { who: 'shiro', text: '哇～我也想学' },
  ],
  16: [
    { who: 'ryo', text: '……？？？' },
    { who: 'shiro', text: '真的诶，了くん好厉害' },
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
  { week: 20, scale: 11 }, { week: 26, scale: 15 },
] as const
