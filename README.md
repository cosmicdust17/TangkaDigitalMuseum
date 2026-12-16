# 唐卡数字展馆 · Tangka Digital Museum

[在线展馆](https://cosmicdust17.github.io/TangkaDigitalMuseum/) · [展陈与动线](docs/plan.md) · [验收记录](docs/verification.md) · [发布工作流](https://github.com/cosmicdust17/TangkaDigitalMuseum/actions/workflows/deploy.yml)

在真实三维空间中浏览大都会艺术博物馆的 20 件开放馆藏。展馆独立运行，无需登录、数据库或后端。建筑、纹样、山景和教学道具均为数字展陈设计。点击作品可核对题名、年代、尺寸、材质、馆藏编号和原始来源。

![全馆鸟瞰](docs/screenshots/0.jpg)

## 参观顺序

| 展区 | 可以做什么 |
| --- | --- |
| [01 入口](docs/screenshots/1.jpg) | 从南门看向中央展台，沿金线进入 |
| [02 环线](docs/screenshots/2.jpg) | 切换正俯视，查看中央曲墙、各支路与开口 |
| [05 数字鉴赏](docs/screenshots/5.jpg) | 从[东侧开口](docs/screenshots/approach.jpg)看向两台斜屏，点击打开高清鉴赏 |
| [06 文化资料](docs/screenshots/6.jpg) | 对照馆藏年代与材质，操作织架、绷布、起稿、研色、装裱五座教学台 |
| [03 中央沉浸](docs/screenshots/3.jpg) | 环看层叠顶棚、圆台投影和曲面山景 |
| [04 悬挂陈列](docs/screenshots/4.jpg) | 从三排吊轨之间选取作品，查看[藏品档案](docs/screenshots/8.jpg) |
| [07 静观](docs/screenshots/7.jpg) | 在木质座席与弧形格栅之间观看《胜乐金刚坛城》 |

![中央沉浸区](docs/screenshots/3.jpg)
![悬挂展区](docs/screenshots/4.jpg)
![数字鉴赏区](docs/screenshots/5.jpg)

## 操作

- 左键拖动旋转，滚轮缩放，右键拖动或 WASD 平移。触摸屏可单指旋转、双指缩放和平移。
- 顶栏或平面图选择展区。用「全馆总览」或「初始视角」复位。平面图与馆藏目录均可收起。右上角切换全屏。
- 单击画作或索引聚焦并打开档案。双击画作或点击鉴赏屏进入三维鉴赏器，滚轮放大局部。按 Esc 关闭。
- 五个题材各四件。筛选会定位至首件匹配作品，切换展区恢复全部。工艺台和门内挂饰可点击，属于教学或文创模型。

## 开发

使用 Node.js 20.19+ 或 22，Vue 3、TypeScript、Three.js、OrbitControls、Raycaster、Vite、Playwright。进入仓库根目录执行以下命令。

```powershell
npm ci
npm run dev
```

以终端给出的本机地址为准。构建和模拟 Pages 子路径时使用以下命令。

```powershell
$env:VITE_BASE_PATH='/TangkaDigitalMuseum/'
npm run build
npm run preview -- --port 4276 --strictPort
```

另开终端，在已安装 Edge 的 Windows 机器上执行以下测试。其他平台可安装 Playwright Chromium 并省略频道设置。

```powershell
$env:PLAYWRIGHT_CHANNEL='msedge'
$env:MUSEUM_BASE_URL='http://127.0.0.1:4276/TangkaDigitalMuseum/'
npx playwright test --reporter=list
```

推送 main 后，原 GitHub Actions 工作流根据仓库名称设置 Vite base，构建并上传 dist 到 Pages。实际部署以对应提交的工作流与站点验收为准。

## 数据和使用条件

[逐件来源与授权](ATTRIBUTION.md)和[馆藏证据](public/provenance/met-evidence.json)记录 The Met Open Access 图像与基础数据的 CC0 1.0 依据。中文题名为编辑译名，五类题材属于策展分类。完整画作按原比例呈现，鉴赏墙的局部取样仅用于观察细节。高清图按需加载，未对缺失的专属寓意、配方或制作工时作推断。上述馆藏使用条件不扩展到项目其他内容。

## 目录

| 路径 | 职责 |
| --- | --- |
| public/artworks.json、public/artworks/ | 馆藏元数据、标准图及高清图 |
| src/App.vue、src/components/ | 导航、筛选、档案、工艺体验和独立鉴赏 |
| src/museum/layout.ts、WalkControls.ts | 共享坐标、通道检测、寻路、轨道控制和镜头过渡 |
| src/museum/architecture.ts、paint.ts | 建筑、灯光、材质、程序纹样和投影 |
| src/museum/exhibits.ts、Museum.ts | 陈列、贴图队列、拾取、按需重绘和资源释放 |
| src/museum/crafts.ts、craftLessons.ts、ornaments.ts | 教具、课程与挂饰 |
| tests/、docs/screenshots/ | 自动测试和生产网页截图 |
| PROJECT_PROGRESS_SUMMARY.md | 分阶段修改、已验证事项和剩余问题 |
