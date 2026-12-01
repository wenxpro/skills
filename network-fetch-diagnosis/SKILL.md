---
name: network-fetch-diagnosis
description: 大规模拉取 Git 仓库失败时的诊断与绕行：区分 DNS 给错地址、代理方向错误、长连接被限流、packfile 不支持续传四类根因；按目标站点分流 GitHub/Gitee；用 API 归档、CONNECT 代理固定 IP、缩小传输量三类绕行方案取回代码。适用于 git clone/fetch 反复中断、大仓库拉不下来、时好时坏、换了网络后行为变化；不适用于仓库内部冲突解决（git-commit）、提交内容审查（code-review）。
---

# 网络拉取诊断

目标：定位「为什么拉不下来」，然后用最小代价把代码拿到本地。不要靠反复重试解决问题——重试掩盖根因，也拖长排查时间。

## 何时使用

- `git clone` / `git fetch` 对同一仓库时好时坏
- 报 `RPC failed; curl 18`、`unexpected disconnect while reading sideband packet`、`Failed to connect port 443`
- 小文件能下、大仓库下到一半断
- 换网络环境（开关代理、换位置）后行为明显变化
- 需要一次性批量拉取多个远程仓库

不适用：

- 仓库内部有冲突、需要解决合并 → `git-commit`
- 提交内容本身要审查 → `code-review`

## 核心模型

一次拉取要同时满足四个条件，任一不满足都表现为「失败」，但修法完全不同：

| 条件 | 不满足时的表现 | 检查方式 |
|---|---|---|
| 目标域名解析到可达地址 | `Failed to connect port 443` | 查 DNS 结果并实测该 IP |
| 流量方向正确 | 走代理 0 B/s，直连正常（或相反） | 两种方式各测一次吞吐 |
| 单次连接能撑到传输完成 | 1–2 MB 处切断 | 看断点位置是否稳定 |
| 传输端点协商正常 | 网页 200 但 clone 失败 | 单独测 `info/refs` 端点 |

关键认知：**网页可达 ≠ git 可达**。`github.com` 的网页和 git 端点经常不同步，必须分开测。

## 诊断顺序

按顺序做，每步都要有结论再往下走。

1. **域名级**：逐个测哪些域名活着。

```bash
for h in github.com api.github.com codeload.github.com raw.githubusercontent.com gitee.com; do
  printf '%-32s ' "$h"
  curl -sI --max-time 8 -o /dev/null -w '%{http_code}\n' "https://$h"
done
```

2. **DNS 级**：解析结果是否可信。同一个域名在不同 DNS 服务器上结果差异可能很大，逐个对比。

```bash
dscacheutil -q host -a name github.com | grep ip_address
for dns in 8.8.8.8 1.1.1.1 223.5.5.5; do
  printf '%-14s ' "$dns"
  nslookup github.com "$dns" 2>/dev/null | grep -A3 'Name:' | grep Address | tail -1
done
```

3. **IP 级**：拿解析到的地址直接测，绕开 DNS 判断链路本身是否可用。

```bash
curl -sI --max-time 6 --resolve github.com:443:<IP> -o /dev/null -w '%{http_code}\n' https://github.com
```

4. **git 端点**：这一步最容易被跳过。必须测真正的传输端点，不是网页。

```bash
curl -s --max-time 10 --resolve github.com:443:<IP> -o /dev/null -w '%{http_code}\n' \
  "https://github.com/<owner>/<repo>.git/info/refs?service=git-upload-pack"
```

5. **吞吐与断点**：判断是「慢」还是「断」。

```bash
curl -sL --max-time 10 -o /dev/null -w '%{size_download}B %{speed_download}B/s\n' <url>
```

多次跑，若每次都在相近字节数处停住，是长连接被限流；若速度持续偏低但不中断，是带宽问题。

## 绕行方案

按代价从低到高选，能停就停。

### 一、缩小传输量

先试最便宜的。只取最新快照，不拉历史与其它分支：

```bash
git clone --depth 1 --single-branch <url>
```

`--filter=blob:none` 可以进一步减小握手阶段，但它会让 checkout 时按需逐个下载文件，链路差时反而更慢。只在确认仓库带大量历史、且 checkout 阶段网络稳定时用。

### 二、调整传输参数

HTTP/2 的多路复用在劣质链路上会整连接中断，强制降级通常有效：

```bash
git -c http.version=HTTP/1.1 \
    -c http.postBuffer=104857600 \
    -c http.lowSpeedLimit=100 \
    -c http.lowSpeedTime=300 \
    clone --depth 1 <url>
```

