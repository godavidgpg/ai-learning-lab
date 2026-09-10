export type CodeLesson={id:string;track:'Python 입문'|'공통 기초'|'모델 개발'|'서비스 개발'|'연구 준비';title:string;subtitle:string;goal:string;edit:string;why:string;challenge:string;answer:string;code:string;refs:string[];image?:boolean;walkthrough?:{code:string;text:string}[];mastery?:string[]};
export const references=[
 {id:'cs50p',name:'Harvard CS50P',title:'처음 배우는 Python',url:'https://cs50.harvard.edu/python/',type:'영어 · 무료 공개 강의 + 문제',note:'프로그래밍 경험 없이 시작할 수 있습니다. 함수·변수부터 조건문, 반복문, 예외, 테스트, 파일, 클래스까지 학습합니다.'},
 {id:'cs229',name:'Stanford CS229',title:'Machine Learning',url:'https://cs229.stanford.edu/',type:'영어 · 수학과 머신러닝',note:'Python, 선형대수, 다변수 미적분, 확률을 갖춘 뒤 진행하세요. 현재 학기 자료 일부는 Stanford 로그인이 필요합니다.'},
 {id:'boost',name:'네이버 부스트코스',title:'모두를 위한 인공지능 기초',url:'https://www.boostcourse.org/ai102',type:'한국어 · 입문 강의',note:'AI의 기본 개념을 처음 접할 때. 상세 수강에는 로그인이 필요할 수 있습니다.'},
 {id:'zero',name:'김성훈 · 모두를 위한 딥러닝',title:'선형회귀에서 신경망까지',url:'https://hunkim.github.io/ml/',type:'한국어 · 영상 + 실습',note:'이론과 구현을 연결하는 구성 참고. 시즌 1 코드는 TensorFlow 1.x이므로 현재 환경에 그대로 사용하지 않습니다.'},
 {id:'torch',name:'파이토치 한국 사용자 모임',title:'PyTorch 기본 익히기',url:'https://tutorials.pytorch.kr/beginner/basics/intro.html',type:'한국어 · 코드 튜토리얼',note:'데이터, 모델, 자동미분, 최적화, 저장까지 연결합니다. 본격적인 모델 구현 단계에서 함께 읽으세요.'},
 {id:'aiffel',name:'모두의연구소 · 아이펠',title:'프라이빗 AI 과정',url:'https://aiffel.io/private-ai',type:'한국어 · 교육과정 소개',note:'AI 시스템 기획·구현·배포를 잇는 프로젝트 구성 참고. 공개 강의 전체를 제공하는 페이지는 아닙니다.'},
 {id:'fast',name:'fast.ai',title:'Practical Deep Learning for Coders',url:'https://course.fast.ai/',type:'영어 · 영상 + 노트북',note:'먼저 모델을 실행한 뒤 내부 원리로 들어가는 구성. Python 경험이 있으면 따라가기 쉽습니다.'},
 {id:'stanford',name:'Stanford CS336 · Spring 2026',title:'Language Modeling from Scratch',url:'https://cs336.stanford.edu/',type:'영어 · 심화 강의 + 과제',note:'토크나이저, Transformer, 데이터, 학습·평가 및 시스템 최적화. Python·PyTorch·수학 기초 이후 진행하세요.'},
];
export const codeLessons:CodeLesson[]=[
{"id":"balance-loop","track":"연구 준비","title":"상태를 보며 진자 균형 잡기","subtitle":"실제 수치 계산 → 움직임 → 코드 수정","goal":"기울기와 회전 속도를 읽는 PD 제어기로 고정 축 진자를 세웁니다. gain을 바꾸면 Python 계산과 동작이 함께 바뀝니다.","edit":"gain = 20.0을 5.0으로 바꾸세요. 같은 초기 기울기를 회복하는지 동작 재생과 각도 그래프를 비교하세요.","why":"위쪽을 각도 0으로 정했습니다. 중력은 기울기를 키우고 제어 토크는 되돌립니다. 각가속도를 계산한 뒤 속도와 각도를 순서대로 갱신합니다. 고정 축에 직접 토크를 주는 질점 진자의 반암시적 Euler 계산이며, 보행 로봇이나 학습된 정책이 아닙니다.","challenge":"gain만 크게 하면 언제나 더 좋을까요?","answer":"토크 한계·지연·시간 간격·감쇠 때문에 단순히 크게 하는 것이 항상 좋지는 않습니다. 힘의 제한과 회복 시간, 진동을 함께 비교해야 합니다.","refs":[],"mastery":["gain을 바꿔 회복과 이탈을 모두 관찰한다.","제어 토크와 물리 상태 갱신 줄을 구분한다.","시간 간격을 줄여 결과가 얼마나 달라지는지 검사한다."],"walkthrough":[{"code":"torque = -gain * angle - velocity_gain * velocity","text":"각도가 양수이면 반대 방향 토크를 정합니다. 두 번째 항은 회전 속도에 반대되는 토크입니다."},{"code":"acceleration = (mass * gravity * length * math.sin(angle) + torque - damping * velocity) / (mass * length ** 2)","text":"중력·모터·감쇠의 토크를 더하고 질점의 회전 관성으로 나눕니다."},{"code":"velocity += acceleration * dt","text":"각가속도에 시간 간격을 곱한 만큼 각속도가 변합니다. 다음 줄은 새 각속도로 각도를 갱신합니다."}],"code":"import math\ngain = 20.0\nvelocity_gain = 4.0\nmass = 1.0\nlength = 1.0\ngravity = 9.81\ndamping = 0.1\ndt = 0.01\nangle = 0.35\nvelocity = 0.0\ntimes = [0.0]\nangles = [angle]\n\nfor step in range(600):\n    torque = -gain * angle - velocity_gain * velocity\n    torque = max(-8.0, min(8.0, torque))\n    acceleration = (mass * gravity * length * math.sin(angle) + torque - damping * velocity) / (mass * length ** 2)\n    velocity += acceleration * dt\n    angle += velocity * dt\n    times.append((step + 1) * dt)\n    angles.append(angle)\n    if abs(angle) > math.pi / 2:\n        print(\"균형 이탈: 기울기가 90도를 넘었습니다.\")\n        break\n\nprint(\"계산한 시간:\", round(times[-1], 2), \"초\")\nprint(\"마지막 기울기:\", round(math.degrees(angle), 2), \"도\")\nprint(\"고정 축 질점 진자 · 직접 토크 제어 · 학습된 모델 아님\")\nplot(times, angles, label=\"진자 각도 (rad)\")"},
{"id":"mlp-training","track":"모델 개발","title":"신경망의 역전파 직접 구현하기","subtitle":"은닉층 · 이진 교차 엔트로피 · 가중치 갱신","goal":"라이브러리의 자동미분 없이 두 층 신경망을 학습시킵니다. 입력이 서로 다를 때만 1인 XOR 문제를 풉니다.","edit":"hidden = 4를 1로 바꾸세요. 같은 데이터와 학습 횟수에서 네 가지 입력을 모두 맞힐 수 있는지 확인하세요.","why":"은닉층은 tanh로 비선형 특징을 만듭니다. 출력층은 sigmoid를 사용하고 이진 교차 엔트로피를 최소화합니다. 이 조합에서 출력 가중합에 대한 손실 미분은 p−y입니다. 은닉층으로 전달할 때는 출력 가중치와 tanh 미분 1−h²를 곱합니다. 모든 기울기는 갱신 전 가중치로 계산합니다.","challenge":"출력 가중치를 먼저 갱신한 뒤 그 값으로 은닉층 기울기를 계산해도 될까요?","answer":"같은 순전파에 대한 정확한 역전파가 아닙니다. 모든 기울기를 원래 가중치에서 구한 다음 함께 갱신해야 합니다. 이 코드에서는 d_hidden을 먼저 계산해 두고 가중치를 바꿉니다.","refs":["torch","cs229"],"mastery":["네 입력에 대한 출력과 학습 손실을 함께 확인한다.","각 가중치 배열의 차원을 설명하고 업데이트 순서가 중요한 이유를 설명한다.","한 가중치의 기울기를 유한 차분과 비교하는 검사를 추가한다."],"walkthrough":[{"code":"delta = p - target","text":"sigmoid와 이진 교차 엔트로피를 합성해 미분한 결과입니다. 손실 함수를 바꾸면 이 식도 다시 유도해야 합니다."},{"code":"d_hidden = [delta * v[j] * (1 - h[j] ** 2) for j in range(hidden)]","text":"출력 손실의 변화가 각 은닉 뉴런까지 어떻게 전달되는지 계산합니다. j는 은닉 뉴런 번호입니다."},{"code":"w[j][k] -= learning_rate * d_hidden[j] * x[k]","text":"은닉 가중치의 기울기는 전달된 미분에 해당 입력을 곱한 값입니다. 기울기의 반대 방향으로 가중치를 움직입니다."}],"code":"import math\nimport random\nhidden = 4\nepochs = 1200\nlearning_rate = 0.2\nrng = random.Random(7)\ndata = [([0, 0], 0), ([0, 1], 1), ([1, 0], 1), ([1, 1], 0)]\nw = [[rng.uniform(-1, 1) for _ in range(2)] for _ in range(hidden)]\nb = [0.0] * hidden\nv = [rng.uniform(-1, 1) for _ in range(hidden)]\nc = 0.0\n\ndef forward(x):\n    h = [math.tanh(sum(a*t for a,t in zip(row,x)) + bias) for row,bias in zip(w,b)]\n    z = sum(a*t for a,t in zip(v,h)) + c\n    p = 1 / (1 + math.exp(-z))\n    return h, p\n\nlosses = []\nfor epoch in range(epochs):\n    for x, target in data:\n        h, p = forward(x)\n        delta = p - target\n        d_hidden = [delta * v[j] * (1 - h[j] ** 2) for j in range(hidden)]\n        for j in range(hidden):\n            v[j] -= learning_rate * delta * h[j]\n            for k in range(2):\n                w[j][k] -= learning_rate * d_hidden[j] * x[k]\n            b[j] -= learning_rate * d_hidden[j]\n        c -= learning_rate * delta\n    loss = 0.0\n    for x, target in data:\n        _, p = forward(x)\n        p = min(1 - 1e-12, max(1e-12, p))\n        loss -= target * math.log(p) + (1-target) * math.log(1-p)\n    losses.append(loss / len(data))\n\nfor x, target in data:\n    _, p = forward(x)\n    print(x, \"정답:\", target, \"예측:\", round(p, 3))\nprint(\"마지막 손실:\", round(losses[-1], 5))\nplot(list(range(epochs)), losses, label=\"한 epoch 학습 후 전체 데이터 손실\")"},
{"id":"gradient-check","title":"내 역전파 계산 검증하기","subtitle":"연쇄법칙 · 유한 차분 · 오차","goal":"두 층의 계산을 미분한 결과가 맞는지, 입력을 아주 조금 움직여 얻은 수치 미분과 비교합니다.","edit":"analytic의 2 * (prediction - target)을 (prediction - target)으로 바꿔 보세요. 검증 오차가 커지는 이유를 추적하세요.","why":"L=(w2·w1·x−y)²라면 ∂L/∂w1=2(prediction−y)·w2·x입니다. 안쪽 계산을 거슬러 올라가며 각 미분을 곱하는 것이 연쇄법칙입니다. 중앙 차분은 [L(w+h)−L(w−h)]/(2h)로 기울기를 근사합니다. 아주 작은 h에서는 부동소수점 반올림 오차가 커질 수 있습니다.","challenge":"h를 계속 줄이면 언제나 더 정확해질까요?","answer":"아닙니다. 큰 h는 근사 오차, 매우 작은 h는 비슷한 두 숫자를 빼는 과정의 정밀도 손실이 문제가 됩니다. 여러 h에서 일치하는 구간을 보고, 다양한 입력과 가중치에서 검증해야 합니다.","refs":["cs229","torch"],"code":"x, target = 1.5, 2.0\nw1, w2 = 0.7, -0.4\n\ndef loss(weight):\n    prediction = w2 * (weight * x)\n    return (prediction - target) ** 2\n\nprediction = w2 * (w1 * x)\nanalytic = 2 * (prediction - target) * w2 * x\nhs = [10 ** (-i) for i in range(1, 13)]\nerrors = []\nfor h in hs:\n    numeric = (loss(w1 + h) - loss(w1 - h)) / (2 * h)\n    relative = abs(numeric - analytic) / max(1e-12, abs(numeric) + abs(analytic))\n    errors.append(relative)\nprint(\"연쇄법칙으로 구한 미분:\", analytic)\nprint(\"h=0.0001의 상대 오차:\", errors[3])\nplot(list(range(1, 13)), errors, label=\"h = 10의 -가로축승: 상대 오차\")","walkthrough":[{"code":"analytic = 2 * (prediction - target) * w2 * x","text":"손실→예측→중간값→w1 순서로 미분을 곱합니다. 앞의 2를 빠뜨리는 버그를 수치 미분으로 잡을 수 있습니다."},{"code":"max(1e-12, abs(numeric) + abs(analytic))","text":"차이를 미분 값의 크기로 나눠 비교합니다. 둘 다 거의 0일 때 0으로 나누지 않도록 분모 하한을 둡니다."}],"mastery":["정상 미분과 잘못된 미분을 검증 결과로 구분한다.","w2에 대한 미분도 유도하고 같은 방법으로 검증한다."],"track":"연구 준비"},
{"id":"causal-mask","title":"미래의 정답을 보지 못하게 하기","subtitle":"인과 마스크 · softmax · 정보 누출","goal":"언어 모델이 현재 위치보다 뒤에 있는 토큰을 참고하지 못하도록 어텐션을 제한합니다.","edit":"causal을 False로 바꾸세요. 앞 두 위치의 출력이 미래 값 100의 영향을 받는지 비교하세요.","why":"다음 토큰 예측에서는 뒤의 토큰을 보고 현재 예측을 맞히면 평가가 왜곡됩니다. 마스크는 미래 위치의 점수를 −∞로 만들어 softmax 확률을 0으로 만듭니다. 이 예제의 Q·K·V는 정해 둔 숫자이며 학습된 언어 모델은 아닙니다.","challenge":"미래의 value만 바꿨을 때 앞 위치의 출력이 변하지 않는지 어떻게 테스트할까요?","answer":"causal=True로 두 번 실행하고 마지막 value만 바꿉니다. 앞 위치의 출력이 같아야 합니다. 마스크 적용 여부만 읽는 테스트보다 실제 정보 누출을 검사합니다.","refs":["stanford"],"code":"import math\ncausal = True\nscores = [[1.0, 0.5, 0.2], [0.5, 1.0, 0.4], [0.2, 0.4, 1.0]]\nvalues = [1.0, 2.0, 100.0]\noutputs = []\nfor i, row in enumerate(scores):\n    masked = [s if not causal or j <= i else -math.inf for j, s in enumerate(row)]\n    maximum = max(masked)\n    exps = [math.exp(s - maximum) for s in masked]\n    probs = [e / sum(exps) for e in exps]\n    result = sum(p * v for p, v in zip(probs, values))\n    outputs.append(result)\n    print(\"위치\", i, \"참고 비율:\", [round(p, 3) for p in probs])\nprint(\"출력:\", outputs)\nplot([0, 1, 2], outputs, label=\"위치별 어텐션 출력\")","mastery":["마스크가 있을 때 미래 값 변경에 앞 출력이 변하지 않는다.","어텐션 점수, 확률, 출력의 차이를 설명한다."],"track":"연구 준비"},
{"id":"ablation","title":"한 번 잘된 결과를 믿어도 될까?","subtitle":"대조 실험 · 시드 · 검증 데이터","goal":"같은 데이터와 초기값에서 학습률만 바꾸고, 여러 초기값에서 결과를 비교합니다.","edit":"steps를 10에서 50으로 바꾸세요. 두 학습률의 차이가 학습 시간에 따라 어떻게 달라지는지 확인하세요.","why":"비교할 때 데이터·초기값·학습 횟수를 같게 두고 관심 조건만 바꿉니다. 같은 시드를 짝지으면 초기값 차이의 영향을 줄일 수 있습니다. 아래는 작은 회귀 실험이며 초기값만 달라집니다. 실제 연구에서는 데이터 분할과 샘플 순서 등 다른 변동 요인도 관리합니다.","challenge":"검증 결과로 학습률을 고른 뒤 그 점수를 최종 성능이라고 보고해도 될까요?","answer":"설정 선택에 쓴 검증 점수만 보고하면 선택 편향이 생깁니다. 최종 평가는 손대지 않은 테스트 데이터에서 한 번 수행하고, 조건·시드·분산·실패 사례를 함께 보고합니다.","refs":["cs229","stanford"],"code":"import random\nimport statistics\nsteps = 10\nseeds = [0, 1, 2, 3, 4]\ntrain = [(1, 2.1), (2, 3.8), (3, 6.2), (4, 7.9)]\nvalidation = [(1.5, 3), (2.5, 5), (3.5, 7)]\n\ndef experiment(rate, seed):\n    weight = random.Random(seed).uniform(-2, 2)\n    for _ in range(steps):\n        gradient = sum(2*x*(weight*x-y) for x,y in train) / len(train)\n        weight -= rate * gradient\n    return sum((weight*x-y)**2 for x,y in validation) / len(validation)\n\nfor rate in [0.01, 0.05]:\n    losses = [experiment(rate, seed) for seed in seeds]\n    print(\"학습률:\", rate, \"검증 MSE 평균:\", round(statistics.mean(losses), 5),\n          \"표본 표준편차:\", round(statistics.stdev(losses), 5))\n    plot(seeds, losses, label=\"학습률 \" + str(rate))","mastery":["한 번의 최고값 대신 시드별 값과 평균·표준편차를 기록한다.","학습률 외에 통제한 조건을 나열한다."],"track":"연구 준비"},
{"id":"python-start","track":"Python 입문","title":"Python에게 첫 명령 내리기","subtitle":"출력과 계산","goal":"컴퓨터는 코드를 위에서 아래로 실행합니다. 먼저 글자와 계산 결과를 화면에 출력해 봅니다.","edit":"마지막 줄에 print(7 * 8)을 직접 추가하세요. 결과 창에 56이 나타나야 합니다.","why":"print는 괄호 안의 값을 화면에 출력하는 함수입니다. 함수는 이름을 불러 실행하는 작업입니다. 따옴표로 감싼 내용은 글자(문자열)이고, 따옴표 없는 2 + 3은 계산식입니다. # 뒤는 사람이 읽는 주석이므로 실행하지 않습니다.","challenge":"print(\"2 + 3\")과 print(2 + 3)은 왜 다를까요?","answer":"따옴표가 있으면 글자를 그대로 출력해 2 + 3이 보입니다. 따옴표가 없으면 덧셈을 계산한 값 5가 보입니다.","code":"# 코드 실행 버튼을 누르면 오른쪽에 결과가 나타납니다.\nprint(\"안녕하세요\")\nprint(2 + 3)\nprint(\"2 + 3\")","refs":["cs50p"],"walkthrough":[{"code":"print(\"안녕하세요\")","text":"print라는 작업에 문자열 \"안녕하세요\"를 전달합니다. 괄호는 전달할 값의 시작과 끝입니다. 출력에 따옴표는 포함되지 않습니다."},{"code":"print(2 + 3)","text":"2와 3을 더한 다음 그 결과인 5를 print에 전달합니다. *는 곱셈, /는 나눗셈입니다."},{"code":"print(\"2 + 3\")","text":"따옴표 사이를 계산식으로 해석하지 않습니다. 입력한 글자 2 + 3을 그대로 보여 줍니다."}],"mastery":["계산 결과 56을 출력한다.","따옴표를 지우거나 괄호를 빠뜨렸을 때 오류가 나는 위치를 찾는다."]},
{"id":"variables","track":"Python 입문","title":"계산에 이름 붙이기","subtitle":"변수 · 숫자 · 문자열","goal":"같은 값을 여러 번 쓰기 위해 이름을 붙입니다. AI 코드의 weight도 이런 변수입니다.","edit":"price를 2000으로 바꾸고 실행하세요. 이어서 count를 4로 바꿔 총액 8000을 만드세요.","why":"=는 오른쪽 값을 왼쪽 이름에 연결하는 대입입니다. 수학의 등호처럼 참·거짓을 묻지 않습니다. 변수는 사용하기 전에 값을 지정해야 합니다. Python은 Price와 price를 다른 이름으로 취급합니다.","challenge":"total을 계산한 뒤 price만 바꾸면 total도 저절로 바뀔까요?","answer":"아닙니다. total에는 계산 당시의 결과가 들어 있습니다. 새 가격으로 total = price * count를 다시 실행해야 합니다.","code":"price = 1500\ncount = 3\ntotal = price * count\nprint(\"총액:\", total)","refs":["cs50p"],"walkthrough":[{"code":"price = 1500","text":"정수 1500을 price라는 이름으로 사용합니다. 따옴표가 없으므로 price는 글자가 아닌 변수 이름입니다."},{"code":"total = price * count","text":"현재 price 값 1500과 count 값 3을 곱한 4500을 total에 대입합니다."},{"code":"print(\"총액:\", total)","text":"쉼표로 두 값을 전달합니다. print가 글자와 숫자 사이에 공백을 넣어 출력합니다."}],"mastery":["두 변수만 수정해 총액 8000을 만든다.","정의하지 않은 이름을 사용한 NameError를 고친다."]},
{"id":"lists","track":"Python 입문","title":"여러 데이터를 한꺼번에 다루기","subtitle":"리스트 · 인덱스 · 길이","goal":"모델은 보통 데이터 여러 개를 처리합니다. 먼저 숫자를 순서대로 담는 리스트를 배웁니다.","edit":"scores에 100을 하나 더 추가하고 실행하세요. 개수와 평균이 모두 바뀌는지 확인하세요.","why":"대괄호 [] 안에 값을 쉼표로 나열하면 리스트가 됩니다. 위치 번호인 인덱스는 0부터 시작합니다. sum은 합계, len은 개수를 반환합니다. 반환은 계산한 값을 호출한 자리에 돌려준다는 뜻입니다.","challenge":"scores[3]은 언제 읽을 수 있을까요?","answer":"원소가 최소 4개일 때입니다. 원래 예제에는 3개뿐이므로 인덱스 3은 범위를 벗어나 IndexError가 납니다.","code":"scores = [60, 80, 100]\nprint(\"첫 점수:\", scores[0])\nprint(\"개수:\", len(scores))\naverage = sum(scores) / len(scores)\nprint(\"평균:\", average)","refs":["cs50p"],"walkthrough":[{"code":"scores = [60, 80, 100]","text":"숫자 세 개를 담은 리스트를 만듭니다. 문자열 리스트도 만들 수 있습니다."},{"code":"scores[0]","text":"첫 번째 값 60을 읽습니다. scores[1]은 80, scores[2]는 100입니다."},{"code":"sum(scores) / len(scores)","text":"합계 240을 개수 3으로 나눕니다. /의 결과는 소수 형태인 80.0입니다. 빈 리스트라면 0으로 나누므로 처리 방법을 따로 정해야 합니다."}],"mastery":["원소 추가에 따라 개수와 평균이 함께 바뀐다.","마지막 원소를 출력하는 코드를 쓴다."]},
{"id":"loops","track":"Python 입문","title":"같은 계산을 반복하기","subtitle":"for · 들여쓰기 · append","goal":"리스트의 각 숫자에 같은 계산을 적용합니다. 반복문을 이해하면 모델이 데이터를 처리하는 코드를 읽을 수 있습니다.","edit":"곱하는 수를 2에서 3으로 바꿔 출력 리스트 [3, 6, 9]를 만드세요.","why":"for는 값을 하나씩 꺼내 아래 코드를 반복합니다. 콜론 뒤에서 들여쓴 줄들이 반복할 작업입니다. 이 예제는 공백 4칸을 씁니다. 들여쓰기가 끝나면 반복 밖으로 나옵니다.","challenge":"print(outputs)를 반복문 안으로 들여쓰면 무엇이 출력될까요?","answer":"리스트를 채우는 도중의 상태가 세 번 보입니다. [2], [2, 4], [2, 4, 6]이 차례로 출력됩니다.","code":"inputs = [1, 2, 3]\noutputs = []\nfor x in inputs:\n    result = x * 2\n    outputs.append(result)\nprint(outputs)\nplot(inputs, outputs, label=\"입력에 따른 계산 결과\")","refs":["cs50p"],"walkthrough":[{"code":"outputs = []","text":"결과를 모을 빈 리스트를 준비합니다."},{"code":"for x in inputs:","text":"첫 반복에서 x는 1, 다음은 2, 마지막은 3입니다. 콜론을 빠뜨리면 문법 오류가 납니다."},{"code":"outputs.append(result)","text":"리스트 outputs 끝에 result를 하나 추가합니다. 점은 이 리스트가 제공하는 작업 append를 가리킵니다."},{"code":"plot(inputs, outputs, label=\"입력에 따른 계산 결과\")","text":"이 앱이 제공하는 그래프 함수입니다. 가로 좌표와 세로 좌표를 같은 순서로 연결합니다. Python 자체의 기본 함수는 아닙니다."}],"mastery":["입력은 그대로 두고 출력 [3, 6, 9]를 만든다.","들여쓰기를 바꾼 뒤 결과 차이를 설명한다."]},
{"id":"functions","track":"Python 입문","title":"내 계산을 함수로 만들기","subtitle":"def · 인수 · return","goal":"반복해서 쓸 계산에 이름을 붙입니다. 예측 모델도 입력을 받아 결과를 돌려주는 함수로 다룰 수 있습니다.","edit":"함수 안을 x * 3 + 1로 바꾸세요. predict(4)가 13을 반환하는지 확인하세요.","why":"def는 함수를 정의합니다. 정의한 것만으로 함수 안의 계산이 실행되지는 않습니다. predict(4)처럼 호출하면 입력 4가 x에 들어갑니다. return은 결과를 호출한 자리에 돌려줍니다. print는 화면 출력만 합니다.","challenge":"return을 print로 바꾸면 바깥의 print(predict(4))는 무엇을 보여 줄까요?","answer":"함수 내부에서 8이 출력되고 바깥에서 None이 출력됩니다. return이 없는 함수는 값 없음에 해당하는 None을 반환합니다.","code":"def predict(x):\n    return x * 2\n\nprint(predict(4))\nprint(predict(10))","refs":["cs50p"],"walkthrough":[{"code":"def predict(x):","text":"predict라는 함수를 정의하고 입력을 x라는 이름으로 받습니다. 입력 이름을 매개변수라고 합니다."},{"code":"return x * 2","text":"계산 결과를 돌려주고 함수 실행을 끝냅니다. 이 줄은 함수에 속하므로 들여씁니다."},{"code":"print(predict(4))","text":"안쪽 predict(4)를 먼저 계산해 8을 얻습니다. 바깥쪽은 print(8)이 되어 8을 출력합니다."}],"mastery":["함수를 한 번 수정해 두 호출의 결과를 모두 바꾼다.","출력과 반환이 다른 이유를 설명한다."]},
{"id":"conditions","track":"Python 입문","title":"조건에 따라 판단 바꾸기","subtitle":"if · 비교 · True / False","goal":"모델의 점수를 이용해 어떤 동작을 할지 결정합니다. 조건을 확인하는 코드와 모델의 계산은 별개입니다.","edit":"threshold를 0.5에서 0.8로 바꿔 보세요. 경곗값과 같은 0.8도 어떤 판단을 받는지 확인하세요.","why":">=는 왼쪽 값이 오른쪽 이상인지 비교합니다. 결과는 True 또는 False입니다. if의 조건이 참이면 첫 블록, 거짓이면 else 블록을 실행합니다. ==는 같은지 비교하고 =는 값을 지정합니다.","challenge":">=를 >로 바꾸면 정확히 경곗값과 같은 점수는 어디로 갈까요?","answer":">는 같은 경우를 포함하지 않으므로 else로 갑니다. 이 경계 처리는 서비스의 통과·거절 기준을 바꿉니다.","code":"threshold = 0.5\nfor score in [0.3, 0.5, 0.8]:\n    if score >= threshold:\n        print(score, \"통과\")\n    else:\n        print(score, \"검토 필요\")","refs":["cs50p"],"walkthrough":[{"code":"for score in [0.3, 0.5, 0.8]:","text":"준비된 세 점수를 하나씩 검사합니다. 모델을 실제로 호출하는 예제는 아닙니다."},{"code":"if score >= threshold:","text":"이번 점수가 기준 이상인지 확인합니다. if 줄은 반복문 안에, 그 아래 출력은 조건문 안에 있습니다."},{"code":"else:","text":"조건이 거짓일 때의 동작입니다. 짝이 되는 if와 들여쓰기 깊이가 같아야 합니다."}],"mastery":["0.8만 통과하도록 기준을 수정한다.","같다와 크다를 구분하는 경계 사례를 직접 추가한다."]},
{"id":"records","track":"Python 입문","title":"이름이 붙은 데이터 읽기","subtitle":"딕셔너리 · 함수 조합 · 오류 찾기","goal":"예측과 정답을 하나의 기록으로 묶고 정확도를 계산합니다. 앞에서 배운 문법을 함께 씁니다.","edit":"두 번째 prediction을 카메라로 고치세요. 그다음 새 기록을 추가해 정확도가 다시 계산되는지 확인하세요.","why":"딕셔너리는 키와 값을 짝지은 자료형입니다. record[\"answer\"]는 answer라는 키에 연결된 값을 읽습니다. 키를 잘못 쓰면 KeyError가 납니다. 리스트에는 이런 딕셔너리도 담을 수 있습니다.","challenge":"정답을 모델 예측과 같게 고쳐 정확도를 높여도 될까요?","answer":"안 됩니다. 정답은 독립적으로 정해야 합니다. 예측에 맞춰 정답을 바꾸면 평가가 의미 없어집니다. 오류를 찾았다면 근거를 기록하고 정답을 수정해야 합니다.","code":"records = [\n    {\"answer\": \"머그컵\", \"prediction\": \"머그컵\"},\n    {\"answer\": \"카메라\", \"prediction\": \"스피커\"},\n]\ncorrect = 0\nfor record in records:\n    if record[\"answer\"] == record[\"prediction\"]:\n        correct = correct + 1\nprint(\"정확도:\", correct / len(records))","refs":["cs50p"],"walkthrough":[{"code":"{\"answer\": \"머그컵\", \"prediction\": \"머그컵\"}","text":"중괄호는 딕셔너리, 콜론은 키와 값의 연결, 쉼표는 항목 사이 구분입니다."},{"code":"correct = correct + 1","text":"기존 correct에 1을 더한 값을 다시 저장합니다. 수학의 방정식으로 읽으면 안 됩니다."},{"code":"correct / len(records)","text":"맞힌 개수를 전체 개수로 나눕니다. 두 개 중 하나를 맞히면 0.5, 즉 50%입니다."}],"mastery":["새 사례를 추가해 3개 중 2개 정답인 평가를 만든다.","KeyError의 키 이름을 찾아 수정한다."]},
 {id:'predict',track:'공통 기초',title:'코드 한 줄로 예측 바꾸기',subtitle:'입력 → 계산 → 결과',goal:'모델의 숫자를 바꾸면 같은 입력의 예측이 어떻게 달라지는지 확인합니다.',edit:'weight = 1.0을 2.0으로 바꾸고 실행하세요. 입력 4의 예측은 얼마가 될까요?',why:'이 모델은 입력에 weight를 곱하고 bias를 더합니다. 아직 학습하지 않았습니다. 사람이 숫자를 정한 상태입니다.',challenge:'모든 예측값을 3만큼 높이려면 weight와 bias 중 무엇을 바꿔야 할까요?',answer:'bias를 3만큼 높입니다. weight를 바꾸면 입력의 크기에 따라 증가량이 달라집니다.',refs:['boost','zero'],code:`# 먼저 실행하고, weight를 2.0으로 바꿔보세요.
weight = 1.0
bias = 0.0
inputs = [1, 2, 3, 4, 5]

predictions = []
for x in inputs:
    prediction = weight * x + bias
    predictions.append(prediction)
    print(f"입력 {x} → 예측 {prediction:.1f}")

# plot은 이 실습의 그래프 출력 함수입니다.
plot(inputs, predictions, label="예측값")`},
 {id:'train',track:'모델 개발',title:'데이터로 가중치 학습하기',subtitle:'오차 → 기울기 → 업데이트',goal:'손으로 정하던 가중치를 데이터의 오차가 줄어드는 방향으로 업데이트합니다.',edit:'learning_rate를 0.01에서 0.05로 바꾸세요. 같은 30번의 학습에서 오차가 어떻게 달라질까요?',why:'학습률은 한 번에 가중치를 얼마나 바꿀지 정합니다. 너무 크면 목표를 지나쳐 오차가 커질 수 있습니다. 작은 값이 항상 더 좋은 것도 아닙니다.',challenge:'learning_rate를 0으로 바꾸면 학습 횟수를 늘려도 왜 결과가 같을까요?',answer:'업데이트량이 0이므로 weight가 바뀌지 않습니다. 반복 자체가 아니라 가중치 갱신이 학습을 만듭니다.',refs:['zero','torch'],code:`# y = 2x인 작은 데이터로 학습합니다.
xs = [1, 2, 3, 4]
ys = [2, 4, 6, 8]
weight = 0.0
learning_rate = 0.01
steps = 30
losses = []

for step in range(steps):
    predictions = [weight * x for x in xs]
    loss = sum((p-y)**2 for p,y in zip(predictions,ys)) / len(xs)
    losses.append(loss)
    gradient = sum(2*x*(p-y) for x,p,y in zip(xs,predictions,ys)) / len(xs)
    weight = weight - learning_rate * gradient

print(f"학습 후 가중치: {weight:.4f}")
print(f"입력 5의 예측: {weight * 5:.4f} (정답 10)")
plot(list(range(steps)), losses, label="업데이트 전 평균 제곱 오차")`},
 {id:'data',track:'모델 개발',title:'외운 정답과 새로운 문제',subtitle:'훈련 데이터와 평가 데이터',goal:'훈련 데이터에서 잘 맞는다는 사실만으로 새 데이터의 성능을 알 수 없음을 확인합니다.',edit:'k = 1을 3으로 바꿔보세요. 주변 데이터 하나를 따를 때와 셋의 평균을 낼 때를 비교합니다.',why:'가까운 데이터 k개의 평균으로 예측하는 KNN 회귀입니다. k=1은 훈련값을 그대로 외우지만 잡음에도 민감합니다. 여기서는 신경망을 학습하지 않습니다.',challenge:'평가 결과를 보고 k를 계속 고른다면, 마지막 성능 확인에는 어떤 데이터가 더 필요할까요?',answer:'설정 선택에 쓰지 않은 별도의 테스트 데이터가 필요합니다. 같은 평가 데이터를 반복해서 참고하면 그 데이터에 맞춘 선택이 됩니다.',refs:['zero','torch'],code:`# 세 번째 훈련값에 잡음이 있습니다.
train_x = [1, 2, 3, 4, 5]
train_y = [2, 4, 10, 8, 10]
test_x = [1.5, 2.5, 3.5, 4.5]
test_y = [3, 5, 7, 9]
k = 1

def predict(x):
    pairs = sorted(zip(train_x, train_y), key=lambda p: abs(p[0]-x))
    nearest = pairs[:k]
    return sum(y for _,y in nearest) / len(nearest)

predictions = [predict(x) for x in test_x]
train_error = sum((predict(x)-y)**2 for x,y in zip(train_x,train_y))/len(train_x)
test_error = sum((p-y)**2 for p,y in zip(predictions,test_y))/len(test_y)
print(f"훈련 오차: {train_error:.3f}")
print(f"새 데이터 오차: {test_error:.3f}")
plot(test_x, test_y, label="새 데이터 정답")
plot(test_x, predictions, label="모델 예측")`},
 {id:'neuron',track:'모델 개발',title:'작은 신경망의 판단 보기',subtitle:'가중합과 활성 함수',goal:'두 입력이 하나의 뉴런을 거쳐 확률 형태의 출력으로 바뀌는 과정을 계산합니다.',edit:'w1을 1.0에서 -1.0으로 바꾸세요. 첫 번째 입력이 커질 때 출력 방향이 어떻게 바뀌나요?',why:'sigmoid는 가중합을 0과 1 사이로 바꿉니다. 이 숫자가 곧 정확도나 사실일 확률이라는 뜻은 아닙니다. 여기서는 가중치를 직접 설정합니다.',challenge:'sigmoid를 쓰는 뉴런 하나로 XOR을 완벽히 나눌 수 있을까요?',answer:'불가능합니다. XOR은 하나의 직선 경계로 나눌 수 없어 비선형 은닉층 같은 추가 구조가 필요합니다.',refs:['torch','zero'],code:`import math

w1 = 1.0
w2 = 1.0
bias = -1.0
second_input = 0.5

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

xs = [i / 10 for i in range(-30, 31)]
outputs = [sigmoid(w1*x + w2*second_input + bias) for x in xs]
print(f"첫 입력 0의 출력: {sigmoid(w2*second_input+bias):.3f}")
print("출력이 0.5 이상이면 클래스 1로 분류합니다.")
plot(xs, outputs, label="뉴런 출력")`},
 {id:'attention-code',track:'모델 개발',title:'어텐션 가중치 계산하기',subtitle:'내적 → softmax → 가중합',goal:'어떤 정보를 더 참고할지 수치로 계산하고, 그 비율로 값을 섞습니다.',edit:'query = [1.0, 0.0]을 [0.0, 1.0]으로 바꾸세요. 가장 큰 가중치를 받는 위치가 바뀌나요?',why:'질의와 키의 내적을 softmax로 정규화합니다. 실제 모델은 이런 벡터를 학습하지만, 이 실습은 계산을 볼 수 있도록 직접 지정합니다.',challenge:'모든 점수에 같은 숫자를 더하면 softmax 비율은 바뀔까요?',answer:'바뀌지 않습니다. 모든 항에 곱해진 동일한 지수 인자가 분자와 분모에서 상쇄됩니다.',refs:['torch','stanford'],code:`import math

query = [1.0, 0.0]
keys = [[1, 0], [0, 1], [0.5, 0.5]]
values = [10, 20, 30]

scores = [sum(q*k for q,k in zip(query,key)) / math.sqrt(2) for key in keys]
# 큰 점수에서도 안정적으로 계산합니다.
exps = [math.exp(s-max(scores)) for s in scores]
weights = [e/sum(exps) for e in exps]
result = sum(w*v for w,v in zip(weights,values))

for i,w in enumerate(weights):
    print(f"위치 {i+1}을 참고하는 비율: {w:.1%}")
print(f"가중합: {result:.3f}")
plot([1, 2, 3], weights, label="어텐션 가중치")`},
 {id:'search',track:'서비스 개발',title:'질문에 맞는 자료 찾기',subtitle:'문서 검색의 기본 구조',goal:'질문과 겹치는 단어를 기준으로 문서를 정렬하고, 검색이 실패하는 경우를 확인합니다.',edit:'query를 "배송 기간"에서 "환불 방법"으로 바꿔보세요. 문서의 순서가 어떻게 달라지나요?',why:'단어 겹침을 세는 작은 검색기입니다. 임베딩이나 LLM을 사용하지 않습니다. RAG는 검색한 자료를 모델의 답변 생성에 연결하는 단계가 더 필요합니다.',challenge:'"돈 돌려받기"로 검색했을 때 "환불" 문서를 못 찾는 이유는 무엇일까요?',answer:'같은 뜻인지 이해하지 않고 동일한 단어만 비교하기 때문입니다. 동의어 처리나 임베딩 검색을 검토하고 실제 평가 질문으로 비교해야 합니다.',refs:['aiffel'],code:`documents = [
    "배송 기간 주문 후 3일",
    "환불 방법 구매 후 7일 이내 신청",
    "배송 조회 주문 번호 필요",
]
query = "배송 기간"

query_words = set(query.split())
scores = [len(query_words & set(doc.split())) for doc in documents]
ranked = sorted(zip(scores, documents), reverse=True)

for score, doc in ranked:
    print(f"겹친 단어 {score}개 | {doc}")
if max(scores) == 0:
    print("일치하는 단어가 없습니다. 결과를 답변 근거로 쓰기 전에 확인하세요.")
plot([1, 2, 3], scores, label="문서별 겹친 단어 수")`},
 {id:'verify',track:'서비스 개발',title:'잘못된 AI 결과 걸러내기',subtitle:'검사 기준을 코드로 바꾸기',goal:'사진의 기준 목록과 AI 출력을 비교하는 검사 코드를 직접 수정합니다.',edit:'check_names = False를 True로 바꾸세요. 개수는 맞지만 이름이 틀린 결과를 잡아낼 수 있나요?',why:'검사 기준을 사람이 코드로 작성하는 예시입니다. 사진을 분석한 것이 아니라 준비된 기준 목록을 사용합니다. 검사가 실패한 결과를 감지해도 자동으로 고쳐주지는 않습니다.',challenge:'항목 이름이 모두 맞아도 수량이 틀릴 수 있다면 어떤 검사를 추가해야 할까요?',answer:'물건별 수량을 비교해야 합니다. 입력과 출력에 수량 필드를 추가하고, 누락·중복·잘못된 수량을 각각 테스트합니다.',refs:['aiffel','torch'],image:true,code:`# 사진을 보고 사람이 작성한 기준 목록입니다.
expected = ["머그컵", "카메라", "헤드폰"]
# 이름 하나가 틀린 AI 출력을 가정합니다.
result = ["머그컵", "스피커", "헤드폰"]
check_names = False

count_ok = len(result) == len(expected)
names_ok = sorted(result) == sorted(expected)
passed = count_ok and (names_ok if check_names else True)

print("개수 검사:", "통과" if count_ok else "실패")
if check_names:
    print("이름 검사:", "통과" if names_ok else "실패")
    print("빠진 항목:", set(expected) - set(result))
print("최종 처리:", "제출" if passed else "제출 중단 · 재확인 필요")`},
 {id:'retry-code',track:'서비스 개발',title:'재시도에 끝을 정하기',subtitle:'오류 처리와 실행 기록',goal:'실패한 도구 호출을 제한된 횟수만 재시도하고 실제 호출 기록을 확인합니다.',edit:'max_attempts를 2에서 3으로 바꾸세요. 두 번 실패하는 도구를 사용하면 결과는 어떻게 달라질까요?',why:'준비된 도구 함수가 처음 두 번 실패하도록 되어 있습니다. 무한 재시도 대신 상한을 정하고 실패를 알립니다. 실제 외부 API를 호출하지 않습니다.',challenge:'권한이 없는 요청도 계속 재시도하면 해결될까요?',answer:'대개 해결되지 않습니다. 일시적 오류와 인증·입력 오류를 구분하고, 재시도할 오류와 대기 시간, 최종 실패 처리를 정해야 합니다.',refs:['aiffel'],code:`max_attempts = 2
failures_before_success = 2

def call_tool(attempt):
    if attempt <= failures_before_success:
        raise TimeoutError("응답 시간 초과")
    return "자료 가져오기 완료"

for attempt in range(1, max_attempts + 1):
    try:
        result = call_tool(attempt)
        print(f"{attempt}번째 호출: {result}")
        break
    except TimeoutError as error:
        print(f"{attempt}번째 호출: {error}")
else:
    print("호출 한도에 도달했습니다. 작업을 중단합니다.")`}
];
const trackOrder = ['Python 입문', '공통 기초', '모델 개발', '연구 준비', '서비스 개발'];
codeLessons.push(codeLessons.splice(codeLessons.findIndex(l=>l.id==='mlp-training'),1)[0]);
codeLessons.sort((a,b)=>trackOrder.indexOf(a.track)-trackOrder.indexOf(b.track));
export const learningPath=[
  {
    "stage": "01",
    "title": "코드를 처음 읽고 쓰기",
    "prerequisite": "출발점",
    "track": "Python 입문",
    "skills": "문자열·숫자·변수 → 리스트 → 반복문 → 함수 → 조건 → 딕셔너리",
    "deliverable": "도움 없이 작은 성적 집계 프로그램을 작성한다.",
    "criterion": "입력 3개를 바꾸면 결과가 왜 달라지는지 설명하고, NameError·IndexError·들여쓰기 오류를 직접 고친다.",
    "lesson": "python-start",
    "environment": "브라우저",
    "refs": [
      "cs50p"
    ]
  },
  {
    "stage": "02",
    "title": "내 컴퓨터에서 프로그램 관리하기",
    "prerequisite": "01 이후",
    "track": "Python 기초 완성",
    "skills": "파일·JSON·CSV · 예외 처리 · 모듈·패키지 · 클래스 · 테스트 · 가상환경 · 터미널 · Git",
    "deliverable": "CSV를 읽어 통계를 저장하는 명령줄 프로그램과 README를 만든다.",
    "criterion": "다른 폴더의 새 가상환경에서 README만 보고 실행한다. 빈 파일·잘못된 열·중복 데이터 테스트를 통과한다.",
    "lesson": "records",
    "environment": "별도 Python 환경",
    "refs": [
      "cs50p"
    ]
  },
  {
    "stage": "03",
    "title": "학습에 필요한 수학 익히기",
    "prerequisite": "01과 병행 가능",
    "track": "수학",
    "skills": "함수·그래프 → 벡터·행렬·내적 → 미분·편미분·연쇄법칙 → 확률·기댓값·분산 → 최대우도",
    "deliverable": "선형회귀 손실과 미분을 종이에 유도하고 코드 결과와 비교한다.",
    "criterion": "행렬 곱의 차원을 맞추고, 손실에서 가중치까지의 미분을 설명한다. 조건부 확률과 독립의 차이를 예로 든다.",
    "lesson": "gradient-check",
    "environment": "브라우저 + 종이 계산",
    "refs": [
      "cs229"
    ]
  },
  {
    "stage": "04",
    "title": "데이터로 검증 가능한 실험 만들기",
    "prerequisite": "02·03 이후",
    "track": "머신러닝",
    "skills": "NumPy 브로드캐스팅 · pandas · 시각화 · 데이터 누출 · 분할 · 선형·로지스틱 회귀 · 정규화 · 교차검증",
    "deliverable": "공개 표 데이터에 기준 모델을 만들고 검증·테스트 성능을 분리해 보고한다.",
    "criterion": "정규화 통계를 훈련 데이터에서만 계산한다. 불균형 데이터에서 정확도 외 지표를 선택하고 근거를 쓴다.",
    "lesson": "data",
    "environment": "별도 Python 환경",
    "refs": [
      "cs229"
    ]
  },
  {
    "stage": "05",
    "title": "신경망을 밑바닥부터 구현하기",
    "prerequisite": "04 이후",
    "track": "딥러닝 원리",
    "skills": "계산 그래프 · 역전파 · 활성 함수 · 초기화 · 미니배치 · SGD·Adam · 교차 엔트로피",
    "deliverable": "NumPy로 2층 MLP의 순전파와 역전파를 구현한다.",
    "criterion": "모든 파라미터의 gradient check를 통과하고 작은 배치를 과적합시킨다. 실패하면 데이터·손실·기울기를 나눠 진단한다.",
    "lesson": "gradient-check",
    "environment": "브라우저 개념 실습 + NumPy 프로젝트",
    "refs": [
      "torch"
    ]
  },
  {
    "stage": "06",
    "title": "PyTorch로 재현 가능한 학습 만들기",
    "prerequisite": "05 이후",
    "track": "모델 구현",
    "skills": "Tensor·autograd · Dataset·DataLoader · train/eval · 체크포인트 · CNN · 실험 로그",
    "deliverable": "이미지 분류기를 학습하고 중단한 체크포인트에서 이어 학습한다.",
    "criterion": "수동 MLP와 autograd의 기울기를 비교한다. 시드·데이터 버전·의존성을 기록하고 훈련/검증 곡선으로 과적합을 설명한다.",
    "lesson": "ablation",
    "environment": "별도 PyTorch 환경 · GPU 선택",
    "refs": [
      "torch"
    ]
  },
  {
    "stage": "07",
    "title": "언어 모델을 직접 만들기",
    "prerequisite": "06 이후",
    "track": "언어 모델",
    "skills": "BPE 토크나이저 · 임베딩 · Q/K/V · 인과 마스크 · 위치 표현 · 정규화 · FFN · 다음 토큰 손실",
    "deliverable": "작은 텍스트 데이터로 decoder-only Transformer를 처음부터 학습한다.",
    "criterion": "토큰화 왕복·미래 정보 차단·텐서 shape를 테스트한다. 검증 손실과 생성 예시를 함께 보고하고 학습 데이터 암기를 점검한다.",
    "lesson": "causal-mask",
    "environment": "별도 PyTorch 환경 · 학습 규모에 따라 GPU",
    "refs": [
      "stanford"
    ]
  },
  {
    "stage": "08",
    "title": "데이터와 계산 자원 다루기",
    "prerequisite": "07 이후",
    "track": "학습 시스템",
    "skills": "중복 제거 · 데이터 품질·라이선스 · 혼합 정밀도 · 프로파일링 · 메모리 · 분산 학습 · scaling law",
    "deliverable": "데이터 필터링 전후 성능과 토큰/초·메모리를 같은 조건에서 비교한다.",
    "criterion": "빠른 실행이 같은 계산을 하는지 수치 검증한다. 단일 GPU 프로파일을 읽고, 분산 방식별 통신·메모리 비용을 설명한다.",
    "lesson": "ablation",
    "environment": "GPU 환경 · 분산 과제는 여러 GPU",
    "refs": [
      "stanford"
    ]
  },
  {
    "stage": "09",
    "title": "사후학습과 추론 개선하기",
    "prerequisite": "07·08 이후",
    "track": "심화 선택",
    "skills": "SFT · LoRA · 선호도 데이터·DPO · RLVR · 보상 해킹 · 추론 예산 · 양자화 · KV 캐시",
    "deliverable": "작은 공개 모델의 SFT 실험을 만들고 원 모델과 비교한다.",
    "criterion": "학습에 없는 평가 문제를 고정한다. 성능·지연·메모리와 퇴행 사례를 보고하고, 점수 상승이 데이터 누출 때문인지 검사한다.",
    "lesson": "ablation",
    "environment": "별도 모델·데이터·GPU 환경",
    "refs": [
      "stanford"
    ]
  },
  {
    "stage": "10",
    "title": "연구 분야를 정하고 논문 재현하기",
    "prerequisite": "06 이후 한 분야 선택",
    "track": "연구 훈련",
    "skills": "언어 · 비전 · 확산 · 멀티모달 · 강화학습 중 선택 / 논문 읽기 · 기준 구현 · 제거 실험 · 불확실성",
    "deliverable": "논문 한 편의 제한된 핵심 주장 하나를 재현하고 4쪽 실험 보고서를 쓴다.",
    "criterion": "질문·가설·독립변수·측정 지표·자원 한도를 먼저 기록한다. 실패한 재현도 보고하고 원 논문과 조건 차이를 명시한다.",
    "lesson": "ablation",
    "environment": "분야별 개발 환경 · 논문 원문",
    "refs": [
      "stanford"
    ]
  },
  {
    "stage": "11",
    "title": "새 가설을 검증하고 공개하기",
    "prerequisite": "10 이후",
    "track": "연구자 작업 방식",
    "skills": "관련 연구 정리 · 공정한 baseline · 데이터·평가 오염 · paired seed 비교 · ablation · 한계 · 재현성",
    "deliverable": "재현 실험에서 발견한 문제로 새 가설 하나를 세우고 코드·설정·보고서를 묶는다.",
    "criterion": "주장에 필요한 대조 실험이 있는지 외부 리뷰를 받는다. 다른 사람이 새 환경에서 결과를 재현하고 반례를 검토할 수 있어야 한다.",
    "lesson": "ablation",
    "environment": "연구 프로젝트 · 동료 피드백",
    "refs": [
      "stanford"
    ]
  },
  {
    "stage": "12",
    "title": "모델을 서비스로 연결하기",
    "prerequisite": "02 이후 시작, 모델 연구와 병행",
    "track": "서비스 개발",
    "skills": "HTTP·JSON · FastAPI · SQL · 검색·임베딩·RAG · 하네스 · 도구 권한 · 평가 세트 · 로그 · 재시도 · Docker",
    "deliverable": "근거를 표시하는 검색 서비스를 만들고 도구 실패·틀린 응답을 재현하는 평가 하네스를 구축한다.",
    "criterion": "정확도·근거 일치·지연·실제 사용량을 측정한다. 실패 시 중단·재시도 정책을 테스트하고 로그에서 원인을 찾는다.",
    "lesson": "verify",
    "environment": "별도 API·웹 개발 환경",
    "refs": [
      "aiffel"
    ]
  }
];
