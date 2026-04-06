# 日常袜事务所

一个纯前端静态站 MVP，用来演示“一双不必比较的基础袜”的完整购买闭环：

- 商品页选颜色
- 假支付流程
- 填写地址
- 查看订单状态

所有订单状态都保存在浏览器 `localStorage` 中，不依赖后端。

## 本地预览

在项目根目录运行：

```powershell
python -m http.server 8000
```

然后打开：

```text
http://localhost:8000
```

如果你的环境是 `python3`，则改用：

```powershell
python3 -m http.server 8000
```

## 项目结构

```text
index.html             首页 / 商品页
pay.html               支付页
address.html           地址页
order.html             订单页
404.html               404 页面
styles.css             全站样式
main.js                前端交互逻辑
site.webmanifest       站点清单
robots.txt             搜索引擎基础规则
assets/
  favicon.svg          Favicon
  apple-touch-icon.svg iOS 图标
  og-cover.svg         分享封面图
```

## 部署方式

这是一个标准静态站，可以直接部署到以下平台：

### 1. Vercel

1. 把代码推到 Git 仓库
2. 在 Vercel 中导入该仓库
3. Framework Preset 选择 `Other`
4. 不需要构建命令
5. Output Directory 留空或填根目录
6. 点击部署

### 2. Netlify

1. 把代码推到 Git 仓库
2. 在 Netlify 中创建新站点并连接仓库
3. Build command 留空
4. Publish directory 填 `.`
5. 点击部署

### 3. GitHub Pages

1. 将项目上传到仓库
2. 在仓库设置中打开 Pages
3. 选择从默认分支部署根目录
4. 等待 Pages 生成访问地址

## 上线前建议检查

- 当前占位上线域名已写为 `https://everyday-socks-demo.vercel.app`
- 正式上线时，将各页面中的 `canonical`、`og:url`、`Sitemap` 和 `sitemap.xml` 里的域名统一替换为你的正式域名
- 将各页面中的 `og:image` 改为你线上域名下的绝对地址
- 替换成正式商品图或继续保留当前纯 CSS 视觉
- 如需真实支付，增加后端与支付网关对接
- 如需真实订单履约，增加数据库与订单后台

## 当前限制

- 支付为前端假流程，不会真实扣款
- 物流为演示文案，不连接真实物流系统
- 订单仅保存在当前浏览器本地
- 没有账号系统和后台系统
