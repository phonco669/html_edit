## 问题分析
1. **开发模式服务不可用**：通常是因为 Vite 默认绑定的主机地址（如 `localhost` 或 `::1`）与 Electron 尝试连接的地址（如 `127.0.0.1`）不一致，或者端口冲突。
2. **打包后无法启动**：主要原因是 `vite.config.ts` 缺少 `base: './'` 配置。在 Electron 环境下，页面通过 `file://` 协议加载，默认的绝对路径 `/` 会导致资源定位失败（指向系统根目录而非应用目录），从而导致白屏或加载失败。

## 解决方案

### 1. 修复资源路径问题 (针对打包构建)
- 修改 [vite.config.ts](file:///d:/06coding_project/html_edit/vite.config.ts)，添加 `base: './'`，确保资源引用使用相对路径。

### 2. 稳定开发模式连接 (针对开发模式)
- 在 [vite.config.ts](file:///d:/06coding_project/html_edit/vite.config.ts) 中显式指定 `server.host` 为 `127.0.0.1` 和 `server.port` 为 `5173`。
- 修改 [package.json](file:///d:/06coding_project/html_edit/package.json) 中的 `electron:dev` 脚本，将 `localhost` 统一替换为 `127.0.0.1`，避免 IPv6/IPv4 解析差异。

### 3. 增强主进程健壮性
- 修改 [main.js](file:///d:/06coding_project/html_edit/electron/main.js)，在开发模式下自动打开开发者工具，并添加加载失败的错误处理，方便调试。

## 待执行步骤
1. 修改 `vite.config.ts` 的 `base` 和 `server` 配置。
2. 修改 `package.json` 的 `electron:dev` 脚本。
3. 修改 `electron/main.js` 的加载逻辑和调试配置。
4. 验证开发模式。
5. 重新执行打包命令 `pnpm electron:build` 并验证。
