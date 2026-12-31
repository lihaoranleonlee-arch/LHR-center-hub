import { useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUpRight, ArrowUp, ArrowDown, ChevronDown, Pause, Play } from 'lucide-react';
import './home.css';
import { mountArchive } from './archiveMotion.js';
import './design.css';
import SiteHeader, { DESIGN_NAV_INDEX, publicAsset } from './SiteHeader.jsx';
import { dCursor } from './dCursor.js';

const designProjects = [
  {
    number: '01',
    slug: 'c-pipe',
    title: 'MM S.p.A. · C-Pipe 水壶',
    category: '产品设计',
    purpose: 'C-Pipe 旨在减少一次性塑料水瓶带来的污染，并在设计中考虑欧盟限塑要求。',
    solution: '将管状瓶身弯成字母 C，形成可移动的开口，便于手持，也可以挂在背包或其他设备上。',
    english: 'C-Pipe is designed to reduce waste from single-use plastic water bottles. A movable opening in the C-shaped body makes it easy to carry or attach to a bag or other equipment.',
    cover: { file: 'cover.jpg', alt: 'C-Pipe 水壶主视觉：透明的 C 形瓶身、材料与配色方案' },
    gallery: [
      { file: 'board-01.jpg', alt: 'C-Pipe 水壶的手绘草图和四种配色' },
      { file: 'board-02.jpg', alt: 'C-Pipe 水壶的手持、挂包和饮用场景' },
    ],
  },
  {
    number: '02',
    slug: 'nubomed',
    title: '诺博医疗 · 麻醉药品贴标机',
    category: '工业设计',
    purpose: '为诺博医疗设计面向医用麻醉药品的贴标机，填补药品贴标设备的市场空白。',
    solution: '我负责机器主体外观和外置监控摄像头支架的设计，将硬件结构与医护人员的操作流程结合起来。',
    english: 'Designed for NuboMed, this machine addresses a gap in labeling equipment for anesthetic drugs. My work covered the machine enclosure and the external camera mount, taking hardware constraints and operator workflows into account.',
    cover: { file: 'cover.jpg', alt: '诺博医疗麻醉药品贴标机主视觉' },
    gallery: [
      { file: 'board-01.jpg', alt: '贴标机主体与摄像头支架的手绘草图和造型效果' },
      { file: 'board-02.jpg', alt: '贴标机的多角度外观、操作面板和医护人员使用场景' },
    ],
  },
  {
    number: '03',
    slug: 'eyespro',
    title: '孩视宝 · “路灯”护眼灯',
    category: '工业设计',
    purpose: '迭代面向儿童和青少年的“路灯”系列，为阅读和学习提供适合长时间使用的照明。',
    solution: '以双光源台灯作为系列的差异化方向。我重新设计了产品的安装方式，以降低包装和生产成本。',
    english: 'The Street Light series is an updated task lighting range for children and teenagers. The project explored dual light sources for reading and studying. I redesigned how the lamp is assembled to reduce packaging and production costs.',
    cover: { file: 'cover.jpg', alt: '孩视宝“路灯”系列主视觉，展示四种灯具造型' },
    gallery: [
      { file: 'board-01.jpg', alt: '双光源台灯的手绘草图及正面和侧面效果' },
      { file: 'board-02.jpg', alt: '灯具在书桌和会议桌上的使用场景，以及灯臂与底座细节' },
    ],
  },
  {
    number: '04',
    slug: 'rotaliana-oo',
    title: 'Rotaliana · O&O 壁挂灯',
    category: '工业设计',
    purpose: '为意大利灯具品牌 Rotaliana 探索现代卧室的辅助照明，让壁挂灯能搭配不同风格和色调的空间。',
    solution: '采用双端可折叠支架和可旋转的圆形主柱，方便调整灯头角度。底座材质可根据室内风格定制。',
    english: 'O&O is a wall lamp designed for Rotaliana as a secondary light source for modern bedrooms. Its folding support and rotating column let users adjust the light angle, while the base material can be customized to suit the room.',
    cover: { file: 'cover.jpg', alt: 'Rotaliana O&O 壁挂灯主视觉，展示环形灯头、折叠支架和大理石纹底座' },
    gallery: [
      { file: 'board-01.jpg', alt: 'O&O 的设计草图、结构拆解、折叠角度和底座材质方案' },
      { file: 'board-02.jpg', alt: 'O&O 壁挂灯在三种室内环境中的安装和照明效果' },
    ],
  },
  {
    number: '05',
    slug: 'clipy',
    title: 'Clipy',
    category: '产品设计',
    recognition: '2022 年 NABA 设计奖提名',
    purpose: '从回形针沿几个节点弯折就能改变形状的特点出发，设计一款能适应不同照明场景的灯。',
    solution: '灯体可沿关节调整形态，旋转开关提供两档亮度。系列包含台灯和落地灯等形态，适用于卧室、客厅等空间。',
    english: 'Inspired by the way a paper clip bends, Clipy changes shape at its joints to suit different settings. A rotary switch selects between two brightness levels. The series includes table and floor lamps for spaces such as bedrooms and living rooms.',
    cover: { file: 'cover.jpg', alt: 'Clipy 灯具系列主视觉与 2022 年 NABA 设计奖提名标识' },
    gallery: [
      { file: 'board-01.jpg', alt: 'Clipy 的回形针灵感、灯体关节结构和设计草图' },
      { file: 'board-02.jpg', alt: 'Clipy 灯具的旋转开关、台灯和落地灯，以及卧室与客厅使用场景' },
    ],
  },
  {
    number: '06',
    slug: 'go-post',
    title: 'GO POST',
    category: 'UX 产品设计',
    purpose: '疫情后，都市青年与公共空间的互动减少。GO POST 希望用增强现实（AR）鼓励他们走出家门，重新探索熟悉的城市。',
    solution: '用户可以在地图上发现附近的内容，用 AR 相机在实地发布感受，并通过个性化虚拟形象、评论或聊天室与他人交流。',
    english: 'GO POST is an AR app concept for young city dwellers. It helps them rediscover public spaces by exploring nearby posts, sharing moments on location, and connecting through avatars, comments, and chat rooms.',
    cover: { file: '01.jpg', alt: 'GO POST 首图：应用标志、Go Another World 标语和手机主屏示意' },
    chapters: [
      {
        title: '设计背景与交互流程',
        images: [
          { file: '02.jpg', label: '02 / 问题与概念', alt: '项目背景、设计问题和 GO POST 的产品概念' },
          { file: '03.jpg', label: '03 / 交互流程', alt: '从探索和发布到互动的用户流程图' },
        ],
      },
      {
        title: '核心功能与界面',
        images: [
          { file: '04.jpg', label: '04 / 推荐与筛选', alt: '地图推荐、内容标签和筛选方式', wide: true },
          { file: '05.jpg', label: '05 / 探索', alt: '地图探索和附近内容的界面' },
          { file: '06.jpg', label: '06 / 发布', alt: '用相机发布内容和选择虚拟形象的界面' },
          { file: '07.jpg', label: '07 / 互动', alt: 'AR 内容的评论、点赞等互动方式' },
          { file: '08.jpg', label: '08 / 聊天室', alt: '将帖子升级为聊天室并展开交流的界面' },
        ],
      },
    ],
  },
  {
    number: '07',
    slug: 'desktop-gardening',
    title: 'D-Gardening | 桌面热植花园',
    category: 'AI产品设计 · 独立产品实践',
    version: 'V2.0 Public Beta · 持续迭代',
    purpose: '让喜欢热带植物的人在工作间隙也能养一座花园。打开时看得见变化，忙起来暂时离开，也能保留此前的养成进度。',
    solution: '从空花园和 50 枚植物币开始，让用户自己选第一盆植物。点击植株就能浇水、查看下一阶段。长期未照料时植物进入休眠，回来后可免费唤醒。',
    role: '我负责产品定义、植物像素素材制作、交互与美术方向，借助 AI 实现原型和测试脚本，逐版验收实机效果并管理 GitHub 发行。',
    cover: gardenImage('01-sun', 'D-Gardening V2.0 晴天窗景与阶梯花架'),
    legacy: {
      purpose: '一款面向 Windows 和 macOS 的像素风桌面植物养成应用。',
      solution: '挑选喜欢的热带观叶植物，通过浇水和施肥养护，用花架、吊杆和地面摆位布置桌面花园。紧凑的悬浮窗口支持拖动和置顶，也可以收起养护面板，仅保留植物展示。',
      update: '修复 Windows 安装程序的问题，新增在线时长显示与植物自动成长，并加入帝王、维塔领带、幽灵飞机、荧光、大王和乌头杂六个品种。',
      imageDimensions: { width: 1080, height: 1440 },
      imageWidths: [540, 1080],
      cover: { file: '01.png', alt: '桌面热植花园首图，像素风热带植物摆放在木质花架上' },
      chapters: [
        {
          title: '应用界面与养护功能',
          features: [
            { title: '植物养成', description: '植物最高可成长至 Lv.100，并随等级更换生长图。叶片会轻微摆动，浇水后会出现水珠和花盆变色效果。' },
            { title: '在线成长', description: 'V1.5 新增实时时钟和本次养护时长。应用运行且电脑处于唤醒状态时，每在线 2 分钟，健康且未满级的植物各获得 1.5 点成长值。' },
            { title: '品种收集', description: '花烛、蔓绿绒和秋海棠三组共 15 个品种。升级和每日签到可获得植物币，用于兑换更多植物。新品种将陆续更新。' },
            { title: '自定义摆放', description: '支持一至三层花架、两种木材外观，以及地面和吊盆展示。可调整每盆植物的位置，最多同时展示 20 盆。' },
          ],
          images: [
            { file: '02.png', label: '02 / 应用界面', alt: '悬浮花园和可折叠的植物养护面板' },
            { file: '03.png', label: '03 / 在线成长', alt: '在线养护计时和植物成长值规则' },
            { file: '04.png', label: '04 / 植物养成', alt: '不同等级的生长图与浇水施肥规则' },
            { file: '05.png', label: '05 / 新版植物图鉴', alt: 'V1.5 新增的六种热带观叶植物' },
            { file: '06.png', label: '06 / 花架与摆放', alt: '多层花架、木材外观和植物摆放示例' },
          ],
        },
        {
          title: '安装指南',
          layout: 'installation',
          images: [
            {
              file: '07-windows-install.png',
              dimensions: { width: 1440, height: 896 },
              widths: [720, 1440],
              alt: 'Windows 安装指南：从 GitHub 发布页下载 V1.5 安装包，关闭正在运行的旧版后双击安装，再通过桌面花盆图标启动。也可解压免安装 ZIP 后运行 DesktopGardening.exe。',
            },
            {
              file: '08-macos-install.png',
              dimensions: { width: 1440, height: 896 },
              widths: [720, 1440],
              alt: 'macOS 安装指南：适用于 macOS 13 或更新版本，支持 Apple 芯片和 Intel。从 GitHub 发布页下载 V1.5 ZIP 并解压，将应用拖入「应用程序」，随后双击打开或用 Spotlight 搜索启动。',
            },
          ],
        },
      ],
    },
  },
  {
    number: '08',
    slug: dCursor.id,
    title: 'D-Cursor｜植物动态光标',
    category: '桌面交互设计 · AI 辅助开发 · 独立产品实践',
    Case: CursorCase,
    imageDimensions: { width: 1080, height: 1440 },
    imageWidths: [],
    gallery: [
      { file: 'atlas.png', alt: '绿水晶的 16 种光标形态，涵盖指向、选择、等待、调整窗口、旋转和缩放' },
      { file: 'fold.png', alt: '向下拖动时，叶片翻卷露出浅色叶背，叶尖始终对准点击位置' },
      { file: 'waiting.png', alt: '后台运行时叶子缓缓飘落，系统忙碌时叶片绕圈旋转' },
    ],
  },
];

