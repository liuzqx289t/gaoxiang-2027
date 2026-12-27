import math
results=[]
def test(label,v,w):
 assert math.isclose(v,w,abs_tol=1e-8),(label,v,w)
 results.append([label,v,w])
test('4856 乙等概率期望',.5*0+.5*20,10)
for a,val in [(0,10),(.25,20),(.5,30),(1,50)]:test(f'7177 收益10与50，乐观系数{a}',a*50+(1-a)*10,val)
x,y=60/1.1,60/1.1**2
for k,v,w in [('第一年现值',x,54.54545),('第二年现值',y,49.58678),('NPV',x+y-100,4.13223),('BCR',(x+y)/100,1.04132),('IRR',(.6+math.sqrt(.36+2.4))/2-1,.13066),('静态',1+40/60,1.66667),('动态',1+(100-x)/y,1.91667)]:test(k,round(v,5),w)
for i in range(6):test('7092 运输x='+str(i),2*i+6*(5-i)+7*(5-i)+3*i,65-8*i)
test('7094',min(65-8*i for i in range(6)),25)
test('7108',min(4+9,6+5),11)
test('7124',min(2+6,4+3),7)
test('7141',min(5,3)+min(4,6),7)
m=[[3,5],[1,4]]
test('7158 下值',max(map(min,m)),3)
test('7158 上值',min(map(max,zip(*m))),3)
test('7162',10*.8-5*.2,7)

print(len(results), "项复算通过")
