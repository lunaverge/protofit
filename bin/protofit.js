#!/usr/bin/env node

const fs = require('fs');
const os = require('os');
const path = require('path');
const readline = require('readline');

const packageRoot = path.resolve(__dirname, '..');
const cwd = process.cwd();

function printHelp() {
  console.log(`ProtoFit

用法:
  protofit init [--client cursor|claude|codex|none] [--no-skill] [--force]
  protofit install-skill [cursor|claude|codex] [--path <skills-dir>] [--force]
  protofit update-skill [cursor|claude|codex] [--path <skills-dir>]
  protofit create-spec <name> [--force]
  protofit doctor

示例:
  protofit init
  protofit init --no-skill
  protofit init --client codex
  protofit install-skill cursor
  protofit install-skill claude
  protofit update-skill cursor
  protofit update-skill claude
  protofit create-spec <name>

protofit init 会在目标项目创建 .protofit/ 最小容器，然后询问要为哪个
AI 客户端安装全局 /protofit-* 输入框命令。
`);
}

function parseArgs(argv) {
  const args = { _: [] };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];

    if (!token.startsWith('--')) {
      args._.push(token);
      continue;
    }

    const eqIndex = token.indexOf('=');
    if (eqIndex !== -1) {
      args[token.slice(2, eqIndex)] = token.slice(eqIndex + 1);
      continue;
    }

    const key = token.slice(2);
    const next = argv[i + 1];

    if (!next || next.startsWith('--')) {
      args[key] = true;
    } else {
      args[key] = next;
      i += 1;
    }
  }

  return args;
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function exists(target) {
  return fs.existsSync(target);
}

function copyFile(src, dest, options, result) {
  ensureDir(path.dirname(dest));

  if (exists(dest) && !options.force) {
    result.skipped.push(relative(dest));
    return;
  }

  fs.copyFileSync(src, dest);
  result.copied.push(relative(dest));
}

function copyTree(src, dest, options, result) {
  const stat = fs.statSync(src);

  if (stat.isDirectory()) {
    ensureDir(dest);

    for (const entry of fs.readdirSync(src)) {
      copyTree(path.join(src, entry), path.join(dest, entry), options, result);
    }
    return;
  }

  copyFile(src, dest, options, result);
}

function relative(target) {
  const value = path.relative(cwd, target) || '.';
  return value.startsWith('..') ? target : value;
}

function templatePath(...parts) {
  return path.join(packageRoot, 'templates', ...parts);
}

async function init(options) {
  const result = createResult();

  copyProtofitProjectData(options, result);

  printResult('ProtoFit project container initialized.', result);

  const client = await resolveInitClient(options);

  if (client !== 'none') {
    installSkill(client, options, { fromInit: true });
  } else {
    console.log('\n已跳过 Skill 安装。');
  }

  printNextSteps(client);
}

function installSkill(kind, options, meta = {}) {
  const normalizedKind = normalizeClient(kind || 'cursor');
  const result = createResult();
  const source = templatePath('skills', 'shared');
  const target = resolveSkillTarget(normalizedKind, options.path);

  copyTree(source, target, options, result);

  const action = meta.update ? '已更新到' : '已安装到';

  printResult(`ProtoFit ${capitalize(normalizedKind)} Skills ${action} ${target}。`, result);
  console.log(`
${restartHint(normalizedKind, meta)}

可用输入框命令:
  /protofit-init
  /protofit-scan
  /protofit-api
  /protofit-migrate
  /protofit-verify
`);
}

function copyProtofitProjectData(options, result) {
  const base = templatePath('protofit', '.protofit');
  const target = path.join(cwd, '.protofit');

  copyFile(path.join(base, 'protofit.yaml'), path.join(target, 'protofit.yaml'), options, result);
  ensureTrackedDir(path.join(target, 'specs'), result);
  ensureTrackedDir(path.join(target, 'reports'), result);
}

function ensureTrackedDir(dir, result) {
  if (!exists(dir)) {
    ensureDir(dir);
    result.copied.push(`${relative(dir)}/`);
    return;
  }

  ensureDir(dir);
}