const designImageWidths = [720, 1200, 1920];
const designImageSizes = {
  cover: '(max-width: 850px) calc(100vw - 44px), min(40vw, 740px)',
  wide: '(max-width: 850px) calc(100vw - 44px), min(73vw, 1260px)',
  gallery: '(max-width: 560px) calc(100vw - 44px), (max-width: 850px) calc(50vw - 29px), min(36vw, 620px)',
  portraitCover: '(max-width: 560px) min(100vw - 44px, 250px), (max-width: 850px) min(35vw, 230px), min(23vw, 280px)',
  portraitGallery: '(max-width: 850px) min(42vw - 18px, 180px), min(17.6vw - 8px, 230px)',
};

function DesignImage({ project, image, cover = false, eager = false }) {
  const path = `design/${project.slug}/${image.file}`;
  const url = publicAsset(path);
  const stem = path.slice(0, path.lastIndexOf('.'));
  const webpSources = (image.widths ?? project.imageWidths ?? designImageWidths)
    .map(width => `${publicAsset(`${stem}-${width}.webp`)} ${width}w`).join(', ');
  const { width, height } = image.dimensions ?? project.imageDimensions ?? { width: 1920, height: 1080 };
  const sizes = width < height
    ? designImageSizes[cover ? 'portraitCover' : 'portraitGallery']
    : designImageSizes[cover ? 'cover' : image.wide ? 'wide' : 'gallery'];
  return (
    <a className={cover ? "design-image main-cover" : "design-image"} href={url} target="_blank" rel="noopener"
      aria-label={`在新标签页查看：${image.alt}`}>
      <picture>
        {webpSources && <source type="image/webp" srcSet={webpSources} sizes={eager ? sizes : `auto, ${sizes}`} />}
        <img src={url} alt={image.alt} width={width} height={height}
          loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" />
      </picture>
      {cover && <canvas className="rim" aria-hidden="true" />}
      {image.label && <span className="design-image-label" aria-hidden="true">{image.label}</span>}
      <span className="design-image-open" aria-hidden="true"><ArrowUpRight size={15} /></span>
    </a>
  );
}

