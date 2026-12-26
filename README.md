# Message Bin · ChatGPT 和 Codex 桌面消息回收箱

**保留定稿，收起前几版。** 鼠标移到一条提问或一次回复上，点红色垃圾桶并确认。后文自动上移。回收箱里的记录永久有效，只要本机标记和账号原文还在，随时可以原位恢复。

Hide one prompt or an entire reply in ChatGPT and Codex desktop. Keep your place and restore messages at any time while the local markers and original conversation remain available.

[中文安装](#最简单的安装方法) · [English quick start](#english-quick-start) · [Windows x64 套装](https://github.com/bruceli23333/codex-tweaks-message-bin/releases/download/v1.4.0/Message-Bin-v1.4.0-Windows-x64.zip) · [插件 ZIP](https://github.com/bruceli23333/codex-tweaks-message-bin/releases/download/v1.4.0/ct-message-bin-v1.4.0.zip)

![在模拟对话中运行 Message Bin，隐藏第一版答案，后文自动上移，再从标题旁的回收箱恢复。Demo showing a reply hidden and restored.](assets/message-bin.gif)

这是基于 [Codex Tweaks](https://github.com/codex-tweaks/codex-tweaks/tree/v3.5.13) 的第三方桌面插件。**仅在本机隐藏，账号保留原文，模型仍可能使用这些上下文。** Local display only. Hidden messages remain in your account and may still be used as context.

觉得有用，点右上角的 **Star** 收藏项目。遇到问题可在 [Issues](https://github.com/bruceli23333/codex-tweaks-message-bin/issues) 反馈，请隐去聊天内容和账号信息。

## 最简单的安装方法

**已经装好 Codex Tweaks 和 Node.js？** 下载[插件 ZIP](https://github.com/bruceli23333/codex-tweaks-message-bin/releases/download/v1.4.0/ct-message-bin-v1.4.0.zip)，直接做第 3 步。

1. 在已装好桌面客户端的电脑上，安装 [Node.js LTS](https://nodejs.org/zh-cn/download)。保留默认选项和 npm。装过就跳过。
2. 按下表安装 **Codex Tweaks**，打开它。若提示「重启并连接」，先保存工作再确认。等到概览显示「已连接 Codex」。
3. 在 Codex Tweaks 中打开 **功能包 → 安装本地包 → 选择 ZIP 文件**，选择 **`ct-message-bin-v1.4.0.zip`**。等待编译完成，打开 **`ct-message-bin`** 的开关。若 Mac 自动解压，选择含 `package.json` 的文件夹。

| 你的电脑 | 第 2 步用哪个安装包 |
| --- | --- |
| Windows 10 / 11，Intel 或 AMD 64 位 | 下载 [Windows x64 套装](https://github.com/bruceli23333/codex-tweaks-message-bin/releases/download/v1.4.0/Message-Bin-v1.4.0-Windows-x64.zip)。解压外层 ZIP，运行其中的 Setup，保留内层插件 ZIP 供第 3 步使用。也可[单独下载原版 Setup](https://github.com/codex-tweaks/codex-tweaks/releases/download/v3.5.13/Codex-Tweaks-v3.5.13-windows-Setup-x86_64.exe)。 |
| Windows ARM64，例如骁龙电脑 | 安装 [ARM64 版 Setup](https://github.com/codex-tweaks/codex-tweaks/releases/download/v3.5.13/Codex-Tweaks-v3.5.13-windows-Setup-arm64.exe)，另下载[通用插件 ZIP](https://github.com/bruceli23333/codex-tweaks-message-bin/releases/download/v1.4.0/ct-message-bin-v1.4.0.zip)。 |
| Mac，苹果芯片或 Intel | 打开 [Mac 通用版 DMG](https://github.com/codex-tweaks/codex-tweaks/releases/download/v3.5.13/Codex-Tweaks-v3.5.13.dmg)，把应用拖入「应用程序」，另下载[通用插件 ZIP](https://github.com/bruceli23333/codex-tweaks-message-bin/releases/download/v1.4.0/ct-message-bin-v1.4.0.zip)。 |

安装 ZIP 无需 Git。首次编译可能需要访问 npm。Windows 可在「设置 → 系统 → 关于 → 系统类型」查看处理器架构。上游提供的 Windows 安装包使用自签名证书，Mac 版本尚未公证。请核对[下载来源和校验值](https://github.com/bruceli23333/codex-tweaks-message-bin/releases/tag/v1.4.0)，遵守设备管理要求。

### 从旧版升级

- **通过 ZIP 或目录安装**　先停用 `ct-message-bin`，在功能包卡片中选择「在文件管理器中打开功能包」。解压新版插件 ZIP，将其中的 `package.json` 和 `src/index.js` 放到原目录的对应位置，替换旧文件。若改过源码，先保留自己的改动。回到 Codex Tweaks，重新扫描、重新编译并启用。直接重复导入同名 ZIP 会提示已安装。
- **通过 Git 安装**　点「检查远程更新」，看到 v1.4.0 后选择「更新并编译」。

升级时保留桌面客户端的本地数据。v1.4.0 会识别旧版仍在本机的隐藏标记，包括旧版已停止提供恢复入口的消息。部分早期记录需要先滚动到原消息所在位置，待客户端加载后才能预览。

## English quick start

Already using Codex Tweaks with Node.js? [Download the plugin ZIP](https://github.com/bruceli23333/codex-tweaks-message-bin/releases/download/v1.4.0/ct-message-bin-v1.4.0.zip) and skip to step 3.

1. Install [Node.js LTS](https://nodejs.org/en/download) with npm on a computer running a compatible desktop client.
2. On Windows x64, unzip the [bundle](https://github.com/bruceli23333/codex-tweaks-message-bin/releases/download/v1.4.0/Message-Bin-v1.4.0-Windows-x64.zip) and run Setup. On Windows ARM64 or Mac, get [Codex Tweaks for your platform](https://github.com/codex-tweaks/codex-tweaks/releases/tag/v3.5.13) and the plugin ZIP separately. Open Codex Tweaks and connect it to the desktop client.
3. Under **Packages (功能包)**, install a local package from `ct-message-bin-v1.4.0.zip`. Enable `ct-message-bin` after compilation.

Hover over a message, click the red bin and confirm with **移入回收箱**. To undo, open the bin next to the conversation title and click **恢复**. Bin entries never expire. Disabling the plugin reveals the original conversation.

**Upgrading from a local ZIP or folder?** Disable the plugin and open its folder from the package card. Preserve any custom edits, then replace `package.json` and `src/index.js` with the corresponding files from the new ZIP. Rescan, rebuild and enable the plugin. For Git installs, check for remote updates and choose **Update and build** when v1.4.0 appears.

Keep the desktop client's local data. Version 1.4.0 recognizes older markers, even for entries that previously expired. For older messages, scroll to their original position so the client can load a preview.

The demo uses sample messages. The controls are in Chinese. Codex Tweaks uses a local debugging connection that gives plugins access to your chat window. This plugin runs in the renderer, with no Node backend or network requests. Tested on Windows x64. Windows ARM64 and Mac await device testing.

## 怎么用

- **删除自己的消息**　移到消息上，点红色垃圾桶，再点「移入回收箱」。这条消息对应的助手回复会保留。
- **删除一次回复**　移到助手的最终回复上，垃圾桶和复制、朗读等按钮一起出现。一次确认会收起这轮的进度说明、执行步骤和最终答案，保留你的提问。已完成的工具操作和文件改动保持原状。
- **恢复**　点对话标题右侧的红色垃圾桶。每个对话单独计数，点一次「恢复」即可还原整条消息或整次回复。长对话中未加载的内容可能要先滚动到原位置才能预览。
- **永久可恢复**　回收箱没有自动清理期限。恢复时，插件会移除本机隐藏标记，重新显示账号里的原文。
- **停用**　在功能包列表关闭开关，原始消息就会重新显示。重新启用时，仍在本机的隐藏标记会再次生效。

## 数据与兼容性

插件只包含界面脚本。它在本机读取当前聊天页面，用可见文字绘制纸团。桌面客户端的本地存储只保存消息标识摘要、角色和移入时间等标记，预览正文来自已加载的对话。插件自身不向外发送消息内容。清理本地存储、换设备或切换客户端环境可能丢失隐藏状态。恢复依赖账号中的原文，已从账号中删除的对话无法通过这个回收箱找回。

Codex Tweaks 通过本机调试连接加载插件，第三方插件可以读取聊天页面。只安装可信来源的包，保持调试连接仅供本机访问。插件本身无需 Node 后台权限。系统启用「减少动态效果」时会直接收起消息。

| 环境 | 验证情况 |
| --- | --- |
| Windows x64，桌面客户端 26.1218，Codex Tweaks 3.5.13 | 实机核对过标题栏位置，用上游安装和编译代码验证插件包。自动测试使用模拟会话。 |
| Windows 10 2004 及更新版本的 x64 / ARM64，macOS 13 及更新版本的 Intel / Apple Silicon | [上游列出的系统范围](https://github.com/codex-tweaks/codex-tweaks/blob/v3.5.13/README.md)。各架构共用一个插件 ZIP，ARM64 Windows 和 Mac 尚待实机验证。 |

Linux、手机、普通浏览器以及无法连接 Codex Tweaks 的独立客户端不在当前支持范围。桌面客户端升级可能改变页面结构。如果按钮缺失，先检查连接状态、Node.js 检测结果、编译状态和插件开关。若出现布局异常，关闭插件再反馈系统、处理器架构和客户端版本。请隐去聊天正文和账号信息。

## 源码与测试

插件入口为 [src/index.js](src/index.js)，清单为 [package.json](package.json)。[vendor/codex-tweaks](vendor/codex-tweaks) 固定到上游 v3.5.13 的提交 [49136d2](https://github.com/codex-tweaks/codex-tweaks/commit/49136d234cec07053b11257322f5cd061f9d4937)。克隆后运行 `git submodule update --init` 可取得配套工具源码。另可下载[上游完整源码 ZIP](https://github.com/bruceli23333/codex-tweaks-message-bin/releases/download/v1.4.0/Codex-Tweaks-v3.5.13-source.zip)。

以下命令仅供开发测试使用。在仓库根目录运行，测试使用合成消息，浏览器网络请求在测试内被拦截。

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
node tests/smoke.cjs
```

使用已安装的 Edge 时，可将环境变量 `CTMB_CHANNEL` 设为 `msedge`，跳过下载 Chromium。测试覆盖标题定位、分栏隔离、悬停、整轮收起、动画、长期恢复、旧标记兼容和停用清理。

## 许可与来源

消息回收箱按 [MIT](LICENSE) 许可发布。配套工具 Codex Tweaks 由 cr-zhichen 和上游贡献者开发，按其[原始 MIT 许可](vendor/Codex-Tweaks-LICENSE) 分发。Windows x64 套装中的 Setup 与[上游发布文件](https://github.com/codex-tweaks/codex-tweaks/releases/tag/v3.5.13) 字节一致。ChatGPT 和 Codex 客户端需从 OpenAI 获取，版权归各自权利人所有。
