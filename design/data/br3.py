import sys, sim3
sim3.INJ_K=float(sys.argv[1]) if len(sys.argv)>1 else .4
print('區域建議戰力', [round(x) for x in sim3.ZPW], 'ENTRY', [e[0] for e in sim3.ENTRY])
for lv,z in [(12,2),(16,3),(20,4),(30,6)]:
    rows=[]
    for b in sim3.BR:
        o=sim3.run(lv,z,N=1200,only=b[1]); rows.append((b[1],o))
    g=[o['G'] for _,o in rows]; inj=[(o['light']+o['heavy'])*100 for _,o in rows]
    print('Lv',lv,sim3.ZN[z][0],'金幣 %.0f~%.0f (%.2f)'%(min(g),max(g),max(g)/min(g)),'受傷 %.0f~%.0f'%(min(inj),max(inj)))
    for n,o in rows: print('   %-3s G %5.0f K %4.1f inj %4.1f H %3.1f'%(n,o['G'],o['K'],(o['light']+o['heavy'])*100,o['heavy']*100))
