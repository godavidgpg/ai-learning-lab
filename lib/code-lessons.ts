export type CodeLesson={id:string;track:'공통 기초'|'모델 개발'|'서비스 개발';title:string;subtitle:string;goal:string;edit:string;why:string;challenge:string;answer:string;code:string;refs:string[];image?:boolean};
export const references=[
 {id:'boost',name:'네이버 부스트코스',title:'모두를 위한 인공지능 기초',url:'https://www.boostcourse.org/ai102',type:'한국어 · 입문 강의',note:'AI의 기본 개념을 처음 접할 때. 상세 수강에는 로그인이 필요할 수 있습니다.'},
 {id:'zero',name:'김성훈 · 모두를 위한 딥러닝',title:'선형회귀에서 신경망까지',url:'https://hunkim.github.io/ml/',type:'한국어 · 영상 + 실습',note:'이론과 구현을 연결하는 구성 참고. 시즌 1 코드는 TensorFlow 1.x이므로 현재 환경에 그대로 사용하지 않습니다.'},
 {id:'torch',name:'파이토치 한국 사용자 모임',title:'PyTorch 기본 익히기',url:'https://tutorials.pytorch.kr/beginner/basics/intro.html',type:'한국어 · 코드 튜토리얼',note:'데이터, 모델, 자동미분, 최적화, 저장까지 연결합니다. 본격적인 모델 구현 단계에서 함께 읽으세요.'},
 {id:'aiffel',name:'모두의연구소 · 아이펠',title:'프라이빗 AI 과정',url:'https://aiffel.io/private-ai',type:'한국어 · 교육과정 소개',note:'AI 시스템 기획·구현·배포를 잇는 프로젝트 구성 참고. 공개 강의 전체를 제공하는 페이지는 아닙니다.'},
 {id:'fast',name:'fast.ai',title:'Practical Deep Learning for Coders',url:'https://course.fast.ai/',type:'영어 · 영상 + 노트북',note:'먼저 모델을 실행한 뒤 내부 원리로 들어가는 구성. Python 경험이 있으면 따라가기 쉽습니다.'},
 {id:'stanford',name:'Stanford CS336 · Spring 2026',title:'Language Modeling from Scratch',url:'https://cs336.stanford.edu/',type:'영어 · 심화 강의 + 과제',note:'토크나이저, Transformer, 데이터, 학습·평가 및 시스템 최적화. Python·PyTorch·수학 기초 이후 진행하세요.'},
];
export const codeLessons:CodeLesson[]=[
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
export const learningPath=[
 {stage:'01',title:'Python으로 입력과 출력 다루기',track:'공통 기초',skills:'변수 · 리스트 · 함수 · 반복문 · 예외 · Git · 실행 환경',deliverable:'코드를 읽고, 바꾸고, 오류 위치를 찾아 수정할 수 있다.',lesson:'predict',refs:['boost','zero']},
 {stage:'02',title:'데이터에서 배우는 모델 만들기',track:'모델 개발',skills:'NumPy · pandas · SQL · 데이터 정제 · 선형대수 · 미분 · 확률 · 훈련/검증/테스트',deliverable:'기준 모델을 만들고 새 데이터에서 성능을 측정한다.',lesson:'train',refs:['zero','torch']},
 {stage:'03',title:'신경망을 직접 구현하기',track:'모델 개발',skills:'PyTorch · 자동미분 · 최적화 · 과적합 · CNN · Transformer',deliverable:'학습 코드를 실행하고 실패 사례와 모델 변경 효과를 설명한다.',lesson:'neuron',refs:['torch','fast']},
 {stage:'04',title:'언어 모델 학습과 개선',track:'모델 개발',skills:'토큰화 · 사전학습 · 데이터 중복 제거 · SFT/LoRA · 선호도 학습 · RL · 평가',deliverable:'작은 모델부터 학습·평가·저장 과정을 재현한다. 본격적인 과제는 별도 Python/GPU 환경에서 진행한다.',lesson:'attention-code',refs:['stanford']},
 {stage:'05',title:'모델을 서비스에 연결하기',track:'서비스 개발',skills:'HTTP/JSON · API · FastAPI · 검색/임베딩 · RAG · 데이터베이스 · 프런트엔드',deliverable:'사용자의 입력을 받아 근거가 있는 결과를 반환하는 서비스를 만든다.',lesson:'search',refs:['aiffel']},
 {stage:'06',title:'평가하고 안정적으로 운영하기',track:'서비스 개발',skills:'테스트 · 하네스 · 도구 권한 · 재시도/중단 · 로그 · 보안 · Docker · 배포 · 비용/지연',deliverable:'잘못된 응답과 도구 실패를 재현하고 품질·시간·비용을 비교한다.',lesson:'verify',refs:['aiffel','stanford']},
];