function DesignProject({ project, eager }) {
  if (project.Case) return <project.Case project={project} />;
  const cover = <DesignImage project={project} image={project.cover} cover eager={eager} />;
  const titleId = `${project.slug}-title`;
  return (
    <article id={project.slug} tabIndex={-1} aria-labelledby={titleId}
      className={project.imageDimensions ? 'design-project design-project--portrait' : 'design-project'}>
      <div className="design-project-main">
        {project.imageDimensions ? <div className="design-portrait-cover">{cover}</div> : cover}
        <div className="design-project-copy">
          <header className="design-copy-head">
            <p className="design-project-label">{project.number} / {project.category}</p>
            <h2 id={titleId}>{project.title}</h2>
            {project.recognition && <p className="design-project-recognition">{project.recognition}</p>}
            {project.version && <p className="design-project-version">{project.version}</p>}
          </header>
          <dl className="design-project-notes">
            <div><dt>设计目标</dt><dd>{project.purpose}</dd></div>
            <div><dt>设计方案</dt><dd>{project.solution}</dd></div>
            {project.role && <div><dt>个人职责</dt><dd>{project.role}</dd></div>}
          </dl>
          {project.english && <p className="design-english" lang="en">{project.english}</p>}
          {project.update && (
            <dl className="design-project-notes">
              <div><dt>V1.5 更新</dt><dd>{project.update}</dd></div>
            </dl>
          )}
        </div>
      </div>
      {project.legacy && <GardenCase project={project} />}
      {project.gallery && (
        <div className="design-gallery" aria-label={`${project.title}设计展板`}>
          {project.gallery.map(image => <DesignImage key={image.file} project={project} image={image} />)}
        </div>
      )}
      {project.chapters && <Chapters project={project} />}
    </article>
  );
}

