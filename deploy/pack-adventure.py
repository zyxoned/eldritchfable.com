#!/usr/bin/env python3
"""Prepare the private Adventure release from exact Git, build and offline npm inputs."""
import argparse
import base64
import hashlib
import io
import json
from pathlib import Path
import re
import shutil
import subprocess
import tarfile


def need(value, message):
    if not value:
        raise ValueError(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def unpack(archive, directory, prefix):
    files = {}
    with tarfile.open(fileobj=io.BytesIO(archive), mode='r:*') as tar:
        for item in tar:
            if item.isdir():
                continue
            need(item.isfile() and item.name.startswith(prefix), 'Expected regular archive input')
            name = item.name[len(prefix):]
            key = Path(name)
            need(name and not key.is_absolute() and '..' not in key.parts and str(key) == name and name not in files,
                 'Unsafe or duplicate archive name')
            data = tar.extractfile(item).read()
            path = directory / key
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
            files[name] = sha(data)
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ('repo','build','cache','output'):
        parser.add_argument('--' + key, type=Path, required=True)
    for key in ('backend','operator','frontend','inventory'):
        parser.add_argument('--' + key, required=True)
    args = parser.parse_args()
    need(all(re.fullmatch('[0-9a-f]{40}', v) for v in (args.backend,args.operator,args.frontend)), 'Expected exact Git pins')
    inventory = (args.build / 'dist.sha256').read_bytes()
    need(sha(inventory) == args.inventory and (args.build/'source.txt').read_text().strip() == args.frontend,
         'Frozen frontend does not match approved build')
    expected = {}
    for line in inventory.decode().splitlines():
        checksum, name = line.split('  ', 1)
        name = name.removeprefix('./')
        need(re.fullmatch('[0-9a-f]{64}', checksum) and name not in expected, 'Invalid frozen frontend inventory')
        expected[name] = checksum
    entries = list((args.build/'dist').rglob('*'))
    need(all(not p.is_symlink() and (p.is_dir() or p.is_file()) for p in entries), 'Unexpected build entry')
    need({p.relative_to(args.build/'dist').as_posix():sha(p.read_bytes()) for p in entries if p.is_file()} == expected,
         'Frozen frontend bytes changed')
    args.output.mkdir(mode=0o700)
    source = args.output/'standalone'
    git = ['git','--no-optional-locks','-C',str(args.repo),'archive']
    roots = ['standalone/'+n for n in ('server','shared','package.json','package-lock.json')]
    backend = unpack(subprocess.check_output(git + [args.backend,*roots]),source,'standalone/')
    backend.update(unpack(subprocess.check_output(git + [args.operator,'standalone/deploy']),source,'standalone/'))
    lock = json.loads((source/'package-lock.json').read_bytes())['packages']
    runtime = {}
    for name in ('stripe','nodemailer'):
        pkg = lock['node_modules/'+name]
        need(not pkg.get('dependencies') and not pkg.get('optionalDependencies') and
             all(pkg.get('peerDependenciesMeta',{}).get(peer,{}).get('optional') for peer in pkg.get('peerDependencies',{})),
             'Review new runtime dependencies before packaging')
        algorithm, encoded = pkg['integrity'].split('-',1)
        need(algorithm == 'sha512', 'Expected npm SHA-512 integrity')
        digest = base64.b64decode(encoded,validate=True).hex()
        archive = (args.cache/'_cacache/content-v2/sha512'/digest[:2]/digest[2:4]/digest[4:]).read_bytes()
        need(hashlib.sha512(archive).hexdigest() == digest, 'Offline npm archive differs from lockfile')
        files = unpack(archive,source/'node_modules'/name,'package/')
        metadata = json.loads((source/'node_modules'/name/'package.json').read_bytes())
        need(metadata['name'] == name and metadata['version'] == pkg['version'], 'Unexpected npm package identity')
        runtime.update({name+'/'+path:value for path,value in files.items()})
    build = args.output/'frontend'
    build.mkdir()
    for name in ('dist.sha256','source.txt'):
        shutil.copyfile(args.build/name,build/name)
    shutil.copytree(args.build/'dist',build/'dist')
    plan = {'version':1,'backendCommit':args.backend,'operatorCommit':args.operator,'frontendCommit':args.frontend,'buildInventorySha256':args.inventory,
            'backendFiles':backend,'runtimeFiles':runtime}
    raw = (json.dumps(plan,sort_keys=True,indent=2)+'\n').encode()
    (args.output/'plan.json').write_bytes(raw)
    print(sha(raw))


if __name__ == '__main__':
    main()
