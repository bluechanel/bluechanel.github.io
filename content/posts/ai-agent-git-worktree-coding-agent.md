---
title: AI Agent 并行开发实践：使用 Git Worktree 管理多个 Coding Agent
pageId: 425605ee-e889-80c1-a6d3-c773a6291a13
description: 本文主要讲的是如何在实际项目中使用Git Worktree管理多个Coding Agent完成需求的开发。
date: 2026-11-27
updateDate: 2026-11-30
tags: [AI]
cover: cover/425605ee-e889-80c1-a6d3-c773a6291a13_a5f6c19cf999966681fb1eae18948adb.png
---

最近一直在使用Agent开发项目，我需要在Mac上使用Claude Code开发（Opus5.5确实好用，适合讨论方案，做架构，但是封号比较严重，Mac环境好配置），在Windows上使用Codex开发（因为该项目的某依赖只有Windows版本）。鉴于这个开发环境复杂情况，于是我开始尝试使用Git Worktree管理多个Agent开发。

# 背景：Coding Agent 带来的新问题

随着 Claude Code、Codex 等 Coding Agent 工具逐渐成熟，使用 AI Agent 参与甚至主导日常软件开发已经成为一种常见的开发模式。

之前，开发效率往往受限于编码速度。开发者需要花费大量时间编写代码、查阅文档、调试和修改。

但在 Coding Agent 的帮助下，代码生成的速度已经有了明显提升。一个 Agent 可以在较短时间内完成过去需要开发者花费数小时甚至更长时间的工作。

既然，人不在是瓶颈，那同时开**多个Agent**开发项目，也就理所当然。但是当多个 Agent 同时参与开发时，新的问题开始出现。

## 多 Agent 开发容易产生代码混乱

一个项目通常包含多个模块，例如前端、后端、数据库、基础设施等。

当多个 Agent 同时参与开发时，如果它们操作的是同一个工作目录，就会发生**文件覆盖、代码状态相互干扰**等问题。

即使没有发生文件冲突，不同 Agent 也可能按照自己的理解实现相似的功能，造成重复代码、函数不复用、模块职责不清晰等问题。

直接导致代码库成为屎山，Agent只是加快了早屎山的速度。

## Code Review 成为新的瓶颈

Agent 确实可以快速生成大量代码，但代码生成之后仍然需要开发者检查确认（也是对需求的再次理解）。当多个 Agent 同时修改大量文件时，**Review 的范围和复杂度**都会增加。

开发者不仅需要判断代码是否正确，还需要理解不同模块之间的依赖关系，以及各个 Agent 的修改是否存在冲突。

## 上下文管理变得困难

一个 Agent 同时负责多个模块时，需要维护大量上下文信息。多个任务关联，涉及的文件越多，上下文就越容易变得冗长，Token消耗的速度也更快。

而且，不同任务之间的上下文可能相互干扰，影响 Agent 对当前任务的理解。


> 💡 **AI 开发的瓶颈正在从代码生成逐渐转向任务管理、代码组织、质量控制和协作管理。**

因此，我们需要一种方式，让多个 Agent 能够独立工作，同时又能方便地将各自的开发成果整合到同一个项目中。

# Git Worktree 

Git Worktree 是 Git 提供的一项功能（老实说，在AI时代之前，我都不知道这玩意），即允许一个 Git 仓库同时拥有多个工作目录（Working Tree）。

传统开发中，一个 Git 仓库通常对应一个工作目录。切换分支时，需要通过 `git checkout` 或 `git switch` 切换当前工作目录的代码状态。

例如：

```plain text
git switch main
git switch feature-a
```

当我们切换分支时，当前工作目录中的文件也会随之发生变化。

因此如果一个 Agent 正在某个分支上开发，而另一个 Agent 需要切换到其他分支，那就卡死在这了。

使用Worktree，它允许我们在同一个 Git 仓库中创建多个工作目录，每个工作目录可以检出不同的分支，独立进行代码修改和提交。

![image.png](images/425605ee-e889-80c1-a6d3-c773a6291a13/425605ee-e889-80c1-a6d3-c773a6291a13_440ae086131386970293f91c76dcf215.png)

这里的三个目录并不是三个独立的 Git 仓库，而是共享底层 Git 仓库数据的三个工作树。

它们共享：

