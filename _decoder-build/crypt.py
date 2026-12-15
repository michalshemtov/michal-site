"""Encrypt/decrypt the decoder's data bundle (tools/<slug>/data.json).
The bundle is {"codes":[...],"canon":[...],"drums":[...]}, gzip'd, AES-GCM, key = PBKDF2-SHA256(password, 600k).
The page decrypts it in the browser with the technician password. Never commit the plain bundle: canon is a
copyrighted dealer-only Canon manual extract.
  python3 -I crypt.py dec data.json PASSWORD out_bundle.json
  python3 -I crypt.py enc bundle.json PASSWORD data.json
"""
import json,gzip,os,base64,sys
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
mode,src,pw,out=sys.argv[1:5]
kdf=lambda salt,it:PBKDF2HMAC(hashes.SHA256(),32,salt,it).derive(pw.encode())
if mode=='dec':
    p=json.load(open(src));d=base64.b64decode
    raw=AESGCM(kdf(d(p['salt']),p['it'])).decrypt(d(p['iv']),d(p['ct']),None)
    open(out,'w',encoding='utf-8').write(gzip.decompress(raw).decode())
else:
    b=json.load(open(src,encoding='utf-8'))
    assert all(isinstance(b.get(k),list) for k in ('codes','canon','drums')),'bundle needs codes, canon, drums arrays'
    raw=gzip.compress(json.dumps(b,ensure_ascii=False,separators=(',',':')).encode(),9)
    salt=os.urandom(16);iv=os.urandom(12);it=600000
    ct=AESGCM(kdf(salt,it)).encrypt(iv,raw,None);e=lambda x:base64.b64encode(x).decode()
    json.dump({"v":1,"it":it,"salt":e(salt),"iv":e(iv),"ct":e(ct)},open(out,'w'))
print('ok')
