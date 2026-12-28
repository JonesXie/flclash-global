# FlClash 精简全局脚本（手机端）

由本机 Clash Verge 的全局扩展脚本移植，适用于手机端 FlClash。脚本在每次订阅拉取/更新后统一整理配置：重建规则、规则集、DNS 和代理组，只保留一个可手动选节点的代理组。

文件：[FlClash-Global.js](./FlClash-Global.js)

## 相对桌面版的改动

| 项目 | 桌面 Clash Verge | 手机 FlClash |
| --- | --- | --- |
| 代理组 | 8 个（节点选择、延迟选优、故障转移、AI 优选、AI 自动测速、全局直连、漏网之鱼、全局拦截） | **只保留「节点选择」1 个 select 组** |
| AI 分组 | 官方 AI 走 AI 优选 + AI 自动测速 | 不单独分组，规则直接指向「节点选择」 |
| 规则目标 | 各种自定义组名 | 仅 `DIRECT` / `REJECT` / `节点选择` |
| 节点顺序 | 静态把美国节点排前面 | 不写死顺序；用 FlClash 自带「按延迟排序」动态把延迟低的排前面 |
| DNS | 同款 DoH / fake-ip 方案 | 沿用，仅移除 `listen`（由 FlClash 管理） |
| 节点与凭据 | 来自订阅 | 不变，脚本不写死任何节点名 |

保留的内容：自定义直连名单（工作、AI 中转、阿里云、Apple 中国等）、自定义代理名单（工作/AI 中转及其他）、`private/lancidr/apple/icloud/google/proxy/gfw/direct/cncidr/telegramcidr/openai` 规则集、`GEOSITE,category-ai-!cn` 规则、DNS 国内/国外分流策略、`39.99.149.109` 的 IP-CIDR 修正。

规则顺序概要：

```text
private / lancidr / GEOIP,LAN              → DIRECT
自定义直连名单                              → DIRECT
自定义代理名单（含原 GlobalAI）              → 节点选择
自定义拦截名单（当前为空）                   → REJECT
openai 规则集 + GEOSITE category-ai-!cn    → 节点选择
自定义 Google / GitHub Pages 等             → 节点选择
icloud / apple                             → DIRECT
google / proxy / gfw                       → 节点选择
direct / cncidr                            → DIRECT
telegramcidr                               → 节点选择, no-resolve
GEOIP,CN                                   → DIRECT, no-resolve
MATCH                                      → 节点选择
```

## 安装步骤

> FlClash 的覆盖脚本是「按订阅挂载」的，没有对所有订阅一键生效的全局开关；每个订阅选一次脚本即可。选择后每次订阅更新/拉取都会自动用该脚本重新整理（新添加的订阅也需要选一次）。

1. 把 `FlClash-Global.js` 传到手机。
2. 在 FlClash 的「配置」页右上角进入「配置资源」→「脚本」。
3. 点右上角「+」→「导入文件」，选择 `FlClash-Global.js`；或者「从零开始新建」，把脚本内容粘贴进去并保存（建议命名「精简全局」）。
4. 回到「配置」页，对**每一个**订阅：
   - 打开该订阅的三点菜单 →「扩展」；
   - 「扩展脚本」选择刚导入的「精简全局」；
   - 如果页面出现「立即应用」则点一下；没有出现说明已自动应用。
5. 将 FlClash 的「出站模式」设为「规则」（不是全局/直连）。
6. 首次应用时 FlClash 会下载 11 个规则集；如果提示规则集或 Geo 文件缺失，去「资源」→ 更新 Geo（GeoIP / GeoSite）后再应用一次。

## 把延迟低的节点排前面

脚本无法在配置里预知每个节点的实测延迟，所以使用 FlClash 自带的动态排序：

1. 打开「代理」页，点右上角菜单 →「排序」→「延迟」。
2. 点右上角的「延迟测试」图标，测试当前「节点选择」组。
3. 测速完成后，列表会按延迟从低到高显示（连接时间短的在前），之后每次测速都会保持这个顺序。

选节点：在「节点选择」组里直接点选目标节点即可；直连规则仍走直连，其余流量按规则走你选中的节点。列表顺序仅影响显示，不会改变你选中的节点。

## 注意事项

- FlClash 脚本每次都会从当前订阅的节点重建组，所以订阅更新不会覆盖掉规则；但**节点选择**可能因节点被机场改名/删除而失效，必要时重新选一次。
- 如果你在 FlClash 的「DNS」页手动配置了覆盖项，应用级覆盖会盖过脚本里的 DNS 设置；要完全使用本脚本的 DNS，请保持 DNS 页未添加覆盖项。
- 挂载脚本后不要再另外添加与这些目标冲突的「自定义规则」；FlClash 会在脚本结果后继续追加上去的规则。
- 规则集与 Geo 文件首次需要联网下载，网络不能访问 `fastly.jsdelivr.net` 时先换网络或开启系统代理再应用。
- 脚本只改 `proxy-groups`、`rules`、`rule-providers`、`dns`，不改 `proxies`、`proxy-providers`、端口、TUN 或其他配置。

## 验证记录

对本机 Clash Verge 中全部 15 个真实订阅（共 32–110 个节点不等）运行脚本后检查：

- 每个订阅输出均为 1 个 `select` 组「节点选择」、78 条规则、11 个规则集，节点数量、名称、顺序与订阅一致；
- 所有规则目标只引用 `DIRECT` / `REJECT` / `节点选择`，无悬空规则集、无分组循环；
- 15 份输出配置全部通过本机 `verge-mihomo -t` 配置测试；
- 额外验证了仅 `proxy-providers`、节点与 provider 混合、无节点占位配置三种边界情况。