function createSpec(name, options) {
  if (!name) {
    fail('缺少 spec 名。示例：protofit create-spec <name>');
  }

  if (!/^[a-zA-Z0-9._-]+$/.test(name)) {
    fail('spec 名只能包含字母、数字、点、下划线和短横线。');
  }

  const specDir = path.join(cwd, '.protofit', 'specs', name);
  const result = createResult();

  writeTemplateFile(
    path.join(specDir, 'source.md'),
    `# 来源原型：${name}

## 原型来源

- Demo 路径：
- 页面路径：
- 截图：
- 预览地址：

## 参考内容

- 视觉结构：
- 字段：
- 交互：
- 流程：

## 非目标

- 不复制原型工程结构。
- 不保留原型 mock 请求。
- 不复用原型样式系统。
`,
    options,
    result
  );

  writeTemplateFile(
    path.join(specDir, 'target.md'),
    `# 目标页面：${name}

## 目标位置

- 目标说明：
- 目标路由：
- 页面目录：
- 菜单位置：

## 目标项目约束

- 路由：
- 接口：
- 组件：
- 样式：
- 状态：
- 权限：
`,
    options,
    result
  );

  writeTemplateFile(
    path.join(specDir, 'mapping.md'),
    `# 迁移映射

| 原型元素 | 目标项目实现 | 证据/备注 |
| --- | --- | --- |
|  |  |  |
`,
    options,
    result
  );

  writeTemplateFile(
    path.join(specDir, 'tasks.md'),
    `# 迁移任务

- [ ] 确认目标项目规范已扫描完成。
- [ ] 阅读 \`.protofit/context.md\` 和相关报告 Summary。
- [ ] 阅读 \`.protofit/project.md\`。
- [ ] 按实现需要阅读相关 \`.protofit/conventions/\` 和 \`.protofit/inventory/\`。
- [ ] 找到目标项目相似页面。
- [ ] 确认路由、接口、组件、样式、状态和权限接入方式。
- [ ] 更新 \`mapping.md\`。
- [ ] 按目标项目规范实现正式页面。
- [ ] 完成迁移验证并输出报告。
`,
    options,
    result
  );

  writeTemplateFile(
    path.join(specDir, 'decisions.md'),
    `# 决策记录

| 决策 | 原因 | 证据 | 日期 |
| --- | --- | --- | --- |
|  |  |  |  |
`,
    options,
    result
  );

  printResult(`ProtoFit spec "${name}" 已创建。`, result);
  console.log(`\n下一步:
  /protofit-migrate 创建 ${name}，参考 demo 是：<absolute-path-to-prototype-demo>
`);
}

function writeTemplateFile(dest, content, options, result) {
  ensureDir(path.dirname(dest));

  if (exists(dest) && !options.force) {
    result.skipped.push(relative(dest));
    return;
  }

  fs.writeFileSync(dest, content, 'utf8');
  result.copied.push(relative(dest));
}

function doctor() {
  const checks = [
    '.protofit/protofit.yaml',
    '.protofit/specs',
    '.protofit/reports'
  ];

  const missing = checks.filter((item) => !exists(path.join(cwd, item)));

  if (missing.length) {
    console.log('ProtoFit doctor 发现缺少文件或目录：');
    for (const item of missing) {
      console.log(`  - ${item}`);
    }
  } else {
    console.log('ProtoFit 核心文件齐全。');
  }

  const configPath = path.join(cwd, '.protofit', 'protofit.yaml');
  if (exists(configPath)) {
    const config = fs.readFileSync(configPath, 'utf8');
    const scanned = /scanned:\s*true/.test(config);
    console.log(`\n扫描状态：${scanned ? '已扫描' : '未扫描'}`);
    if (!scanned) {
      console.log('下一步：在 Cursor、Claude Code 或 Codex 中运行 /protofit-scan。');
    } else {
      const scanOutputs = [
        '.protofit/context.md',
        '.protofit/project.md',
        '.protofit/conventions',
        '.protofit/inventory'
      ];
      const missingScanOutputs = scanOutputs.filter((item) => !exists(path.join(cwd, item)));
      if (missingScanOutputs.length) {
        console.log('\nscan 已标记完成，但缺少以下 scan 产物：');
        for (const item of missingScanOutputs) {
          console.log(`  - ${item}`);
        }
      }
    }
  }

  if (missing.length) {
    process.exitCode = 1;
  }
}

function createResult() {
  return {
    copied: [],
    skipped: []
  };
}

function printResult(title, result) {
  console.log(title);

  if (result.copied.length) {
    console.log('\n已创建/更新：');
    for (const item of result.copied) {
      console.log(`  - ${item}`);
    }
  }

  if (result.skipped.length) {
    console.log('\n已跳过现有文件：');
    for (const item of result.skipped) {
      console.log(`  - ${item}`);
    }
    console.log('\n如需覆盖现有文件，请使用 --force。');
  }
}

function printNextSteps(skill) {
  if (skill === 'none') {
  console.log(`\n下一步:
  1. 稍后用这个命令安装客户端 Skill：protofit install-skill cursor|claude|codex
  2. 在选定的 AI 客户端中运行 /protofit-scan
  3. 迁移页面：/protofit-migrate 创建 <name>，参考 demo 是：<absolute-path-to-prototype-demo>
`);
    return;
  }

  const clientNames = {
    cursor: 'Cursor',
    claude: 'Claude Code',
    codex: 'Codex'
  };
  const client = clientNames[skill] || skill;

  console.log(`\n下一步:
  1. 在 ${client} 中运行：/protofit-scan
  2. 如果 ${client} 还没有刷新 Skill，重启 ${client}
  3. 迁移页面：/protofit-migrate 创建 <name>，参考 demo 是：<absolute-path-to-prototype-demo>
`);
}

