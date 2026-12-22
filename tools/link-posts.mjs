// 활동 글끼리 링크로 잇기 — 구글이 모든 글을 찾아가게 한다(2026-12-22).
// 왜: 활동 목록(activities.html)은 posts.json을 자바스크립트로 그리고 한 번에 9개만 링크로 내보낸다.
//     그래서 10번째 뒤의 글은 들어오는 링크가 0이었고, 서치 콘솔이 아는 주소가 83개 중 35개에 머물렀다.
// 하는 일: ① 글마다 이전 글, 다음 글 링크(<!--post-nav--> 표시 사이) ② 모든 글을 모은 정적 페이지 activities/all.html
// 부르는 곳: sync-blog.mjs 끝(매일 자동). 손으로 = node tools/link-posts.mjs (네이버를 안 읽는다. 여러 번 돌려도 결과가 같다)
import { readFile, writeFile } from 'fs/promises';
import { pathToFileURL } from 'url';

const ROOT = new URL('../', import.meta.url);
const SITE = 'https://think-factory.kr';
const OPEN = '<!--post-nav-->', CLOSE = '<!--/post-nav-->';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function navHtml(older, newer) {
  const a = (p, label, cls) => (p ? `<a class="${cls}" href="${p.logNo}.html"><small>${label}</small><b>${esc(p.title)}</b></a>` : '');
  return `${OPEN}<nav class="post-nav" aria-label="다른 글">${a(older, '이전 글', 'older')}${a(newer, '다음 글', 'newer')}</nav>${CLOSE}`;
}

// 글 페이지 문자열에 링크 칸을 넣거나 바꾼다. 넣을 자리(post-foot)가 없으면 던진다 — 조용히 빠지면 또 고아 글이 된다.
export function withNav(html, older, newer) {
  const nav = navHtml(older, newer);
  const s = html.indexOf(OPEN), e = html.indexOf(CLOSE);
  if (s >= 0 && e > s) return html.slice(0, s) + nav + html.slice(e + CLOSE.length);
  const foot = '    <div class="post-foot">';
  if (html.split(foot).length !== 2) throw new Error('post-foot 자리를 못 찾음');
  return html.replace(foot, () => `    ${nav}\n${foot}`);
}

// 전체 목록 페이지. 머리와 메뉴와 푸터는 privacy.html처럼 단독 페이지 꼴로 activities.html 것을 쓴다.
export function allPage(shell, posts) {
  const head = shell.indexOf('<!-- 활동사진/도안 세그'), foot = shell.indexOf('<footer>');   // 세그 줄부터는 활동 목록 전용이라 안 가져온다
  if (head < 0 || foot < 0) throw new Error('activities.html의 세그 줄이나 footer를 못 찾음');
  const title = '전체 글 | 생각공작소', desc = `생각공작소 활동 이야기와 바우처 안내 글 ${posts.length}편을 한곳에 모았어요.`;
  const years = [...new Set(posts.map((p) => p.date.slice(0, 4)))];
  const body = years.map((y) => `    <h2>${y}년</h2>\n    <ul>\n` + posts.filter((p) => p.date.startsWith(y))
    .map((p) => `      <li><a href="/activities/posts/${p.logNo}.html"><time>${p.date.slice(5)}</time><span>${esc(p.title)}</span></a></li>`).join('\n') + '\n    </ul>').join('\n');
  // 뿌리 기준 상대 경로(css/…, story 등)를 절대 경로로 — 이 페이지는 한 칸 아래(/activities/all)에 있다
  const abs = (s) => s.replace(/\b(href|src)="(?!https?:|\/|#|tel:|mailto:|data:)([^"]*)"/g, '$1="/$2"');
  let top = abs(shell.slice(0, head));
  const set = (re, v) => { if (!re.test(top)) throw new Error('머리 칸 없음 ' + re); top = top.replace(re, () => v); };
  set(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
  set(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${desc}">`);
  set(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${SITE}/activities/all">`);
  for (const [k, v] of [['og:title', title], ['og:description', desc], ['og:url', `${SITE}/activities/all`]]) {
    top = top.replace(new RegExp(`<meta property="${k}" content="[^"]*">`), () => `<meta property="${k}" content="${v}">`);
  }
  return `${top}<main class="all-posts">
  <div class="inner">
    <a class="back" href="/activities">← 활동 이야기</a>
    <h1>전체 글</h1>
${body}
  </div>
</main>

${abs(shell.slice(foot))}`;
}

export async function linkPosts() {
  const all = JSON.parse(await readFile(new URL('activities/posts.json', ROOT), 'utf8')).posts;
  const posts = all.filter((p) => p.page).sort((a, b) => b.ts - a.ts);   // 새 글이 앞
  let changed = 0;
  for (let i = 0; i < posts.length; i++) {
    const f = new URL(`activities/posts/${posts[i].logNo}.html`, ROOT);
    const h = await readFile(f, 'utf8');
    const n = withNav(h, posts[i + 1], posts[i - 1]);
    if (n !== h) { await writeFile(f, n, 'utf8'); changed++; }
  }
  await writeFile(new URL('activities/all.html', ROOT), allPage(await readFile(new URL('activities.html', ROOT), 'utf8'), posts), 'utf8');
  console.log(`글 잇기: ${posts.length}편 (바뀐 글 ${changed}) + activities/all.html`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await linkPosts();
