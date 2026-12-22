import tempfile,subprocess,os,sys,pathlib
P=pathlib.Path
sys.path.insert(0,str(P(__file__).resolve().parents[1]/'ops'))
from recovery import pack,unpack
with tempfile.TemporaryDirectory(dir='.') as tmp:
    root=P(tmp).resolve()
    key=str(root/'recipient.pem')
    priv=str(root/'recipient.key')
    sign=str(root/'sign.key')
    pub=str(root/'verify.pem')
    os.environ.update(AM_RECIPIENT=key,AM_DECRYPT_KEY=priv,AM_SIGN_KEY=sign,AM_VERIFY_KEY=pub)
    subprocess.run(['openssl','req','-new','-x509','-newkey','rsa:2048','-nodes','-subj','/CN=fixture','-keyout',priv,'-out',key],check=True,stderr=subprocess.DEVNULL)
    subprocess.run(['openssl','genrsa','-out',sign,'2048'],check=True)
    subprocess.run(['openssl','rsa','-in',sign,'-pubout','-out',pub],check=True)
    src=root/'src';(src/'storage').mkdir(parents=True)
    (src/'application.dump').write_bytes(b'fixture only')
    (src/'storage/test.jpg').write_bytes(b'fixture')
    path=pack(src,root,key)
    dest=root/'out';dest.mkdir()
    unpack(path,dest)
    assert (dest/'storage/test.jpg').read_bytes()==b'fixture'
    path.write_bytes(path.read_bytes()+b'changed')
    try: unpack(path,root/'invalid')
    except subprocess.CalledProcessError: pass
    else: raise AssertionError('modified archive accepted')
    print('PASS encrypted file round trip, no database')