`lowSpeedLimit` 的作用是让卡死尽快报错，而不是无限等待。

### 三、API 归档下载

只要代码不要历史时最优。绕开 git 协议，直接取归档。

```bash
TOKEN=$(security find-internet-password -s github.com -a <account> -w)
curl -sL --max-time 1800 -H "Authorization: Bearer $TOKEN" \
  -o repo.tar.gz "https://api.github.com/repos/<owner>/<repo>/tarball/<branch>"

gzip -t repo.tar.gz && mkdir -p repo && tar -xzf repo.tar.gz -C repo --strip-components=1
```

三个必须遵守的点：

- **超时给足**。这类端点不支持续传，短超时等于把已下载的部分全部作废。实测低速下连接可稳定维持数百秒，把上限设到 1800 秒。
- **必须校验**。中断的下载会留下一个体积不小的文件，不校验就会解压出残缺代码。
- **不要指望重试累积进度**。归档端点对每次请求重新生成内容，`curl -C -` 无效。

### 四、CONNECT 代理固定 IP

需要 git 历史、且 DNS 有问题时用。

不能把 IP 写进 URL。`github.com` 的证书只覆盖域名，直接连 IP 会报：

```
SSL: no alternative certificate subject name matches target ipv4 address
```

正确做法是在 `connect()` 层替换地址，SNI 仍保持域名。用工作区 `.gh/` 下的脚本：

```bash
python3 .gh/gh-pin-proxy.py --port 8899 --ip <已验证可达的IP> &
git -c http.proxy=http://127.0.0.1:8899 clone --depth 1 https://github.com/<owner>/<repo>.git
```

不带 `--ip` 时会在候选池里自动挑第一个能连上的。脚本副本见 [references/gh-pin-proxy.py](references/gh-pin-proxy.py)。

具体网络下的实测数据（域名可达性、候选 IP、DNS 差异、吞吐与断点）见 [references/measured-2026-12-01.md](references/measured-2026-12-01.md)。这些数字会失效，引用前先跑一遍「诊断顺序」。

### 五、按站点分流

GitHub 与 Gitee 的方向经常相反，不能用同一套设置：

- GitHub 通常**直连**可用、走代理反而失败
- Gitee 通常**必须走代理**、直连超时

批量拉取时按站点分别处理，不要全局套一个代理。

Gitee 的归档端点是 `/api/v5/repos/<owner>/<repo>/tarball?access_token=...`，会 303 到 `blazearchive`。
写成 `/repository/archive/<branch>.tar.gz` 会返回 403，容易误判成权限问题。

## 判断表

| 现象 | 判断 | 做法 |
|---|---|---|
| 小文件通，固定字节数处断 | 长连接被限流 | 方案三，超时给足 |
| `Failed to connect port 443` | DNS 给了坏地址 | 方案四，或换 DNS |
| 走代理 0 B/s、直连正常 | 方向搞反 | 方案五，按站点分流 |
| 下载器报完成但解压失败 | 实际被截断 | 每次都要校验 |
| `--depth 1` 也失败 | 链路质量不足以撑完握手 | 方案三 + 长时间窗口 |
| 网页 200 但 clone 挂 | git 端点与网页分离 | 诊断第 4 步 |
| 解压后目录为空 | 归档本身为空或下载到错误响应 | 检查文件大小与内容头 |

## 常见误判

- **重试当解决**。断点位置稳定说明是结构性问题，重试只是重复消耗时间。
- **只看网页状态**。`github.com` 网页 200 时 git 端点仍可能不可用。
- **以为代理关了流量就直连**。TUN 模式会留下 `utun` 网卡继续接管流量。判断标准是 `scutil --proxy` 全部为 0 **且** `ifconfig` 中无对应 `utun`。
- **把超时当成网络断流**。`curl --max-time` 到点会主动断开，日志与真实断流相似。排查阶段先把超时放大再观察。
- **用 IP 替换 URL**。证书一定报错，且容易被误判成网络问题。
- **归档下载不校验**。截断的 gzip 仍能占满磁盘，解压时才发现，容易怀疑上游仓库有问题。

## 收尾

拉取完成后逐仓库确认三件事，缺一不可：

```bash
git -C <repo> rev-parse --short HEAD          # 有提交
git -C <repo> status --porcelain | wc -l      # 无意外改动
git -C <repo> rev-list --count HEAD..origin/<branch>   # 已同步
```

归档方式拉下来的仓库没有 git 历史。若后续要提交，先 `git init` 并指向正确 remote，再建一个基线提交，否则首次 `push` 会把全部内容当成新文件。
