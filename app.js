/* ==========================================================================
   CS2023 Curriculum Overview
   Renders the overview, charts, table and drill-down drawer from
   window.CS2023_DATA. No dependencies, no build step, works from file://.
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.CS2023_DATA;
  if (!DATA) {
    console.error('CS2023_DATA missing: data.js must load before app.js');
    return;
  }

  const AREAS = DATA.knowledgeAreas;
  const AREA_BY_ID = new Map(AREAS.map((area) => [area.id, area]));
  const GROUPS = DATA.meta.groups;
  const STATS = DATA.meta.stats;
  const GROUP_INDEX = new Map(GROUPS.map((g, i) => [g.id, i]));
  const ROSE_LABELS_ZH = {
    AI: ['人工智能'],
    AL: ['算法基础'],
    AR: ['体系结构', '与组成'],
    DM: ['数据管理'],
    FPL: ['程序设计', '语言基础'],
    GIT: ['图形学与', '交互技术'],
    HCI: ['人机交互'],
    MSF: ['数学与', '统计基础'],
    NC: ['网络与通信'],
    OS: ['操作系统'],
    PDC: ['并行与', '分布式计算'],
    SDF: ['软件开发', '基础'],
    SE: ['软件工程'],
    SEC: ['安全'],
    SEP: ['社会、伦理', '与职业'],
    SF: ['系统基础'],
    SPD: ['专用平台', '开发']
  };
  const ROSE_LABELS_EN = {
    AI: ['Artificial', 'Intelligence'],
    AL: ['Algorithmic', 'Foundations'],
    AR: ['Architecture', '& Organization'],
    DM: ['Data', 'Management'],
    FPL: ['Programming', 'Languages'],
    GIT: ['Graphics &', 'Interaction'],
    HCI: ['Human-Computer', 'Interaction'],
    MSF: ['Math &', 'Statistics'],
    NC: ['Networking', '& Comm.'],
    OS: ['Operating', 'Systems'],
    PDC: ['Parallel &', 'Distributed'],
    SDF: ['Software', 'Fundamentals'],
    SE: ['Software', 'Engineering'],
    SEC: ['Security'],
    SEP: ['Society &', 'Ethics'],
    SF: ['Systems'],
    SPD: ['Platform', 'Development']
  };
  // PDF lives in ../data/ (project root /data), while this page sits in /dashboard.
  const PDF_HREF = '../data/Computer%20Science%20Curricula%202023.pdf';

  /* ------------------------------------------------------------------ i18n */

  const I18N = {
    zh: {
      appTitle: 'CS2023 课程概览',
      appSub: 'Computer Science Curricula 2023',
      langSwitchLabel: '界面语言',
      themeToDark: '切换到深色模式',
      themeToLight: '切换到浅色模式',
      searchPlaceholder: '搜索领域 / 单元 / 课程…',
      filterLabel: '能力组',
      filterGroupAria: '按能力组筛选',
      snapshot: '静态快照 · 2023',
      reset: '重置',
      resetHint: '重置能力组筛选、学时口径与排序',
      navPin: '固定导航栏',
      navUnpin: '取消固定',
      navToRail: '移到左侧',
      navToTop: '移回顶部',
      navSearch: '搜索',
      allGroups: '全部',

      overviewEyebrow: 'CS2023 · 数据总览',
      overviewTitle: 'CS2023 课程体系总览',
      overviewSub: '17 个知识领域、166 个知识单元与 1,328 个主题的规模、结构与分布。',
      kpiAria: '核心指标',
      boardAria: '图表区',

      kpiHours: '核心学时',
      kpiAreas: '知识领域',
      kpiUnits: '知识单元',
      kpiTopics: '一级主题',
      kpiOutcomes: '示例性学习成果',
      kpiFiltered: '当前筛选',
      kpiAvgPerArea: '平均 {n} / 领域',
      kpiMost: '最多 {abbr} {n}',
      kpiTopicSplit: 'CS {cs} · KA {ka} · 非核心 {non}',
      kpiOutcomeEntries: '全库连子项共 {n} 条',
      kpiGroups: '{n} 个能力组',
      unitArea: '个领域',
      unitUnit: '个单元',
      topicUnit: '个主题',
      hourUnit: '学时',

      footTotal: '合计 {n} 学时',
      footTotalFiltered: '当前筛选 {n} 学时 · 全量 {all} 学时',
      cardHoursTitle: '核心学时分布',
      cardHoursSub: '按学时排序，点击任意领域查看单元与课程。',
      metricAria: '学时口径',
      metricTotal: '总学时',
      cardShareTitle: '结构总览',
      cardShareSub: '花瓣按 CS / KA / 非核心主题比例分色，下方为能力组学时。',
      roseAria: '三色玫瑰图：{n} 个知识领域，CS {cs}、KA {ka}、非核心 {non} 个主题',
      roseKeyAria: '知识领域名称',
      byGroup: '按能力组',
      groupTotalNote: '合计 {n} 学时',
      shareFoot: '花瓣大小表示领域主题数，颜色按主题比例分配；悬停查看领域，点击下钻。共享学时在知识领域之间交叉计数。',

      cardTopicsTitle: '主题构成',
      cardTopicsSub: 'CS Core / KA Core / 非核心主题的占比。',
      legendCs: 'CS Core',
      legendKa: 'KA Core',
      legendNon: '非核心',

      cardScatterTitle: '领域画像',
      cardScatterSub: '横轴单元数，纵轴核心学时，气泡大小为主题数。',

      cardProfileTitle: '领域结构坐标',
      cardProfileSub: '学时、主题、成果密度与非核心占比；圆点越靠右越突出，点击表头可排序。',
      profileHours: '学时 / 单元',
      profileTopics: '主题 / 单元',
      profileOutcomes: '成果 / 单元',
      profileNon: '非核心占比',
      profileSortHint: '点击排序',
      profileFoot: '当前 {n} 个领域 · 圆点为筛选范围内的相对排名；悬停查看数值，点击下钻。',

      cardOutcomesTitle: '示例性学习成果分布',
      cardOutcomesSub: '按能力组与领域拆分示例性学习成果；面积即成果数。',
      outcomesFoot: '合计 {n} 条示例性学习成果 · 面积越大，成果越多。',
      outcomesAria: '示例性学习成果矩形树图：{n} 个知识领域，合计 {total} 条成果',

      cardTableTitle: '知识领域明细',
      cardTableSub: '点击表头排序，点击任意行下钻。',
      colArea: '知识领域',
      colGroup: '能力组',
      colTotal: '合计',
      colUnits: '单元',
      colTopics: '主题',
      colOutcomes: '成果',
      colDensity: '学时 / 单元',
      tableCount: '{n} / {all} 个领域',
      sortAsc: '升序',
      sortDesc: '降序',
      empty: '当前筛选下没有数据',
      flagNoKa: '无 KA Core',
      flagIncluded: '含于 {abbr} 学时',
      flagNa: '—',

      dKpiCs: 'CS Core',
      dKpiKa: 'KA Core',
      dKpiTotal: '核心学时',
      dKpiUnits: '知识单元',
      dKpiTopics: '一级主题',
      dKpiOutcomes: '示例性学习成果',
      dUnits: '知识单元',
      dUnitsHint: '点击单元展开主题与示例性学习成果（原报告 Illustrative Learning Outcomes）',
      dCourses: '课程概览',
      dCoursesHint: 'CS2023 典型课程与上海交大对应',
      dNoCourses: '原报告未为该领域列出典型课程。',
      dSharedNote: '学时口径',
      dTopicsCs: 'CS Core 主题',
      dTopicsKa: 'KA Core 主题',
      dTopicsNon: '非核心主题',
      dSecTopics: '主题',
      dSecOutcomes: '示例性学习成果',
      dOutcomesCs: 'CS Core 示例性学习成果',
      dOutcomesKa: 'KA Core 示例性学习成果',
      dOutcomesNon: '非核心示例性学习成果',
      dNoOutcomes: '原报告未为本单元列出示例性学习成果。',
      dOutcomeCount: '共 {n} 条示例性学习成果',
      dOutcomeHeader: '示例性学习成果 · {n} 条',
      dOutcomeIntro: '按知识单元拆分示例性学习成果，展开单元查看逐条成果。',
      dOutcomeCovered: '有成果单元',
      dOutcomeAvg: '平均 / 单元',
      dOutcomeUnits: '按知识单元',
      dOutcomeShare: '占本领域 {pct}',
      dOutcomeEntryUnit: '条',
      dTopicsCount: '{n} 个主题',
      refJump: '跳到 {area} · {unit}',
      page: '原报告 p.{n}',
      close: '关闭',
      drawerExpand: '全屏查看',
      drawerCollapse: '退出全屏',

      searchHint: '回车打开第一个结果',
      srArea: '领域',
      srUnit: '单元',
      srCourse: '课程',
      srNoResult: '没有匹配的领域、单元或课程',

      footNote: '数据取自 ACM / IEEE-CS / AAAI《Computer Science Curricula 2023》。学时为课堂教学学时；共享学时在多个领域之间交叉计数，因此单个领域的学时不能直接相加比较。17 个领域的标注学时合计为 823。',
      openPdf: '原报告 PDF',
      metaDescription: 'CS2023 课程概览：17 个知识领域、166 个知识单元、1,328 个主题与 823 个核心学时的交互式数据总览。',

      noteAria: '查看「{term}」的注释',
      noteClose: '关闭注释',
      noteCsKaLink: 'CS 与 KA 的区别'
    },
    en: {
      appTitle: 'CS2023 Curriculum Overview',
      appSub: 'Computer Science Curricula 2023',
      langSwitchLabel: 'Interface language',
      themeToDark: 'Switch to dark mode',
      themeToLight: 'Switch to light mode',
      searchPlaceholder: 'Search area / unit / course…',
      filterLabel: 'Groups',
      filterGroupAria: 'Filter by ability group',
      snapshot: 'Static snapshot · 2023',
      reset: 'Reset',
      resetHint: 'Reset group filters, hour measure, and sorting',
      navPin: 'Pin navigation',
      navUnpin: 'Unpin navigation',
      navToRail: 'Move to the left',
      navToTop: 'Move back to the top',
      navSearch: 'Search',
      allGroups: 'All',

      overviewEyebrow: 'CS2023 · Curriculum data',
      overviewTitle: 'The CS2023 curriculum at a glance',
      overviewSub: 'Scale, structure, and distribution across 17 knowledge areas, 166 units, and 1,328 topics.',
      kpiAria: 'Key metrics',
      boardAria: 'Charts',

      kpiHours: 'Core hours',
      kpiAreas: 'Knowledge areas',
      kpiUnits: 'Knowledge units',
      kpiTopics: 'Top-level topics',
      kpiOutcomes: 'Learning outcomes',
      kpiFiltered: 'filtered',
      kpiAvgPerArea: '{n} avg / area',
      kpiMost: 'most: {abbr} {n}',
      kpiTopicSplit: 'CS {cs} · KA {ka} · non-core {non}',
      kpiOutcomeEntries: 'All areas: {n} entries incl. sub-items',
      kpiGroups: '{n} groups',
      unitArea: 'areas',
      unitUnit: 'units',
      topicUnit: 'topics',
      hourUnit: 'hrs',

      footTotal: 'Total {n} hours',
      footTotalFiltered: 'Filtered {n} hours · full dataset {all} hours',
      cardHoursTitle: 'Core hours by area',
      cardHoursSub: 'Sorted by hours. Open any area for its units and courses.',
      metricAria: 'Hour measure',
      metricTotal: 'Total',
      cardShareTitle: 'Structure overview',
      cardShareSub: 'Petals split by CS / KA / non-core topics; group hours below.',
      roseAria: 'Three-color rose chart: {n} knowledge areas, CS {cs}, KA {ka}, non-core {non} topics',
      roseKeyAria: 'Knowledge area names',
      byGroup: 'By group',
      groupTotalNote: '{n} hrs total',
      shareFoot: 'Petal size encodes topics; color segments follow the topic mix. Hover an area, click to drill down. Shared hours are counted across knowledge areas.',

      cardTopicsTitle: 'Topic composition',
      cardTopicsSub: 'CS Core, KA Core, and non-core share of topics.',
      legendCs: 'CS Core',
      legendKa: 'KA Core',
      legendNon: 'Non-core',

      cardScatterTitle: 'Area profile',
      cardScatterSub: 'Units on X, core hours on Y, bubble size = topics.',

      cardProfileTitle: 'Area structure',
      cardProfileSub: 'Hours, topics, and outcomes per unit plus non-core share; further right is stronger. Click a header to sort.',
      profileHours: 'Hours / unit',
      profileTopics: 'Topics / unit',
      profileOutcomes: 'Outcomes / unit',
      profileNon: 'Non-core share',
      profileSortHint: 'Click to sort',
      profileFoot: '{n} areas · dots are ranks within the current filter. Hover for values, click to drill down.',

      cardOutcomesTitle: 'Outcome distribution',
      cardOutcomesSub: 'Learning outcomes by ability group and area; area encodes outcome count.',
      outcomesFoot: '{n} outcomes in total · larger tiles mean more outcomes.',
      outcomesAria: 'Outcome treemap: {n} knowledge areas, {total} outcomes',

      cardTableTitle: 'Knowledge area detail',
      cardTableSub: 'Click a header to sort, click a row to drill down.',
      colArea: 'Knowledge area',
      colGroup: 'Group',
      colTotal: 'Total',
      colUnits: 'Units',
      colTopics: 'Topics',
      colOutcomes: 'Outcomes',
      colDensity: 'Hours / unit',
      tableCount: '{n} / {all} areas',
      sortAsc: 'ascending',
      sortDesc: 'descending',
      empty: 'No data under the current filter',
      flagNoKa: 'no KA core',
      flagIncluded: 'in {abbr} hours',
      flagNa: '—',

      dKpiCs: 'CS Core',
      dKpiKa: 'KA Core',
      dKpiTotal: 'Core hours',
      dKpiUnits: 'Knowledge units',
      dKpiTopics: 'Top-level topics',
      dKpiOutcomes: 'Learning outcomes',
      dUnits: 'Knowledge units',
      dUnitsHint: 'Expand a unit for its topics and learning outcomes (Illustrative Learning Outcomes)',
      dCourses: 'Course overview',
      dCoursesHint: 'CS2023 model courses and SJTU equivalents',
      dNoCourses: 'The report lists no model courses for this area.',
      dSharedNote: 'Hour attribution',
      dTopicsCs: 'CS Core topics',
      dTopicsKa: 'KA Core topics',
      dTopicsNon: 'Non-core topics',
      dSecTopics: 'Topics',
      dSecOutcomes: 'Learning outcomes',
      dOutcomesCs: 'CS Core outcomes',
      dOutcomesKa: 'KA Core outcomes',
      dOutcomesNon: 'Non-core outcomes',
      dNoOutcomes: 'The report lists no learning outcomes for this unit.',
      dOutcomeCount: '{n} learning outcomes',
      dOutcomeHeader: 'Learning outcomes · {n}',
      dOutcomeIntro: 'Learning outcomes by knowledge unit. Expand a unit to read each outcome.',
      dOutcomeCovered: 'Units with outcomes',
      dOutcomeAvg: 'Avg / unit',
      dOutcomeUnits: 'By knowledge unit',
      dOutcomeShare: '{pct} of area',
      dOutcomeEntryUnit: 'entries',
      dTopicsCount: '{n} topics',
      refJump: 'Open {area} · {unit}',
      page: 'Report p.{n}',
      close: 'Close',
      drawerExpand: 'Full screen',
      drawerCollapse: 'Exit full screen',

      searchHint: 'Enter opens the first result',
      srArea: 'Area',
      srUnit: 'Unit',
      srCourse: 'Course',
      srNoResult: 'No matching area, unit, or course',

      footNote: 'Data from ACM / IEEE-CS / AAAI Computer Science Curricula 2023. Hours are instructional hours; shared hours are counted across areas, so individual area figures cannot simply be added. The 17 areas\' labelled hours sum to 823.',
      openPdf: 'Original report (PDF)',
      metaDescription: 'CS2023 curriculum overview: an interactive data view covering 17 knowledge areas, 166 units, 1,328 topics, and 823 core hours.',

      noteAria: 'Show the note for “{term}”',
      noteClose: 'Close note',
      noteCsKaLink: 'CS Core vs. KA Core'
    }
  };

  /* ------------------------------------------------------------- term notes */

  /**
   * Short explanations for the terms the charts rely on. They are opened from
   * the "i" buttons next to those terms, so a reader never has to leave the
   * page to learn what "top-level topics" or "CS Core" actually counts.
   */
  const NOTES = {
    topics: {
      zh: {
        title: '一级主题',
        body:
          '<p>原报告在每个知识单元下直接列出的第一层主题条目，编号 1、2、3……；一条就是一个可讲授的知识点。</p>' +
          '<p>条目下面的 a、b、c（有时再分 ⅰ、ⅱ、ⅲ）是同一条主题的细分说明，<b>不计入</b>主题数，所以「一级」是跟子项区分，不是「最重要的主题」。</p>' +
          '<p class="np-fact">看板计 <b>1,328</b> 条一级主题；连同子项共 <b>2,620</b> 条。</p>'
      },
      en: {
        title: 'Top-level topics',
        body:
          '<p>The first-level items listed directly under each knowledge unit, numbered 1, 2, 3…; each one is a teachable point.</p>' +
          '<p>The a, b, c sub-items below them (sometimes ⅰ, ⅱ, ⅲ) are subdivisions of the same topic and are <b>not</b> counted, so “top-level” separates them from sub-items — it does not mean “most important”.</p>' +
          '<p class="np-fact">The dashboard counts <b>1,328</b> top-level topics; <b>2,620</b> including sub-items.</p>'
      }
    },
    outcomes: {
      zh: {
        title: '示例性学习成果',
        body:
          '<p>对应原报告的 <i>Illustrative Learning Outcomes</i>：每个知识单元给出「学完这一单元，学生应该能做到什么」的示例。</p>' +
          '<p>都用可观察的动词开头（描述、解释、实现、评估……），可以直接改写成考核任务。</p>' +
          '<p>「示例性」有三层意思：不是唯一标准答案，不是强制考核点，不同课程可以按自身情况替换。原报告有 3 个知识单元没有列成果。</p>' +
          '<p class="np-fact">看板计 <b>1,174</b> 条；连同 a/b/c 子项共 <b>1,345</b> 条。</p>'
      },
      en: {
        title: 'Illustrative learning outcomes',
        body:
          '<p>From the report’s <i>Illustrative Learning Outcomes</i>: for each knowledge unit, examples of what a student should be able to do after finishing it.</p>' +
          '<p>Each starts with an observable verb (describe, explain, implement, evaluate…), so it can be turned into an assessment task directly.</p>' +
          '<p>“Illustrative” means three things: not the only right answer, not a mandatory exam item, and replaceable by each course. Three units have no outcomes in the report.</p>' +
          '<p class="np-fact">The dashboard counts <b>1,174</b>; <b>1,345</b> including a/b/c sub-items.</p>'
      }
    },
    cs: {
      zh: {
        title: 'CS 核心（CS Core）',
        body:
          '<p>CS2023 指定、任何计算机科学专业都必须覆盖的主题，是所有 CS 毕业生的共同底座，与学校是否选择某个领域无关。</p>' +
          '<p class="np-fact">全库 <b>422</b> 条一级主题、<b>270</b> 学时。</p>'
      },
      en: {
        title: 'CS Core',
        body:
          '<p>Topics CS2023 requires every computer science programme to cover — the common core for all CS graduates, whatever areas a programme selects.</p>' +
          '<p class="np-fact"><b>422</b> topics, <b>270</b> hours across the 17 areas.</p>'
      }
    },
    ka: {
      zh: {
        title: 'KA 核心（KA Core）',
        body:
          '<p>某个知识领域内部的核心主题；只有当培养方案把该领域选为胜任力领域（knowledge area）时才要求覆盖，所以并不是人人必修。</p>' +
          '<p class="np-fact">全库 <b>538</b> 条一级主题、<b>553</b> 学时。</p>'
      },
      en: {
        title: 'KA Core',
        body:
          '<p>Core topics inside one knowledge area. A programme must cover them only when it selects that area as one of its knowledge areas, so they are not required of every student.</p>' +
          '<p class="np-fact"><b>538</b> topics, <b>553</b> hours across the 17 areas.</p>'
      }
    },
    csKa: {
      zh: {
        title: 'CS 核心与 KA 核心的区别',
        body:
          '<p>区别在「<b>谁必须学</b>」，不在难度：</p>' +
          '<ul class="np-list">' +
          '<li><b>CS 核心</b>：所有 CS 专业必修（422 主题 / 270 学时）</li>' +
          '<li><b>KA 核心</b>：选了该领域才必修（538 主题 / 553 学时）</li>' +
          '</ul>' +
          '<p>同一个知识单元里两类主题常常并列（看板用蓝、红两色分开），学时也分别计：270 + 553 = 823。除这两类外还有第三类「非核心」：既非 CS 也非 KA 核心，供选修或深入（368 主题）。</p>'
      },
      en: {
        title: 'CS Core vs. KA Core',
        body:
          '<p>The difference is <b>who has to learn it</b>, not how hard it is:</p>' +
          '<ul class="np-list">' +
          '<li><b>CS Core</b>: required of every CS programme (422 topics / 270 hours)</li>' +
          '<li><b>KA Core</b>: required only if the programme selects that area (538 topics / 553 hours)</li>' +
          '</ul>' +
          '<p>Inside one unit the two often sit side by side (shown in blue and red), and hours are counted separately: 270 + 553 = 823. A third class, <b>non-core</b>, is neither (368 topics) and is for electives or depth.</p>'
      }
    },
    abbr: {
      wide: true,
      zh: {
        title: '领域缩写与单元代码',
        body: function () {
          const rows = AREAS.map((area) =>
            '<li><b>' + esc(area.abbr) + '</b> ' + esc(area.nameZh) + '</li>').join('');
          return '<p>「最多 <b>FPL</b> 22」是说：知识单元最多的领域是 FPL，共 22 个单元。FPL 是<b>知识领域代号</b>，取自英文名首字母 —— Foundations of Programming Languages，程序设计语言基础。</p>' +
            '<ul class="np-list np-list--cols">' + rows + '</ul>' +
            '<p class="np-fact">知识单元代码 = 领域代号 + 单元短名，如 FPL-OOP（面向对象程序设计）、OS-Memory（内存管理）；「另见」后面的代码也是同一套写法。</p>';
        }
      },
      en: {
        title: 'Area codes and unit codes',
        body: function () {
          const rows = AREAS.map((area) =>
            '<li><b>' + esc(area.abbr) + '</b> ' + esc(area.nameEn) + '</li>').join('');
          return '<p>“most: FPL 22” means the area with the most knowledge units is FPL, with 22 units. FPL is a <b>knowledge-area code</b> taken from the English name — Foundations of Programming Languages.</p>' +
            '<ul class="np-list np-list--cols">' + rows + '</ul>' +
            '<p class="np-fact">A unit code is an area code plus a short unit name, e.g. FPL-OOP (object-oriented programming) or OS-Memory (memory management); the codes after “see also” use the same scheme.</p>';
        }
      }
    },
    profile: {
      zh: {
        title: '领域画像',
        body:
          '<p>把 17 个领域放进「单元数（横轴）× 核心学时（纵轴）」的坐标系，一个气泡是一个领域，气泡越大表示该领域主题越多。</p>' +
          '<ul class="np-list">' +
          '<li>右上：单元多、学时也重，如 GIT、SPD（12 单元 / 74 学时）</li>' +
          '<li>左上：单元少但学时集中，如 MSF（5 单元 / 200 学时）</li>' +
          '<li>右下：单元多但学时轻，如 FPL（22 单元 / 40 学时）</li>' +
          '</ul>' +
          '<p>悬停查看数值，点击气泡展开该领域的单元与课程。</p>'
      },
      en: {
        title: 'Area profile',
        body:
          '<p>Each of the 17 areas as a bubble on “units (x) × core hours (y)”; a larger bubble means more topics in that area.</p>' +
          '<ul class="np-list">' +
          '<li>Top right: many units and many hours — GIT, SPD (12 units / 74 hours)</li>' +
          '<li>Top left: few units but hour-heavy — MSF (5 units / 200 hours)</li>' +
          '<li>Bottom right: many units, light hours — FPL (22 units / 40 hours)</li>' +
          '</ul>' +
          '<p>Hover for values; click a bubble to open that area’s units and courses.</p>'
      }
    }
  };

  /* ----------------------------------------------------------------- state */

  function readStore(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (e) {
      return fallback;
    }
  }

  function writeStore(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* private mode */ }
  }

  const state = {
    lang: readStore('cs2023dash:lang', 'zh') === 'en' ? 'en' : 'zh',
    groups: new Set(GROUPS.map((g) => g.id)),
    metric: 'total',
    sortKey: 'total',
    sortDir: -1,
    profileSortKey: null,
    profileSortDir: -1,
    openArea: null,
    openUnit: null,
    drawerMode: 'area',
    // Navigation: a pinned top bar never retracts, and the rail moves the bar
    // to the left edge where it always stays open.
    pinned: false,
    rail: false,
    // The drawer remembers a widened state across areas and reloads.
    drawerWide: readStore('cs2023dash:drawer', '') === 'wide',
    kpiValues: {}
  };

  let lastFocus = null;
  let scatterWidth = 0;
  let outcomesWidth = 0;
  let langBusy = false;
  let themeBusy = false;
  let topbarHidden = false;
  let lastScrollY = 0;
  let topbarDownTravel = 0;
  // Width of the rail = height of the horizontal bar, measured while it is on top.
  let railWidth = 0;

  /* ----------------------------------------------------------------- utils */

  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));

  function t(key, vars) {
    const dict = I18N[state.lang] || I18N.zh;
    let out = dict[key] != null ? dict[key] : (I18N.zh[key] != null ? I18N.zh[key] : key);
    if (vars) {
      Object.keys(vars).forEach((name) => {
        out = out.split('{' + name + '}').join(vars[name]);
      });
    }
    return out;
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const fmt = (n) => Number(n || 0).toLocaleString('en-US');

  function pct(part, whole, digits) {
    if (!whole) return '0%';
    const value = (part / whole) * 100;
    return (digits === 0 ? Math.round(value) : value.toFixed(1)) + '%';
  }

  function niceScale(max, count) {
    count = count || 4;
    if (!isFinite(max) || max <= 0) return { max: 10, step: 10, ticks: [0, 10] };
    const raw = max / count;
    const magnitude = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / magnitude;
    const nice = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
    const step = nice * magnitude;
    const top = Math.ceil(max / step) * step;
    const ticks = [];
    for (let value = 0; value <= top + step * 1e-6; value += step) {
      ticks.push(Math.round(value * 100) / 100);
    }
    return { max: top, step: step, ticks: ticks };
  }

  function safeId(value) {
    return String(value == null ? '' : value).replace(/[^a-zA-Z0-9_-]/g, '_');
  }

  function cssEscape(value) {
    const text = String(value == null ? '' : value);
    if (window.CSS && typeof window.CSS.escape === 'function') return window.CSS.escape(text);
    return text.replace(/["\\]/g, '\\$&');
  }

  function motionReduced() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  const groupOf = (id) => GROUPS.find((group) => group.id === id) || GROUPS[0];
  const groupName = (group) => (state.lang === 'en' ? group.en : group.zh);
  const areaName = (area) => (state.lang === 'en' ? area.nameEn : area.nameZh);
  const areaAlt = (area) => (state.lang === 'en' ? area.nameZh : area.nameEn);
  const areaColor = (area) => 'var(--g-' + area.group + ')';

  // Scale-free structural ratios used by the area-structure matrix.
  const PROFILE_METRICS = [
    {
      key: 'hours',
      labelKey: 'profileHours',
      value: (area) => area.counts.units ? area.hours.total / area.counts.units : 0,
      format: (value) => value.toFixed(1)
    },
    {
      key: 'topics',
      labelKey: 'profileTopics',
      value: (area) => area.counts.units ? area.counts.topics / area.counts.units : 0,
      format: (value) => value.toFixed(1)
    },
    {
      key: 'outcomes',
      labelKey: 'profileOutcomes',
      value: (area) => area.counts.units ? area.counts.outcomes / area.counts.units : 0,
      format: (value) => value.toFixed(1)
    },
    {
      key: 'nonCore',
      labelKey: 'profileNon',
      value: (area) => area.counts.topics
        ? (area.counts.nonCoreTopics / area.counts.topics) * 100
        : 0,
      format: (value) => Math.round(value) + '%'
    }
  ];

  /**
   * Topic / outcome prose. The dataset ships the report's English wording in
   * `text` plus a project translation in `textZh`; the English UI keeps the
   * source wording, the Chinese UI reads the translation and silently falls
   * back to English for anything not translated yet.
   */
  const bodyText = (item) => (state.lang === 'en' || !item.textZh ? item.text : item.textZh);

  /**
   * Topic and outcome prose cites sibling units as "(See also: OS-Memory)".
   * Index every unit by code so those anchors can jump straight to the cited
   * unit instead of leaving the reader to hunt for the abbreviation.
   *
   * A handful of citations in the report are malformed — a stray page number
   * ("AL-Models: 8"), a space instead of a hyphen ("SEC-Secure Coding"), an
   * OCR slip ("PDF-Communication"), or a shortened unit name. Normalise the
   * obvious ones via the alias table; anything still unresolved stays plain
   * text so a wrong jump is never offered.
   */
  const UNIT_REF_INDEX = new Map();
  const UNIT_REF_ALIASES = new Map([
    ['fpl-runtime', 'FPL-Run-Time'],
    ['pdc-communications', 'PDC-Communication'],
    ['pdf-communication', 'PDC-Communication'],
    ['sec-secure-coding', 'SEC-Coding'],
    ['sep-intellectual-property', 'SEP-IP'],
    ['sf-resources', 'SF-Resource'],
    ['sf-system-design', 'SF-Design']
  ]);
  AREAS.forEach((area) => {
    area.units.forEach((unit) => {
      UNIT_REF_INDEX.set(unit.code.toLowerCase(), { area: area, unit: unit });
    });
  });

  function resolveUnitRef(raw) {
    const normalised = String(raw == null ? '' : raw)
      .replace(/\s*:\s*\d+\s*$/, '')
      .replace(/[\s\u00a0]+/g, '-')
      .replace(/-{2,}/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase();
    if (!normalised) return null;
    const direct = UNIT_REF_INDEX.get(normalised);
    if (direct) return direct;
    const alias = UNIT_REF_ALIASES.get(normalised);
    return alias ? UNIT_REF_INDEX.get(alias.toLowerCase()) || null : null;
  }

  function refAnchor(code, lead) {
    const target = resolveUnitRef(code);
    if (!target) return esc(code);
    const unitName = state.lang === 'en' ? target.unit.nameEn : target.unit.nameZh;
    const hint = t('refJump', { area: areaName(target.area), unit: unitName });
    const safeCode = esc(code);
    return esc(lead || '') +
      '<button type="button" class="ref-link" data-ref="' + safeCode + '"' +
      ' title="' + esc(hint) + '" aria-label="' + esc(code + ' · ' + hint) + '">' +
      safeCode + '</button>';
  }

  /**
   * Split a citation list into entries. Lists normally use "、" or ",", but the
   * report also writes "and SEP-Security" / "和 SEP-Security", so a run that
   * does not resolve on its own is retried around a conjunction.
   */
  function refEntries(list) {
    const entries = [];
    list.split(/[、,；;]/).map((part) => part.trim()).filter(Boolean).forEach((part) => {
      if (resolveUnitRef(part)) {
        entries.push({ code: part, lead: '' });
        return;
      }
      const joined = part.split(/\s+and\s+|\s*[与和及]\s*/i).map((sub) => sub.trim()).filter(Boolean);
      if (joined.length > 1 && joined.every((sub) => resolveUnitRef(sub))) {
        joined.forEach((sub) => entries.push({ code: sub, lead: '' }));
        return;
      }
      const lead = part.match(/^(and\s+)/i);
      if (lead && resolveUnitRef(part.slice(lead[1].length))) {
        entries.push({ code: part.slice(lead[1].length), lead: lead[1] });
        return;
      }
      entries.push({ code: part, lead: '' });
    });
    return entries;
  }

  /* ---------------------------------------------------------------- prose */

  /**
   * Parenthetical groups carry three different kinds of content in the report:
   * a citation ("（另见：OS-Memory）"), an example list ("（例如：…；…）"), and a
   * plain gloss ("（经济、社会、伦理）"). Setting all three at body weight is what
   * turns an expanded unit into a wall of text, so each kind is handled on its
   * own terms before anything reaches the DOM:
   *
   *   citation → an inline "另见" cluster of jump links;
   *   example  → muted aside text, and when it is long and trails the sentence,
   *              its own block under the line instead of a fat parenthesis;
   *   gloss    → muted aside text, so the term it explains stays the anchor.
   *
   * The scan tracks nesting depth, because the report nests parentheses
   * ("（即：虚拟现实（VR）…）") and a regex would cut those groups in half.
   */
  const REF_LEAD = /^\s*(另见|See also)\s*[:：]\s*/i;
  const EXAMPLE_LEAD = /^\s*(例如|例[:：]|如[:：]|e\.g\.|i\.e\.|such as\b|for example\b|for instance\b)/i;

  function parenKind(inner) {
    if (REF_LEAD.test(inner)) return 'ref';
    if (EXAMPLE_LEAD.test(inner)) return 'example';
    return 'gloss';
  }

  /** A citation group turned into a labelled run of jump links. */
  function refCluster(inner) {
    const lead = inner.match(REF_LEAD);
    const list = inner.slice(lead ? lead[0].length : 0);
    const separator = lead && lead[1].charAt(0) === '另' ? '、' : ', ';
    const links = refEntries(list)
      .map((entry) => refAnchor(entry.code, entry.lead));
    const head = links.shift() || '';
    // The label and the first chip are welded together, so "另见" never ends a
    // line with its target dangling on the next one.
    return '<span class="xref">' +
      '<span class="xref-keep">' +
      (lead ? '<span class="xref-label">' + esc(lead[1]) + '</span>' : '') +
      head + '</span>' +
      (links.length ? separator + links.join(separator) : '') +
      '</span>';
  }

  /** Prose → HTML with citations, examples and glosses set apart. */
  function prose(raw) {
    const text = String(raw == null ? '' : raw);
    const out = [];
    let cursor = 0;
    let i = 0;
    while (i < text.length) {
      const ch = text[i];
      if (ch !== '（' && ch !== '(') { i += 1; continue; }
      let depth = 0;
      let closeAt = -1;
      for (let j = i; j < text.length; j += 1) {
        const c = text[j];
        if (c === '（' || c === '(') depth += 1;
        else if (c === '）' || c === ')') {
          depth -= 1;
          if (depth === 0) { closeAt = j; break; }
        }
      }
      // An unclosed parenthesis in the source is left as plain text.
      if (closeAt === -1) { i += 1; continue; }

      const inner = text.slice(i + 1, closeAt);
      const kind = parenKind(inner);
      out.push(esc(text.slice(cursor, i)));

      if (kind === 'ref') {
        out.push(refCluster(inner));
        cursor = closeAt + 1;
        i = closeAt + 1;
        continue;
      }

      const group = text.slice(i, closeAt + 1);
      const rest = text.slice(closeAt + 1);
      const trailing = /^[\s。．.,，；;、]*$/.test(rest);
      if (kind === 'example' && trailing && inner.trim().length >= 72) {
        out.push('<span class="aside aside--block">' + esc(group + rest) + '</span>');
        cursor = text.length;
        break;
      }

      out.push('<span class="aside">' + esc(group) + '</span>');
      cursor = closeAt + 1;
      i = closeAt + 1;
    }
    out.push(esc(text.slice(cursor)));
    return out.join('');
  }

  /** Unit hour labels look like "2", "2 + 3 (AL)", "—", "Included in SEP hours". */
  function parseHours(label) {
    const raw = String(label == null ? '' : label).trim();
    if (!raw || raw === '—' || raw === '-' || raw === '–') {
      return { n: 0, shared: 0, na: true, raw: raw };
    }
    if (/included in/i.test(raw)) {
      return { n: 0, shared: 0, na: true, raw: raw, included: true };
    }
    const match = raw.match(/^(\d+(?:\.\d+)?)\s*(?:\+\s*(\d+(?:\.\d+)?))?/);
    if (!match) return { n: 0, shared: 0, na: true, raw: raw };
    return {
      n: Number(match[1]),
      shared: match[2] ? Number(match[2]) : 0,
      na: false,
      raw: raw
    };
  }

  function metricValue(area) {
    if (state.metric === 'cs') return area.hours.cs;
    if (state.metric === 'ka') return area.hours.ka;
    return area.hours.total;
  }

  // Every card asks for the filtered areas on each render pass; the groups are
  // the only input, so one cache keyed by the selection avoids nine scans.
  let filteredKey = '';
  let filteredList = [];
  function filteredAreas() {
    const key = Array.from(state.groups).sort().join('|');
    if (key !== filteredKey) {
      filteredKey = key;
      filteredList = AREAS.filter((area) => state.groups.has(area.group));
    }
    return filteredList;
  }

  function totalsOf(list) {
    return list.reduce(
      (accumulator, area) => {
        accumulator.cs += area.hours.cs;
        accumulator.ka += area.hours.ka;
        accumulator.total += area.hours.total;
        accumulator.units += area.counts.units;
        accumulator.topics += area.counts.topics;
        accumulator.outcomes += area.counts.outcomes;
        accumulator.csTopics += area.counts.csTopics;
        accumulator.kaTopics += area.counts.kaTopics;
        accumulator.nonCoreTopics += area.counts.nonCoreTopics;
        return accumulator;
      },
      { cs: 0, ka: 0, total: 0, units: 0, topics: 0, outcomes: 0, csTopics: 0, kaTopics: 0, nonCoreTopics: 0 }
    );
  }

  const isFiltered = () => state.groups.size !== GROUPS.length;

  function updateResetState() {
    const button = $('#resetFilters');
    if (!button) return;
    const changed = isFiltered() ||
      state.metric !== 'total' ||
      state.sortKey !== 'total' || state.sortDir !== -1 ||
      state.profileSortKey !== null || state.profileSortDir !== -1;
    button.disabled = !changed;
  }

  function animateNumber(element, from, to) {
    if (!element) return;
    if (motionReduced() || !isFinite(from) || from === to) {
      element.textContent = fmt(to);
      return;
    }
    const started = performance.now();
    const duration = 520;
    function frame(now) {
      if (!element.isConnected) return;
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = fmt(Math.round(from + (to - from) * eased));
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* --------------------------------------------------------------- tooltip */

  const tooltipEl = $('#tooltip');
  let tipFrame = 0;
  let tipEvent = null;

  function showTip(html, event) {
    tooltipEl.innerHTML = html;
    tooltipEl.hidden = false;
    moveTip(event);
  }

  function moveTip(event) {
    if (tooltipEl.hidden || !event) return;
    const pad = 14;
    const rect = tooltipEl.getBoundingClientRect();
    let x = (event.clientX || 0) + pad;
    let y = (event.clientY || 0) + pad;
    if (x + rect.width > window.innerWidth - 8) x = (event.clientX || 0) - rect.width - pad;
    if (y + rect.height > window.innerHeight - 8) y = (event.clientY || 0) - rect.height - pad;
    tooltipEl.style.left = Math.max(8, x) + 'px';
    tooltipEl.style.top = Math.max(8, y) + 'px';
  }

  function queueTip(event) {
    tipEvent = event;
    if (tipFrame) return;
    tipFrame = requestAnimationFrame(() => {
      tipFrame = 0;
      moveTip(tipEvent);
    });
  }

  function hideTip() {
    tooltipEl.hidden = true;
  }

  /* ------------------------------------------------------- reveal on expand */

  /* The final height of an accordion is known before its open transition ends:
     the inner scroller still reports the full content height while collapsed.
     Measuring that lets the page start moving in the very next frame instead of
     waiting 260–700ms for the height animation to settle. */
  function panelContentHeight(panel) {
    const inner = panel.querySelector('.expand-inner');
    if (!inner) return panel.scrollHeight;
    return Math.max(inner.scrollHeight, panel.scrollHeight);
  }

  function revealExpanded(toggle, panel, scroller, offset) {
    if (!toggle || !panel) return;
    cancelReveal(panel);

    const height = panelContentHeight(panel);
    if (motionReduced()) {
      applyReveal(toggle, panel, scroller, offset, height);
      return;
    }

    if (height > 1) {
      panel._revealFrame = requestAnimationFrame(() => {
        panel._revealFrame = 0;
        if (!panel.isConnected || !toggle.isConnected || !panel.classList.contains('is-open')) return;
        applyReveal(toggle, panel, scroller, offset, height);
      });
      return;
    }

    // Extremely rare fallback (content not laid out yet): finish on the
    // transition's last frame, without the old 80ms polling loop.
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      cancelReveal(panel);
      applyReveal(toggle, panel, scroller, offset);
    };
    const onEnd = (event) => {
      if (event.target === panel && event.propertyName === 'grid-template-rows') finish();
    };
    panel._revealEnd = onEnd;
    panel.addEventListener('transitionend', onEnd);
    panel._revealTimer = setTimeout(finish, 340);
  }

  function applyReveal(toggle, panel, scroller, offset, contentHeight) {
    if (!panel.isConnected || !toggle.isConnected) return;
    const isWindow = scroller === window || !scroller;
    const viewTop = isWindow ? 0 : scroller.getBoundingClientRect().top;
    const viewBottom = isWindow ? window.innerHeight : scroller.getBoundingClientRect().bottom;
    const toggleBox = toggle.getBoundingClientRect();
    const topPad = offset || 0;
    const bottomPad = 16;

    // A sibling unit may be collapsing above this one. Discount only the
    // height that is still on screen: by the time this frame runs, the
    // collapse has already started, and subtracting its full content height
    // again would overshoot past the final position.
    let collapseShift = 0;
    $$('.expand.is-collapsing').forEach((other) => {
      if (other === panel) return;
      const box = other.getBoundingClientRect();
      if (box.height > 1 && box.bottom <= toggleBox.top + 1) {
        collapseShift -= box.height;
      }
    });

    const height = contentHeight && contentHeight > 1 ? contentHeight : panel.getBoundingClientRect().height;
    const regionTop = toggleBox.top + collapseShift;
    const regionBottom = regionTop + toggleBox.height + Math.max(0, height);
    const regionHeight = regionBottom - regionTop;
    const available = viewBottom - viewTop - topPad - bottomPad;

    if (regionHeight > available) {
      // The expanded content cannot fit on screen: align the label to the top.
      scrollRegion(scroller, regionTop - (viewTop + topPad));
      return;
    }
    if (regionTop >= viewTop + topPad && regionBottom <= viewBottom - bottomPad) {
      // It already fits: do not move the page.
      return;
    }
    let delta;
    if (regionTop < viewTop + topPad) {
      delta = regionTop - (viewTop + topPad);
    } else {
      delta = regionBottom - (viewBottom - bottomPad);
      if (regionTop - delta < viewTop + topPad) delta = regionTop - (viewTop + topPad);
    }
    scrollRegion(scroller, delta);
  }

  function cancelReveal(panel) {
    if (!panel) return;
    clearTimeout(panel._revealTimer);
    panel._revealTimer = null;
    if (panel._revealFrame) {
      cancelAnimationFrame(panel._revealFrame);
      panel._revealFrame = 0;
    }
    if (panel._revealEnd) {
      panel.removeEventListener('transitionend', panel._revealEnd);
      panel._revealEnd = null;
    }
  }

  function scrollRegion(scroller, delta) {
    if (!delta || Math.abs(delta) < 1) return;
    if (motionReduced()) {
      if (scroller === window || !scroller) window.scrollBy({ top: delta, behavior: 'auto' });
      else scroller.scrollBy({ top: delta, behavior: 'auto' });
      return;
    }

    const isWindow = scroller === window || !scroller;
    const start = isWindow ? window.scrollY : scroller.scrollTop;
    const distance = delta;
    // Snappier than the previous 240–520ms ramp, but still eased at both ends.
    const duration = Math.min(380, Math.max(170, Math.abs(distance) * 0.22));
    // The clock starts on the first animation frame: rAF timestamps and
    // performance.now() can drift apart (throttled or virtualised clocks), and
    // mixing the two would stall the ramp at its start value.
    let started = 0;
    const token = ((isWindow ? window : scroller)._scrollToken || 0) + 1;
    (isWindow ? window : scroller)._scrollToken = token;

    const ease = (value) => 1 - Math.pow(1 - value, 3);
    function frame(now) {
      if ((isWindow ? window : scroller)._scrollToken !== token) return;
      if (!started) started = now;
      const progress = Math.min(1, Math.max(0, (now - started) / duration));
      const next = Math.round(start + distance * ease(progress));
      if (isWindow) window.scrollTo(0, next);
      else scroller.scrollTop = next;
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function clearRevealTimers(scope) {
    $$('.expand', scope).forEach((element) => cancelReveal(element));
  }

  /* ------------------------------------------------------------- note pop */

  const notePop = $('#notePop');
  const noteTitleEl = $('#notePopTitle');
  const noteBodyEl = $('#notePopBody');
  const noteCloseBtn = $('#notePopClose');
  let noteOpenId = null;
  let noteTrigger = null;

  const NOTE_GLYPH =
    '<svg viewBox="0 0 16 16" aria-hidden="true">' +
    '<circle cx="8" cy="8" r="6.15" fill="none" stroke="currentColor" stroke-width="1.3"/>' +
    '<path d="M8 7.15v4.05" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
    '<circle cx="8" cy="4.75" r="0.85" fill="currentColor"/>' +
    '</svg>';

  function noteEntry(id) {
    const entry = NOTES[id];
    if (!entry) return null;
    const lang = entry[state.lang] || entry.zh;
    return {
      title: lang.title,
      body: typeof lang.body === 'function' ? lang.body() : lang.body
    };
  }

  function noteButtonHtml(id) {
    const entry = noteEntry(id);
    if (!entry) return '';
    const label = t('noteAria', { term: entry.title });
    return '<button type="button" class="note-btn" data-note="' + esc(id) + '"' +
      ' aria-haspopup="dialog" aria-expanded="false" aria-controls="notePop"' +
      ' aria-label="' + esc(label) + '" title="' + esc(label) + '">' +
      NOTE_GLYPH + '</button>';
  }

  /** A text-button that opens a note (used for "CS Core vs. KA Core"). */
  function noteLinkHtml(id, label) {
    return '<button type="button" class="note-link" data-note="' + esc(id) + '"' +
      ' aria-haspopup="dialog" aria-expanded="false" aria-controls="notePop">' +
      '<span>' + esc(label) + '</span>' +
      '<span class="note-glyph" aria-hidden="true">' + NOTE_GLYPH + '</span>' +
      '</button>';
  }

  /** Fill every `[data-note-slot]` with its "i" button (KPI labels, legends). */
  function renderNoteSlots() {
    const lang = state.lang;
    $$('[data-note-slot]').forEach((slot) => {
      const id = slot.dataset.noteSlot;
      const key = id + '|' + lang;
      if (slot.dataset.noteKey === key) return;
      slot.innerHTML = noteButtonHtml(id);
      slot.dataset.noteKey = key;
    });
    syncNoteExpanded();
    if (noteOpenId) positionNote();
  }

  function syncNoteExpanded() {
    const open = notePop && !notePop.hidden;
    $$('[data-note]').forEach((node) => {
      const on = open && node.dataset.note === noteOpenId &&
        (!noteTrigger || !noteTrigger.isConnected || node === noteTrigger);
      node.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  }

  function noteAnchor() {
    if (noteTrigger && noteTrigger.isConnected) return noteTrigger;
    if (!noteOpenId) return null;
    return $$('[data-note]').find((node) => node.dataset.note === noteOpenId && node.isConnected) || null;
  }

  function positionNote() {
    if (!notePop || notePop.hidden) return;
    const anchor = noteAnchor();
    if (!anchor) return;
    const pad = 12;
    const gap = 8;
    // clientWidth/Height describe the layout viewport; innerWidth can include
    // a scrollbar and would let the panel slip past the right edge.
    const viewWidth = document.documentElement.clientWidth || window.innerWidth;
    const viewHeight = document.documentElement.clientHeight || window.innerHeight;
    const rect = anchor.getBoundingClientRect();
    let minLeft = pad;
    let maxRight = viewWidth - pad;
    // A note opened inside the drawer stays inside the panel instead of
    // hanging over the blurred page behind it.
    const drawerEl = anchor.closest('#drawer');
    if (drawerEl) {
      const panel = drawerEl.getBoundingClientRect();
      minLeft = Math.max(minLeft, panel.left + 10);
      maxRight = Math.min(maxRight, panel.right - 10);
    }
    // Cap the panel to the space it actually has, so the width never pushes it
    // off-screen (narrow phones, drawer at 680px, …).
    notePop.style.maxWidth = Math.max(200, maxRight - minLeft) + 'px';
    notePop.style.maxHeight = Math.max(180, Math.min(430, viewHeight - pad * 2)) + 'px';

    const box = notePop.getBoundingClientRect();
    let left = rect.left + rect.width / 2 - box.width / 2;
    left = Math.max(minLeft, Math.min(left, maxRight - box.width));
    let top = rect.bottom + gap;
    if (top + box.height > viewHeight - pad) {
      const above = rect.top - gap - box.height;
      top = above >= pad ? above : Math.max(pad, viewHeight - pad - box.height);
    }
    notePop.style.left = Math.round(left) + 'px';
    notePop.style.top = Math.round(top) + 'px';

    // Final safety pass: whatever the content did to the box, keep it on screen.
    const final = notePop.getBoundingClientRect();
    if (final.right > viewWidth - 4) {
      notePop.style.left = Math.max(4, Math.round(left - (final.right - (viewWidth - 4)))) + 'px';
    }
    if (final.top < 4) {
      notePop.style.top = '4px';
    } else if (final.bottom > viewHeight - 4) {
      notePop.style.top = Math.max(4, Math.round(top - (final.bottom - (viewHeight - 4)))) + 'px';
    }
  }

  function openNote(id, trigger) {
    const entry = noteEntry(id);
    if (!entry || !notePop) return;
    noteTitleEl.textContent = entry.title;
    noteBodyEl.innerHTML = entry.body;
    notePop.classList.toggle('is-wide', !!(NOTES[id] && NOTES[id].wide));
    noteOpenId = id;
    noteTrigger = trigger || null;
    notePop.hidden = false;
    notePop.scrollTop = 0;
    positionNote();
    // Layout can settle a frame or two later (fonts, wrapping, the drawer
    // slide-in), so re-measure before the popover is read.
    requestAnimationFrame(() => { if (!notePop.hidden) positionNote(); });
    clearTimeout(notePop._reposition);
    notePop._reposition = setTimeout(() => { if (!notePop.hidden) positionNote(); }, 160);
    syncNoteExpanded();
    try { notePop.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }

  function closeNote(returnFocus) {
    if (!notePop || notePop.hidden) return;
    const anchor = noteAnchor();
    notePop.hidden = true;
    noteBodyEl.innerHTML = '';
    noteOpenId = null;
    syncNoteExpanded();
    if (returnFocus && anchor) {
      try { anchor.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
    noteTrigger = null;
  }

  function toggleNote(id, trigger) {
    if (!notePop) return;
    if (!notePop.hidden && noteOpenId === id) closeNote(true);
    else openNote(id, trigger);
  }

  /** Re-render an open note after a language switch. */
  function refreshOpenNote() {
    if (!notePop || notePop.hidden || !noteOpenId) return;
    openNote(noteOpenId, noteAnchor());
  }

  /* ------------------------------------------------------------------ KPIs */

  function renderKpis(options) {
    options = options || {};
    const animate = options.animate !== false;
    const list = filteredAreas();
    const sum = totalsOf(list);
    const host = $('#kpis');
    const filteredTag = isFiltered()
      ? '<span class="kpi-tag">' + esc(t('kpiFiltered')) + '</span>'
      : '';

    const byGroup = GROUPS.map((group) => {
      const sub = list.filter((area) => area.group === group.id);
      return { group: group, areas: sub.length };
    }).filter((entry) => entry.areas > 0);

    const biggestUnits = list.slice().sort((a, b) => b.counts.units - a.counts.units)[0];
    const averageUnits = list.length ? sum.units / list.length : 0;

    const cards = [
      {
        key: 'hours',
        hero: true,
        label: t('kpiHours'),
        value: sum.total,
        unit: t('hourUnit'),
        extra: filteredTag,
        sub:
          '<span class="kpi-sub-item">CS Core ' + fmt(sum.cs) +
          '<span class="note-slot" data-note-slot="cs"></span></span>' +
          '<span class="sep">·</span>' +
          '<span class="kpi-sub-item">KA Core ' + fmt(sum.ka) +
          '<span class="note-slot" data-note-slot="ka"></span></span>',
        bar:
          '<div class="kpi-bar" aria-hidden="true">' +
          '<span style="width:' + (sum.total ? (sum.cs / sum.total) * 100 : 0) + '%;background:var(--cs)"></span>' +
          '<span style="width:' + (sum.total ? (sum.ka / sum.total) * 100 : 0) + '%;background:var(--ka)"></span>' +
          '</div>',
        noteLine: noteLinkHtml('csKa', t('noteCsKaLink'))
      },
      {
        key: 'areas',
        label: t('kpiAreas'),
        value: list.length,
        unit: t('unitArea'),
        sub: '<span>' + esc(t('kpiGroups', { n: byGroup.length })) + '</span>',
        bar: ''
      },
      {
        key: 'units',
        label: t('kpiUnits'),
        value: sum.units,
        unit: t('unitUnit'),
        sub:
          '<span>' + esc(t('kpiAvgPerArea', { n: averageUnits.toFixed(1) })) + '</span>' +
          (biggestUnits
            ? '<span class="sep">·</span><span>' + esc(t('kpiMost', { abbr: biggestUnits.abbr, n: fmt(biggestUnits.counts.units) })) + '</span>'
            : '') +
          '<span class="note-slot" data-note-slot="abbr"></span>',
        bar: ''
      },
      {
        key: 'topics',
        label: t('kpiTopics'),
        note: 'topics',
        value: sum.topics,
        unit: '',
        sub: '<span>' + esc(t('kpiTopicSplit', {
          cs: fmt(sum.csTopics),
          ka: fmt(sum.kaTopics),
          non: fmt(sum.nonCoreTopics)
        })) + '</span>',
        bar: ''
      },
      {
        key: 'outcomes',
        label: t('kpiOutcomes'),
        note: 'outcomes',
        value: sum.outcomes,
        unit: '',
        sub: '<span>' + esc(t('kpiOutcomeEntries', { n: fmt(STATS.outcomeItems) })) + '</span>',
        bar: ''
      }
    ];

    host.innerHTML = cards.map((card) =>
      '<article class="kpi' + (card.hero ? ' kpi--hero' : '') + '">' +
      '<p class="kpi-label"><span>' + esc(card.label) + '</span>' +
      (card.note ? '<span class="note-slot" data-note-slot="' + esc(card.note) + '"></span>' : '') +
      (card.extra || '') + '</p>' +
      '<p class="kpi-value"><b data-kpi-num="' + esc(card.key) + '" data-kpi-target="' + card.value + '">' +
      fmt(card.value) + '</b>' +
      (card.unit ? '<span class="unit">' + esc(card.unit) + '</span>' : '') +
      '</p>' +
      '<p class="kpi-sub">' + card.sub + '</p>' +
      (card.bar || '') +
      (card.noteLine ? '<p class="kpi-note-line">' + card.noteLine + '</p>' : '') +
      '</article>'
    ).join('');

    const previous = state.kpiValues || {};
    const next = {};
    $$('[data-kpi-num]', host).forEach((element) => {
      const key = element.dataset.kpiNum;
      const target = Number(element.dataset.kpiTarget);
      next[key] = target;
      const from = animate && isFinite(previous[key]) ? previous[key] : target;
      animateNumber(element, from, target);
    });
    state.kpiValues = next;
    renderNoteSlots();
  }

  /* ------------------------------------------------------------------ bars */

  function renderBars(options) {
    options = options || {};
    const animate = options.animate !== false;
    const list = filteredAreas().slice().sort((a, b) => metricValue(b) - metricValue(a));
    const host = $('#hoursBars');
    const foot = $('#hoursFoot');

    const previous = new Map();
    if (animate) {
      $$('.bar-row', host).forEach((row) => {
        previous.set(row.dataset.area, row.getBoundingClientRect());
      });
    }

    if (!list.length) {
      host.innerHTML = '<div class="empty">' + esc(t('empty')) + '</div>';
      foot.textContent = '';
      return;
    }

    const max = Math.max.apply(null, list.map(metricValue));
    const scale = niceScale(max, 4);
    const stepPct = (scale.step / scale.max) * 100;

    const axis =
      '<div class="bars-axis" aria-hidden="true">' +
      '<span></span>' +
      '<div class="axis-track">' +
      scale.ticks.map((value) =>
        '<span style="left:' + (value / scale.max) * 100 + '%">' + fmt(value) + '</span>'
      ).join('') +
      '</div>' +
      '<span></span>' +
      '</div>';

    const rows = list.map((area) => {
      const value = metricValue(area);
      const width = scale.max ? (value / scale.max) * 100 : 0;
      const color = state.metric === 'cs'
        ? 'var(--cs)'
        : state.metric === 'ka'
          ? 'var(--ka)'
          : areaColor(area);
      return (
        '<button type="button" class="bar-row' + (state.openArea === area.id ? ' is-open' : '') + '"' +
        ' data-area="' + esc(area.id) + '"' +
        ' aria-label="' + esc(areaName(area) + ' ' + fmt(value) + ' ' + t('hourUnit')) + '">' +
        '<span class="bar-label"><span class="bl-abbr">' + esc(area.abbr) + '</span>' +
        '<span class="bl-name">' + esc(areaName(area)) + '</span></span>' +
        '<span class="bar-track" style="background-size:' + stepPct + '% 100%">' +
        '<span class="bar-fill" style="--c:' + color + ';width:' + width.toFixed(2) + '%"></span>' +
        '</span>' +
        '<span class="bar-value">' + fmt(value) + '</span>' +
        '</button>'
      );
    }).join('');

    host.innerHTML = axis + rows;

    if (animate && previous.size && !motionReduced()) {
      $$('.bar-row', host).forEach((row, index) => {
        const oldBox = previous.get(row.dataset.area);
        if (!oldBox) {
          row.classList.add('row-anim');
          row.style.setProperty('--i', index);
          return;
        }
        const newBox = row.getBoundingClientRect();
        const deltaY = oldBox.top - newBox.top;
        if (Math.abs(deltaY) > 1) {
          row.animate(
            [{ transform: 'translateY(' + deltaY + 'px)' }, { transform: 'none' }],
            { duration: 360, easing: 'cubic-bezier(.22,.68,0,1)' }
          );
        }
      });
    }

    const all = totalsOf(AREAS);
    const filteredSum = totalsOf(filteredAreas());
    foot.textContent = isFiltered()
      ? t('footTotalFiltered', { n: fmt(filteredSum.total), all: fmt(all.total) })
      : t('footTotal', { n: fmt(filteredSum.total) });

    $$('.bar-row', host).forEach((row) => {
      const area = AREA_BY_ID.get(row.dataset.area);
      row.addEventListener('click', () => openDrawer(area.id));
      row.addEventListener('mouseenter', (event) => {
        showTip(
          '<b>' + esc(areaName(area)) + '</b>' +
          '<div class="tt-row"><span>CS Core</span><span>' + fmt(area.hours.cs) + '</span></div>' +
          '<div class="tt-row"><span>KA Core</span><span>' + fmt(area.hours.ka) + '</span></div>' +
          '<div class="tt-row"><span>' + esc(t('colTotal')) + '</span><span>' + fmt(area.hours.total) + '</span></div>' +
          '<div class="tt-row"><span>' + esc(t('colUnits')) + '</span><span>' + fmt(area.counts.units) + '</span></div>',
          event
        );
      });
      row.addEventListener('mousemove', queueTip);
      row.addEventListener('mouseleave', hideTip);
    });
  }

  /* ------------------------------------------------------------- share card */

  function areaLabelLines(area) {
    if (state.lang === 'en') {
      return ROSE_LABELS_EN[area.abbr] || [area.nameEn || area.abbr];
    }
    if (ROSE_LABELS_ZH[area.abbr]) return ROSE_LABELS_ZH[area.abbr];
    const chars = Array.from(area.nameZh || area.abbr);
    if (chars.length <= 5) return [chars.join('')];
    const mid = Math.ceil(chars.length / 2);
    return [chars.slice(0, mid).join(''), chars.slice(mid).join('')];
  }

  function renderShare(options) {
    options = options || {};
    const list = filteredAreas();
    const sum = totalsOf(list);
    const topicTotals = list.reduce((acc, area) => {
      acc.cs += area.counts.csTopics;
      acc.ka += area.counts.kaTopics;
      acc.non += area.counts.nonCoreTopics;
      acc.total += area.counts.topics;
      return acc;
    }, { cs: 0, ka: 0, non: 0, total: 0 });
    const host = $('#rose');
    const legend = $('#shareLegend');
    const groupHost = $('#groupStack');
    const previousRose = new Map();
    let previousCenter = null;
    if (options.animate === true && !motionReduced()) {
      $$('.rose-petal', host).forEach((petal) => {
        const label = host.querySelector('.rose-label-group[data-area="' + cssEscape(petal.dataset.area) + '"]');
        const labelBox = label ? label.getBoundingClientRect() : null;
        previousRose.set(petal.dataset.area, {
          paths: [...petal.querySelectorAll('path')].map((path) => path.getAttribute('d')),
          label: labelBox ? { x: labelBox.left + labelBox.width / 2, y: labelBox.top + labelBox.height / 2 } : null
        });
      });
      const oldCenter = host.querySelector('.rose-center b');
      if (oldCenter) previousCenter = parseInt(oldCenter.textContent.replace(/[^\d]/g, ''), 10);
    }
    const parts = GROUPS.map((group) => {
      const sub = list.filter((area) => area.group === group.id);
      return {
        group: group,
        count: sub.length,
        cs: sub.reduce((n, area) => n + area.hours.cs, 0),
        ka: sub.reduce((n, area) => n + area.hours.ka, 0)
      };
    }).filter((part) => part.count);

    if (!topicTotals.total) {
      host.innerHTML = '<div class="empty" style="min-height:150px;width:160px">' + esc(t('empty')) + '</div>';
      legend.innerHTML = '';
      const key = $('#roseNameKey');
      if (key) key.innerHTML = '';
    } else {
      const petalsList = list
        .filter((area) => area.counts.topics > 0)
        .slice()
        .sort((a, b) => {
          const groupDelta = GROUP_INDEX.get(a.group) - GROUP_INDEX.get(b.group);
          return groupDelta || b.counts.topics - a.counts.topics;
        });
      const count = petalsList.length;
      const step = 360 / count;
      const gap = count > 1 ? Math.min(2.4, step * 0.16) : 0;
      const span = count > 1 ? step - gap : 359.99;
      const rIn = 62;
      const rOut = 200;
      const center = 320;
      const maxTopics = petalsList.reduce((n, area) => Math.max(n, area.counts.topics), 0) || 1;
      const radiusOf = (value) => rIn + (rOut - rIn) * Math.sqrt(Math.max(0, value) / maxTopics);
      const point = (radius, angle) => {
        const rad = (angle - 90) * Math.PI / 180;
        return (center + radius * Math.cos(rad)).toFixed(2) + ' ' +
          (center + radius * Math.sin(rad)).toFixed(2);
      };
      const ring = (inner, outer, start, end) => {
        const large = end - start > 180 ? 1 : 0;
        return 'M' + point(outer, start) +
          ' A' + outer + ' ' + outer + ' 0 ' + large + ' 1 ' + point(outer, end) +
          ' L' + point(inner, end) +
          ' A' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + point(inner, start) + ' Z';
      };

      const petals = petalsList.map((area, index) => {
        const start = -90 + index * step + gap / 2;
        const end = start + span;
        const outer = radiusOf(area.counts.topics);
        const total = area.counts.topics || 1;
        const segments = [
          { value: area.counts.csTopics, fill: 'var(--cs)' },
          { value: area.counts.kaTopics, fill: 'var(--ka)' },
          { value: area.counts.nonCoreTopics, fill: 'var(--non)' }
        ];
        let cursor = rIn;
        const thickness = outer - rIn;
        const paths = segments.map((segment) => {
          const next = cursor + thickness * (segment.value / total);
          const path = next - cursor > 0.001
            ? '<path d="' + ring(cursor, next, start, end) + '" fill="' + segment.fill + '"/>'
            : '';
          cursor = next;
          return path;
        }).join('');
        return '<g class="rose-petal" data-area="' + esc(area.id) + '">' + paths + '</g>';
      }).join('');

      const labels = petalsList.map((area, index) => {
        const angle = -90 + index * step + step / 2;
        const rad = (angle - 90) * Math.PI / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const ringRadius = index % 2 ? 235 : 210;
        const anchor = cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle';
        const x = center + ringRadius * cos + (anchor === 'start' ? 4 : anchor === 'end' ? -4 : 0);
        const y = center + ringRadius * sin;
        const lines = areaLabelLines(area);
        const tspans = lines.map((line, lineIndex) =>
          '<tspan x="' + x.toFixed(2) + '" dy="' +
          (lineIndex === 0 ? (lines.length > 1 ? '-0.58em' : '0') : '1.16em') + '">' +
          esc(line) + '</tspan>'
        ).join('');
        return (
          '<g class="rose-label-group" data-area="' + esc(area.id) + '">' +
          '<line class="rose-leader" x1="' + (center + (rOut + 3) * cos).toFixed(2) + '" y1="' +
          (center + (rOut + 3) * sin).toFixed(2) + '" x2="' +
          (center + (ringRadius - 9) * cos).toFixed(2) + '" y2="' +
          (center + (ringRadius - 9) * sin).toFixed(2) + '"/>' +
          '<circle class="rose-dot" cx="' + (center + (rOut + 3) * cos).toFixed(2) + '" cy="' +
          (center + (rOut + 3) * sin).toFixed(2) + '" r="1.8"/>' +
          '<text class="rose-label" x="' + x.toFixed(2) + '" y="' + y.toFixed(2) +
          '" text-anchor="' + anchor + '" dominant-baseline="middle">' + tspans + '</text>' +
          '</g>'
        );
      }).join('');

      host.innerHTML =
        '<svg viewBox="0 0 640 640" role="img" aria-label="' +
        esc(t('roseAria', {
          n: count,
          cs: fmt(topicTotals.cs),
          ka: fmt(topicTotals.ka),
          non: fmt(topicTotals.non)
        })) + '">' +
        petals +
        '<g class="rose-labels">' + labels + '</g>' +
        '</svg>' +
        '<div class="rose-center"><b>' + fmt(topicTotals.total) + '</b><span>' + esc(t('topicUnit')) + '</span></div>';

      const key = $('#roseNameKey');
      if (key) {
        key.innerHTML = petalsList.map((area) =>
          '<li><span class="rnk-abbr">' + esc(area.abbr) + '</span>' +
          '<span class="rnk-name">' + esc(areaName(area)) + '</span></li>'
        ).join('');
      }

      if (options.animate === true && !motionReduced() && previousRose.size) {
        const chart = host.querySelector('svg');
        const scale = (chart.getBoundingClientRect().width || 500) / 640;
        $$('.rose-petal', host).forEach((petal) => {
          const old = previousRose.get(petal.dataset.area);
          if (!old) return;
          const paths = [...petal.querySelectorAll('path')];
          if (paths.length !== old.paths.length) return;
          paths.forEach((path, index) => {
            const next = path.getAttribute('d');
            if (!old.paths[index] || old.paths[index] === next) return;
            path.animate(
              [{ d: 'path("' + old.paths[index] + '")' }, { d: 'path("' + next + '")' }],
              { duration: 560, easing: 'cubic-bezier(.22,.68,0,1)' }
            );
          });
        });
        $$('.rose-label-group', host).forEach((group) => {
          const old = previousRose.get(group.dataset.area);
          if (!old || !old.label) return;
          const box = group.getBoundingClientRect();
          const dx = (old.label.x - (box.left + box.width / 2)) / scale;
          const dy = (old.label.y - (box.top + box.height / 2)) / scale;
          if (Math.abs(dx) + Math.abs(dy) < 1) return;
          group.animate(
            [{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }],
            { duration: 560, easing: 'cubic-bezier(.22,.68,0,1)' }
          );
        });
        const oldCenter = host.querySelector('.rose-center b');
        if (oldCenter && previousCenter != null) animateNumber(oldCenter, previousCenter, topicTotals.total);
      }

      $$('.rose-petal', host).forEach((petal) => {
        const area = AREA_BY_ID.get(petal.dataset.area);
        petal.addEventListener('click', () => openDrawer(area.id));
        petal.addEventListener('mouseenter', (event) => {
          showTip(
            '<b>' + esc(areaName(area)) + '</b>' +
            '<div class="tt-row"><span>CS Core</span><span>' + fmt(area.counts.csTopics) + '</span></div>' +
            '<div class="tt-row"><span>KA Core</span><span>' + fmt(area.counts.kaTopics) + '</span></div>' +
            '<div class="tt-row"><span>' + esc(t('legendNon')) + '</span><span>' + fmt(area.counts.nonCoreTopics) + '</span></div>' +
            '<div class="tt-row"><span>' + esc(t('colTotal')) + '</span><span>' + fmt(area.counts.topics) + '</span></div>' +
            '<div class="tt-row"><span>' + esc(t('colUnits')) + '</span><span>' + fmt(area.counts.units) + '</span></div>',
            event
          );
        });
        petal.addEventListener('mousemove', queueTip);
        petal.addEventListener('mouseleave', hideTip);
      });

      legend.innerHTML = [
        { cls: 'dot--cs', name: 'CS Core', value: topicTotals.cs },
        { cls: 'dot--ka', name: 'KA Core', value: topicTotals.ka },
        { cls: 'dot--non', name: t('legendNon'), value: topicTotals.non }
      ].map((entry) =>
        '<li><span class="dot ' + entry.cls + '"></span>' +
        '<span class="sl-name">' + esc(entry.name) + '</span>' +
        '<span class="sl-pct">' + pct(entry.value, topicTotals.total, 0) + '</span></li>'
      ).join('');
    }

    $('#groupTotalNote').textContent = t('groupTotalNote', { n: fmt(sum.total) });

    if (!parts.length || !sum.total) {
      groupHost.innerHTML = '';
      return;
    }

    const groupMax = Math.max.apply(null, parts.map((part) => part.cs + part.ka)) || 1;
    const previousGroups = new Map();
    if (options.animate === true && !motionReduced()) {
      $$('.g-row', groupHost).forEach((row) => {
        const cs = row.querySelector('.g-cs');
        const ka = row.querySelector('.g-ka');
        previousGroups.set(row.dataset.group, {
          box: row.getBoundingClientRect(),
          cs: cs ? { left: cs.style.left, width: cs.style.width } : null,
          ka: ka ? { left: ka.style.left, width: ka.style.width } : null
        });
      });
    }
    groupHost.innerHTML = parts.map((part, index) => {
      const total = part.cs + part.ka;
      const width = (total / groupMax) * 100;
      const csWidth = total ? (part.cs / total) * 100 : 0;
      return (
        '<div class="g-row" data-group="' + esc(part.group.id) + '" style="--i:' + index + '">' +
        '<span class="g-name"><i style="background:' + part.group.color + '"></i><span>' +
        esc(groupName(part.group)) + '</span></span>' +
        '<span class="g-bar" title="' + esc(groupName(part.group) + ' CS ' + fmt(part.cs) + ' / KA ' + fmt(part.ka)) + '">' +
        '<span class="g-cs" style="left:0;width:' + ((width * csWidth) / 100).toFixed(2) + '%"></span>' +
        '<span class="g-ka" style="left:' + ((width * csWidth) / 100).toFixed(2) + '%;width:' +
        (width - (width * csWidth) / 100).toFixed(2) + '%"></span>' +
        '</span>' +
        '<span class="g-val">' + fmt(total) + '</span>' +
        '</div>'
      );
    }).join('');

    if (previousGroups.size && options.animate === true && !motionReduced()) {
      $$('.g-row', groupHost).forEach((row) => {
        const old = previousGroups.get(row.dataset.group);
        if (!old) return;
        const box = row.getBoundingClientRect();
        const deltaY = old.box.top - box.top;
        if (Math.abs(deltaY) > 1) {
          row.animate(
            [{ transform: 'translateY(' + deltaY + 'px)' }, { transform: 'none' }],
            { duration: 420, easing: 'cubic-bezier(.22,.68,0,1)' }
          );
        }
        [['.g-cs', old.cs], ['.g-ka', old.ka]].forEach(([selector, before]) => {
          const bar = row.querySelector(selector);
          if (!bar || !before) return;
          if (before.left === bar.style.left && before.width === bar.style.width) return;
          bar.animate(
            [{ left: before.left, width: before.width }, { left: bar.style.left, width: bar.style.width }],
            { duration: 480, easing: 'cubic-bezier(.22,.68,0,1)' }
          );
        });
      });
    }
  }

  /* ---------------------------------------------------------- topic rows */

  function renderTopicRows(options) {
    options = options || {};
    const animate = options.animate !== false;
    const list = filteredAreas().slice().sort((a, b) => b.counts.topics - a.counts.topics);
    const host = $('#topicRows');
    const previous = new Map();
    if (animate && !motionReduced()) {
      $$('.topic-row', host).forEach((row) => previous.set(row.dataset.area, row.getBoundingClientRect()));
    }

    if (!list.length) {
      host.innerHTML = '<div class="empty">' + esc(t('empty')) + '</div>';
      return;
    }

    host.innerHTML = list.map((area, index) => {
      const cs = area.counts.csTopics;
      const ka = area.counts.kaTopics;
      const non = area.counts.nonCoreTopics;
      return (
        '<button type="button" class="topic-row' + (state.openArea === area.id ? ' is-open' : '') + '"' +
        ' style="--i:' + index + '" data-area="' + esc(area.id) + '"' +
        ' aria-label="' + esc(areaName(area) + ' · ' + t('dTopicsCount', { n: area.counts.topics })) + '">' +
        '<span class="tr-label"><span class="tr-abbr">' + esc(area.abbr) + '</span>' +
        '<span class="tr-name">' + esc(areaName(area)) + '</span></span>' +
        '<span class="topic-track">' +
        (cs ? '<span style="flex:' + cs + ' 1 0;background:var(--cs)"></span>' : '') +
        (ka ? '<span style="flex:' + ka + ' 1 0;background:var(--ka)"></span>' : '') +
        (non ? '<span style="flex:' + non + ' 1 0;background:var(--non)"></span>' : '') +
        '</span>' +
        '<span class="topic-total">' + fmt(area.counts.topics) + '</span>' +
        '</button>'
      );
    }).join('');

    if (previous.size && animate && !motionReduced()) {
      $$('.topic-row', host).forEach((row) => {
        const oldBox = previous.get(row.dataset.area);
        if (!oldBox) return;
        const newBox = row.getBoundingClientRect();
        const deltaY = oldBox.top - newBox.top;
        if (Math.abs(deltaY) > 1) {
          row.animate(
            [{ transform: 'translateY(' + deltaY + 'px)' }, { transform: 'none' }],
            { duration: 380, easing: 'cubic-bezier(.22,.68,0,1)' }
          );
        }
      });
    }

    $$('.topic-row', host).forEach((row) => {
      const area = AREA_BY_ID.get(row.dataset.area);
      row.addEventListener('click', () => openDrawer(area.id));
      row.addEventListener('mouseenter', (event) => {
        showTip(
          '<b>' + esc(areaName(area)) + '</b>' +
          '<div class="tt-row"><span>CS Core</span><span>' + fmt(area.counts.csTopics) + '</span></div>' +
          '<div class="tt-row"><span>KA Core</span><span>' + fmt(area.counts.kaTopics) + '</span></div>' +
          '<div class="tt-row"><span>' + esc(t('legendNon')) + '</span><span>' + fmt(area.counts.nonCoreTopics) + '</span></div>' +
          '<div class="tt-row"><span>' + esc(t('colTotal')) + '</span><span>' + fmt(area.counts.topics) + '</span></div>',
          event
        );
      });
      row.addEventListener('mousemove', queueTip);
      row.addEventListener('mouseleave', hideTip);
    });
  }

  /* -------------------------------------------------------------- outcomes */

  function squarify(items, width, height) {
    const total = items.reduce((n, item) => n + item.value, 0);
    if (!total || width <= 0 || height <= 0) return [];
    const scale = (width * height) / total;
    let remaining = items
      .slice()
      .sort((a, b) => b.value - a.value)
      .map((item) => ({ item: item, area: item.value * scale }));
    const rects = [];
    let row = [];
    let rowArea = 0;
    let x = 0;
    let y = 0;
    let w = width;
    let h = height;

    const worst = (candidate, side) => {
      const sum = candidate.reduce((n, node) => n + node.area, 0);
      let max = 0;
      let min = Infinity;
      candidate.forEach((node) => {
        max = Math.max(max, node.area);
        min = Math.min(min, node.area);
      });
      return Math.max((side * side * max) / (sum * sum), (sum * sum) / (side * side * min));
    };

    const placeRow = () => {
      if (!row.length) return;
      if (w >= h) {
        const columnWidth = rowArea / h;
        let cursorY = y;
        row.forEach((node) => {
          const tileHeight = node.area / columnWidth;
          rects.push({ item: node.item, x: x, y: cursorY, w: columnWidth, h: tileHeight });
          cursorY += tileHeight;
        });
        x += columnWidth;
        w -= columnWidth;
      } else {
        const rowHeight = rowArea / w;
        let cursorX = x;
        row.forEach((node) => {
          const tileWidth = node.area / rowHeight;
          rects.push({ item: node.item, x: cursorX, y: y, w: tileWidth, h: rowHeight });
          cursorX += tileWidth;
        });
        y += rowHeight;
        h -= rowHeight;
      }
      row = [];
      rowArea = 0;
    };

    while (remaining.length) {
      const side = Math.min(w, h);
      const next = remaining[0];
      const candidate = row.concat(next);
      if (!row.length || worst(candidate, side) <= worst(row, side)) {
        row = candidate;
        rowArea += next.area;
        remaining.shift();
      } else {
        placeRow();
      }
    }
    placeRow();
    return rects;
  }

  function renderOutcomes(options) {
    options = options || {};
    const animate = options.animate === true;
    const list = filteredAreas();
    const host = $('#outcomesMap');
    if (!host) return;
    const legend = $('#outcomesLegend');
    const foot = $('#outcomesFoot');
    const previous = new Map();
    if (animate && !motionReduced()) {
      $$('.outcome-tile', host).forEach((tile) => {
        const bg = tile.querySelector('.o-bg');
        if (!bg) return;
        previous.set(tile.dataset.area, {
          x: parseFloat(bg.getAttribute('x')),
          y: parseFloat(bg.getAttribute('y')),
          w: parseFloat(bg.getAttribute('width')),
          h: parseFloat(bg.getAttribute('height'))
        });
      });
    }
    const items = list
      .map((area) => ({ area: area, value: area.counts.outcomes }))
      .filter((item) => item.value > 0);
    const total = items.reduce((n, item) => n + item.value, 0);

    if (!items.length) {
      host.innerHTML = '<div class="empty">' + esc(t('empty')) + '</div>';
      legend.innerHTML = '';
      if (foot) foot.textContent = '';
      return;
    }

    const hostWidth = Math.max(280, Math.floor(host.clientWidth || 640));
    const W = hostWidth < 520 ? 420 : 640;
    const H = W < 520 ? 460 : 420;
    outcomesWidth = hostWidth;
    const rects = squarify(items, W, H);
    const used = GROUPS.filter((group) => list.some((area) => area.group === group.id));
    legend.innerHTML = used.map((group) =>
      '<li><span class="dot" style="background:' + group.color + '"></span>' + esc(groupName(group)) + '</li>'
    ).join('');

    const defs = [];
    const tiles = rects.map((rect, index) => {
      const area = rect.item.area;
      const group = GROUPS.find((entry) => entry.id === area.group);
      const gap = 2.5;
      const x = rect.x + gap;
      const y = rect.y + gap;
      const w = Math.max(0, rect.w - gap * 2);
      const h = Math.max(0, rect.h - gap * 2);
      if (w < 10 || h < 10) return '';
      const clipId = 'outcome-clip-' + index;
      defs.push('<clipPath id="' + clipId + '"><rect x="' + x.toFixed(2) + '" y="' + y.toFixed(2) +
        '" width="' + w.toFixed(2) + '" height="' + h.toFixed(2) + '" rx="7"/></clipPath>');
      const lines = areaLabelLines(area);
      const minNameHeight = lines.length > 1 ? 82 : 66;
      const showName = w >= (state.lang === 'en' ? 104 : 88) && h >= minNameHeight;
      const name = showName ? lines.map((line, lineIndex) =>
        '<tspan x="' + (x + 10).toFixed(2) + '" y="' + (y + 35 + lineIndex * 14).toFixed(2) + '">' +
        esc(line) + '</tspan>'
      ).join('') : '';
      return (
        '<g class="outcome-tile" data-area="' + esc(area.id) +
        '" tabindex="0" role="button" style="--i:' + index + '" aria-label="' +
        esc(areaName(area) + ' · ' + t('colOutcomes') + ' ' + fmt(area.counts.outcomes)) + '">' +
        '<g clip-path="url(#' + clipId + ')">' +
        '<rect class="o-bg" x="' + x.toFixed(2) + '" y="' + y.toFixed(2) +
        '" width="' + w.toFixed(2) + '" height="' + h.toFixed(2) + '" rx="7" style="--c:' + group.color + '"/>' +
        '<rect class="o-mark" x="' + (x + 10).toFixed(2) + '" y="' + (y + 10).toFixed(2) +
        '" width="16" height="3" rx="1.5" fill="' + group.color + '"/>' +
        '<text class="o-abbr" x="' + (x + 10).toFixed(2) + '" y="' + (y + 24).toFixed(2) + '">' +
        esc(area.abbr) + '</text>' +
        (showName ? '<text class="o-name">' + name + '</text>' : '') +
        '<text class="o-value" x="' + (x + 10).toFixed(2) + '" y="' + (y + h - 10).toFixed(2) + '">' +
        fmt(area.counts.outcomes) + '</text>' +
        '</g>' +
        '</g>'
      );
    }).join('');

    host.innerHTML =
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
      esc(t('outcomesAria', { n: items.length, total: fmt(total) })) + '">' +
      '<defs>' + defs.join('') + '</defs>' + tiles + '</svg>';

    if (previous.size && animate && !motionReduced()) {
      $$('.outcome-tile', host).forEach((tile) => {
        const old = previous.get(tile.dataset.area);
        const bg = tile.querySelector('.o-bg');
        if (!old || !bg) return;
        const x = parseFloat(bg.getAttribute('x'));
        const y = parseFloat(bg.getAttribute('y'));
        const w = parseFloat(bg.getAttribute('width'));
        const h = parseFloat(bg.getAttribute('height'));
        if (!w || !h) return;
        const sx = old.w / w;
        const sy = old.h / h;
        const tx = old.x - x * sx;
        const ty = old.y - y * sy;
        if (!isFinite(sx) || !isFinite(sy)) return;
        tile.style.transformBox = 'view-box';
        tile.style.transformOrigin = '0 0';
        tile.animate(
          [{ transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + sx + ',' + sy + ')' }, { transform: 'none' }],
          { duration: 480, easing: 'cubic-bezier(.22,.68,0,1)' }
        );
      });
    }

    $$('.outcome-tile', host).forEach((tile) => {
      const area = AREA_BY_ID.get(tile.dataset.area);
      tile.addEventListener('click', () => openDrawer(area.id, { mode: 'outcomes' }));
      tile.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        openDrawer(area.id, { mode: 'outcomes' });
      });
      tile.addEventListener('mouseenter', (event) => {
        showTip(
          '<b>' + esc(areaName(area)) + '</b>' +
          '<div class="tt-row"><span>' + esc(t('colOutcomes')) + '</span><span>' + fmt(area.counts.outcomes) + '</span></div>' +
          '<div class="tt-row"><span>' + esc(t('colUnits')) + '</span><span>' + fmt(area.counts.units) + '</span></div>' +
          '<div class="tt-row"><span>' + esc(t('colTopics')) + '</span><span>' + fmt(area.counts.topics) + '</span></div>',
          event
        );
      });
      tile.addEventListener('mousemove', queueTip);
      tile.addEventListener('mouseleave', hideTip);
    });

    if (foot) foot.textContent = t('outcomesFoot', { n: fmt(total) });
  }

  function maybeResizeOutcomes() {
    const host = $('#outcomesMap');
    if (!host) return;
    if (Math.abs(host.clientWidth - outcomesWidth) > 8) renderOutcomes({ animate: false });
  }

  /* -------------------------------------------------------------- scatter */

  function renderScatter(options) {
    options = options || {};
    const animate = options.animate === true;
    const list = filteredAreas();
    const host = $('#scatter');
    if (!list.length) {
      host.innerHTML = '<div class="empty">' + esc(t('empty')) + '</div>';
      return;
    }
    const previous = new Map();
    if (animate && !motionReduced()) {
      $$('.s-bubble', host).forEach((group) => {
        const circle = group.querySelector('circle');
        if (!circle) return;
        previous.set(group.dataset.area, {
          x: parseFloat(circle.getAttribute('cx')),
          y: parseFloat(circle.getAttribute('cy'))
        });
      });
    }

    const hostWidth = Math.max(300, Math.floor(host.clientWidth || 760));
    const W = Math.min(860, hostWidth);
    const H = W < 520 ? 320 : W < 700 ? 360 : 480;
    const M = W < 520
      ? { top: 20, right: 18, bottom: 34, left: 42 }
      : { top: 22, right: 26, bottom: 38, left: 52 };
    scatterWidth = hostWidth;
    const innerW = W - M.left - M.right;
    const innerH = H - M.top - M.bottom;

    const xScale = niceScale(Math.max.apply(null, list.map((area) => area.counts.units)), 5);
    const yScale = niceScale(Math.max.apply(null, list.map((area) => area.hours.total)), 4);
    const maxTopics = Math.max.apply(null, list.map((area) => area.counts.topics)) || 1;

    const px = (value) => M.left + (value / xScale.max) * innerW;
    const py = (value) => M.top + innerH - (value / yScale.max) * innerH;
    const pr = (topics) => 5 + 12 * Math.sqrt(topics / maxTopics);

    const grid = yScale.ticks.map((value) =>
      '<line class="s-grid" x1="' + M.left + '" y1="' + py(value) + '" x2="' + (M.left + innerW) + '" y2="' + py(value) + '"/>'
    ).join('');
    const xGrid = xScale.ticks.map((value) =>
      '<line class="s-grid" x1="' + px(value) + '" y1="' + M.top + '" x2="' + px(value) + '" y2="' + (M.top + innerH) + '"/>'
    ).join('');

    const yLabels = yScale.ticks.map((value) =>
      '<text class="s-tick" x="' + (M.left - 10) + '" y="' + (py(value) + 4) + '" text-anchor="end">' + fmt(value) + '</text>'
    ).join('');
    const xLabels = xScale.ticks.map((value) =>
      '<text class="s-tick" x="' + px(value) + '" y="' + (M.top + innerH + 20) + '" text-anchor="middle">' + fmt(value) + '</text>'
    ).join('');

    const labeled = list.filter((area) => W >= 520
      ? area.hours.total >= 55 || area.counts.units >= 16
      : area.hours.total >= 74 || area.counts.units >= 20);

    /* Some areas share identical coordinates (GIT and SPD are both 12 units and
       74 hours). Push bubbles apart just enough to be clickable, then draw a
       hairline back to the true coordinate so the reading stays honest. */
    const points = list.map((area, index) => ({
      area: area,
      r: pr(area.counts.topics),
      tx: px(area.counts.units),
      ty: py(area.hours.total),
      x: px(area.counts.units),
      y: py(area.hours.total),
      index: index
    }));

    const GAP = 2.5;
    for (let iteration = 0; iteration < 160; iteration += 1) {
      let moved = false;
      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
          const p = points[i];
          const q = points[j];
          let dx = q.x - p.x;
          let dy = q.y - p.y;
          let distance = Math.sqrt(dx * dx + dy * dy);
          const needed = p.r + q.r + GAP;
          if (distance >= needed) continue;
          if (distance < 0.001) {
            const angle = (p.index * 2.399963) % (Math.PI * 2);
            dx = Math.cos(angle);
            dy = Math.sin(angle);
            distance = 1;
          }
          const push = (needed - distance) / 2;
          const ux = (dx / distance) * push;
          const uy = (dy / distance) * push;
          p.x -= ux;
          p.y -= uy;
          q.x += ux;
          q.y += uy;
          moved = true;
        }
      }
      points.forEach((point) => {
        point.x = Math.min(W - point.r - 2, Math.max(point.r + 2, point.x));
        point.y = Math.min(H - point.r - 2, Math.max(point.r + 2, point.y));
      });
      if (!moved) break;
    }

    /* GIT and SPD both sit at 12 units / 74 hours. The collision solver needs
       an arbitrary direction to separate them, and its result used to depend on
       which areas were filtered in, so the pair could swap sides between
       filters. Re-seat every exactly-coincident group around its resolved
       midpoint with a fixed orientation; the two bubbles then keep the same
       relative position while the group as a whole still follows the layout. */
    const coincident = new Map();
    points.forEach((point) => {
      const key = point.tx.toFixed(2) + ',' + point.ty.toFixed(2);
      if (!coincident.has(key)) coincident.set(key, []);
      coincident.get(key).push(point);
    });
    coincident.forEach((group) => {
      if (group.length < 2) return;
      group.sort((a, b) => a.area.abbr.localeCompare(b.area.abbr));
      const midX = group.reduce((sum, point) => sum + point.x, 0) / group.length;
      const midY = group.reduce((sum, point) => sum + point.y, 0) / group.length;
      if (group.length === 2) {
        const distance = group[0].r + group[1].r + GAP;
        const angle = -Math.PI / 6; // second bubble sits upper-right of the first
        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance;
        group[0].x = midX - dx / 2;
        group[0].y = midY - dy / 2;
        group[1].x = midX + dx / 2;
        group[1].y = midY + dy / 2;
      } else {
        const radius = Math.max.apply(null, group.map((point) => point.r)) + 3;
        group.forEach((point, index) => {
          const angle = -Math.PI / 2 + (index * Math.PI * 2) / group.length;
          point.x = midX + Math.cos(angle) * radius;
          point.y = midY + Math.sin(angle) * radius;
        });
      }
      const minX = Math.min.apply(null, group.map((point) => point.x - point.r));
      const maxX = Math.max.apply(null, group.map((point) => point.x + point.r));
      const minY = Math.min.apply(null, group.map((point) => point.y - point.r));
      const maxY = Math.max.apply(null, group.map((point) => point.y + point.r));
      let shiftX = 0;
      let shiftY = 0;
      if (minX < 2) shiftX = 2 - minX;
      else if (maxX > W - 2) shiftX = (W - 2) - maxX;
      if (minY < 2) shiftY = 2 - minY;
      else if (maxY > H - 2) shiftY = (H - 2) - maxY;
      if (shiftX || shiftY) {
        group.forEach((point) => {
          point.x += shiftX;
          point.y += shiftY;
        });
      }
    });

    const leads = points
      .filter((point) => Math.abs(point.x - point.tx) > 1 || Math.abs(point.y - point.ty) > 1)
      .map((point) =>
        '<line class="s-lead" data-area="' + esc(point.area.id) + '"' +
        ' x1="' + point.tx.toFixed(1) + '" y1="' + point.ty.toFixed(1) +
        '" x2="' + point.x.toFixed(1) + '" y2="' + point.y.toFixed(1) + '"/>' +
        '<circle class="s-anchor" data-area="' + esc(point.area.id) + '"' +
        ' cx="' + point.tx.toFixed(1) + '" cy="' + point.ty.toFixed(1) + '" r="1.7"/>'
      ).join('');

    const bubbles = points.slice().sort((a, b) => b.r - a.r).map((point) => {
      const area = point.area;
      const showLabel = labeled.indexOf(area) !== -1;
      return (
        '<g class="s-bubble" data-area="' + esc(area.id) + '" style="--c:' + areaColor(area) + '" tabindex="0" role="button"' +
        ' aria-label="' + esc(areaName(area)) + '">' +
        '<circle cx="' + point.x.toFixed(1) + '" cy="' + point.y.toFixed(1) + '" r="' + point.r.toFixed(1) + '" fill="var(--c)" fill-opacity=".8"/>' +
        (showLabel
          ? '<text class="s-label" x="' + point.x.toFixed(1) + '" y="' + (point.y - point.r - 6).toFixed(1) + '" text-anchor="middle">' + esc(area.abbr) + '</text>'
          : '') +
        '</g>'
      );
    }).join('');

    host.innerHTML =
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('cardScatterTitle')) + '">' +
      grid + xGrid +
      '<line class="s-axis" x1="' + M.left + '" y1="' + (M.top + innerH) + '" x2="' + (M.left + innerW) + '" y2="' + (M.top + innerH) + '"/>' +
      '<line class="s-axis" x1="' + M.left + '" y1="' + M.top + '" x2="' + M.left + '" y2="' + (M.top + innerH) + '"/>' +
      yLabels + xLabels +
      '<g class="s-leads">' + leads + '</g>' + bubbles +
      '</svg>';

    const svg = host.querySelector('svg');

    if (animate && !motionReduced()) {
      $$('.s-bubble', host).forEach((group) => {
        const circle = group.querySelector('circle');
        if (!circle) return;
        const old = previous.get(group.dataset.area);
        if (!old) return;
        const dx = old.x - parseFloat(circle.getAttribute('cx'));
        const dy = old.y - parseFloat(circle.getAttribute('cy'));
        if (Math.abs(dx) + Math.abs(dy) < 1) return;
        group.animate(
          [{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }],
          { duration: 420, easing: 'cubic-bezier(.22,.68,0,1)' }
        );
      });
    }

    $$('.s-bubble', host).forEach((bubbleGroup) => {
      const area = AREA_BY_ID.get(bubbleGroup.dataset.area);
      const setLead = (on) => {
        $$('.s-leads [data-area="' + cssEscape(area.id) + '"]', host).forEach((element) => {
          element.classList.toggle('is-hover', on);
        });
      };
      const enter = (event) => {
        svg.classList.add('has-hover');
        $$('.s-bubble', host).forEach((element) => element.classList.remove('is-hover'));
        bubbleGroup.classList.add('is-hover');
        setLead(true);
        showTip(
          '<b>' + esc(areaName(area)) + '</b>' +
          '<div class="tt-row"><span>' + esc(t('colUnits')) + '</span><span>' + fmt(area.counts.units) + '</span></div>' +
          '<div class="tt-row"><span>' + esc(t('colTotal')) + '</span><span>' + fmt(area.hours.total) + '</span></div>' +
          '<div class="tt-row"><span>' + esc(t('colTopics')) + '</span><span>' + fmt(area.counts.topics) + '</span></div>',
          event
        );
      };
      bubbleGroup.addEventListener('mouseenter', enter);
      bubbleGroup.addEventListener('mousemove', queueTip);
      bubbleGroup.addEventListener('mouseleave', () => {
        svg.classList.remove('has-hover');
        hideTip();
        setLead(false);
      });
      bubbleGroup.addEventListener('click', () => openDrawer(area.id));
      bubbleGroup.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openDrawer(area.id);
        }
      });
      bubbleGroup.addEventListener('focus', () => {
        svg.classList.add('has-hover');
        $$('.s-bubble', host).forEach((element) => element.classList.remove('is-hover'));
        bubbleGroup.classList.add('is-hover');
        setLead(true);
      });
      bubbleGroup.addEventListener('blur', () => {
        svg.classList.remove('has-hover');
        hideTip();
        setLead(false);
      });
    });

    const used = GROUPS.filter((group) => list.some((area) => area.group === group.id));
    $('#scatterLegend').innerHTML = used.map((group) =>
      '<li><span class="dot" style="background:' + group.color + '"></span>' + esc(groupName(group)) + '</li>'
    ).join('');
  }

  function maybeResizeScatter() {
    const host = $('#scatter');
    if (!host) return;
    if (Math.abs(host.clientWidth - scatterWidth) > 8) renderScatter();
  }

  /* --------------------------------------------------------- area structure */

  /**
   * Four scale-free ratios, one strip per metric. A dot's horizontal position
   * is its rank inside the current filter rather than a linear value: hours per
   * unit has a long tail (MSF is far above everything else), and ranking keeps
   * the other sixteen areas legible. Ties share a position.
   */
  function profileRanks(values) {
    const order = values.map((value, index) => ({ value: value, index: index }))
      .sort((a, b) => b.value - a.value);
    const ranks = new Array(values.length).fill(0);
    let index = 0;
    while (index < order.length) {
      let end = index;
      while (end + 1 < order.length &&
             Math.abs(order[end + 1].value - order[index].value) < 1e-9) {
        end += 1;
      }
      const rank = (index + end) / 2;
      for (let cursor = index; cursor <= end; cursor += 1) ranks[order[cursor].index] = rank;
      index = end + 1;
    }
    return ranks;
  }

  function sortProfileAreas(list) {
    const metric = state.profileSortKey
      ? PROFILE_METRICS.find((entry) => entry.key === state.profileSortKey)
      : null;
    return list.slice().sort((a, b) => {
      if (!metric) return b.hours.total - a.hours.total || a.abbr.localeCompare(b.abbr);
      const va = metric.value(a);
      const vb = metric.value(b);
      if (Math.abs(va - vb) < 1e-9) return a.abbr.localeCompare(b.abbr);
      return (va - vb) * state.profileSortDir;
    });
  }

  function renderProfile(options) {
    options = options || {};
    const animate = options.animate === true;
    const list = sortProfileAreas(filteredAreas());
    const host = $('#profile');
    const foot = $('#profileFoot');

    const previous = new Map();
    if (animate && !motionReduced()) {
      $$('.profile-row', host).forEach((row) => {
        previous.set(row.dataset.area, {
          box: row.getBoundingClientRect(),
          dots: $$('.pf-dot', row).map((dot) => dot.style.left)
        });
      });
    }

    if (!list.length) {
      host.innerHTML = '<div class="empty">' + esc(t('empty')) + '</div>';
      if (foot) foot.textContent = '';
      return;
    }

    const metrics = PROFILE_METRICS.map((metric) => ({
      key: metric.key,
      label: t(metric.labelKey),
      values: list.map(metric.value),
      format: metric.format
    }));
    metrics.forEach((metric) => { metric.ranks = profileRanks(metric.values); });

    const positionOf = (rank) => list.length > 1
      ? 8 + (1 - rank / (list.length - 1)) * 84
      : 50;

    const head =
      '<div class="profile-head">' +
      '<span class="pf-corner" aria-hidden="true"></span>' +
      metrics.map((metric) => {
        const active = state.profileSortKey === metric.key;
        const ascending = active && state.profileSortDir === 1;
        const hint = active ? (ascending ? t('sortAsc') : t('sortDesc')) : t('profileSortHint');
        return (
          '<button type="button" class="pf-sort' + (active ? ' is-active' : '') +
          (ascending ? ' is-asc' : '') + '"' +
          ' data-profile-sort="' + esc(metric.key) + '"' +
          ' title="' + esc(metric.label + ' · ' + hint) + '"' +
          ' aria-label="' + esc(metric.label + ' · ' + hint) + '">' +
          '<span>' + esc(metric.label) + '</span>' +
          '<i class="sort-mark" aria-hidden="true"></i>' +
          '</button>'
        );
      }).join('') +
      '</div>';

    const rows = list.map((area, rowIndex) => {
      const values = metrics.map((metric) => metric.values[rowIndex]);
      const cells = metrics.map((metric) => {
        const position = positionOf(metric.ranks[rowIndex]);
        return (
          '<span class="pf-cell"><span class="pf-track">' +
          '<span class="pf-dot" style="left:' + position.toFixed(2) + '%;--c:' + areaColor(area) + '"></span>' +
          '</span></span>'
        );
      }).join('');
      const aria = areaName(area) + ' · ' + metrics.map((metric, index) =>
        metric.label + ' ' + metric.format(values[index])
      ).join(' · ');
      return (
        '<button type="button" class="profile-row' + (state.openArea === area.id ? ' is-open' : '') + '"' +
        ' data-area="' + esc(area.id) + '" aria-label="' + esc(aria) + '">' +
        '<span class="profile-name">' +
        '<span class="pf-name">' + esc(areaName(area)) + '</span></span>' +
        cells +
        '</button>'
      );
    }).join('');

    host.innerHTML = head + '<div class="profile-rows">' + rows + '</div>';

    if (options.focusSort) {
      const activeButton = $('.pf-sort[data-profile-sort="' + cssEscape(options.focusSort) + '"]', host);
      if (activeButton) {
        try { activeButton.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }
    }

    if (previous.size && animate && !motionReduced()) {
      $$('.profile-row', host).forEach((row) => {
        const old = previous.get(row.dataset.area);
        if (!old) return;
        const box = row.getBoundingClientRect();
        const deltaY = old.box.top - box.top;
        if (Math.abs(deltaY) > 1) {
          row.animate(
            [{ transform: 'translateY(' + deltaY + 'px)' }, { transform: 'none' }],
            { duration: 460, easing: 'cubic-bezier(.22,.68,0,1)' }
          );
        }
        $$('.pf-dot', row).forEach((dot, index) => {
          const before = old.dots[index];
          const after = dot.style.left;
          if (!before || before === after) return;
          dot.animate(
            [{ left: before }, { left: after }],
            { duration: 520, easing: 'cubic-bezier(.22,.68,0,1)' }
          );
        });
      });
    }

    $$('.profile-row', host).forEach((row) => {
      const area = AREA_BY_ID.get(row.dataset.area);
      row.addEventListener('click', () => openDrawer(area.id));
      row.addEventListener('mouseenter', (event) => {
        const values = [
          area.counts.units ? (area.hours.total / area.counts.units).toFixed(1) : '0.0',
          area.counts.units ? (area.counts.topics / area.counts.units).toFixed(1) : '0.0',
          area.counts.units ? (area.counts.outcomes / area.counts.units).toFixed(1) : '0.0',
          area.counts.topics ? Math.round((area.counts.nonCoreTopics / area.counts.topics) * 100) + '%' : '0%'
        ];
        showTip(
          '<b>' + esc(areaName(area)) + '</b>' +
          metrics.map((metric, index) =>
            '<div class="tt-row"><span>' + esc(metric.label) + '</span><span>' + esc(values[index]) + '</span></div>'
          ).join(''),
          event
        );
      });
      row.addEventListener('mousemove', queueTip);
      row.addEventListener('mouseleave', hideTip);
    });

    if (foot) foot.textContent = t('profileFoot', { n: fmt(list.length) });
  }

  /* ---------------------------------------------------------------- table */
  function sortAreas(list) {
    const key = state.sortKey;
    const direction = state.sortDir;
    const valueOf = (area) => {
      switch (key) {
        case 'name': return areaName(area);
        case 'group': return GROUP_INDEX.get(area.group);
        case 'cs': return area.hours.cs;
        case 'ka': return area.hours.ka;
        case 'total': return area.hours.total;
        case 'units': return area.counts.units;
        case 'topics': return area.counts.topics;
        case 'outcomes': return area.counts.outcomes;
        case 'density': return area.counts.units ? area.hours.total / area.counts.units : 0;
        default: return area.hours.total;
      }
    };
    return list.slice().sort((x, y) => {
      const vx = valueOf(x);
      const vy = valueOf(y);
      if (typeof vx === 'string') return vx.localeCompare(vy, state.lang === 'en' ? 'en' : 'zh') * direction;
      if (vx === vy) return x.abbr.localeCompare(y.abbr);
      return (vx - vy) * direction;
    });
  }

  function renderTable(options) {
    options = options || {};
    const animate = options.animate !== false;
    const list = sortAreas(filteredAreas());
    const body = $('#areaTableBody');
    const previous = new Map();
    if (animate) {
      $$('#areaTableBody tr[data-area]').forEach((row) => {
        previous.set(row.dataset.area, row.getBoundingClientRect());
      });
    }

    $('#tableCount').textContent = t('tableCount', { n: fmt(list.length), all: fmt(AREAS.length) });

    if (!list.length) {
      body.innerHTML = '<tr><td colspan="9"><div class="empty" style="border:0;min-height:100px">' + esc(t('empty')) + '</div></td></tr>';
    } else {
      body.innerHTML = list.map((area, index) => {
        const density = area.counts.units ? (area.hours.total / area.counts.units).toFixed(1) : t('flagNa');
        const noKa = area.hours.ka === 0;
        return (
          '<tr data-area="' + esc(area.id) + '"' +
          ' class="' + (state.openArea === area.id ? 'is-open' : '') + '"' +
          ' style="--i:' + index + '" tabindex="0">' +
          '<td><div class="td-area"><span class="area-badge" style="--c:' + areaColor(area) + '">' + esc(area.abbr) + '</span>' +
          '<span class="area-names"><b>' + esc(areaName(area)) + '</b><small>' + esc(areaAlt(area)) + '</small></span></div></td>' +
          '<td class="col-group"><span class="group-pill" style="--c:' + groupOf(area.group).color + '"><i></i>' +
          esc(groupName(groupOf(area.group))) + '</span></td>' +
          '<td class="num">' + fmt(area.hours.cs) + '</td>' +
          '<td class="num' + (noKa ? ' warn-text' : '') + '">' + fmt(area.hours.ka) +
          (noKa ? '<span class="flag">' + esc(t('flagNoKa')) + '</span>' : '') + '</td>' +
          '<td class="num"><b>' + fmt(area.hours.total) + '</b></td>' +
          '<td class="num">' + fmt(area.counts.units) + '</td>' +
          '<td class="num">' + fmt(area.counts.topics) + '</td>' +
          '<td class="num col-outcomes">' + fmt(area.counts.outcomes) + '</td>' +
          '<td class="num col-density">' + density + '</td>' +
          '</tr>'
        );
      }).join('');
    }

    if (animate && previous.size && !motionReduced()) {
      $$('#areaTableBody tr[data-area]').forEach((row) => {
        const oldBox = previous.get(row.dataset.area);
        if (!oldBox) return;
        const newBox = row.getBoundingClientRect();
        const deltaY = oldBox.top - newBox.top;
        if (Math.abs(deltaY) > 1) {
          row.animate(
            [{ transform: 'translateY(' + deltaY + 'px)' }, { transform: 'none' }],
            { duration: 340, easing: 'cubic-bezier(.22,.68,0,1)' }
          );
        }
      });
    }

    $$('#areaTable thead th[data-sort]').forEach((th) => {
      const key = th.dataset.sort;
      const active = key === state.sortKey;
      if (active) {
        th.setAttribute('aria-sort', state.sortDir === 1 ? 'ascending' : 'descending');
      } else {
        th.removeAttribute('aria-sort');
      }
      const button = th.querySelector('button');
      if (!button) return;
      const label = button.querySelector('span');
      const text = label ? label.textContent : button.textContent.replace(/[▲▼]/g, '').trim();
      button.setAttribute(
        'title',
        text + ' · ' + (active ? (state.sortDir === 1 ? t('sortAsc') : t('sortDesc')) : t('sortDesc'))
      );
    });
  }

  function courseCardHtml(course) {
    const title = state.lang === 'en' ? course.titleEn : course.titleZh;
    const focus = state.lang === 'en' ? course.focusEn : course.focusZh;
    const sjtu = course.sjtu || [];
    return (
      '<article class="course-card">' +
      '<h4>' + esc(title) + '</h4>' +
      '<p>' + esc(focus) + '</p>' +
      (sjtu.length
        ? '<div class="course-sjtu">' + sjtu.map((item) => {
            const name = state.lang === 'en' ? item.nameEn : item.nameZh;
            const note = state.lang === 'en' ? item.noteEn : item.noteZh;
            return '<span title="' + esc(note || '') + '"><code>' + esc(item.code) + '</code>' + esc(name) + '</span>';
          }).join('') + '</div>'
        : '') +
      '</article>'
    );
  }

  /* --------------------------------------------------------------- units */

  function unitRowHtml(unit, area, prefix) {
    const cs = parseHours(unit.hours.csLabel);
    const ka = parseHours(unit.hours.kaLabel);
    const csText = cs.included
      ? t('flagIncluded', { abbr: area.abbr })
      : cs.na
        ? '—'
        : unit.hours.csLabel;
    const kaText = ka.included
      ? t('flagIncluded', { abbr: area.abbr })
      : ka.na
        ? '—'
        : unit.hours.kaLabel;
    const detailId = 'detail-' + safeId(prefix) + '-' + safeId(unit.id);

    // Long shared-hour breakdowns are ellipsised in the row; keep the full
    // label reachable on hover so the composition is never lost.
    const hourTitle = (shown, full) => (shown !== full ? ' title="' + esc(full) + '"' : '');

    return (
      '<div class="unit-row" data-unit="' + esc(unit.id) + '" data-area="' + esc(area.id) + '">' +
      '<button type="button" class="unit-btn" aria-expanded="false" aria-controls="' + detailId + '">' +
      '<span class="unit-main">' +
      '<span class="unit-name"><code>' + esc(unit.code) + '</code><b>' +
      esc(state.lang === 'en' ? unit.nameEn : unit.nameZh) + '</b></span>' +
      '<span class="unit-meta"><span>' + esc(t('dTopicsCount', { n: fmt(unit.counts.topics) })) + '</span>' +
      '<span>' + esc(t('dKpiOutcomes')) + ' <b>' + fmt(unit.counts.outcomes) + '</b></span></span>' +
      '</span>' +
      '<span class="unit-hours">' +
      '<span class="uh"><span>CS</span><b' + hourTitle(csText, unit.hours.csLabel) + '>' + esc(csText) + '</b></span>' +
      '<span class="uh"><span>KA</span><b' + hourTitle(kaText, unit.hours.kaLabel) + '>' + esc(kaText) + '</b></span>' +
      '<svg class="chev" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">' +
      '<path d="m5 3 4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>' +
      '</span></button>' +
      '<div class="unit-detail expand" id="' + detailId + '" aria-hidden="true" inert>' +
      '<div class="expand-inner"><div class="unit-detail-inner" data-rendered="false"></div></div>' +
      '</div>' +
      '</div>'
    );
  }

  /* One unit reads as two sections — topics, then learning outcomes — each
     split into CS Core / KA Core / non-core. The markup carries the hierarchy
     (section label → category chip → numbered item → lettered sub-item) so the
     stylesheet only has to set the type, not invent structure. */

  const CAT_VAR = { cs: 'var(--cs)', ka: 'var(--ka)', non: 'var(--non)' };
  const CAT_KEY = { cs: 'legendCs', ka: 'legendKa', non: 'legendNon' };

  function unitSectionHead(label, count) {
    return '<h4 class="ud-kicker">' +
      '<span class="ud-kicker-text">' + esc(label) + '</span>' +
      '<i class="ud-rule" aria-hidden="true"></i>' +
      (count ? '<span class="ud-kicker-count">' + esc(count) + '</span>' : '') +
      '</h4>';
  }

  function unitItemHtml(item) {
    const children = item.children || [];
    return '<li class="tg-item">' +
      '<span class="tg-num" aria-hidden="true">' + esc(item.num) + '</span>' +
      '<div class="tg-body">' +
      '<p class="tg-text">' + prose(bodyText(item)) + '</p>' +
      (children.length
        ? '<ul class="tg-subs" role="list">' + children.map((child) =>
            '<li class="tg-sub">' +
            '<span class="tg-letter" aria-hidden="true">' + esc(child.label || '·') + '</span>' +
            '<span class="tg-subtext">' + prose(bodyText(child)) + '</span>' +
            '</li>').join('') + '</ul>'
        : '') +
      '</div></li>';
  }

  /** `cat` is '' for outcomes the report does not classify. */
  function unitGroupHtml(cat, items, showCount) {
    const label = cat ? t(CAT_KEY[cat]) : t('dKpiOutcomes');
    const color = CAT_VAR[cat] || 'var(--muted)';
    return '<div class="tg" style="--cat:' + color + '">' +
      '<h5 class="tg-head">' +
      '<span class="tg-tag">' + esc(label) + '</span>' +
      (showCount ? '<span class="tg-count">' + fmt(items.length) + '</span>' : '') +
      '</h5>' +
      '<ol class="tg-list" role="list">' + items.map(unitItemHtml).join('') + '</ol>' +
      '</div>';
  }

  function unitDetailHtml(unit) {
    const topics = unit.topics || [];
    const outcomes = unit.outcomes || [];
    const topicGroups = ['cs', 'ka', 'non'].map((cat) => [cat, topics.filter((topic) => (
      cat === 'non' ? topic.cat !== 'cs' && topic.cat !== 'ka' : topic.cat === cat
    ))]).filter((entry) => entry[1].length);

    const known = ['cs', 'ka', 'non'];
    const outcomeGroups = known.concat('').map((cat) => [cat, outcomes.filter((outcome) => (
      cat === '' ? known.indexOf(outcome.cat) === -1 : outcome.cat === cat
    ))]).filter((entry) => entry[1].length);

    return '<div class="ud-panel">' +
      '<section class="ud-sec ud-sec--topics">' +
      unitSectionHead(t('dSecTopics'), fmt(topics.length)) +
      topicGroups.map((entry) => unitGroupHtml(entry[0], entry[1], topicGroups.length > 1)).join('') +
      '</section>' +
      '<section class="ud-sec ud-sec--outcomes">' +
      unitSectionHead(t('dSecOutcomes'), outcomes.length ? fmt(outcomes.length) : '') +
      (outcomes.length
        ? outcomeGroups.map((entry) => unitGroupHtml(entry[0], entry[1], outcomeGroups.length > 1)).join('')
        : '<p class="ud-empty">' + esc(t('dNoOutcomes')) + '</p>') +
      '</section>' +
      '</div>';
  }

  function unitOutcomeDetailHtml(unit) {
    const outcomes = unit.outcomes || [];
    return '<div class="ud-panel ud-panel--outcomes">' +
      '<section class="ud-sec ud-sec--outcomes">' +
      unitSectionHead(t('dSecOutcomes'), outcomes.length ? fmt(outcomes.length) : '') +
      (outcomes.length
        ? '<ol class="tg-list tg-list--flat" role="list">' + outcomes.map(unitItemHtml).join('') + '</ol>'
        : '<p class="ud-empty">' + esc(t('dNoOutcomes')) + '</p>') +
      '</section>' +
      '</div>';
  }

  function openUnitRow(row, options) {
    options = options || {};
    const inner = row.querySelector('.unit-detail-inner');
    const panel = row.querySelector('.unit-detail');
    const button = row.querySelector('.unit-btn');
    if (!inner || !panel || !button) return;
    if (inner.dataset.rendered !== 'true') {
      const area = AREA_BY_ID.get(row.dataset.area);
      const unit = area && area.units.find((entry) => entry.id === row.dataset.unit);
      if (area && unit) {
        inner.innerHTML = row.dataset.mode === 'outcomes'
          ? unitOutcomeDetailHtml(unit)
          : unitDetailHtml(unit);
        inner.dataset.rendered = 'true';
      }
    }
    row.classList.add('is-open');
    clearTimeout(panel._collapseTimer);
    panel._collapseTimer = null;
    panel.classList.remove('is-collapsing');
    panel.classList.add('is-open');
    panel.removeAttribute('inert');
    panel.setAttribute('aria-hidden', 'false');
    button.setAttribute('aria-expanded', 'true');
    if (!options.silent) {
      const scroller = options.context === 'drawer' ? $('#drawerBody') : window;
      const offset = options.context === 'drawer' ? drawerTopOffset() : topbarOffset();
      revealExpanded(button, panel, scroller, offset);
    }
  }

  function closeUnitRow(row) {
    const panel = row.querySelector('.unit-detail');
    const button = row.querySelector('.unit-btn');
    if (!panel || !button) return;
    cancelReveal(panel);
    row.classList.remove('is-open');
    panel.classList.remove('is-open');
    panel.classList.add('is-collapsing');
    clearTimeout(panel._collapseTimer);
    panel._collapseTimer = setTimeout(() => {
      panel.classList.remove('is-collapsing');
      panel._collapseTimer = null;
    }, motionReduced() ? 0 : 280);
    panel.setAttribute('inert', '');
    panel.setAttribute('aria-hidden', 'true');
    button.setAttribute('aria-expanded', 'false');
  }

  function toggleUnitRow(row, scope, options) {
    options = options || {};
    if (row.classList.contains('is-open')) {
      closeUnitRow(row);
      state.openUnit = null;
      return;
    }
    const current = scope.querySelector('.unit-row.is-open');
    if (current && current !== row) closeUnitRow(current);
    openUnitRow(row, options);
    state.openUnit = row.dataset.unit;
  }

  /* ---------------------------------------------------------------- drawer */

  const drawer = $('#drawer');
  const drawerBody = $('#drawerBody');
  const drawerScrim = $('#drawerScrim');

  function setTopbarHidden(hidden) {
    if (hidden && (state.pinned || railActive())) hidden = false;
    if (topbarHidden === hidden) return;
    topbarHidden = hidden;
    const topbar = $('#topbar');
    if (!topbar) return;
    topbar.classList.toggle('is-hidden', hidden);
    topbar.toggleAttribute('inert', hidden);
  }

  /* The rail only exists on wide screens; below 900px the bar stays on top. */
  function railActive() {
    return state.rail && window.matchMedia('(min-width: 901px)').matches;
  }

  function readNavPrefs() {
    try {
      const prefs = JSON.parse(localStorage.getItem('cs2023dash:nav') || '{}');
      state.pinned = !!(prefs && prefs.pin);
      state.rail = !!(prefs && prefs.rail);
      // An older build may have stored a rail narrower than the chips need.
      railWidth = Math.max(Number(prefs && prefs.w) || 0, RAIL_MIN_WIDTH);
    } catch (error) {
      state.pinned = false;
      state.rail = false;
      railWidth = 0;
    }
  }

  function saveNavPrefs() {
    writeStore('cs2023dash:nav', JSON.stringify({ pin: state.pinned, rail: state.rail, w: railWidth }));
  }

  /* The rail is exactly as wide as the top bar is tall. */
  /* The rail is as wide as the top bar is tall, but never narrower than the
     widest group chip ("Applications 4" in English) plus the rail's padding. */
  const RAIL_MIN_WIDTH = 144;

  function measureRailWidth() {
    if (railActive()) return railWidth;
    const topbar = $('#topbar');
    if (!topbar) return railWidth;
    const height = Math.round(topbar.getBoundingClientRect().height);
    if (height > 0) {
      railWidth = Math.max(height, RAIL_MIN_WIDTH);
      document.documentElement.style.setProperty('--rail-w', railWidth + 'px');
    }
    return railWidth;
  }

  function applyNavMode() {
    document.documentElement.dataset.nav = state.rail ? 'rail' : 'top';
    document.documentElement.toggleAttribute('data-pinned', state.pinned);
    if (railWidth > 0) document.documentElement.style.setProperty('--rail-w', railWidth + 'px');
    const pin = $('#pinTopbar');
    if (pin) {
      pin.setAttribute('aria-pressed', state.pinned ? 'true' : 'false');
      pin.setAttribute('aria-label', t(state.pinned ? 'navUnpin' : 'navPin'));
      pin.setAttribute('title', t(state.pinned ? 'navUnpin' : 'navPin'));
    }
    const mode = $('#navMode');
    if (mode) {
      mode.setAttribute('aria-pressed', state.rail ? 'true' : 'false');
      mode.setAttribute('aria-label', t(state.rail ? 'navToTop' : 'navToRail'));
      mode.setAttribute('title', t(state.rail ? 'navToTop' : 'navToRail'));
    }
    if (!searchOverlayAvailable()) closeRailSearch();
    if (state.pinned || railActive()) {
      topbarDownTravel = 0;
      setTopbarHidden(false);
    }
  }

  /* The search collapses to an icon in the rail, and on phones, where the
     inline field would cost a whole row of the bar. */
  function searchOverlayAvailable() {
    return railActive() ||
      window.matchMedia('(max-width: 560px), (max-height: 480px)').matches;
  }

  function railSearchOpen() {
    return document.documentElement.classList.contains('is-rail-search');
  }

  function openRailSearch() {
    if (!searchOverlayAvailable()) return;
    document.documentElement.classList.add('is-rail-search');
    closeSearch();
    requestAnimationFrame(() => {
      const input = $('#search');
      if (input) input.focus({ preventScroll: true });
    });
  }

  function closeRailSearch() {
    document.documentElement.classList.remove('is-rail-search');
  }

  function toggleRailSearch() {
    if (railSearchOpen()) {
      const input = $('#search');
      closeRailSearch();
      if (input) input.blur();
    } else {
      openRailSearch();
    }
  }

  function topbarOffset() {
    if (railActive()) return 18;
    const topbar = $('#topbar');
    return (topbar ? topbar.getBoundingClientRect().height : 0) + 18;
  }

  function drawerTopOffset() {
    // The drawer header sits outside the scrolling body, so only a small
    // breathing room is needed inside the body's own viewport.
    return 16;
  }

  function outcomeUnitRowHtml(unit, area, total, prefix) {
    const count = unit.counts.outcomes;
    const share = total ? (count / total) * 100 : 0;
    const detailId = 'detail-' + safeId(prefix) + '-' + safeId(unit.id);

    return (
      '<div class="unit-row unit-row--outcomes" data-unit="' + esc(unit.id) + '" data-area="' + esc(area.id) + '" data-mode="outcomes">' +
      '<button type="button" class="unit-btn" aria-expanded="false" aria-controls="' + detailId + '">' +
      '<span class="unit-main">' +
      '<span class="unit-name"><code>' + esc(unit.code) + '</code><b>' +
      esc(state.lang === 'en' ? unit.nameEn : unit.nameZh) + '</b></span>' +
      '<span class="unit-meta"><span>' + esc(t('dOutcomeShare', { pct: pct(count, total, 0) })) + '</span></span>' +
      '<span class="unit-outcome-bar" aria-hidden="true"><span style="width:' + share.toFixed(2) + '%"></span></span>' +
      '</span>' +
      '<span class="unit-hours unit-outcomes-count">' +
      '<span class="uh"><b>' + fmt(count) + '</b><span>' + esc(t('dOutcomeEntryUnit')) + '</span></span>' +
      '<svg class="chev" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">' +
      '<path d="m5 3 4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>' +
      '</span></button>' +
      '<div class="unit-detail expand" id="' + detailId + '" aria-hidden="true" inert>' +
      '<div class="expand-inner"><div class="unit-detail-inner" data-rendered="false"></div></div>' +
      '</div>' +
      '</div>'
    );
  }

  function outcomeDrawerBodyHtml(area) {
    const total = area.counts.outcomes;
    const units = area.units.slice().sort((a, b) =>
      b.counts.outcomes - a.counts.outcomes || a.code.localeCompare(b.code)
    );
    const covered = units.filter((unit) => unit.counts.outcomes > 0).length;
    const average = covered ? total / covered : 0;

    return (
      '<p class="d-summary">' + esc(t('dOutcomeIntro')) + '</p>' +
      '<dl class="d-kpis d-kpis--outcomes">' +
      '<div><dt>' + esc(t('dKpiOutcomes')) + '</dt><dd>' + fmt(total) + '</dd></div>' +
      '<div><dt>' + esc(t('dOutcomeCovered')) + '</dt><dd>' + fmt(covered) + '</dd></div>' +
      '<div><dt>' + esc(t('dOutcomeAvg')) + '</dt><dd>' + average.toFixed(1) + '</dd></div>' +
      '</dl>' +
      '<section class="d-section d-section--outcomes" data-section="outcome-units">' +
      '<div class="d-section-head"><h3>' + esc(t('dOutcomeUnits')) + '</h3><span>' + fmt(units.length) + '</span></div>' +
      units.map((unit) => outcomeUnitRowHtml(unit, area, total, 'outcomes')).join('') +
      '</section>'
    );
  }

  function drawerBodyHtml(area, mode) {
    if (mode === 'outcomes') return outcomeDrawerBodyHtml(area);
    const courses = area.typicalCourses || [];
    const summary = state.lang === 'en' ? area.summaryEn : area.summaryZh;
    const note = state.lang === 'en' ? area.hours.noteEn : area.hours.noteZh;

    return (
      '<p class="d-summary">' + esc(summary) + '</p>' +
      '<dl class="d-kpis">' +
      '<div><dt>' + esc(t('dKpiCs')) + '</dt><dd>' + fmt(area.hours.cs) + '</dd></div>' +
      '<div><dt>' + esc(t('dKpiKa')) + '</dt><dd>' + fmt(area.hours.ka) + '</dd></div>' +
      '<div><dt>' + esc(t('dKpiTotal')) + '</dt><dd>' + fmt(area.hours.total) + '</dd></div>' +
      '<div><dt>' + esc(t('dKpiUnits')) + '</dt><dd>' + fmt(area.counts.units) + '</dd></div>' +
      '<div><dt>' + esc(t('dKpiTopics')) + '</dt><dd>' + fmt(area.counts.topics) + '</dd></div>' +
      '<div><dt>' + esc(t('dKpiOutcomes')) + '</dt><dd>' + fmt(area.counts.outcomes) + '</dd></div>' +
      '</dl>' +
      (note
        ? '<div class="d-note"><b>' + esc(t('dSharedNote')) + '</b> · ' + esc(note) + '</div>'
        : '') +
      '<section class="d-section" data-section="units">' +
      '<div class="d-section-head"><h3>' + esc(t('dUnits')) +
      '<span class="note-slot" data-note-slot="abbr"></span></h3>' +
      '<span>' + fmt(area.units.length) + '</span></div>' +
      '<p class="d-topics-hint">' + esc(t('dUnitsHint')) + '</p>' +
      area.units.map((unit) => unitRowHtml(unit, area, 'drawer')).join('') +
      '</section>' +
      '<section class="d-section" data-section="courses">' +
      '<div class="d-section-head"><h3>' + esc(t('dCourses')) + '</h3><span>' + fmt(courses.length) + '</span></div>' +
      '<p class="d-topics-hint">' + esc(t('dCoursesHint')) + '</p>' +
      (courses.length
        ? '<div class="course-grid">' + courses.map(courseCardHtml).join('') + '</div>'
        : '<p class="empty-note">' + esc(t('dNoCourses')) + '</p>') +
      '</section>' +
      '<p class="d-links"><a href="https://doi.org/10.1145/3664191" target="_blank" rel="noopener noreferrer">DOI</a>' +
      '<a href="' + PDF_HREF + '" target="_blank" rel="noopener noreferrer">' + esc(t('openPdf')) + '</a></p>'
    );
  }

  function openDrawer(id, options) {
    options = options || {};
    const area = AREA_BY_ID.get(id);
    if (!area) return;
    const mode = options.mode === 'outcomes' ? 'outcomes' : 'area';

    if (notePop && !notePop.hidden) closeNote(false);
    setTopbarHidden(false);
    topbarDownTravel = 0;
    const wasHidden = drawer.hidden;
    if (wasHidden) lastFocus = document.activeElement;
    const scrollTop = options.keepScroll ? drawerBody.scrollTop : 0;

    state.openArea = id;
    state.drawerMode = mode;
    if (!options.preserveUnit) state.openUnit = null;

    drawer.style.setProperty('--c', areaColor(area));
    $('#drawerAbbr').textContent = area.abbr;
    $('#drawerAbbr').style.setProperty('--c', areaColor(area));
    $('#drawerTitle').textContent = areaName(area);
    $('#drawerSub').textContent = mode === 'outcomes'
      ? areaAlt(area) + ' · ' + t('dOutcomeHeader', { n: fmt(area.counts.outcomes) })
      : areaAlt(area) + ' · ' + groupName(groupOf(area.group)) + ' · ' + t('page', { n: area.page });

    clearRevealTimers(drawerBody);
    drawerBody.innerHTML = drawerBodyHtml(area, mode);
    renderNoteSlots();

    drawer.hidden = false;
    drawerScrim.hidden = false;
    document.body.classList.add('is-locked');
    if (!drawer.classList.contains('is-open')) {
      requestAnimationFrame(() => {
        drawer.classList.add('is-open');
        drawerScrim.classList.add('is-open');
      });
    }

    drawerBody.scrollTop = scrollTop;
    if (state.openUnit) {
      const row = drawerBody.querySelector('.unit-row[data-unit="' + cssEscape(state.openUnit) + '"]');
      if (row) openUnitRow(row, { silent: true, context: 'drawer' });
    }

    if (wasHidden) {
      try { drawer.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }

    try {
      history.replaceState(null, '', mode === 'outcomes'
        ? location.pathname + location.search
        : '#ka=' + encodeURIComponent(id));
    } catch (e) { /* ignore */ }
    syncOpenMarks();
  }

  /**
   * Follow a "(See also: …)" citation: reopen the drawer on the cited area,
   * expand the cited unit, park its label just below the drawer header, and
   * flash it once. A citation is a navigation act, so it always relocates the
   * target to a predictable spot instead of the minimal scroll a manual expand
   * uses (that heuristic deliberately does nothing when the label is already
   * peeking into view at the bottom edge).
   */
  function jumpToUnitRef(code, options) {
    options = options || {};
    const target = resolveUnitRef(code);
    if (!target) return false;
    state.openUnit = target.unit.id;
    openDrawer(target.area.id, { preserveUnit: true });
    const row = drawerBody.querySelector('.unit-row[data-unit="' + cssEscape(target.unit.id) + '"]');
    if (!row) return false;
    const button = row.querySelector('.unit-btn');
    const panel = row.querySelector('.unit-detail');
    if (panel && !row.classList.contains('is-open')) {
      openUnitRow(row, { silent: true, context: 'drawer' });
    }
    focusUnitRow(row);
    flashUnitRow(row);
    // Keyboard activation moves the caret with the reader; a mouse click keeps
    // focus where it is so no focus ring is flashed at a pointer user.
    if (button && options.focus) {
      try { button.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
    return true;
  }

  /** Bring a unit row to the top of the drawer viewport (no-op if already there). */
  function focusUnitRow(row) {
    const button = row.querySelector('.unit-btn');
    if (!button) return;
    const hostTop = drawerBody.getBoundingClientRect().top;
    const delta = button.getBoundingClientRect().top - hostTop - drawerTopOffset();
    if (Math.abs(delta) < 4) return;
    scrollRegion(drawerBody, delta);
  }

  function flashUnitRow(row) {
    row.classList.remove('is-ref-target');
    void row.offsetWidth;
    row.classList.add('is-ref-target');
    clearTimeout(row._refFlash);
    row._refFlash = setTimeout(() => row.classList.remove('is-ref-target'), motionReduced() ? 0 : 1700);
  }

  function closeDrawer() {
    if (drawer.hidden) return;
    if (notePop && !notePop.hidden) closeNote(false);
    clearRevealTimers(drawerBody);
    drawer.classList.remove('is-open');
    drawerScrim.classList.remove('is-open');
    state.openArea = null;
    state.openUnit = null;
    state.drawerMode = 'area';
    document.body.classList.remove('is-locked');
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
    syncOpenMarks();
    setTimeout(() => {
      if (state.openArea) return;
      drawer.hidden = true;
      drawerScrim.hidden = true;
      drawerBody.innerHTML = '';
      const focusTarget = lastFocus;
      lastFocus = null;
      if (focusTarget && focusTarget.isConnected) {
        try { focusTarget.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }
    }, motionReduced() ? 0 : 250);
  }

  function syncOpenMarks() {
    $$('.bar-row').forEach((row) => row.classList.toggle('is-open', row.dataset.area === state.openArea));
    $$('.topic-row').forEach((row) => row.classList.toggle('is-open', row.dataset.area === state.openArea));
    $$('.profile-row').forEach((row) => row.classList.toggle('is-open', row.dataset.area === state.openArea));
    $$('#areaTableBody tr[data-area]').forEach((row) => row.classList.toggle('is-open', row.dataset.area === state.openArea));
  }

  /* ---------------------------------------------------------------- search */

  function buildIndex() {
    const items = [];
    AREAS.forEach((area) => {
      items.push({
        kind: 'area',
        id: area.id,
        abbr: area.abbr,
        titleZh: area.nameZh,
        titleEn: area.nameEn,
        area: area
      });
      area.units.forEach((unit) => {
        items.push({
          kind: 'unit',
          id: unit.id,
          abbr: unit.code,
          titleZh: unit.nameZh,
          titleEn: unit.nameEn,
          area: area,
          unit: unit
        });
      });
      (area.typicalCourses || []).forEach((course, index) => {
        items.push({
          kind: 'course',
          id: area.id + '-course-' + index,
          abbr: area.abbr,
          titleZh: course.titleZh,
          titleEn: course.titleEn,
          area: area,
          course: course
        });
      });
    });
    return items;
  }

  const SEARCH_INDEX = buildIndex();
  const searchInput = $('#search');
  const searchResults = $('#searchResults');

  function searchableText(item) {
    const courseText = item.course
      ? [item.course.focusZh, item.course.focusEn, item.course.titleZh, item.course.titleEn].join(' ')
      : '';
    return [
      item.abbr,
      item.titleZh,
      item.titleEn,
      item.area.abbr,
      item.area.nameZh,
      item.area.nameEn,
      courseText
    ].join(' ').toLowerCase();
  }

  function runSearch(query) {    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    const scored = [];
    SEARCH_INDEX.forEach((item) => {
      const haystack = searchableText(item);
      if (haystack.indexOf(needle) === -1) return;
      let score = 0;
      const abbr = item.abbr.toLowerCase();
      if (abbr === needle) score += 110;
      else if (abbr.indexOf(needle) === 0) score += 64;
      else if (abbr.indexOf(needle) !== -1) score += 42;
      if ((item.titleZh || '').toLowerCase().indexOf(needle) === 0) score += 52;
      else if ((item.titleZh || '').toLowerCase().indexOf(needle) !== -1) score += 26;
      if ((item.titleEn || '').toLowerCase().indexOf(needle) === 0) score += 46;
      else if ((item.titleEn || '').toLowerCase().indexOf(needle) !== -1) score += 22;
      if (item.kind === 'area') score += 16;
      if (item.kind === 'course') score += 8;
      scored.push({ item: item, score: score });
    });
    return scored
      .sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id))
      .slice(0, 12)
      .map((entry) => entry.item);
  }

  function highlightMatch(text, query) {
    const source = String(text == null ? '' : text);
    const needle = String(query || '').trim();
    if (!needle) return esc(source);
    const pattern = new RegExp('(' + needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
    return source.split(pattern).map((part, index) =>
      index % 2 ? '<mark>' + esc(part) + '</mark>' : esc(part)
    ).join('');
  }

  function resultTitle(result, needle) {
    const zh = result.titleZh || '';
    const en = result.titleEn || '';
    const preferred = state.lang === 'en' ? en : zh;
    const other = state.lang === 'en' ? zh : en;
    const query = needle.toLowerCase();
    if (preferred.toLowerCase().indexOf(query) !== -1) return preferred;
    if (other.toLowerCase().indexOf(query) !== -1) return other;
    return preferred || other;
  }

  function matchSnippet(text, needle) {
    const source = String(text || '');
    const index = source.toLowerCase().indexOf(needle.toLowerCase());
    if (index === -1) return '';
    const start = Math.max(0, index - 16);
    const end = Math.min(source.length, index + needle.length + 28);
    return (start ? '…' : '') + source.slice(start, end) + (end < source.length ? '…' : '');
  }

  function renderSearch(query) {
    const results = runSearch(query);
    const needle = query.trim();
    if (!query.trim()) {
      searchResults.hidden = true;
      searchInput.setAttribute('aria-expanded', 'false');
      return;
    }
    if (!results.length) {
      searchResults.innerHTML = '<p class="sr-empty">' + esc(t('srNoResult')) + '</p>';
    } else {
      searchResults.innerHTML = results.map((result) => {
        const title = resultTitle(result, needle);
        const meta = result.area.abbr + ' · ' + areaName(result.area);
        const query = needle.toLowerCase();
        const visibleMatch = [result.abbr, title, meta].some((text) =>
          String(text).toLowerCase().indexOf(query) !== -1
        );
        let snippet = '';
        if (result.course && !visibleMatch) {
          const focusZh = result.course.focusZh || '';
          const focusEn = result.course.focusEn || '';
          const preferredFocus = state.lang === 'en' ? focusEn : focusZh;
          const otherFocus = state.lang === 'en' ? focusZh : focusEn;
          const focus = preferredFocus.toLowerCase().indexOf(query) !== -1 ? preferredFocus : otherFocus;
          const text = matchSnippet(focus, needle);
          if (text) snippet = '<span class="sr-snippet">' + highlightMatch(text, needle) + '</span>';
        }
        const kind = result.kind === 'area' ? t('srArea') : result.kind === 'unit' ? t('srUnit') : t('srCourse');
        return (
          '<button type="button" class="sr-item" data-area="' + esc(result.area.id) + '"' +
          (result.kind === 'unit' ? ' data-unit="' + esc(result.id) + '"' : '') +
          (result.kind === 'course' ? ' data-course="1"' : '') + '>' +
          '<span class="sr-abbr">' + highlightMatch(result.abbr, needle) + '</span>' +
          '<span class="sr-body"><span class="sr-title">' + highlightMatch(title, needle) + '</span>' +
          '<span class="sr-meta">' + highlightMatch(meta, needle) + '</span>' + snippet + '</span>' +
          '<span class="sr-kind">' + esc(kind) + '</span>' +
          '</button>'
        );
      }).join('') +
      '<p class="sr-hint">' + esc(t('searchHint')) + '</p>';
    }
    searchResults.hidden = false;
    searchInput.setAttribute('aria-expanded', 'true');
  }

  function closeSearch() {
    searchResults.hidden = true;
    searchInput.setAttribute('aria-expanded', 'false');
  }

  function activateSearchItem(item) {
    if (!item) return;
    const areaId = item.dataset.area;
    const unitId = item.dataset.unit;
    const isCourse = item.dataset.course === '1';
    openDrawer(areaId);
    if (unitId) {
      const row = drawerBody.querySelector('.unit-row[data-unit="' + cssEscape(unitId) + '"]');
      if (row) {
        const button = row.querySelector('.unit-btn');
        if (button) button.click();
      }
    } else if (isCourse) {
      setTimeout(() => {
        const section = drawerBody.querySelector('[data-section="courses"]');
        if (section) {
          const bodyTop = drawerBody.getBoundingClientRect().top;
          const offset = section.getBoundingClientRect().top - bodyTop + drawerBody.scrollTop - 10;
          drawerBody.scrollTo({
            top: Math.max(0, offset),
            behavior: motionReduced() ? 'auto' : 'smooth'
          });
        }
      }, 100);
    }
    searchInput.value = '';
    closeSearch();
    hideTip();
  }

  /* ------------------------------------------------------------- filters */

  function renderFilters() {
    const host = $('#groupChips');
    const allCount = AREAS.length;
    host.innerHTML =
      '<button type="button" class="chip" data-group="all" style="--c:var(--text)">' +
      esc(t('allGroups')) + '<span class="chip-count">' + allCount + '</span></button>' +
      GROUPS.map((group) => {
        const count = AREAS.filter((area) => area.group === group.id).length;
        return (
          '<button type="button" class="chip" data-group="' + group.id + '" style="--c:' + group.color + '">' +
          '<span class="chip-dot"></span>' + esc(groupName(group)) +
          '<span class="chip-count">' + count + '</span></button>'
        );
      }).join('');

    updateFilterChipStates();
  }

  function updateFilterChipStates() {
    const allActive = state.groups.size === GROUPS.length;
    const allChip = $('#groupChips .chip[data-group="all"]');
    if (allChip) allChip.setAttribute('aria-pressed', allActive ? 'true' : 'false');
    GROUPS.forEach((group) => {
      const chip = $('#groupChips .chip[data-group="' + cssEscape(group.id) + '"]');
      if (chip) chip.setAttribute('aria-pressed', state.groups.has(group.id) ? 'true' : 'false');
    });
    updateFilterNote();
  }

  function updateFilterNote() {
    const note = $('#filterNote');
    if (!isFiltered()) {
      note.textContent = '';
      return;
    }
    const list = filteredAreas();
    const sum = totalsOf(list);
    note.textContent = fmt(list.length) + ' ' + t('unitArea') + ' · ' + fmt(sum.units) + ' ' + t('unitUnit');
  }

  /* ------------------------------------------------------- static text etc. */

  function applyStaticText() {
    document.documentElement.lang = state.lang === 'en' ? 'en' : 'zh-CN';
    document.title = t('appTitle') + ' · Computer Science Curricula 2023';
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', t('metaDescription'));

    $$('[data-i18n]').forEach((element) => {
      const key = element.dataset.i18n;
      const value = t(key);
      if (value != null) element.textContent = value;
    });
    $$('[data-i18n-placeholder]').forEach((element) => {
      element.placeholder = t(element.dataset.i18nPlaceholder);
    });
    $$('[data-i18n-aria]').forEach((element) => {
      element.setAttribute('aria-label', t(element.dataset.i18nAria));
    });
    const resetButton = $('#resetFilters');
    if (resetButton) resetButton.title = t('resetHint');

    syncLangSwitches();

    updateThemeToggleLabel();
    positionThumb($('#metricSwitch'));
  }

  /** Every language switch on the page — the topbar one and the drawer copy. */
  function langSwitches() {
    return $$('[data-lang-switch]');
  }

  function syncLangSwitches(lang) {
    const active = lang || state.lang;
    langSwitches().forEach((host) => {
      host.dataset.lang = active;
      $$('button[data-lang]', host).forEach((button) => {
        const on = button.dataset.lang === active;
        button.classList.toggle('is-active', on);
        button.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      positionThumb(host);
    });
  }

  function positionLangSwitches() {
    langSwitches().forEach((host) => positionThumb(host));
  }

  function positionThumb(host) {
    if (!host) return;
    const thumb = host.querySelector('.lang-thumb, .seg-thumb');
    const active = host.querySelector('button[aria-selected="true"], button.is-active');
    if (!thumb || !active) return;
    const hostRect = host.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    if (!activeRect.width) return;
    const padding = parseFloat(getComputedStyle(host).paddingLeft) || 0;
    thumb.style.width = activeRect.width + 'px';
    thumb.style.transform = 'translateX(' + (activeRect.left - hostRect.left - padding) + 'px)';
  }

  function updateThemeToggleLabel() {
    const button = $('#themeToggle');
    if (!button) return;
    const dark = document.documentElement.dataset.theme === 'dark';
    const label = t(dark ? 'themeToLight' : 'themeToDark');
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
  }

  /** Widen the drawer to the full viewport, or restore its panel width. */
  function applyDrawerWidth() {
    if (drawer) drawer.classList.toggle('is-wide', state.drawerWide);
    const button = $('#drawerToggle');
    if (!button) return;
    const label = t(state.drawerWide ? 'drawerCollapse' : 'drawerExpand');
    button.setAttribute('aria-pressed', state.drawerWide ? 'true' : 'false');
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
  }

  function toggleDrawerWidth() {
    state.drawerWide = !state.drawerWide;
    writeStore('cs2023dash:drawer', state.drawerWide ? 'wide' : '');
    applyDrawerWidth();
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    writeStore('cs2023dash:theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#08090c' : '#f2f3f6');
    updateThemeToggleLabel();
  }

  function toggleTheme(event) {
    if (themeBusy) return;
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    if (motionReduced() || typeof document.startViewTransition !== 'function') {
      applyTheme(next);
      return;
    }

    const button = $('#themeToggle');
    const box = button ? button.getBoundingClientRect() : null;
    const x = event && event.clientX ? event.clientX : (box ? box.left + box.width / 2 : window.innerWidth - 40);
    const y = event && event.clientY ? event.clientY : (box ? box.top + box.height / 2 : 40);
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    ) + 2;
    const root = document.documentElement;

    themeBusy = true;
    root.style.setProperty('--theme-x', x + 'px');
    root.style.setProperty('--theme-y', y + 'px');
    root.style.setProperty('--theme-r', radius + 'px');

    let cleaned = false;
    let fallback = 0;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      clearTimeout(fallback);
      root.style.removeProperty('--theme-x');
      root.style.removeProperty('--theme-y');
      root.style.removeProperty('--theme-r');
      themeBusy = false;
    };

    try {
      const transition = document.startViewTransition(() => applyTheme(next));
      transition.finished.then(cleanup, cleanup);
      // Never leave the theme button locked if a transition is interrupted.
      fallback = setTimeout(cleanup, 520);
    } catch (error) {
      cleanup();
      applyTheme(next);
    }
  }

  /* Text-only language transition. The page, cards, charts and controls keep
     their place; the copy dips and fades, is replaced, then settles back in. */
  const LANG_FADE_SELECTOR = [
    '.brand-text > *',
    '.filter-label',
    '.snapshot > span[data-i18n]',
    '.filter-note',
    '.page-head .eyebrow',
    '.page-head h1',
    '.page-head .page-sub',
    '.kpi-label > span',
    '.kpi-value',
    '.kpi-sub',
    '.card-head h2',
    '.card-sub',
    '.card-foot',
    '.block-head > span',
    '.block-head-note',
    '.share-legend .sl-name',
    '.share-legend .sl-pct',
    '.g-name > span',
    '.g-val',
    '.g-legend li',
    '.mini-legend li > span:last-child',
    '.bar-label .bl-abbr',
    '.bar-label .bl-name',
    '.bar-value',
    '.bars-axis .axis-track span',
    '.rose-center b',
    '.rose-center span',
    '.scatter-wrap .s-tick',
    '.scatter-wrap .s-label',
    '.profile-head .pf-sort',
    '.profile-row .pf-name',
    '.topic-row .tr-abbr',
    '.topic-row .tr-name',
    '.topic-total',
    '.table-count',
    'tbody .area-names b',
    'tbody .area-names small',
    '.unit-name b',
    '.unit-meta',
    '.unit-hours .uh span',
    '.unit-hours .uh b',
    '.unit-detail-inner .ud-kicker',
    '.unit-detail-inner .ud-kicker-count',
    '.unit-detail-inner .tg-head',
    '.unit-detail-inner .tg-text',
    '.unit-detail-inner .tg-subtext',
    '.unit-detail-inner .ud-empty',
    '.course-card h4',
    '.course-card p',
    '.d-summary',
    '.d-kpis dt',
    '.d-kpis dd',
    '.d-section-head h3',
    '.d-section-head span',
    '.d-topics-hint',
    '.d-links',
    '#drawerTitle',
    '#drawerSub',
    '.page-foot p',
    '.page-foot-meta a',
    '.empty',
    '.empty-note',
    '.note-link span:first-child',
    '.note-pop-head h3',
    '.note-pop-body'
  ].join(',');

  function visibleLanguageText() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    return $$(LANG_FADE_SELECTOR).filter((element) => {
      const box = element.getBoundingClientRect();
      return box.width > 0 && box.height > 0 &&
        box.bottom > 0 && box.top < height &&
        box.right > 0 && box.left < width;
    });
  }

  function markLanguageText() {
    const targets = visibleLanguageText();
    targets.forEach((element) => element.classList.add('lang-fade'));
    return targets;
  }

  function fadeLanguageOut(targets) {
    if (!targets.length) return Promise.resolve();
    const root = document.documentElement;
    root.classList.add('is-lang-leaving');
    // Commit the hidden state now, so the fade begins on the next frame. The
    // swap can start before the full 150ms has elapsed; by then the copy is
    // already nearly transparent, and rendering under it avoids a blank gap.
    void targets[0].offsetWidth;
    return new Promise((resolve) => setTimeout(resolve, 110));
  }

  function setLanguage(next) {
    state.lang = next;
    writeStore('cs2023dash:lang', state.lang);
    closeSearch();
    applyStaticText();
    applyNavMode();
    applyDrawerWidth();
    renderFilters();
    renderAll({ animate: false });
    refreshOpenNote();
    if (state.openArea) {
      openDrawer(state.openArea, { preserveUnit: true, keepScroll: true, mode: state.drawerMode });
    }
    requestAnimationFrame(() => {
      positionLangSwitches();
      positionThumb($('#metricSwitch'));
    });
  }

  async function switchLanguage(next) {
    if (next === state.lang || langBusy) return;
    if (motionReduced()) {
      setLanguage(next);
      return;
    }

    langBusy = true;
    // The selected language and its thumb respond immediately; only the copy
    // waits for the short downward fade.
    syncLangSwitches(next);

    const root = document.documentElement;
    const leaving = markLanguageText();
    await fadeLanguageOut(leaving);
    setLanguage(next);
    markLanguageText();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      root.classList.remove('is-lang-leaving');
      setTimeout(() => { langBusy = false; }, 220);
    }));
  }

  /* Cards can defer their re-render while they are far outside the viewport:
     a filter click only pays for what is on screen, and the rest are flushed
     by the scroll handler before they come into view. */
  const CARD_RENDERERS = [
    { card: '.card--hours', render: renderBars },
    { card: '.card--share', render: renderShare },
    { card: '.card--topics', render: renderTopicRows },
    { card: '.card--outcomes', render: renderOutcomes },
    { card: '.card--scatter', render: renderScatter },
    { card: '.card--profile', render: renderProfile },
    { card: '.card--table', render: renderTable }
  ];
  const dirtyCards = new Set();
  let dirtyFrame = 0;

  function cardNearViewport(element) {
    const rect = element.getBoundingClientRect();
    const margin = Math.max(240, window.innerHeight * 0.5);
    return rect.bottom > -margin && rect.top < window.innerHeight + margin;
  }

  function flushDirtyCards() {
    dirtyFrame = 0;
    if (!dirtyCards.size) return;
    CARD_RENDERERS.forEach((entry) => {
      if (!dirtyCards.has(entry.card)) return;
      const element = document.querySelector(entry.card);
      if (element && !cardNearViewport(element)) return;
      dirtyCards.delete(entry.card);
      entry.render({ animate: false });
    });
    syncOpenMarks();
  }

  function onViewportScroll() {
    if (!dirtyCards.size || dirtyFrame) return;
    dirtyFrame = requestAnimationFrame(flushDirtyCards);
  }

  function renderAll(options) {
    options = options || {};
    const board = document.querySelector('.board');
    // A saved grid fixes card heights, so every card is rendered on a filter
    // change — the admin layout fits heights to the filtered content afterwards.
    const customLayout = !!board && board.dataset.layout === 'custom';
    renderKpis(options);
    dirtyCards.clear();
    CARD_RENDERERS.forEach((entry) => {
      const element = document.querySelector(entry.card);
      if (options.lazy && !customLayout && element && !cardNearViewport(element)) {
        dirtyCards.add(entry.card);
        return;
      }
      entry.render(options);
    });
    syncOpenMarks();
    renderNoteSlots();
    updateResetState();
    window.dispatchEvent(new CustomEvent('cs:rendered', {
      detail: {
        signature: Array.from(state.groups).sort().join('|') + '|' + state.metric,
        filtered: state.groups.size < GROUPS.length || state.metric !== 'total'
      }
    }));
  }

  /* --------------------------------------------------------------- events */

  function bindEvents() {
    $('#themeToggle').addEventListener('click', toggleTheme);

    const pinTopbar = $('#pinTopbar');
    if (pinTopbar) {
      pinTopbar.addEventListener('click', () => {
        state.pinned = !state.pinned;
        saveNavPrefs();
        applyNavMode();
      });
    }
    const navMode = $('#navMode');
    if (navMode) {
      navMode.addEventListener('click', () => {
        if (!state.rail) measureRailWidth();
        state.rail = !state.rail;
        saveNavPrefs();
        applyNavMode();
        if (!state.rail) closeRailSearch();
        requestAnimationFrame(positionLangSwitches);
      });
    }
    const railSearchButton = $('#railSearch');
    if (railSearchButton) railSearchButton.addEventListener('click', toggleRailSearch);

    // Cards that were skipped while off screen pick up their new data as soon
    // as they approach the viewport.
    window.addEventListener('scroll', onViewportScroll, { passive: true });
    window.addEventListener('resize', onViewportScroll);

    // The admin editor refreshes one card after a resize so its live preview
    // shows the re-rendered content at the new size.
    window.addEventListener('cs:render-card', (event) => {
      const id = event.detail && event.detail.id;
      const entry = CARD_RENDERERS.filter((item) => item.card === '.card--' + id)[0];
      if (entry) entry.render({ animate: false });
    });

    // The admin editor applies a saved grid after the first paint, so charts
    // re-measure against the new card sizes.
    window.addEventListener('cs:layout', () => {
      dirtyCards.clear();
      renderAll({ animate: false });
      maybeResizeScatter();
      maybeResizeOutcomes();
    });

    const drawerToggle = $('#drawerToggle');
    if (drawerToggle) drawerToggle.addEventListener('click', toggleDrawerWidth);

    const topbar = $('#topbar');
    if (topbar) {
      topbar.addEventListener('focusin', () => {
        topbarDownTravel = 0;
        setTopbarHidden(false);
      });
    }

    // Delegated so every language switch — topbar and drawer — shares one path.
    langSwitches().forEach((host) => {
      host.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-lang]');
        if (!button) return;
        switchLanguage(button.dataset.lang);
      });
    });

    $('#metricSwitch').addEventListener('click', (event) => {
      const button = event.target.closest('button[data-metric]');
      if (!button || button.dataset.metric === state.metric) return;
      state.metric = button.dataset.metric;
      $$('#metricSwitch button').forEach((entry) => {
        const on = entry.dataset.metric === state.metric;
        entry.classList.toggle('is-active', on);
        entry.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      positionThumb($('#metricSwitch'));
      renderBars({ animate: true });
      updateResetState();
    });

    $('#resetFilters').addEventListener('click', () => {
      state.groups = new Set(GROUPS.map((group) => group.id));
      state.metric = 'total';
      state.sortKey = 'total';
      state.sortDir = -1;
      state.profileSortKey = null;
      state.profileSortDir = -1;
      $$('#metricSwitch button').forEach((button) => {
        const on = button.dataset.metric === 'total';
        button.classList.toggle('is-active', on);
        button.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      updateFilterChipStates();
      renderAll({ animate: true, lazy: true });
      positionThumb($('#metricSwitch'));
    });

    $('#groupChips').addEventListener('click', (event) => {
      const chip = event.target.closest('.chip');
      if (!chip) return;
      const id = chip.dataset.group;
      if (id === 'all') {
        state.groups = new Set(GROUPS.map((group) => group.id));
      } else if (state.groups.has(id)) {
        if (state.groups.size === 1) {
          chip.classList.remove('is-denied');
          void chip.offsetWidth;
          chip.classList.add('is-denied');
          return;
        }
        state.groups.delete(id);
      } else {
        state.groups.add(id);
      }
      updateFilterChipStates();
      renderAll({ animate: true, lazy: true });
    });

    $('#profile').addEventListener('click', (event) => {
      const button = event.target.closest('button[data-profile-sort]');
      if (!button) return;
      const key = button.dataset.profileSort;
      if (state.profileSortKey === key) {
        state.profileSortDir *= -1;
      } else {
        state.profileSortKey = key;
        state.profileSortDir = -1;
      }
      // Re-rendering replaces the button, so hand focus back to it — but only
      // for keyboard activation; mouse clicks should not leave a focus ring.
      renderProfile({ animate: true, focusSort: event.detail === 0 ? key : null });
      updateResetState();
    });

    $('#areaTableBody').addEventListener('click', (event) => {
      const row = event.target.closest('tr[data-area]');
      if (row) openDrawer(row.dataset.area);
    });    $('#areaTableBody').addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const row = event.target.closest('tr[data-area]');
      if (row) {
        event.preventDefault();
        openDrawer(row.dataset.area);
      }
    });

    $('#areaTable thead').addEventListener('click', (event) => {
      const button = event.target.closest('button[data-sort]');
      if (!button) return;
      const key = button.dataset.sort;
      if (state.sortKey === key) {
        state.sortDir *= -1;
      } else {
        state.sortKey = key;
        state.sortDir = key === 'name' || key === 'group' ? 1 : -1;
      }
      renderTable({ animate: true });
      syncOpenMarks();
      updateResetState();
    });

    drawerBody.addEventListener('click', (event) => {
      const refLink = event.target.closest('.ref-link');
      if (refLink) {
        event.preventDefault();
        event.stopPropagation();
        jumpToUnitRef(refLink.getAttribute('data-ref'), { focus: event.detail === 0 });
        return;
      }
      const unitButton = event.target.closest('.unit-btn');
      if (!unitButton) return;
      const row = unitButton.closest('.unit-row');
      if (row) toggleUnitRow(row, drawerBody, { context: 'drawer' });
    });

    $('#drawerClose').addEventListener('click', closeDrawer);
    drawerScrim.addEventListener('click', closeDrawer);

    window.addEventListener('hashchange', () => {
      const match = /(?:^|[#&])ka=([^&]+)/.exec(location.hash || '');
      if (match) {
        const id = decodeURIComponent(match[1]);
        if (AREAS.some((area) => area.id === id) && state.openArea !== id) openDrawer(id);
      } else if (!drawer.hidden) {
        closeDrawer();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        if (notePop && !notePop.hidden) {
          closeNote(true);
          return;
        }
        if (!searchResults.hidden) {
          closeSearch();
          searchInput.blur();
          return;
        }
        if (railSearchOpen()) {
          closeRailSearch();
          searchInput.blur();
          return;
        }
        if (!drawer.hidden) closeDrawer();
      }
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (event.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && drawer.hidden) {
        event.preventDefault();
        if (searchOverlayAvailable()) openRailSearch();
        else searchInput.focus();
      }
    });

    searchInput.addEventListener('input', () => renderSearch(searchInput.value));    searchInput.addEventListener('focus', () => {
      if (searchInput.value.trim()) renderSearch(searchInput.value);
    });
    searchInput.addEventListener('keydown', (event) => {
      const items = $$('.sr-item', searchResults);
      if (event.key === 'Enter' && items.length) {
        event.preventDefault();
        items[0].click();
      }
      if (event.key === 'ArrowDown' && items.length) {
        event.preventDefault();
        items[0].focus();
      }
    });
    searchResults.addEventListener('click', (event) => {
      const item = event.target.closest('.sr-item');
      if (item) {
        activateSearchItem(item);
        if (railSearchOpen()) closeRailSearch();
      }
    });
    searchResults.addEventListener('keydown', (event) => {
      const items = $$('.sr-item', searchResults);
      const index = items.indexOf(document.activeElement);
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        (items[index + 1] || items[0]).focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (index <= 0) searchInput.focus();
        else items[index - 1].focus();
      } else if (event.key === 'Enter' && index >= 0) {
        event.preventDefault();
        items[index].click();
      }
    });

    document.addEventListener('click', (event) => {
      if (!searchResults.hidden && !event.target.closest('.search')) closeSearch();
      if (railSearchOpen() && !event.target.closest('.search') && !event.target.closest('#railSearch')) {
        closeRailSearch();
      }

      const trigger = event.target.closest('[data-note]');
      if (trigger) {
        event.preventDefault();
        toggleNote(trigger.dataset.note, trigger);
        return;
      }
      // A language switch re-renders the open note instead of closing it.
      if (notePop && !notePop.hidden && !event.target.closest('#notePop') &&
          !event.target.closest('[data-lang]')) {
        closeNote(false);
      }
    });

    if (noteCloseBtn) {
      noteCloseBtn.addEventListener('click', () => closeNote(true));
    }

    // The drawer scrolls on its own, so the note has to follow that list too.
    drawerBody.addEventListener('scroll', () => {
      if (notePop && !notePop.hidden) positionNote();
    }, { passive: true });

    let scrollTicking = false;
    lastScrollY = window.scrollY;
    window.addEventListener('scroll', () => {
      hideTip();
      if (notePop && !notePop.hidden) positionNote();
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        scrollTicking = false;
        const topbar = $('#topbar');
        if (!topbar) return;
        const y = Math.max(0, window.scrollY);
        const delta = y - lastScrollY;
        lastScrollY = y;
        topbar.classList.toggle('is-scrolled', y > 6);

        if (state.pinned || railActive()) {
          topbarDownTravel = 0;
          setTopbarHidden(false);
          return;
        }

        const holdOpen = document.body.classList.contains('is-locked') ||
          document.activeElement === searchInput ||
          !searchResults.hidden;
        if (holdOpen || y <= 8) {
          topbarDownTravel = 0;
          setTopbarHidden(false);
          return;
        }
        if (delta < 0) {
          topbarDownTravel = 0;
          setTopbarHidden(false);
        } else if (delta > 0) {
          topbarDownTravel += delta;
          if (topbarDownTravel > 18 && y > 64) setTopbarHidden(true);
        }
      });
    }, { passive: true });

    const cancelAutoScroll = () => {
      window._scrollToken = (window._scrollToken || 0) + 1;
      drawerBody._scrollToken = (drawerBody._scrollToken || 0) + 1;
    };
    window.addEventListener('wheel', cancelAutoScroll, { passive: true });
    window.addEventListener('touchstart', cancelAutoScroll, { passive: true });

    let resizeTicking = false;
    window.addEventListener('resize', () => {
      if (resizeTicking) return;
      resizeTicking = true;
      requestAnimationFrame(() => {
        resizeTicking = false;
        topbarDownTravel = 0;
        setTopbarHidden(false);
        positionLangSwitches();
        positionThumb($('#metricSwitch'));
        maybeResizeScatter();
        maybeResizeOutcomes();
        if (notePop && !notePop.hidden) positionNote();
      });
    }, { passive: true });

    document.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || motionReduced()) return;
      const target = event.target.closest(
        '.bar-row, .topic-row, .profile-row, .unit-btn, .chip, ' +
        '.segmented button, .icon-btn, .link-btn, .sr-item'
      );
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const old = target.querySelector('.tap');
      if (old) old.remove();
      const tap = document.createElement('span');
      tap.className = 'tap';
      tap.style.left = (event.clientX - rect.left) + 'px';
      tap.style.top = (event.clientY - rect.top) + 'px';
      target.appendChild(tap);
      setTimeout(() => tap.remove(), 520);
    }, { passive: true });

    if (window.ResizeObserver) {
      const observer = new ResizeObserver(() => {
        positionLangSwitches();
        positionThumb($('#metricSwitch'));
        maybeResizeScatter();
        maybeResizeOutcomes();
      });
      [$('#langSwitch'), $('#drawerLangSwitch'), $('#metricSwitch'), $('#scatter'), $('#outcomesMap')].forEach((element) => {
        if (element) observer.observe(element);
      });
    }
  }

  /* ----------------------------------------------------------------- init */

  function init() {
    applyStaticText();
    readNavPrefs();
    applyNavMode();
    bindEvents();
    applyDrawerWidth();
    renderFilters();
    renderAll({ animate: false });
    maybeResizeScatter();
    maybeResizeOutcomes();

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', document.documentElement.dataset.theme === 'dark' ? '#08090c' : '#f2f3f6');
    }
    updateThemeToggleLabel();

    const hashMatch = /(?:^|[#&])ka=([^&]+)/.exec(location.hash || '');
    if (hashMatch) {
      const id = decodeURIComponent(hashMatch[1]);
      if (AREAS.some((area) => area.id === id)) {
        setTimeout(() => openDrawer(id), 80);
      }
    }

    requestAnimationFrame(() => {
      measureRailWidth();
      positionLangSwitches();
      positionThumb($('#metricSwitch'));
    });
    window.addEventListener('resize', () => {
      if (!railActive()) measureRailWidth();
      if (!searchOverlayAvailable()) closeRailSearch();
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        measureRailWidth();
        positionLangSwitches();
        positionThumb($('#metricSwitch'));
      }).catch(() => {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
