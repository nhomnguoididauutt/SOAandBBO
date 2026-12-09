"""Kiểm chứng mốc tối ưu dữ liệu mẫu. Chỉ dùng phát triển, cần numpy/scipy."""
import json
import subprocess
from pathlib import Path
import numpy as np
from scipy.optimize import milp, Bounds, LinearConstraint

root = Path(__file__).resolve().parent
foods = json.loads(subprocess.check_output(['node', '-e', "require('./data.js');console.log(JSON.stringify(FOODS))"], cwd=root, text=True, encoding='utf-8'))
n = len(foods)
cost = np.tile([f['price'] for f in foods], 1)
rows, lower, upper = [], [], []
for day in range(1):
    for key, lo, hi in [('count', 3, 3), ('kcal', 2000, np.inf), ('protein', 90, np.inf)]:
        row = np.zeros(1*n)
        row[day*n:(day+1)*n] = [1 if key == 'count' else f[key] for f in foods]
        rows.append(row); lower.append(lo); upper.append(hi)
for j in range(n):
    row = np.zeros(1*n); row[j::n] = 1
    rows.append(row); lower.append(0); upper.append(2)
r = milp(cost, integrality=np.ones(1*n), bounds=Bounds(0, 2), constraints=LinearConstraint(np.array(rows), lower, upper), options={'time_limit': 30, 'mip_rel_gap': 0})
print(json.dumps({'status': r.message, 'optimum': r.fun, 'gap': r.mip_gap, 'bound': r.mip_dual_bound}))
assert r.success, 'Chưa chứng minh tối ưu trong giới hạn thời gian'
x = np.rint(r.x).astype(int).reshape(1,n)
assert np.all(x.sum(axis=1)==3) and np.all(x.sum(axis=0)<=2)
assert np.all(x @ np.array([f['kcal'] for f in foods]) >= 2000)
assert np.all(x @ np.array([f['protein'] for f in foods]) >= 90)
print(json.dumps([[foods[j]['name'] for j in range(n) for _ in range(x[d,j])] for d in range(1)], ensure_ascii=True))