- Git 对象数据库。

- 提交历史。

- 分支引用。

- 标签等仓库级数据。

但各自拥有独立的：

- 工作目录。

- HEAD。

- Git Index（暂存区）。

因此，一个 Worktree 中的文件修改不会直接覆盖另一个 Worktree 中的文件修改。

> 需要注意，Git 不允许同一个本地分支同时被多个 Worktree 检出。这是为了避免多个工作目录同时修改同一个分支所造成的状态冲突。

# Worktree 适合 AI Agent 开发

理解 Worktree 的机制之后，就比较容易理解它在 AI 开发中的价值。

我们可以建立一种简单的映射关系：

{% mark color="red" %}**一个独立任务对应一个 Git 分支，一个 Agent 对应一个 Worktree。**{% /mark %}

例如，一个项目有三个开发任务：

| Agent | 工作内容 | Worktree | Git Branch |
| --- | --- | --- | --- |
| Agent A | 后端 API 开发 | worktree-backend | backend |
| Agent B | 前端页面开发 | worktree-frontend | frontend |
| Agent C | 单元测试开发 | worktree-test | test |

三个 Agent 可以同时启动，各自在独立的目录中工作。不需要等待其他 Agent 完成，也不需要频繁切换分支。几个优势：

- **工作空间隔离：**每个 Agent 都拥有独立的工作目录，修改代码不会直接影响其他 Agent。

- **上下文隔离：**每个 Agent 只需要关注当前任务涉及的代码和文件，不需要了解其他 Agent 的开发过程。

- **支持不同模型协作：**不同的 Coding Agent 可以根据任务特点分配工作。

- **独立 Review 和提交：**每个 Agent 的代码变更都可以单独检查、测试和提交，开发者可以清楚地知道每一部分代码由哪个任务产生。

- **降低集成成本：**每个任务最终通过 Git Merge 或 Pull Request 合并到主分支，保留完整的提交历史和代码审查流程。

# 我的项目实践：使用 Worktree 管理前后端并行开发

当前有一个项目：

- 后端：Python + FastAPI。

- 前端：React。

- 开发任务：新增一个完整业务功能，需要同时修改前端和后端。

## 任务讨论

1. 先在主仓库main，和Agent讨论理解本次任务，然后一起编写实现方案，包括

- 需求目标和业务流程。

- 涉及哪些模块。

- 前端和后端分别需要承担什么职责。

- 是否需要新增数据结构或修改现有接口。

- 是否存在公共组件或已有工具函数可以复用。

- 哪些任务可以并行，哪些任务存在依赖关系。

2. 将我们的讨论结果以md文档的形式落盘到docs目录下，内容具体到能够指导AI开发，而不用去猜测接口的参数（AI其实很擅长这一点）

```bash
project/
├── docs/
│   ├── user-feature.md
│   ├── api-design.md
│   └── architecture.md
├── backend/
├── frontend/
└── ...
```

3. 在前面的需求讨论和设计文档准备完成后，我们决定：

- 前端开发：使用 Claude Code。

- 后端开发：使用 Codex。

##  开发

1. 首先进入项目主目录，确保当前处于 main 分支。

```plain text
cd project

git switch main

# 同步远程主分支
git pull --ff-only origin main
```

注意：前面生成的需求和接口文档应该已经提交到 Git，确保后续创建的 Worktree 能够获得这些设计文件。

2. 然后分别创建两个 Worktree：

```plain text
# 创建后端工作目录
git worktree add -b backend ../worktree-backend main

# 创建前端工作目录
git worktree add -b frontend ../worktree-frontend main
```

参数说明：

- `git worktree add`：创建新的工作树。

- `b backend`：创建一个名为 backend 的新分支。

- `../worktree-backend`：指定工作目录。

- `main`：指定新分支的起始提交。

执行完成后，目录结构如下：

```plain text
project/
├── .git/
├── docs/
├── backend/
├── frontend/
└── ...

worktree-backend/
├── .git
├── docs/
├── backend/
└── ...

worktree-frontend/
├── .git
├── docs/
├── frontend/
└── ...
```

3. 启动不同 Agent

分别进入两个工作目录，启动对应的 Coding Agent。

后端：

```plain text
cd ../worktree-backend

codex
```

前端：

```plain text
cd ../worktree-frontend

claude
```

