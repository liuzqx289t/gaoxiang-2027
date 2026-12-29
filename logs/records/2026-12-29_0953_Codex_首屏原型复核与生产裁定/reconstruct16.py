"""Run only at the root of an isolated git archive of f15aedb. Argument: QwenWork record directory."""
from pathlib import Path
import sys,shutil,json
src=Path(sys.argv[1])
assert not Path('.git').exists()
changes={}
for group in (src/'prototype.patch').read_text().split('\n--- a/')[1:]:
 name,other,*lines=group.splitlines()
 assert name.startswith('gaoxiang-app/') and '..' not in Path(name).parts and other=='+++ b/'+name
 p=Path(name)
 def side(sign):
  return '\n'.join(line[1:] for line in lines if line and line[0] in (' ',sign))
 assert p.read_text().rstrip('\n')==side('-').rstrip('\n'),name
 changes[p]=side('+').rstrip('\n')+'\n'
assert len(changes)==10
for p,v in changes.items():p.write_text(v)
shutil.copy(src/'gen-question-index.mjs','gaoxiang-app/scripts/')
