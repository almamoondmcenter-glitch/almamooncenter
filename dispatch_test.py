import sys,pathlib,json,hmac,uuid
from unittest.mock import patch
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/'ops'))
import dispatch as d
job=dict(id=str(uuid.uuid4()),channel='webhook',test=False,phone='private',patient='private')
with patch.dict(d.env,AM_HOOK_SECRET='x'*40,AM_HOOK_URL='https://example.invalid/alerts'),patch.object(d.http.client,'HTTPSConnection') as https:
    client=https.return_value
    client.getresponse.return_value.status=204
    assert d.deliver(job)=='accepted'
    _,_,raw,headers=client.request.call_args.args
    assert json.loads(raw)=={'id':job['id'],'event':'inbox.updated'}
    assert headers['X-Signature']==hmac.digest(b'x'*40,headers['X-Time'].encode()+b'.'+raw,'sha256').hex()
    client.getresponse.return_value.status=500
    assert d.deliver(job)=='failed'
    assert client.request.call_args.args[-1]['Idempotency-Key']==headers['Idempotency-Key']
with patch.dict(d.env,AM_SMTP_HOST='example.invalid',AM_SMTP_USER='fixture',AM_SMTP_PASSWORD='fixture',AM_FROM='a@example.invalid',AM_OPERATIONS_MAIL='b@example.invalid'),patch.object(d.smtplib,'SMTP_SSL') as smtp:
    job['channel']='smtp'
    client=smtp.return_value.__enter__.return_value
    assert d.deliver(job)=='accepted'
    assert 'private' not in client.send_message.call_args.args[0].get_content()
    client.send_message.side_effect=TimeoutError()
    assert d.deliver(job)=='unknown'
print('PASS mock SMTP and HTTPS, payload isolation, timeout, error, stable id')
