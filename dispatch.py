"""Scheduled private worker. No patient fields or arbitrary message bodies."""
import os, subprocess, json, ssl, smtplib, uuid, hmac, time, http.client, urllib.parse
from email.message import EmailMessage
env=os.environ
def sql(statement):
    if not env.get('PGSERVICE'):raise ValueError('service required')
    return subprocess.check_output(['psql','-X','-w','-qAt','-v','ON_ERROR_STOP=1','-c',statement],env={**env,'PGSSLMODE':'verify-full'},text=True).strip()
def payload(job):
    return {'id':str(uuid.UUID(job['id'])),'event':'test' if job['test'] else 'inbox.updated'}
def deliver(job):
    body=payload(job)
    if job['channel']=='smtp':
        msg=EmailMessage()
        msg['From']=env['AM_FROM'];msg['To']=env['AM_OPERATIONS_MAIL']
        msg['Subject']='اختبار الاتصال' if job['test'] else 'إشعار إداري من المركز'
        msg['Message-ID']='<'+body['id']+'@'+env['AM_FROM'].split('@')[-1]+'>'
        msg.set_content('يرجى مراجعة لوحة الإدارة عبر رابط المركز المعتمد.')
        with smtplib.SMTP_SSL(env['AM_SMTP_HOST'],465,context=ssl.create_default_context(),timeout=12) as server:
            server.login(env['AM_SMTP_USER'],env['AM_SMTP_PASSWORD'])
            try: server.send_message(msg)
            except (smtplib.SMTPDataError,smtplib.SMTPRecipientsRefused):return 'failed'
            except Exception:return 'unknown'
            return 'accepted'
    if job['channel']!='webhook':raise ValueError()
    url=urllib.parse.urlsplit(env['AM_HOOK_URL'])
    key=env['AM_HOOK_SECRET'].encode()
    if url.scheme!='https' or url.username or url.query or url.fragment or len(key)<32:raise ValueError()
    data=json.dumps(body,separators=(',',':')).encode()
    stamp=str(int(time.time()))
    signature=hmac.digest(key,stamp.encode()+b'.'+data,'sha256').hex()
    conn=http.client.HTTPSConnection(url.hostname,url.port or 443,timeout=12)
    try:
        conn.request('POST',url.path or '/',data,{'Content-Type':'application/json','Idempotency-Key':body['id'],'X-Time':stamp,'X-Signature':signature})
        return 'accepted' if 200<=conn.getresponse().status<300 else 'failed'
    finally:conn.close()
def main():
    for _ in range(20):
        raw=sql('select am_web.take_job()')
        if not raw:break
        job=json.loads(raw)
        try:result=deliver(job)
        except Exception:result='unknown' if job['channel']=='smtp' else 'failed'
        sql("select am_web.finish_job('%s',%d,'%s')"%(uuid.UUID(job['id']),int(job['attempt']),result))
if __name__=='__main__':main()