async function resolveInitClient(options) {
  if (options.client) {
    return options.client;
  }

  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    console.log('\n当前 shell 不是交互模式，未选择 AI 客户端。');
    console.log('可以使用 --client cursor|claude|codex|none，或稍后运行 protofit install-skill cursor|claude|codex。');
    return 'none';
  }

  return promptClientSelection();
}

async function promptClientSelection() {
  console.log('\n请选择要安装 /protofit-* 输入框命令的 AI 客户端：');
  console.log('  1. Cursor');
  console.log('  2. Claude Code');
  console.log('  3. Codex');
  console.log('  4. 暂不安装');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  try {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const answer = (await ask(rl, '\n请选择 1-4：')).trim().toLowerCase();

      if (answer === '1' || answer === 'cursor') {
        return 'cursor';
      }

      if (answer === '2' || answer === 'claude' || answer === 'claude-code' || answer === 'claude code') {
        return 'claude';
      }

      if (answer === '3' || answer === 'codex') {
        return 'codex';
      }

      if (answer === '4' || answer === 'skip' || answer === 'none' || answer === 'n') {
        return 'none';
      }

      console.log('请输入 1、2、3 或 4。');
    }

    console.log('没有收到有效选择，已跳过 Skill 安装。');
    return 'none';
  } finally {
    rl.close();
  }
}

function ask(rl, question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

function normalizeClient(kind) {
  if (kind === 'cursor' || kind === 'claude' || kind === 'codex' || kind === 'none') {
    return kind;
  }

  fail(`不支持的客户端 "${kind}"。支持：cursor、claude、codex、none。`);
}

function resolveSkillTarget(kind, customPath) {
  if (customPath) {
    return path.resolve(customPath);
  }

  if (kind === 'cursor') {
    return path.join(os.homedir(), '.cursor', 'skills');
  }

  if (kind === 'codex') {
    return path.join(process.env.CODEX_HOME || path.join(os.homedir(), '.codex'), 'skills');
  }

  if (kind === 'claude') {
    return path.join(os.homedir(), '.claude', 'skills');
  }

  fail(`无法为目标 "${kind}" 安装 Skills。`);
}

function capitalize(value) {
  return `${value.slice(0, 1).toUpperCase()}${value.slice(1)}`;
}

function restartHint(kind, meta) {
  const prefix = meta.fromInit
    ? 'protofit init 会把这些 Skill 安装到用户全局目录，不会向目标项目写入客户端命令文件。'
    : 'Skills 已安装到用户全局目录，没有向目标项目写入客户端命令文件。';

  if (kind === 'cursor') {
    return `${prefix}\n如果 /protofit-* 命令没有立刻出现，请重启 Cursor。`;
  }

  if (kind === 'claude') {
    return `${prefix}\n如果 /protofit-* 命令没有立刻出现，请重启 Claude Code。`;
  }

  return `${prefix}\n如果 /protofit-* 命令没有立刻出现，请重启 Codex。`;
}

function fail(message) {
  console.error(`错误：${message}`);
  process.exit(1);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const command = args._[0];
  const legacyClient = readLegacyClient(args);
  const requestedClient = args['no-skill']
    ? 'none'
    : normalizeOptionalClient(args.client || args.skill || legacyClient);
  const options = {
    path: args.path,
    force: Boolean(args.force),
    client: requestedClient,
    demo: args.demo,
    page: args.page
  };

  if (command === '--version' || command === '-v' || args.version) {
    const pkg = require(path.join(packageRoot, 'package.json'));
    console.log(pkg.version);
    return;
  }

  if (!command || command === '--help' || command === '-h' || args.help) {
    printHelp();
    return;
  }

  if (command === 'init') {
    if (args.skill) {
      console.log('提示：--skill 已废弃，请使用 --client cursor|claude|codex|none。');
    }
    if (legacyClient) {
      console.log('提示：-client 已废弃，请使用 --client cursor|claude|codex|none。');
    }
    await init(options);
    return;
  }

  if (command === 'install-skill') {
    installSkill(args._[1] || args.skill || 'cursor', options);
    return;
  }

  if (command === 'update-skill') {
    installSkill(args._[1] || args.skill || 'cursor', { ...options, force: true }, { update: true });
    return;
  }

  if (command === 'install-commands') {
    console.log('ProtoFit 不再向目标项目安装客户端命令/rule 文件。');
    console.log('如需全局 /protofit-* 输入框命令，请使用 protofit install-skill cursor|claude|codex 或 protofit update-skill cursor|claude|codex。');
    return;
  }

  if (command === 'create-spec') {
    createSpec(args._[1], options);
    return;
  }

  if (command === 'doctor') {
    doctor();
    return;
  }

  fail(`未知命令 "${command}"。请运行 protofit --help 查看用法。`);
}

function normalizeOptionalClient(kind) {
  if (!kind) {
    return undefined;
  }

  return normalizeClient(kind);
}

function readLegacyClient(args) {
  const index = args._.findIndex((item) => item === '-client');
  if (index === -1) {
    return undefined;
  }

  return args._[index + 1];
}

main().catch((error) => {
  console.error(error && error.message ? `错误：${error.message}` : error);
  process.exit(1);
});
