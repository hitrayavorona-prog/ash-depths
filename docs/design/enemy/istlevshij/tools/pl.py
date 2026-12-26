# Общие вызовы PixelLab для Истлевшего. В PixelLab уходит только описание облика и движения — без названия игры и личных данных.
import sys,json,os,time
sys.path.insert(0,'/home/user/ash-depths/docs/design/hero/pixellab')
import mcp_client as M
T=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(T)
V1='68d131c8-a7df-423e-bbcb-cf4220127b0c'   # эскиз В1 — с мечом в руке
LOG=os.path.join(R,'src','zhurnal.jsonl')   # журнал всех платных вызовов: что просили и что ответили
def call(name,args,note=''):
    if M.SID is None:M.init()
    r=M.tool(name,args)
    open(LOG,'a',encoding='utf-8').write(json.dumps({'t':time.strftime('%Y-%m-%d %H:%M:%S'),'tool':name,'note':note,'args':args,'reply':r[:1500]},ensure_ascii=False)+'\n')
    return r
def bal():
    if M.SID is None:M.init()
    r=M.tool('get_balance',{});return [l for l in r.splitlines() if 'remaining' in l][0]
if __name__=='__main__':print(bal())
