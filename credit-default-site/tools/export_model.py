"""Train the project's Random Forest and export stats + a browser-sized forest as JSON."""
import json, sys
import numpy as np, pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import confusion_matrix, accuracy_score, roc_auc_score, precision_score, recall_score, f1_score, roc_curve

csv, out = sys.argv[1], sys.argv[2]
df = pd.read_csv(csv)
T = "default.payment.next.month"
X = df.drop(columns=["ID", T]); y = df[T]
feats = list(X.columns)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, random_state=42)

res = {}
# 1) Original notebook configuration (default RF, scaled == unscaled for trees)
base = RandomForestClassifier(random_state=42).fit(Xtr, ytr)
pb = base.predict(Xte)
res["baseline"] = dict(accuracy=accuracy_score(yte, pb), auc=roc_auc_score(yte, base.predict_proba(Xte)[:,1]),
    precision=precision_score(yte,pb), recall=recall_score(yte,pb), f1=f1_score(yte,pb),
    cm=confusion_matrix(yte,pb).tolist())

# 2) Compact forest shipped to the browser
web = RandomForestClassifier(n_estimators=60, max_depth=9, min_samples_leaf=25, random_state=42, n_jobs=-1).fit(Xtr, ytr)
pw = web.predict(Xte); prob = web.predict_proba(Xte)[:,1]
res["web"] = dict(accuracy=accuracy_score(yte,pw), auc=roc_auc_score(yte,prob),
    precision=precision_score(yte,pw), recall=recall_score(yte,pw), f1=f1_score(yte,pw),
    cm=confusion_matrix(yte,pw).tolist())
fpr,tpr,_ = roc_curve(yte, prob); idx = np.linspace(0,len(fpr)-1,40).astype(int)
res["roc"] = [[round(float(fpr[i]),4), round(float(tpr[i]),4)] for i in idx]

def tree(t):
    t = t.tree_
    return dict(f=t.feature.tolist(), t=[round(float(v),3) for v in t.threshold],
                l=t.children_left.tolist(), r=t.children_right.tolist(),
                v=[round(float(v[0][1]/v[0].sum()),4) for v in t.value])
res["forest"] = [tree(e) for e in web.estimators_]
res["features"] = feats
res["importance"] = sorted([[f, round(float(i),4)] for f,i in zip(feats, web.feature_importances_)], key=lambda x:-x[1])

# EDA aggregates
res["eda"] = dict(
  rows=len(df), n_features=len(feats), default_rate=float(y.mean()),
  defaults=int(y.sum()), non_defaults=int((1-y).sum()),
  by_pay0=[[int(k), round(float(v),4), int(c)] for (k,v),c in zip(df.groupby("PAY_0")[T].mean().items(), df.groupby("PAY_0")[T].size())],
  by_age=[[str(k), round(float(v),4)] for k,v in df.groupby(pd.cut(df.AGE,[20,25,30,35,40,45,50,60,80]))[T].mean().items()],
  by_limit=[[str(k), round(float(v),4)] for k,v in df.groupby(pd.qcut(df.LIMIT_BAL,6,duplicates="drop"))[T].mean().items()],
  by_edu=[[int(k), round(float(v),4), int(c)] for (k,v),c in zip(df.groupby("EDUCATION")[T].mean().items(), df.groupby("EDUCATION").size())],
  limit_median=float(df.LIMIT_BAL.median()), age_median=float(df.AGE.median()),
)
# Sample customers for demo presets (typical medians for each class)
def row(r): return [float(r[f]) for f in feats]
res["presets"] = dict(
  low=row(df.loc[(df[[c for c in feats if c.startswith('PAY_') and 'AMT' not in c]].max(axis=1)<=0)&(df[T]==0)&(df.LIMIT_BAL>=100000)&(df.AGE.between(30,50))].assign(p=lambda d: web.predict_proba(d[feats])[:,1]).sort_values('p').iloc[0]),
  high=row(df[(df.PAY_0>=2)&(df[T]==1)].iloc[10]),
  median=[float(X[f].median()) for f in feats],
)
json.dump(res, open(out,"w"), separators=(",",":"))
print({k:res[k] for k in ("baseline","web")}); print(res["importance"][:6]); 
import os; print(os.path.getsize(out)/1e6,"MB")
# reference predictions to cross-check JS port
ref = Xte.iloc[:20]; json.dump(dict(X=ref.values.tolist(), p=web.predict_proba(ref)[:,1].tolist()), open(out.replace("model.json","ref.json"),"w"))
