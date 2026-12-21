# MusicLens 音乐动物测试

听到一首喜欢的歌，你会发给朋友，还是绕远路再听一遍？

[在线体验](https://musiclens-animal-quiz.saltydrape64.chatgpt.site/) · [English](README.md) · [查看评分逻辑](src/lib/quiz.ts)

<img src="src/animals.png" width="420" alt="16 种音乐动物插画">

## 产品设计

想和朋友比较听歌习惯的人，未必都有 Spotify 账号或导出的播放记录。MusicLens 提供两个入口。

- **公开网页**。回答 12 道情境题，获取动物卡、保存海报或邀请朋友。支持中英文。
- **本地数据分析**。选择「体验模拟数据」，或导入自己的 Spotify 扩展播放记录。按年查看每月听歌时长、歌手排名和新歌手占比。新歌手指在已导入的更早年份榜单中没有出现的歌手。没有往年数据时不计算该比例。

[微信小程序原型](wechat) 使用同一套题目和评分规则。已测试页面逻辑，模拟器、真机和微信转发仍待验证，尚未发布。

## 好友匹配怎么算

每个维度由三道题多数决定。重温或探索、音色或歌词、独享或分享、舒缓或律动，四组选择组合成 16 种动物。结果仅供娱乐。

邀请链接只带动物编号，不带逐题答案。两人有三项偏好相同，偏好相同率就是 75%。网页版同机双人答题时还能逐题比较，按 12 道题计算同选率。

## 本地运行

使用 Node.js 24 和 npm，在仓库根目录执行

```sh
npm ci
npm run dev
```

打开[分析入口](http://127.0.0.1:4173/)或[动物测试](http://127.0.0.1:4173/?quiz)。分享链接与海报二维码指向公开网页。

- 运行 `npm test`、`npm run lint` 和 `npm run build` 检查网页。单独构建测试页使用 `npm run build:animals`。
- 修改题库或画像后执行 `node sync-wechat.cjs`，再运行 `node check-wechat.cjs` 验证全部 4096 种答题组合。
- 微信开发者工具应导入 `wechat` 子目录。当前配置用于开发预览。

## 隐私与开源说明

基础功能无需 API 密钥。请把个人播放历史放在仓库外。本地开发版可选的 AI 问答在配置并使用后会向 OpenAI API 发送问题和听歌摘要，可能产生费用。

项目基于 [My Spotify Data](https://github.com/wekxx/my-spotify-data) 的 Spotify 导入、排行和歌单功能开发，保留[原作者版权及 MIT 许可](LICENSE)。MusicLens 新增双语音乐动物测试、好友匹配与海报、模拟数据、听歌洞察和微信小程序原型。
