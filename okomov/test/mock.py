import json,threading
from http.server import *
from urllib.parse import *
D='/home/claude/okomov/';log=[];n=[0]
class H(BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def out(s,b,t='application/json',c=200):
        b=b if isinstance(b,bytes) else json.dumps(b).encode();s.send_response(c);s.send_header('content-type',t);s.send_header('content-length',len(b));s.end_headers();s.wfile.write(b)
    def do_POST(s):
        b=json.loads(s.rfile.read(int(s.headers['content-length'])));ep=s.path[3:];log.append([ep,b,s.headers['authorization']]);json.dump(log,open('/tmp/t/log.json','w'))
        n[0]+=1;i=n[0]
        if ep.startswith('xai'): return s.out({'detail':'Exhausted balance'},c=403)
        k='img' if 'image-2' in ep or 'imagine-image' in ep or 'banana' in ep or 'gpt' in ep else ('b' if 'continue' in ep else 'a')
        u=f'http://127.0.0.1:9100/r/{k}/{i}';s.out({'request_id':str(i),'status_url':u+'/status','response_url':u})
    def do_GET(s):
        p=urlparse(s.path)
        if p.path=='/schema':
            ep=parse_qs(p.query)['endpoint_id'][0]
            P={k:{} for k in ['prompt','image_urls','image_url','video_url','video_urls','start_image_url','resolution','image_size','quality','output_format']}
            P['duration']={'type':'string'} if 'kling' in ep else {'type':'integer'}
            if 'muse-image' not in ep:P['aspect_ratio']={}
            return s.out({'paths':{'/x':{'post':{'requestBody':{'content':{'application/json':{'schema':{'$ref':'#/components/schemas/In'}}}}}}},'components':{'schemas':{'In':{'properties':P}}}})
        if p.path.endswith('/status'):return s.out({'status':'COMPLETED'})
        if p.path.startswith('/r/'):
            k=p.path.split('/')[2];return s.out({'images':[{'url':'http://127.0.0.1:9100/m/img.png'}]} if k=='img' else {'video':{'url':f'http://127.0.0.1:9100/m/{k}.mp4'}})
        f=p.path[3:]
        rg=s.headers.get('range')
        if rg and f!='img.png':
            d=open(D+'test/'+f,'rb').read();a,z=rg[6:].split('-');a=int(a);z=int(z) if z else len(d)-1;q=d[a:z+1]
            s.send_response(206);s.send_header('content-type','video/mp4');s.send_header('accept-ranges','bytes');s.send_header('content-range',f'bytes {a}-{z}/{len(d)}');s.send_header('content-length',len(q));s.end_headers();s.wfile.write(q);return
        s.out(open(D+('public/oko/integet.png' if f=='img.png' else 'test/'+f),'rb').read(),'image/png' if f=='img.png' else 'video/mp4')
ThreadingHTTPServer(('127.0.0.1',9100),H).serve_forever()
