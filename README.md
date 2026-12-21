# 衣橱实验室 · Digital Wardrobe

> 自己做自己的模特。

一个面向个人的电子衣橱产品原型。它把个人照片、身体偏好、现实收纳位置、购物订单和穿着记录放在同一条体验里，让用户在购买前先完成虚拟试穿和搭配判断。

## 当前版本

这是一个无需构建工具的静态 MVP。打开 index.html 即可体验，数据默认保存在浏览器 localStorage 中，包含模拟淘宝订单导入流程。

演示路径

1. 在“我的模特”上传照片并补充可选身体数据
2. 在“我的衣橱”查看衣物、购买信息和现实存放位置
3. 在“试穿实验室”选择已有单品并生成搭配参考
4. 在“订单导入”导入模拟订单，再把商品加入衣橱
5. 打开衣物详情，记录穿着次数并查看每次穿着成本

## 主要功能

- 个人模特资料和照片上传
- 衣物、鞋子、包包、帽子和首饰的衣橱管理
- 现实存放位置记录
- 购买日期、价格、品牌和尺码记录
- 模拟虚拟试穿和搭配建议
- 淘宝订单导入的演示连接器
- 商品详情快照和购买记录
- 穿着次数与每次穿着成本
- 响应式桌面和移动端界面

## 本地运行

项目没有第三方依赖。可以直接双击 index.html，也可以使用任意静态文件服务器运行。

\`\`\`bash
python -m http.server 4173
\`\`\`

然后打开 http://localhost:4173。

## 后续技术路线

- 使用 Next.js 和 TypeScript 重构前端
- 使用 Supabase 提供账号、数据库和加密图片存储
- 将淘宝订单导入封装为独立 marketplace adapter
- 通过官方授权接口导入订单和商品信息
- 接入服务端虚拟试穿模型
- 增加推荐反馈、旅行衣橱和衣物生命周期统计

## 隐私原则

- 不在仓库中提交真实照片、订单和身体数据
- 不提交 API 密钥或平台授权令牌
- 正式云端版本支持数据导出、删除和解除平台连接
- 虚拟试穿结果标注为视觉参考，不承诺实际尺码和面料垂坠效果

## 许可证

项目暂采用 MIT License。
## 真实 AI 试穿

在线版本通过 Vercel Function 调用 FASHN Virtual Try-On v1.6。浏览器只会把压缩后的图片传到同源 API，FASHN 密钥保存在 Vercel 环境变量中，不会写入前端代码。

部署前在 Vercel 项目中添加：

`FASHN_API_KEY`

当前页面要求上传一张正面全身照和一张衣物图片，然后点击“生成试穿与搭配建议”。结果会在试穿面板中显示。生成图片属于视觉参考，实际尺码和面料垂坠仍需以实物为准。

## Vercel 部署

1. 在 Vercel 选择 New Project
2. 导入 `gugu-jin/digital--wardrobe`
3. 保持根目录和默认静态配置
4. 在 Environment Variables 中添加 `FASHN_API_KEY`
5. 点击 Deploy

之后每次推送到 `main` 都会自动生成新的生产部署。

## Self-hosted try-on

The project can run FASHN VTON 1.5 on a separate NVIDIA GPU service. See [SELF_HOSTING.md](SELF_HOSTING.md) and [selfhost/README.md](selfhost/README.md) for the deployment path.

## Native mobile app

The native prototype lives in [mobile](mobile). Its six-screen design source of truth is [docs/mobile-design-spec.md](docs/mobile-design-spec.md). The current project uses Expo and React Native.
