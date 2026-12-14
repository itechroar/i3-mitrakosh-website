import glob, io
pairs = []
for line in io.open('details.txt', encoding='utf-8'):
    if ' => ' in line:
        a, b = line.rstrip('\n').split(' => ', 1)
        if b.strip():
            pairs.append((a, '' if b.strip() == '-' else b.strip()))
for f in glob.glob('*.html') + glob.glob('*.xml') + glob.glob('*.txt') + glob.glob('.well-known/*'):
    if f == 'details.txt': continue
    s = io.open(f, encoding='utf-8').read()
    for a, b in pairs:
        s = s.replace(a, b)
    io.open(f, 'w', encoding='utf-8').write(s)
print('Updated', len(pairs), 'values in the pages')
