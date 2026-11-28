# HarBeat 混音手法接入

融合侧读取 `transitionMethods` 获取接歌比较器的手法 ID。播放状态从 `metric.strategyComparison` 读取，用 `recommended` 找推荐 ID，在 `methods[ID]` 读取名称、`eligible`、评分和理由。以 `winnerId` 和 `fallback` 判断本轮结果。没有获胜方案时 `recommended` 也可能为 `original`。曲目、接点和素材变化后重新评估。 [混音手法清单](../mix-techniques.json)

接歌比较器将分轨、跨风格和实验方案放在同一轮比较。原渐混 `original` 可用于手动切歌后备。常规分轨曲对从 Jetson 读取已批准的方案，设备校验对应母带、报告及分轨指纹，再按本机音频时钟执行。 [接歌比较器](../vendor/realtime-v3/src/mobile/competition/session.ts) · [设备执行](../vendor/realtime-v3/src/mobile/device-execution.ts) · [Jetson 方案校验](../vendor/realtime-v3/src/mobile/jetson-contract.ts)

| 需要识别的功能 | 读取方式和使用条件 |
|---|---|
| 三段 EQ | 读取接歌计划上的 `v30Eq`。它保存 A、B 两侧的低、中、高频曲线。方案 ID `filter` 是分轨旋律滤波，`bass_filter` 还包含贝斯交接。 |
| 盘尾短循环 | 识别 `loop-roll`。它在退出段逐步缩短重复长度，通过人声及段落检查后作为接歌候选。和刹车、倒转回声、混响共用「实验接歌手法」开关。 |
| 鼓桥连续变速 | 识别 `loop-ramp`。它用通过校验的鼓桥素材连接两首歌，B 在交接后按原速播放。 |
| 16 拍预览循环 | Flutter 的 `togglePracticeLoop` 截取本地预览音频的开头，用于练习。 |
| 器乐循环延长 | 读取独立的 `harbeat.loop-extension.v1` 批准记录。长混试验版用 `loopExtension` 控制 4、8 或 16 次重复，按批准的释放点回原曲。 |
| 双来源长混与声部置换 | 读取清单里的 `playbackModes`，按对应的批准格式和命令接入。长混支持 B 接管。长混试验版还开放返回 A、多来源叠层和声部置换。 |

用 `select({trackId})` 选择下一首，`mixSoon()` 寻找附近接点。实验开关用 `experimentalTransitions({enabled})`。播放器由接歌比较器选择短循环 Roll 等效果。通过 `metricPrepare()` 预备后续曲目，继续播放以试听实际交接。Jetson 的逐曲对规划响应使用 `decision.recommended` 和 `decision.methods`，其中列出该服务评估的分轨手法。 [端侧命令入口](../vendor/realtime-v3/src/mobile/metric-engine.ts)

使用 RK3588 播放服务时，可以复用这些 ID、方案验证和音频曲线作为接入依据，具体效果需由板端宿主实现或使用已有的 Web Audio 运行入口。当前清单用于源码发现和映射，执行时继续读取各模式的批准记录和素材。
