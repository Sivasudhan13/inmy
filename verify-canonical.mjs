import https from 'node:https';

function fetchAndAudit(url, label) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        const domainAsUrl = (d.match(/inmysolutions\.com\//g) || []).length;
        const twitterHandle = (d.match(/@inmysolutions/g) || []).length;
        const totalDomain = (d.match(/inmysolutions\.com/g) || []).length;

        const canonicals = [];
        let m;
        const cr = /<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/gi;
        while ((m = cr.exec(d)) !== null) canonicals.push(m[1]);

        const ogUrls = [];
        const or = /<meta[^>]+property=["']og:url["'][^>]*content=["']([^"']+)["'][^>]*>/gi;
        while ((m = or.exec(d)) !== null) ogUrls.push(m[1]);

        const hl = [];
        const hr = /<link[^>]+hreflang=["']([^"']+)["'][^>]*href=["']([^"']+)["'][^>]*>/gi;
        while ((m = hr.exec(d)) !== null) hl.push('[' + m[1] + '] ' + m[2]);

        const wrongCanonical = canonicals.some(c => c.includes('inmysolutions.com'));
        const wrongOgUrl = ogUrls.some(o => o.includes('inmysolutions.com'));

        console.log('\n' + label);
        console.log('  canonical (' + canonicals.length + '):', canonicals.join(', ') || 'NONE');
        console.log('  og:url:', ogUrls.join(', ') || 'NONE');
        console.log('  hreflang:', hl.length > 0 ? hl.join(' | ') : 'none');
        console.log('  inmysolutions.com occurrences: total=' + totalDomain +
          ' (as URL: ' + domainAsUrl + ', as @handle: ' + twitterHandle + ')');

        const issues = [];
        if (canonicals.length !== 1) issues.push('expected exactly 1 canonical, got ' + canonicals.length);
        if (wrongCanonical) issues.push('WRONG canonical domain: inmysolutions.com');
        if (wrongOgUrl) issues.push('WRONG og:url domain: inmysolutions.com');
        if (domainAsUrl > 0) issues.push(domainAsUrl + ' URL-context use(s) of inmysolutions.com');

        console.log('  Result:', issues.length === 0 ? 'PASS' : 'FAIL — ' + issues.join('; '));
        resolve(issues.length === 0);
      });
    }).on('error', e => { console.log(label, 'FETCH ERROR:', e.message); resolve(false); });
  });
}

const pages = [
  ['https://inmy-frontend-wcbw.vercel.app/', '/'],
  ['https://inmy-frontend-wcbw.vercel.app/services/mobile-app-development', '/services/mobile-app-development'],
  ['https://inmy-frontend-wcbw.vercel.app/services/web-development', '/services/web-development'],
  ['https://inmy-frontend-wcbw.vercel.app/locations/tiruppur', '/locations/tiruppur'],
  ['https://inmy-frontend-wcbw.vercel.app/locations/india', '/locations/india'],
  ['https://inmy-frontend-wcbw.vercel.app/blog/app-development-cost-in-india', '/blog/app-development-cost-in-india'],
  ['https://inmy-frontend-wcbw.vercel.app/services/ai-development', '/services/ai-development'],
  ['https://inmy-frontend-wcbw.vercel.app/about', '/about'],
  ['https://inmy-frontend-wcbw.vercel.app/contact', '/contact'],
  ['https://inmy-frontend-wcbw.vercel.app/projects', '/projects'],
];

let passed = 0;
for (const [url, label] of pages) {
  const ok = await fetchAndAudit(url, label);
  if (ok) passed++;
}
console.log('\n' + passed + '/' + pages.length + ' pages passed canonical verification');
if (passed === pages.length) {
  console.log('ALL PASS — no inmysolutions.com in URL contexts on any tested page');
} else {
  console.log('FAILURES FOUND — see details above');
  process.exit(1);
}
