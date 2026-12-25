import json,urllib.request,sys
U='https://api.pixellab.ai/mcp'
def rpc(method,params=None,id=1,sid=None):
    h={'Content-Type':'application/json','Accept':'application/json, text/event-stream','Authorization':'Bearer dummy'}
    if sid:h['Mcp-Session-Id']=sid
    b={'jsonrpc':'2.0','method':method}
    if id is not None:b['id']=id
    if params is not None:b['params']=params
    r=urllib.request.urlopen(urllib.request.Request(U,json.dumps(b).encode(),h),timeout=120)
    t=r.read().decode();return r.headers.get('Mcp-Session-Id'),t
def parse(t):
    if t.lstrip().startswith('{'):return json.loads(t)
    for l in t.splitlines():
        if l.startswith('data:'):
            j=json.loads(l[5:])
            if 'result' in j or 'error' in j:return j
SID=None
def init():
    global SID
    SID,t=rpc('initialize',{'protocolVersion':'2025-03-26','capabilities':{},'clientInfo':{'name':'client','version':'1'}})
    try:rpc('notifications/initialized',None,None,SID)
    except Exception as e:pass
def tool(name,args):
    _,t=rpc('tools/call',{'name':name,'arguments':args},2,SID);j=parse(t)
    r=j.get('result') or j
    return '\n'.join(c.get('text','') for c in r.get('content',[]) if c.get('type')=='text') if 'content' in r else json.dumps(j,ensure_ascii=False)