function Chapters({ project }) {
  return <>
      {project.chapters?.map(chapter => (
        <section className={chapter.layout === 'installation' ? 'design-chapter design-chapter--installation' : 'design-chapter'} key={chapter.title}>
          <h3>{chapter.title}</h3>
          {chapter.features && (
            <dl className="design-project-features">
              {chapter.features.map(feature => (
                <div key={feature.title}><dt>{feature.title}</dt><dd>{feature.description}</dd></div>
              ))}
            </dl>
          )}
          <ul className="design-gallery" role="list">
            {chapter.images.map(image => (
              <li className={image.wide ? 'design-gallery-wide' : undefined} key={image.file}>
                <DesignImage project={project} image={image} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>;
}

function gardenImage(name, alt) {
  return { file: 'v2-' + name + '.png', alt, widths: [720, 1440], dimensions: { width: 1440, height: 900 } };
}

function GardenCase({ project }) {
  const history = { ...project.legacy, slug: project.slug };
  const repo = 'https://github.com/lihaoranleonlee-arch/D-Gardening';
  const flow = [
    ['产品定义', '把第一次体验拆成选一盆、浇一次水、看见成长三个动作。把养护入口放在植物本身。'],
    ['AI 协同开发', '我提供分阶段像素图和摆放约束，让 AI 编写交互原型。用花盆底部和吊钩作为锚点，逐张核对换图位置。'],
    ['用户体验迭代', '布置时下层空间有限。与其缩小成熟植株，我选择标出可用位置，让长高的植物移到合适的承载面。'],
    ['质量验收', '用隔离存档模拟双开、写入异常和覆盖升级。对照重启前后的等级、余额和成长值，检查进度是否保留。'],
    ['产品发布', '将开发工程与发行仓库分开。发布 Windows 便携包和双语指南，匿名回下载并核对 SHA-256。'],
    ['用户运营 · 后续计划', '通过 GitHub Issues 收集首次启动、养护和布置中的问题。按数据风险和复现条件排序，优先处理影响存档与启动的问题。'],
  ];
  return <div className="garden-case">
    <div className="github-project-actions">
      <a href={repo}>GitHub 项目 ↗</a>
      <a className="github-project-release" href={repo + '/releases/download/v2.0.0-beta.1/D-Gardening-v2.0.0-beta.1-Windows.zip'}>下载 Windows ZIP ↗</a>
    </div>
    <p>V2.0 Public Beta 主要支持 Windows 10 x64。Windows 11 尚未专项验证，V2.0 暂无 macOS 发行包。便携版未签名，请完整解压后运行。</p>
    <section className="design-chapter">
      <h3>V2.0 更新 / 从桌面一角到窗边花园</h3>
      <div className="garden-compare">
        <figure><DesignImage project={history} image={history.chapters[0].images[0]} /><figcaption>V1.5 · 悬浮窗口与养护面板</figcaption></figure>
        <figure><DesignImage project={project} image={gardenImage('06-journal', 'V2.0 植物与右侧养护手账')} /><figcaption>V2.0 · 在同一座花园里观察、布置和养护</figcaption></figure>
      </div>
      <p>V1.5 把植物留在桌面一角。到了 V2.0，我希望打开手账时仍能看清正在照料的那一盆。花园沿用同一套空间坐标，手账独立浮在右侧。植物换位、长高时，花盆和投影也跟着移动。</p>
    </section>
    <section className="design-chapter">
      <h3>V2.0 核心体验</h3>
      <div className="garden-grid">
        {[
          ['08-gallery', '养成与收藏', '浇水或施肥前能看到本次收益。图鉴收录三组 15 个品种、91 张阶段图，成熟预览与实际拥有等级分开展示。'],
          ['09-placement', '按空间布置', '选中植物后点加号或拖动换位。花架、地面和吊钩各有承载条件，叶片可以自然交叠。'],
          ['02-night', '天气与灯光', '窗外可切换晴、阴、雨、雪。黄昏与入夜后，室内灯光改变附近叶片的受光和投影。'],
          ['11-quiet', '安静观赏', '收起操作界面，让花园留在屏幕上。按 Esc 就能回到养护操作，无需切换窗口。'],
        ].map(([file,title,copy]) => <figure key={file}><DesignImage project={project} image={gardenImage(file,title)} /><figcaption><strong>{title}</strong>{copy}</figcaption></figure>)}
      </div>
    </section>
    <section className="design-chapter">
      <h3>AI 辅助产品开发流程</h3>
      <ol className="garden-flow">{flow.map(([title,copy],i)=><li key={title}><span>0{i+1}</span><strong>{title}</strong>{copy}</li>)}</ol>
    </section>
    <section className="design-chapter garden-brand">
      <img src={publicAsset('design/desktop-gardening/dlab.svg')} alt="DLAB" width="54" height="54" />
      <div><h3>DESKTOP LAB / 桌面造物所</h3>
      <p>DL-G01 是系列首款产品。我把生长阶段图、花盆锚点、环境投影和界面规范整理成可复用的设计规则。后续计划用这套规则探索桌面多肉与开花植物，两个方向尚在规划中。</p></div>
    </section>
    <details className="design-project--portrait garden-archive">
      <summary>历史版本 / Desktop Gardening V1.5 · 查看原版设计与安装记录</summary>
      <div className="design-project-main">
        <div className="design-portrait-cover"><DesignImage project={history} image={history.cover} /></div>
        <dl className="design-project-notes">{[['设计目标',history.purpose],['设计方案',history.solution],['V1.5 更新',history.update]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>
      <Chapters project={history} />
    </details>
  </div>;
}

function CursorCase({ project }) {
  const assets = publicAsset(`design/${project.slug}/`);
  const solutions = [
    ['自然形态重构', '我把叶尖设为点击点，让叶身和叶缘随动作变化。即使叶片翻卷，用户依然可以用叶尖瞄准目标。调整窗口大小时，成对的叶尖分别朝向可拖动的方向，保留了双向箭头的方向提示。'],
    ['实时动态反馈', '移动时，叶身跟随鼠标动作弯曲，停止时逐渐回弹。拖动时，叶缘向内翻卷，露出颜色较浅的叶背。我调整了形变幅度和回弹节奏，让用户在看清动作变化的同时，也能持续辨认叶尖的位置。'],
    ['个性化交互配置', '用户可以在独立的设置工作台中预览移动、点击和滚轮反馈，调整光标尺寸与动画强度，保存个人预设。确认效果后再应用到系统，也可以随时恢复原有指针。'],
    ['系列化产品设计', '我将点击位置、状态切换和动效规则与具体植物的视觉特征分开设计。后续开发新品种时，可以沿用已有的交互逻辑和设置工作台，针对不同叶形、叶脉和叶背重新调整图案与形变效果。'],
  ];
  return (
    <article id={project.slug} className="design-project cursor-case" tabIndex={-1} aria-labelledby="cursor-title">
      <div className="design-project-main cursor-intro">
        <header className="design-copy-head design-project-copy">
          <p className="design-project-label">{project.number} / {project.category}</p>
          <h2 id="cursor-title">{project.title}</h2>
          <p className="design-project-version">Green Crystal · {dCursor.version} · Windows 10 / 11</p>
          <p className="cursor-motto">让自然生长于每一次交互。</p>
        </header>
        <video controls playsInline preload="none" width="1080" height="1440"
          poster={assets + 'preview.webp'} src={assets + 'demo.mp4'}
          aria-label="绿水晶操作演示，展示拖动、缩放、选择文字、链接高亮和等待动画，时长 18 秒">
          <a href={assets + 'demo.mp4'}>查看 D-Cursor 操作演示</a>
        </video>
        <div className="cursor-overview">
          <section>
            <h3>项目介绍 <span lang="en">Overview</span></h3>
            <p>D-Cursor 是桌面造物所（DESKTOP LAB）推出的植物主题动态光标系列。首款产品「绿水晶」以绿水晶花烛（<i lang="la">Anthurium crystallinum</i>）为原型，用像素图形和实时动效重新设计了 16 种光标形态。</p>
            <p>移动鼠标时，叶片随动作轻轻弯曲，停下后自然回弹。悬停在链接上时，银白色叶脉亮起。系统忙碌时，几片小叶子围成一圈旋转。</p>
          </section>
          <section>
            <h3>设计目标 <span lang="en">Product Objective</span></h3>
            <p>调研桌面个性化产品时，我发现不少光标保留了系统箭头的轮廓，再在旁边加上卡通形象。我想尝试让叶片本身承担指针的功能。</p>
            <p>叶片弯曲时，用户如何准确判断点击位置？换掉熟悉的箭头和圆环后，用户如何一眼识别当前的操作状态？</p>
          </section>
        </div>
      </div>
      <section className="design-chapter cursor-solution">
        <h3>产品方案 <span lang="en">Product Solution</span></h3>
        <div className="design-gallery">
          {project.gallery.map(image => <DesignImage key={image.file} project={project} image={image} />)}
        </div>
        <ol className="cursor-rules">
          {solutions.map(([title, text], i) => (
            <li key={title}>
              <h4><span aria-hidden="true">0{i + 1}</span>{title}</h4>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>
      <div className="cursor-process">
        <section>
          <h3>个人职责 <span lang="en">My Role</span></h3>
          <p>作为独立产品负责人，我主导了从产品构思到正式发布的完整流程。</p>
          <ul>
            <li>用户需求分析与竞品调研</li>
            <li>产品功能定义与交互逻辑设计</li>
            <li>像素视觉设计与动态效果优化</li>
            <li>AI 辅助开发与版本迭代管理</li>
            <li>Windows 系统兼容性测试与产品验收</li>
            <li>品牌建设、产品发行与商业化探索</li>
          </ul>
        </section>
        <section>
          <h3>AI 辅助开发 <span lang="en">AI-Assisted Development</span></h3>
          <p>我将交互设计拆解为可逐项验证的开发任务，使用 Codex 辅助编程，再根据实际操作效果调整需求和验收标准。</p>
          <p>以叶片翻卷为例，我分别检查了叶尖与点击位置是否一致、翻卷时能否看到叶背，以及松开鼠标后叶片能否平顺回弹。进入系统集成阶段后，验证重点转向指针恢复、登录启动以及 Windows 10 与 Windows 11 的兼容性。</p>
        </section>
      </div>
      <section className="cursor-launch">
        <div>
          <h3>产品发行 <span lang="en">Product Launch</span></h3>
          <p>2026 年 12 月，D-Cursor 首款产品「绿水晶」正式发布，提供 Windows 10 和 Windows 11 对应版本。产品最初通过 GitHub 发行，现通过小红书推广和销售。</p>
        </div>
        <div className="github-project-actions">
          <a className="github-project-release" href={dCursor.action.href} target="_blank" rel="noopener noreferrer"
            aria-label={dCursor.action.ariaLabel}>{dCursor.action.label} <ArrowUpRight size={14} aria-hidden="true" /></a>
        </div>
      </section>
    </article>
  );
}

// Keep the canonical titles and URLs in designProjects. Short labels fit the narrow rail.
const indexTitles = {
  'c-pipe': 'C-Pipe 水壶',
  nubomed: '诺博医疗贴标机',
  eyespro: '孩视宝护眼灯',
  'rotaliana-oo': 'O&O 壁挂灯',
  clipy: 'Clipy',
  'go-post': 'GO POST',
  'desktop-gardening': 'D-Gardening',
  'd-cursor': 'D-Cursor',
};

function previewImage(project) {
  const name = project.cover ? project.cover.file.replace(/\.[^.]+$/, '-720.webp') : 'preview.webp';
  return publicAsset('design/' + project.slug + '/' + name);
}

function ProjectIndex({ active }) {
  const [expanded, setExpanded] = useState(false);
  const nav = useRef(null);
  const trigger = useRef(null);
  const current = designProjects[active];
  const count = String(designProjects.length).padStart(2, '0');

  useLayoutEffect(() => {
    if (!expanded) return;
    const outside = event => {
      if (!nav.current.contains(event.target)) setExpanded(false);
    };
    const escape = event => {
      if (event.key !== 'Escape') return;
      setExpanded(false);
      trigger.current.focus({ preventScroll: true });
    };
    const close = () => setExpanded(false);
    const media = matchMedia('(max-width: 960px), (max-height: 540px)');
    const fit = () => {
      const bounds = nav.current.getBoundingClientRect();
      nav.current.style.setProperty('--available', Math.max(88, innerHeight - bounds.bottom - 12) + 'px');
    };
    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('scroll', fit, { passive: true });
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    media.addEventListener('change', close);
    const selected = nav.current.querySelector('[aria-current]');
    const list = selected?.closest('ol');
    if (list) list.scrollTop = Math.max(0, selected.offsetTop - (list.clientHeight - selected.offsetHeight) / 2);
    selected?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener('resize', fit);
      window.removeEventListener('scroll', fit);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
      media.removeEventListener('change', close);
    };
  }, [expanded]);

  function step(delta, Icon) {
    const target = designProjects[active + delta];
    const label = delta > 0 ? '下一个项目' : '上一个项目';
    return target ? (
      <a className="index-step" aria-label={label + '，' + target.title}
        href={'#' + target.slug} onClick={() => setExpanded(false)}><Icon /></a>
    ) : <button className="index-step" disabled aria-label={label}><Icon /></button>;
  }

  return (
    <nav id="project-index" ref={nav} aria-label="设计作品目录"
      className={'works-index' + (expanded ? ' is-open' : '')}
      style={{ '--active': active, '--count': designProjects.length }}>
      <div className="index-top">
        <span>作品目录</span><span><b>{current.number}</b> / {count}</span>
      </div>
      <div className="compact-index">
        <button type="button" ref={trigger} onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded} aria-controls="works-list">
          <span>作品目录</span><ChevronDown />
          <span className="compact-number">{current.number}</span>
          <span className="compact-name">{indexTitles[current.slug]}</span>
        </button>
        {step(-1, ArrowUp)}{step(1, ArrowDown)}
      </div>
      <ol id="works-list" role="list">
        {designProjects.map((project, index) => (
          <li key={project.slug}>
            <a href={'#' + project.slug} aria-label={project.number + ' ' + project.title + '，' + project.category}
              aria-current={active === index ? 'location' : undefined}
              onClick={() => setExpanded(false)}>
              <span className="index-number">{project.number}</span>
              <span>{indexTitles[project.slug]}</span>
              <span className="index-preview" aria-hidden="true">
                <img src={previewImage(project)} alt="" fetchPriority="low" decoding="async" />
                <span>{project.title}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
      <div className="index-progress" aria-hidden="true" />
    </nav>
  );
}

function DesignPage() {
  const [active, setActive] = useState(() =>
    Math.max(0, designProjects.findIndex(p => '#' + p.slug === window.location.hash)));
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const host = useRef(null);
  const animation = useRef(null);
  useLayoutEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setPlaying(!reduced.matches);
    reduced.addEventListener('change', change);
    const target = document.getElementById(location.hash.slice(1));
    target?.scrollIntoView({ behavior: 'instant', block: 'start' });
    animation.current = mountArchive(host.current, setActive, reduced);
    return () => {
      reduced.removeEventListener('change', change);
      animation.current?.dispose();
    };
  }, []);
  useLayoutEffect(() => animation.current?.play(playing), [playing]);

  return (
    <div className="archive" ref={host}>
      <div id="field" aria-hidden="true"><canvas id="rays"/><canvas id="grains"/></div>
      <a className="skip-link" href="#design-content">跳到正文</a>
      <SiteHeader activeIndex={DESIGN_NAV_INDEX} floating designPage />
      <main id="design-content" className="design-shell">
        <header className="design-page-heading">
          <div className="design-byline"><i />DESIGN <span>/</span> HAORAN LI</div>
          <h1>设计作品</h1>
        </header>
        <div className="design-layout">
          <ProjectIndex active={active} />
          <div className="works-listing">
            {designProjects.map((project, index) => (
              <DesignProject key={project.slug} project={project}
                eager={location.hash ? location.hash === '#' + project.slug : index === 0} />
            ))}
          </div>
        </div>
        <footer className="design-footer">
          <a href={publicAsset('#work')}>返回 WORK / 项目 <ArrowUpRight size={14} /></a>
          <small>© 2026 LEON HAORAN LI</small>
        </footer>
      </main>
      <button type="button" id="motion" onClick={() => setPlaying(!playing)}
        aria-label={playing ? '暂停动画' : '播放动画'} title={playing ? '暂停动画' : '播放动画'}>
        {playing ? <Pause /> : <Play />}
      </button>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<DesignPage />);
