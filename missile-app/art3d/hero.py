"""영웅 프레임. 사용: hero.py k0 출력폴더 [t]  (t: 시험용 2장)"""
import sys;from he import *
n,O=sys.argv[1:3];s=reset(12,1);lights();r=make(n);r.root.rotation_euler[2]=math.radians(-4);cam((0,0,1.16),270,240,72,2)
if len(sys.argv)>3:r.pose(.1);shoot(f'{O}/t{n}0.png');r.pose(.4,.45);shoot(f'{O}/t{n}1.png');sys.exit()
i=0
for t in range(6):r.pose(t/6);shoot(f'{O}/{n}_{i:02d}.png');i+=1
for a in(.14,.3,.45,.62,.86):r.pose(a*.9,a);shoot(f'{O}/{n}_{i:02d}.png');i+=1
