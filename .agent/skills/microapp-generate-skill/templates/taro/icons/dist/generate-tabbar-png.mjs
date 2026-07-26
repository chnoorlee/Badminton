/**
 * @license lucide-taro v0.0.1 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */

import{mkdir as h,writeFile as v}from"fs/promises";import{isAbsolute as z,resolve as p,dirname as $}from"path";import{zM as W,zN as x}from"./iconNodes.mjs";const s={xmlns:"http://www.w3.org/2000/svg",size:24,viewBox:"0 0 24 24",fill:"none",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};function H(u){return u.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase()}function L(u){return u==="viewBox"?u:H(u)}function w(u){return Object.entries(u).map(([t,e])=>`${L(t)}="${P(e)}"`).join(" ")}function P(u){return String(u).replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function C(u,t={}){const e=t.size??s.size,r=t.color??"#000",o=t.strokeWidth??s.strokeWidth,i={xmlns:s.xmlns,width:e,height:e,viewBox:s.viewBox,fill:s.fill,stroke:r,strokeWidth:o,strokeLinecap:s.strokeLinecap,strokeLinejoin:s.strokeLinejoin},n=u.map(([F,a])=>`<${F} ${w(a)} />`).join("");return`<svg ${w(i)}>${n}</svg>`}let E;async function y(){return E||(E=(async()=>{try{const u=await import("sharp"),t=u.default??u;if(typeof t!="function")throw new Error("unexpected sharp export");return t}catch{throw new Error(`[lucide-taro] \u9700\u8981 sharp \u6765\u751F\u6210 PNG\u3002
\u8BF7\u5728\u5F53\u524D\u9879\u76EE\u5B89\u88C5\uFF1A
  pnpm add -D sharp`)}})()),E}async function g(u,t={}){let e=(await y())(Buffer.from(u));t.size&&(e=e.resize(t.size,t.size));const r=await e.png().toBuffer();return new Uint8Array(r)}function S(u){let t=u;return t.startsWith("Lucide")&&(t=t.slice(6)),t.endsWith("Icon")&&(t=t.slice(0,-4)),x[t]??t}function N(u){const t=S(u),e=W[t];if(!e)throw new Error(`[lucide-taro] \u672A\u627E\u5230\u56FE\u6807 "${u}"\u3002\u8BF7\u4F7F\u7528\u4E0E lucide-taro \u5BFC\u51FA\u7684\u7EC4\u4EF6\u540D\u4E00\u81F4\u7684 PascalCase\uFF0C\u4F8B\u5982 'House' / 'HouseIcon' / 'LucideHouse' / 'Home'\u3002`);return e}async function A(u,t){await h($(u),{recursive:!0}),await v(u,t)}async function j(u){const t=process.cwd(),e=z(u.outDir)?u.outDir:p(t,u.outDir);await h(e,{recursive:!0});const r=[];for(const o of u.icons){const i=o.size??u.defaultSize??81,n=o.strokeWidth??u.defaultStrokeWidth??2,F=o.color??u.defaultColor??"#999999",a=o.activeColor??u.defaultActiveColor,c=o.output??o.name,B=o.activeSuffix??"-active",f=N(o.name),m=C(f,{size:i,color:F,strokeWidth:n}),D=await g(m,{size:i}),l=p(e,`${c}.png`);if(await A(l,D),r.push({icon:o.name,output:c,file:l,active:!1,size:i}),u.onProgress?.(`[lucide-taro] ${o.name} -> ${l}`),a){const b=C(f,{size:i,color:a,strokeWidth:n}),k=await g(b,{size:i}),d=p(e,`${c}${B}.png`);await A(d,k),r.push({icon:o.name,output:c,file:d,active:!0,size:i}),u.onProgress?.(`[lucide-taro] ${o.name} (active) -> ${d}`)}}return{outDir:e,entries:r}}function I(u){const t={icons:[]};for(let e=0;e<u.length;e+=1){const r=u[e],o=()=>u[++e];switch(r){case"-h":case"--help":t.help=!0;break;case"-o":case"--out":case"--out-dir":t.out=o();break;case"--output":t.output=o();break;case"-s":case"--size":t.size=Number(o());break;case"-c":case"--color":t.color=o();break;case"-a":case"--active-color":t.activeColor=o();break;case"-w":case"--stroke-width":t.strokeWidth=Number(o());break;default:if(r.startsWith("-"))throw new Error(`\u672A\u77E5\u53C2\u6570: ${r}`);t.icons.push(r)}}return t}function G(){process.stdout.write(`lucide-taro-tabbar-png

\u7528\u6CD5\uFF1A
  lucide-taro-tabbar-png <icon...> [options]

\u793A\u4F8B\uFF1A
  lucide-taro-tabbar-png House -o ./tabbar -c '#999999' -a '#1677ff'
  lucide-taro-tabbar-png House Search User Settings -o ./tabbar -c '#999' -a '#1677ff'

\u53C2\u6570\uFF1A
  <icon...>                \u4E00\u4E2A\u6216\u591A\u4E2A lucide \u56FE\u6807\u540D\uFF0C\u4F7F\u7528 PascalCase\uFF0C
                           \u4E0E lucide-taro \u5BFC\u51FA\u7684\u7EC4\u4EF6\u540D\u4FDD\u6301\u4E00\u81F4\uFF08\u5982 House /
                           HouseIcon / LucideHouse / Home / LucideHome\uFF09\uFF0C
                           \u8F93\u51FA\u6587\u4EF6\u540D\u4F1A\u76F4\u63A5\u4F7F\u7528\u8BE5\u540D\u79F0
  -o, --out <dir>          \u8F93\u51FA\u76EE\u5F55\uFF0C\u5FC5\u586B
  --output <name>          \u4EC5\u5355\u56FE\u65F6\u751F\u6548\uFF1B\u8F93\u51FA\u6587\u4EF6\u540D\u524D\u7F00\uFF0C\u9ED8\u8BA4\u4E0E\u56FE\u6807\u540D\u76F8\u540C
  -s, --size <n>           PNG \u5C3A\u5BF8\uFF0C\u9ED8\u8BA4 81
  -c, --color <hex>        \u666E\u901A\u6001\u989C\u8272\uFF0C\u9ED8\u8BA4 '#999999'
  -a, --active-color <hex> \u9009\u4E2D\u6001\u989C\u8272\uFF1B\u7ED9\u51FA\u4F1A\u989D\u5916\u751F\u6210 <name>-active.png
  -w, --stroke-width <n>   \u63CF\u8FB9\u5BBD\u5EA6\uFF0C\u9ED8\u8BA4 2
  -h, --help               \u663E\u793A\u5E2E\u52A9
`)}async function U(){const u=I(process.argv.slice(2));if(u.help||process.argv.length<=2){G();return}if(u.icons.length===0)throw new Error("\u81F3\u5C11\u4F20\u5165\u4E00\u4E2A\u56FE\u6807\u540D\uFF0C\u4F8B\u5982: lucide-taro-tabbar-png house -o ./tabbar");if(!u.out)throw new Error("\u7F3A\u5C11 --out/-o \u53C2\u6570\uFF0C\u5FC5\u987B\u6307\u5B9A\u8F93\u51FA\u76EE\u5F55");if(u.output&&u.icons.length>1)throw new Error("--output \u4EC5\u652F\u6301\u5355\u56FE\u6807\uFF1B\u6279\u91CF\u6A21\u5F0F\u4E0B\u6587\u4EF6\u540D\u5C06\u4F7F\u7528\u56FE\u6807\u540D\u672C\u8EAB");const t=u.icons.map(r=>({name:r,output:u.icons.length===1?u.output:void 0,size:u.size,color:u.color,activeColor:u.activeColor,strokeWidth:u.strokeWidth})),e=await j({outDir:u.out,icons:t,onProgress:r=>process.stdout.write(`${r}
`)});process.stdout.write(`
[lucide-taro] \u751F\u6210\u5B8C\u6210\uFF0C\u5171 ${e.entries.length} \u5F20 PNG
`),process.stdout.write(`[lucide-taro] \u8F93\u51FA\u76EE\u5F55: ${e.outDir}
`)}U().catch(u=>{process.stderr.write(`[lucide-taro] \u751F\u6210\u5931\u8D25: ${u instanceof Error?u.message:String(u)}
`),process.exit(1)});
