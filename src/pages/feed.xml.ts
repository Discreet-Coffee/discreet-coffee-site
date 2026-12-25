// New versions of Discreet, for feed readers (Atom).
import { site } from '../data/site'; import { releases } from '../data/releases';
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), at = (d: string) => `${d}T12:00:00Z`;
export const GET = () => new Response(`<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en-GB">
<title>New versions of Discreet</title>
<subtitle>${esc(site.description)}</subtitle>
<link href="${site.url}/feed.xml" rel="self"/>
<link href="${site.url}/whats-new"/>
<id>${site.url}/</id>
<updated>${at(releases[0].date)}</updated>
<author><name>${esc(site.name)}</name></author>
${releases.map((r) => `<entry>
<title>${esc(r.title)}</title>
<link href="${site.url}${r.to}"/>
<id>${site.url}/feed.xml#${r.date}</id>
<updated>${at(r.date)}</updated>
<summary>${esc(r.text)}</summary>
</entry>`).join('\n')}
</feed>
`, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