此时两个 Agent 已经拥有独立的工作空间。

分别向它们分配任务，并说明协议文件在docs中，两个 Agent 可以同时开发，不需要等待对方完成。

4. 独立开发并Code Review

开发完成后，检查代码变更。当然也可以使用Agent自带的`/review` ，但是一般都会自己再看一遍，同时也是对需求再次理解。

检查通过后，分别commit代码。例如

```plain text
git add .
git commit -m "feat: implement frontend feature"
```

每个 Worktree 的提交都会进入共享的 Git 仓库，但分别记录在自己的分支上。

## 合并代码

两个 Agent 都完成开发之后，就可以将代码整合到 main 分支。

首先回到主项目目录：

```plain text
cd ../project

git switch main
```

先合并后端：

```plain text
git merge --no-ff backend
```

再合并前端：

```plain text
git merge --no-ff frontend
```

这里的 `--no-ff` 表示即使可以 Fast-forward，也创建一个 Merge Commit，便于保留每个功能分支的集成记录。

合并完成后，再进行一次整体集成测试，如果有问题，回到对应的Worktree去修改，重复上面的流程。

## 任务完成，清理 Worktree

集成测试通过之后，就可以移除已经完成任务的 Worktree。

```plain text
git worktree remove ../worktree-backend

git worktree remove ../worktree-frontend
```

如果对应的功能分支也不再需要，可以继续删除：

```plain text
git branch -d backend

git branch -d frontend
```

最后检查当前 Worktree：

```plain text
git worktree list
```

至此，一次完整的多 Agent 并行开发流程就结束了。

# 注意事项

1. Worktree 中的修改需要提交后才能正常合并

Worktree 和普通 Git 工作目录一样，修改代码后需要通过 `git add` 和 `git commit` 保存变更。

未提交的修改不会因为切换到主目录或者执行 Merge 就自动进入目标分支。

因此，建议每个 Agent 在完成任务后，先检查代码、执行测试，再提交。

2. 注意环境变量和依赖文件

Worktree 共享 Git 仓库，但不代表所有文件都会自动复制。

例如：

- `.env`

- 本地配置文件。

- 被 `.gitignore` 忽略的文件。

- Python 虚拟环境。

- Node.js 依赖目录。

- 本地构建缓存。

通过项目初始化脚本、依赖管理工具或者统一的环境配置来解决。

3. Worktree 删除失败时如何处理？

Git 默认只允许移除干净的 Worktree。如果目录中存在未提交的修改、未跟踪文件等内容，执行remove可能会失败。

首先应该检查是否还有需要保留的修改，确认不需要后，可以使用：

```plain text
git worktree remove --force ../worktree-backend
```

如果之前手动删除了 Worktree 目录，Git 可能仍然保留对应的管理信息。此时可以执行`git worktree prune`清理已经失效的 Worktree 元数据。

4. Worktree 是否应该重复使用？

**对于短生命周期的 AI 开发任务，优先采用一次任务一个 Worktree 的方式。**

例如：

```plain text
需求 A → Worktree A → 开发 → Review → Merge → Remove

需求 B → Worktree B → 开发 → Review → Merge → Remove

需求 C → Worktree C → 开发 → Review → Merge → Remove
```

这样可以避免旧任务遗留的代码、上下文和环境影响新任务。明确 Worktree 的生命周期，避免让已经完成的任务长期占用工作空间。

# 主流 Coding Agent 对 Worktree 的支持

目前主流的Coding Agent都支持Worktree

### Claude Code

Claude Code 提供了 `--worktree` 参数，可以直接启动一个独立的 Worktree 会话。

```plain text
# 自动生成 Worktree 名称
claude --worktree

# 指定 Worktree 名称
claude --worktree feat-user
```

Claude Code创建的Worktree目录通常位于项目`.claude/worktrees`

### Codex

Codex CLI 同样提供了 Worktree 支持。

```plain text
codex --worktree
```

Codex 会创建一个由自身管理的 Git Worktree，worktree目录通常位于用户目录`~/.codex/worktrees`

# 我的多 Agent 开发流程

![image.png](images/425605ee-e889-80c1-a6d3-c773a6291a13/425605ee-e889-80c1-a6d3-c773a6291a13_011f79899c45ae2d751aadb91f20bb3f.png)
