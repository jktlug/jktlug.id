"""Verify the static artifact and every legacy alias through NGINX."""

import argparse
from html.parser import HTMLParser
from http.client import HTTPConnection
from pathlib import Path
import re
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parent.parent
ARTIFACT = ROOT / 'astro-preview/dist'
LEGACY_ASSETS = ('images', 'css', 'js', 'data')


class Markup(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.tags = []
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

    def has(self, tag, **attrs):
        return any(name == tag and attributes.items() >= attrs.items()
                   for name, attributes in self.tags)


def legacy_routes():
    config = (ROOT / 'nginx-legacy.map').read_text()
    pairs = re.findall(r'^ +(/\S+) +(\S+);$', config, re.MULTILINE)
    assert len(dict(pairs)) == len(pairs), 'Duplicate legacy alias in nginx-legacy.map'
    index_targets = {'/index.html': '/', '/wiki/index.html': '/wiki/'}
    routes = {old: index_targets[old] if new == '$index_alias' else new for old, new in pairs}
    expected = {'/index.html', '/index.id.html', '/wiki', '/wiki/index.html',
                '/wiki/Category:Meetings', '/wiki/Category:Meetings.html'}
    for file in (ROOT / 'wiki').iterdir():
        if file.is_file():
            expected.update({f'/wiki/{file.name}', f'/wiki/{file.name}.html'})
    assert expected <= routes.keys(), f'Missing legacy aliases: {expected - routes.keys()}'
    return routes


def verify_artifact(routes):
    colon_paths = [path.relative_to(ARTIFACT) for path in ARTIFACT.rglob('*') if ':' in path.name]
    assert not colon_paths, colon_paths
    for target in routes.values():
        assert (ARTIFACT / target.lstrip('/') / 'index.html').is_file(), target

    assets = []
    for directory in LEGACY_ASSETS:
        for source in (ROOT / 'docroot' / directory).rglob('*'):
            if source.is_file():
                relative = source.relative_to(ROOT / 'docroot')
                assert (ARTIFACT / relative).read_bytes() == source.read_bytes(), relative
                assets.append('/' + relative.as_posix())
    return assets


def verify_http(address, routes, assets):
    conn = HTTPConnection(address.hostname, address.port, timeout=5)

    def get(path, status=200):
        conn.request('GET', path)
        response = conn.getresponse()
        body = response.read()
        assert response.status == status, (path, response.status, status)
        return response, body

    def page(path, language):
        response, body = get(path)
        assert response.getheader('Content-Type').startswith('text/html'), path
        html = body.decode('utf-8')
        doc = Markup(html)
        assert doc.has('html', lang=language), path
        assert doc.has('link', rel='canonical', href=path), path
        assert not any(attrs.get('src') for name, attrs in doc.tags if name == 'script'), path
        return doc, html

    dates = ['2026-08-debian-day/', '2026-09-september-meetup/', '2026-11-opensuse-leap/']
    for language, prefix, other, empty, past in [
        ('en', '/', '/id/', 'No meetup is scheduled yet.', 'Past meetup'),
        ('id', '/id/', '/', 'Belum ada jadwal pertemuan.', 'Pertemuan sebelumnya'),
    ]:
        archive = prefix + 'meetups/'
        latest = archive + dates[-1]
        home, html = page(prefix, language)
        for href in [other, archive, prefix + 'organization/', prefix + 'wiki/',
                     prefix + 'code-of-conduct/', 'https://t.me/jktlug',
                     'https://matrix.to/#/#JKTLUG.id:matrix.org']:
            assert home.has('a', href=href), (language, href)
        if empty not in html:
            assert home.has('dt', id='date' if language == 'en' else 'tanggal'), language

        listing, _ = page(archive, language)
        assert listing.has('div', id='section')
        for slug in dates:
            assert listing.has('a', href=archive + slug), slug

        details, html = page(latest, language)
        assert all(marker in html for marker in (past, 'Garuda SparksxMarkas Indonesia', 'WIB', 'Nix package manager'))
        assert details.has('time', datetime='2026-11-07T10:00:00+07:00')
        assert details.has('a', href='https://luma.com/k8impk8a')
        assert details.has('a', href=archive)
        assert details.has('a', href=other + 'meetups/' + dates[-1])
        heading = 'organisasi_jktlug' if language == 'id' else 'jktlug_organization'
        assert page(prefix + 'organization/', language)[0].has('h1', id=heading)
        assert page(prefix + 'code-of-conduct/', language)[0].has('a', href='mailto:coc@jktlug.id')
        assert page(prefix + 'supporters/', language)[0].has('a', href='https://blankon.id')
        for tag, attrs in home.tags:
            if tag == 'link' and attrs.get('rel') == 'stylesheet':
                assert get(attrs['href'])[0].getheader('Content-Type').startswith('text/css')
            if tag == 'img':
                assert get(attrs['src'])[0].getheader('Content-Type').startswith('image/')

    target_paths = set(routes.values())
    for path in target_paths:
        page(path, 'id' if path.startswith('/id/') else 'en')

    encoded = {'/wiki/jktlug%3Aorganization.id.html?ref=wiki': '/id/organization/?ref=wiki',
               '/wiki/Meetings%3A2026%3A08.html': '/meetups/2026-08-debian-day/'}
    for old, target in (routes | encoded).items():
        redirect, _ = get(old, 301)
        assert redirect.getheader('Location') == target, (old, redirect.getheader('Location'), target)
        if target not in target_paths:
            get(target)

    for unknown in ['/wiki/Special:Listusers.html', '/wiki/Category:Articles.html', '/wiki/unknown']:
        assert get(unknown, 404)[0].getheader('Location') is None, unknown
    for path in assets:
        _, body = get(path)
        assert body == (ARTIFACT / path.lstrip('/')).read_bytes(), path
    conn.close()
    print(f'PASS: {len(routes) + len(encoded)} direct redirects, {len(assets)} legacy assets, '
          'bilingual pages and archive links, and 404s for ungenerated wiki pages.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url', nargs='?', default='http://127.0.0.1:18080')
    parser.add_argument('--artifact-only', action='store_true')
    args = parser.parse_args()
    routes = legacy_routes()
    assets = verify_artifact(routes)
    print(f'PASS: colon-free artifact with {len(set(routes.values()))} legacy destinations.')
    if not args.artifact_only:
        verify_http(urlsplit(args.url), routes, assets)


if __name__ == '__main__':
    main()
